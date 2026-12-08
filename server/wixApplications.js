import { submitToWix, visitorToken, wixPost } from '../src/utils/wixForms.js';

const formId = 'ea5cc279-748d-4803-bb70-d2c6b98fdb7c';
const documentTypes = {
  pdf: 'application/pdf', doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export async function submitWixApplication(application, bytes, request = fetch) {
  const token = await visitorToken(request);
  const schema = await request(`https://www.wixapis.com/form-schema-service/v4/forms/${formId}`, {
    headers: { Authorization: token }, signal: AbortSignal.timeout(15000),
  });
  if (!schema.ok) throw new Error('Could not check Wix résumé field.');
  const { form } = await schema.json();
  if (!form?.fields?.some(field => field.target === 'resume' && field.pii && field.view?.fieldType === 'FILE_UPLOAD')) {
    throw new Error('Private Wix résumé field unavailable.');
  }
  const { originalName: filename, file } = application.resume;
  const mimeType = documentTypes[file.split('.').pop()];
  const { uploadUrl } = await wixPost('/form-submission-service/v4/submissions/media-upload-url', {
    formId, uploadTarget: 'resume', filename, mimeType,
  }, token, request);
  const destination = new URL(uploadUrl);
  if (destination.origin !== 'https://upload.wixmp.com') throw new Error('Unexpected document upload host.');
  destination.searchParams.set('filename', filename);
  const upload = await request(destination, {
    method: 'PUT', headers: { 'Content-Type': mimeType }, body: bytes, signal: AbortSignal.timeout(30000),
  });
  if (!upload.ok) throw new Error(`Document upload returned HTTP ${upload.status}`);
  const descriptor = (await upload.json()).file;
  if (!descriptor?.id || descriptor.private === false || descriptor.operationStatus === 'FAILED') {
    throw new Error('Wix did not accept the private document.');
  }
  const [first, ...rest] = application.name.split(/\s+/);
  return submitToWix({
    formId, submissions: {
      first_name: first, ...(rest.length > 0 && { last_name: rest.join(' ') }), email: application.email,
      message: [
        `Position: ${application.role}`, application.experience != null && `Years of experience: ${application.experience}`,
        `Application reference: ${application.applicationId}`,
      ].filter(Boolean).join('\n'),
      resume: [{ fileId: descriptor.id, displayName: filename, fileType: mimeType, ...(descriptor.url && { url: descriptor.url }) }],
    },
  }, request, token);
}
