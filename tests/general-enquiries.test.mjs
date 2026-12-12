import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWebsiteServer } from '../server/index.js';

test('general enquiries are validated and only confirmed after storage', async (t) => {
  let saved;
  const server = createWebsiteServer({ saveEnquiry: async (values) => { saved = values; } });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const url = `http://127.0.0.1:${server.address().port}/api/general-enquiries`;
  const post = (body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = { name: 'Test User', email: 'test@example.com', phone: '', subject: 'Question', message: 'Hello' };
  assert.equal((await post(data)).status, 201);
  assert.deepEqual(saved, ['Test User', 'test@example.com', null, 'Question', 'Hello']);
  assert.equal((await post({ ...data, email: 'invalid' })).status, 400);
  assert.equal((await fetch(url)).status, 405);
});

test('storage failure does not report success', async (t) => {
  const server = createWebsiteServer({ saveEnquiry: async () => { throw new Error('unavailable'); } });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/general-enquiries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Test', email: 'test@example.com', phone: '', subject: 'Question', message: 'Hello' }) });
  assert.equal(response.status, 500);
});
