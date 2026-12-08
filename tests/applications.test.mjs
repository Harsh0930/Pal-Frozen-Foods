import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createApplicationsHandler } from '../server/applications.js';
import { MAX_RESUME_BYTES, resumeFileError, hasResumeHeader } from '../src/utils/resumeValidation.js';

const pdf = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n');
// Minimal signature fixtures for the lightweight format checks, not full document parsers.
const doc = Buffer.concat([Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), Buffer.alloc(504), Buffer.from('WordDocument\0', 'utf16le')]);
const docx = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from('[Content_Types].xml\0_rels/.rels\0word/document.xml')]);
function application({ filename = 'resume.pdf', file = pdf, name = 'Test Applicant', email = 'applicant@example.com', role = 'Territory Sales Executive', experience = '2.5', includeFile = true } = {}) {
  const form = new FormData();
  for (const [key, value] of Object.entries({ name, email, role, experience })) form.set(key, value);
  if (includeFile) form.set('resume', new Blob([file], { type: 'application/pdf' }), filename);
  return form;
}
async function setup(t, options = {}) {
  const directory = await mkdtemp(path.join(tmpdir(), 'pal-applications-test-'));
  const storageDirectory = path.join(directory, 'applications');
  if (options.failStorage) await writeFile(storageDirectory, 'Not a directory');
  const handler = createApplicationsHandler({ storageDirectory, rateLimit: options.rateLimit ?? 100, submitApplication: options.submitApplication ?? (async () => 'test-wix-receipt') });
  const server = createServer((req, res) => handler(req, res, () => { res.writeHead(404); res.end(); }));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    // Only this test's uniquely allocated temporary directory is removed.
    await rm(directory, { recursive: true, force: true });
  });
  return { url: `http://127.0.0.1:${server.address().port}/api/applications`, storageDirectory };
}

test('a submitted PDF and applicant details are persisted before success is returned', async (t) => {
  const { url, storageDirectory } = await setup(t);
  const response = await fetch(url, { method: 'POST', body: application({ filename: '../../resume.pdf' }) });
  assert.equal(response.status, 201);
  const { applicationId } = await response.json();
  assert.match(applicationId, /^[a-f0-9-]{36}$/);
  const directory = path.join(storageDirectory, applicationId);
  assert.deepEqual(await readFile(path.join(directory, 'resume.pdf')), pdf);
  const metadata = JSON.parse(await readFile(path.join(directory, 'application.json'), 'utf8'));
  assert.equal(metadata.name, 'Test Applicant');
  assert.equal(metadata.role, 'Territory Sales Executive');
  assert.equal(metadata.experience, 2.5);
  assert.equal(metadata.resume.originalName, 'resume.pdf');
  assert.deepEqual(JSON.parse(await readFile(path.join(directory, 'wix-receipt.json'), 'utf8')), { wixSubmissionId: 'test-wix-receipt' });
  assert.deepEqual(await readdir(storageDirectory), [applicationId]);
});

test('a Wix outage preserves a retrievable local application and reports its delivery status', async (t) => {
  const { url, storageDirectory } = await setup(t, { submitApplication: async () => { throw new Error('Wix unavailable'); } });
  const response = await fetch(url, { method: 'POST', body: application() });
  const { applicationId, wixConfirmed } = await response.json();
  assert.equal(response.status, 201);
  assert.equal(wixConfirmed, false);
  const directory = path.join(storageDirectory, applicationId);
  assert.deepEqual(await readFile(path.join(directory, 'resume.pdf')), pdf);
  await assert.rejects(readFile(path.join(directory, 'wix-receipt.json')), { code: 'ENOENT' });
});

test('missing, disguised, incomplete, oversized and multiple PDFs are rejected', async (t) => {
  const { url, storageDirectory } = await setup(t);
  const cases = [
    [application({ includeFile: false }), 400],
    [application({ filename: 'resume.docx' }), 400],
    [application({ file: Buffer.from('not a PDF') }), 400],
    [application({ file: Buffer.from('%PDF-1.4\ntruncated') }), 400],
    [application({ file: Buffer.alloc(0) }), 400],
    [application({ file: Buffer.alloc(MAX_RESUME_BYTES + 1) }), 413],
  ];
  const multiple = application();
  multiple.append('resume', new Blob([pdf]), 'second.pdf');
  cases.push([multiple, 400]);
  for (const [body, expectedStatus] of cases) {
    const response = await fetch(url, { method: 'POST', body });
    assert.equal(response.status, expectedStatus);
    assert.ok((await response.json()).error);
  }
  await assert.rejects(readdir(storageDirectory), { code: 'ENOENT' });
});

test('Word uploads retain their bytes, extension and metadata', async (t) => {
  const { url, storageDirectory } = await setup(t);
  for (const [extension, file] of [['doc', doc], ['docx', docx]]) {
    const response = await fetch(url, { method: 'POST', body: application({ filename: `Resume.${extension.toUpperCase()}`, file }) });
    assert.equal(response.status, 201);
    const { applicationId } = await response.json();
    const directory = path.join(storageDirectory, applicationId);
    assert.deepEqual(await readFile(path.join(directory, `resume.${extension}`)), file);
    const metadata = JSON.parse(await readFile(path.join(directory, 'application.json'), 'utf8'));
    assert.equal(metadata.resume.file, `resume.${extension}`);
    assert.equal(metadata.resume.originalName, `Resume.${extension.toUpperCase()}`);
  }
});

test('unsupported, renamed and non-Word containers are rejected', async (t) => {
  const { url } = await setup(t);
  for (const [filename, file] of [
    ['resume.exe', doc], ['resume.docm', docx], ['resume.doc', pdf], ['resume.docx', doc],
    ['resume.doc', Buffer.concat([doc.subarray(0, 512), Buffer.from('Workbook\0', 'utf16le')])],
    ['resume.docx', Buffer.concat([docx.subarray(0, 4), Buffer.from('[Content_Types].xml\0xl/workbook.xml')])],
    ['resume.docx', Buffer.alloc(MAX_RESUME_BYTES + 1)],
  ]) {
    const response = await fetch(url, { method: 'POST', body: application({ filename, file }) });
    assert.equal(response.status, file.length > MAX_RESUME_BYTES ? 413 : 400);
  }
});

test('invalid applicant fields are rejected on the server', async (t) => {
  const { url } = await setup(t);
  for (const fields of [{ name: ' ' }, { email: 'invalid' }, { role: 'Unknown role' }, { experience: '-1' }, { experience: 'NaN' }]) {
    const response = await fetch(url, { method: 'POST', body: application(fields) });
    assert.equal(response.status, 400);
    assert.ok((await response.json()).error);
  }
});

test('storage failure never produces a success receipt', async (t) => {
  const { url } = await setup(t, { failStorage: true });
  const response = await fetch(url, { method: 'POST', body: application() });
  assert.equal(response.status, 500);
  const result = await response.json();
  assert.equal(result.applicationId, undefined);
  assert.match(result.error, /could not be saved/);
});

test('cross-origin submissions, unsupported methods, and excessive requests are rejected', async (t) => {
  const { url } = await setup(t, { rateLimit: 1 });
  assert.equal((await fetch(url)).status, 405);
  assert.equal((await fetch(url, { method: 'POST', headers: { Origin: 'https://other.example' }, body: application() })).status, 403);
  assert.equal((await fetch(url, { method: 'POST', body: application() })).status, 201);
  assert.equal((await fetch(url, { method: 'POST', body: application() })).status, 429);
});

test('client validation accepts PDF and Word up to 5 MB and checks each signature', () => {
  for (const [extension, bytes] of [['pdf', pdf], ['doc', doc], ['docx', docx]]) {
    const name = `Resume.${extension.toUpperCase()}`;
    assert.equal(resumeFileError({ name, size: MAX_RESUME_BYTES }), '');
    assert.equal(hasResumeHeader(name, bytes.subarray(0, 8)), true);
    assert.equal(hasResumeHeader(name, Buffer.from('invalid!')), false);
  }
  for (const file of [null, { name: 'resume.exe', size: 20 }, { name: 'resume.doc', size: 0 }, { name: 'resume.docx', size: MAX_RESUME_BYTES + 1 }]) assert.ok(resumeFileError(file));
});
