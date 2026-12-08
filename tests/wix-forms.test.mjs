import test from 'node:test';
import assert from 'node:assert/strict';
import { enquirySubmission, submitToWix } from '../src/utils/wixForms.js';
import { submitWixApplication } from '../server/wixApplications.js';

test('enquiries target separate forms and preserve the submitted details', async () => {
  const general = enquirySubmission('general', Object.entries({
    name: 'Anu', email: 'test@example.invalid', subject: 'Stock', message: 'Frozen peas?', phone: '',
  }));
  const distributor = enquirySubmission('distributor', Object.entries({
    firm: 'Example firm', email: 'test@example.invalid', location: 'Kochi', business: 'Retailer',
    capacity: '2 tons', fleet: 'One van', message: 'Please contact me',
  }));
  assert.notEqual(general.formId, distributor.formId);
  assert.deepEqual(general.submissions, { first_name: 'Anu', email: 'test@example.invalid', message: 'Subject: Stock\n\nFrozen peas?' });
  assert.match(distributor.submissions.tell_us_what_you_need_help_with, /Example firm[\s\S]*Kochi[\s\S]*Retailer[\s\S]*2 tons[\s\S]*One van[\s\S]*Please contact me/);
  for (const status of ['PENDING', 'CONFIRMED']) {
    const request = async (url, options) => {
      if (url.endsWith('/token')) return Response.json({ access_token: 'visitor' });
      assert.equal(options.headers.Authorization, 'visitor');
      assert.deepEqual(JSON.parse(options.body), { submission: general });
      return Response.json({ submission: { id: 'receipt', formId: general.formId, status } });
    };
    if (status === 'PENDING') await assert.rejects(submitToWix(general, request));
    else assert.equal(await submitToWix(general, request), 'receipt');
  }
});

test('career submissions use a private upload target, binary document, and attached Wix file ID', async () => {
  const application = {
    name: 'Anu', email: 'test@example.invalid', role: 'Sales', experience: 0, applicationId: 'private-reference',
    resume: { file: 'resume.docx', originalName: 'My resume.docx' },
  };
  const bytes = Buffer.from('test contents');
  let privateField = false;
  const calls = [];
  const request = async (url, options) => {
    const path = new URL(url).pathname;
    calls.push(path);
    if (path === '/oauth2/token') return Response.json({ access_token: 'visitor' });
    if (path.includes('form-schema-service')) return Response.json({ form: { fields: [{ target: 'resume', pii: privateField, view: { fieldType: 'FILE_UPLOAD' } }] } });
    if (path.endsWith('/media-upload-url')) {
      assert.equal(JSON.parse(options.body).uploadTarget, 'resume');
      return Response.json({ uploadUrl: 'https://upload.wixmp.com/upload/test' });
    }
    if (path === '/upload/test') {
      assert.equal(options.method, 'PUT');
      assert.equal(options.headers.Authorization, undefined);
      assert.deepEqual(options.body, bytes);
      return Response.json({ file: { id: 'document', private: true } });
    }
    assert.equal(options.headers.Authorization, 'visitor');
    const { submission } = JSON.parse(options.body);
    assert.match(submission.submissions.message, /Years of experience: 0/);
    assert.equal(submission.submissions.resume[0].fileId, 'document');
    return Response.json({ submission: { formId: submission.formId, id: 'receipt', status: 'CONFIRMED' } });
  };
  await assert.rejects(submitWixApplication(application, bytes, request), /Private Wix/);
  assert.equal(calls.length, 2);
  privateField = true;
  assert.equal(await submitWixApplication(application, bytes, request), 'receipt');
});
