import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { positions } from '../src/data/careers.js';
import { MAX_RESUME_BYTES, resumeFileError, resumeExtension } from '../src/utils/resumeValidation.js';
import { hasResumeContent } from './resumeContent.js';
import { submitWixApplication } from './wixApplications.js';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const MAX_BODY_BYTES = MAX_RESUME_BYTES + 64 * 1024;
class RequestError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let size = 0;
    let failed = false;
    const chunks = [];
    request.on('data', (chunk) => {
      if (failed) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        failed = true;
        chunks.length = 0;
        reject(new RequestError('Your résumé must be 5 MB or smaller.', 413));
      } else chunks.push(chunk);
    });
    request.on('end', () => { if (!failed) resolve(Buffer.concat(chunks)); });
    request.on('aborted', () => reject(new RequestError('Upload interrupted. Please try again.')));
    request.on('error', reject);
  });
}

export function createApplicationsHandler({ storageDirectory = process.env.APPLICATIONS_DIR || path.join(projectRoot, '.data', 'applications'), rateLimit = 10, submitApplication = submitWixApplication } = {}) {
  const storageRoot = path.resolve(storageDirectory);
  for (const directory of ['public', 'dist']) {
    const relative = path.relative(path.join(projectRoot, directory), storageRoot);
    if (!relative || (!relative.startsWith('..') && !path.isAbsolute(relative))) throw new Error('Applications must be stored outside public/ and dist/.');
  }
  const attempts = new Map();
  return async (request, response, next) => {
    if (request.url?.split('?')[0] !== '/api/applications') return next();
    const send = (status, payload) => {
      response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      response.end(JSON.stringify(payload));
    };
    try {
      if (request.method !== 'POST') {
        response.setHeader('Allow', 'POST');
        throw new RequestError('Use POST to submit an application.', 405);
      }
      if (request.headers.origin && new URL(request.headers.origin).host !== request.headers.host) throw new RequestError('Submit your application from this website.', 403);
      const now = Date.now();
      for (const [key, entry] of attempts) if (entry.expires <= now) attempts.delete(key);
      const key = request.socket.remoteAddress || 'unknown';
      const entry = attempts.get(key) || { count: 0, expires: now + 15 * 60 * 1000 };
      if (entry.count >= rateLimit || attempts.size >= 10000) {
        response.setHeader('Retry-After', '900');
        throw new RequestError('Too many attempts. Please try again in 15 minutes.', 429);
      }
      entry.count += 1;
      attempts.set(key, entry);
      const contentType = request.headers['content-type'] || '';
      if (!contentType.toLowerCase().startsWith('multipart/form-data;')) throw new RequestError('Submit the application with a PDF or Word attachment.', 415);
      if (Number(request.headers['content-length']) > MAX_BODY_BYTES) throw new RequestError('Your résumé must be 5 MB or smaller.', 413);
      let form;
      try {
        const body = await readBody(request);
        form = await new Request('http://localhost/api/applications', { method: 'POST', headers: { 'Content-Type': contentType }, body }).formData();
      } catch (error) {
        if (error instanceof RequestError) throw error;
        throw new RequestError('The upload could not be read. Please choose your document again.');
      }
      const text = (name, maxLength, required = true) => {
        const value = form.get(name);
        if (typeof value !== 'string' || value.trim().length > maxLength || (required && !value.trim())) throw new RequestError(`Please provide a valid ${name}.`);
        return value.trim();
      };
      const name = text('name', 120);
      const email = text('email', 254);
      const role = text('role', 120);
      const experience = text('experience', 5, false);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new RequestError('Please provide a valid email address.');
      if (!positions.some((position) => position.title === role)) throw new RequestError('Please select an available position.');
      if (experience && (!Number.isFinite(Number(experience)) || Number(experience) < 0 || Number(experience) > 80)) throw new RequestError('Please enter experience between 0 and 80 years.');
      const file = form.get('resume');
      if (!file || typeof file === 'string' || form.getAll('resume').length !== 1) throw new RequestError('Please attach one résumé file (PDF, DOC or DOCX).');
      const fileError = resumeFileError(file);
      if (fileError) throw new RequestError(fileError, file.size > MAX_RESUME_BYTES ? 413 : 400);
      const bytes = Buffer.from(await file.arrayBuffer());
      if (!hasResumeContent(file.name, bytes)) throw new RequestError('The attachment does not match its PDF or Word format. Please choose another document.');
      const storedFilename = `resume.${resumeExtension(file.name)}`;

      const applicationId = randomUUID();
      // The client filename is metadata only. Both disk paths use a server-generated UUID.
      const pendingDirectory = path.join(storageRoot, `.pending-${applicationId}`);
      const finalDirectory = path.join(storageRoot, applicationId);
      const application = {
        applicationId, submittedAt: new Date().toISOString(), name, email, role,
        experience: experience === '' ? null : Number(experience),
        resume: { originalName: path.basename(file.name).slice(0, 255), bytes: file.size, file: storedFilename },
      };
      await mkdir(storageRoot, { recursive: true, mode: 0o700 });
      await mkdir(pendingDirectory, { mode: 0o700 });
      try {
        await writeFile(path.join(pendingDirectory, storedFilename), bytes, { flag: 'wx', mode: 0o600 });
        await writeFile(path.join(pendingDirectory, 'application.json'), JSON.stringify(application, null, 2), { flag: 'wx', mode: 0o600 });
        await rename(pendingDirectory, finalDirectory);
      } catch (error) {
        // Only remove this request's newly created, UUID-named staging directory.
        await rm(pendingDirectory, { recursive: true, force: true }).catch(() => {});
        throw error;
      }
      // The local receipt remains valid if Wix is unavailable. Keep the reference for reconciliation.
      let wixSubmissionId;
      try {
        wixSubmissionId = await submitApplication(application, bytes);
        await writeFile(path.join(finalDirectory, 'wix-receipt.json'), JSON.stringify({ wixSubmissionId }), { flag: 'wx', mode: 0o600 });
      } catch {
        console.error('Wix application delivery requires review:', applicationId);
      }
      send(201, { applicationId, wixConfirmed: Boolean(wixSubmissionId) });
    } catch (error) {
      if (!(error instanceof RequestError)) console.error('Application persistence failed:', error.code || error.name);
      if (!response.headersSent) send(error.status || 500, { error: error instanceof RequestError ? error.message : 'Your application could not be saved. Please try again later.' });
    }
  };
}
