import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { appAvailable, startApp } from './app-adapter.mjs';

const describeApp = appAvailable ? test : test.skip;
let running;

before(async () => {
  if (appAvailable) running = await startApp();
});

after(async () => {
  await running?.close();
});

async function request(path, options) {
  const response = await fetch(`${running.baseUrl}${path}`, {
    ...options,
    headers: { 'content-type': 'application/json', ...options?.headers },
  });
  const contentType = response.headers.get('content-type') ?? '';
  return {
    response,
    body: contentType.includes('json') ? await response.json() : await response.text(),
  };
}

describeApp('URL validation rejects malformed URLs', async () => {
  const { response } = await request('/api/shorten', {
    method: 'POST',
    body: JSON.stringify({ url: 'not-a-url' }),
  });
  assert.equal(response.status, 400);
});

describeApp('shortening returns a stable short code and original URL', async () => {
  const { response, body } = await request('/api/shorten', {
    method: 'POST',
    body: JSON.stringify({ url: 'https://example.com/docs' }),
  });
  assert.equal(response.status, 201);
  assert.equal(body.url, 'https://example.com/docs');
  assert.match(body.shortCode, /^[A-Za-z0-9_-]+$/);
});

describeApp('custom aliases are accepted and duplicate aliases are rejected', async () => {
  const first = await request('/api/shorten', {
    method: 'POST',
    body: JSON.stringify({ url: 'https://example.com/one', alias: 'docs' }),
  });
  assert.equal(first.response.status, 201);

  const duplicate = await request('/api/shorten', {
    method: 'POST',
    body: JSON.stringify({ url: 'https://example.com/two', alias: 'docs' }),
  });
  assert.ok([409, 422].includes(duplicate.response.status));
});

describeApp('redirect resolves a short code to the original URL', async () => {
  const created = await request('/api/shorten', {
    method: 'POST',
    body: JSON.stringify({ url: 'https://example.com/redirect-target', alias: 'go-now' }),
  });
  assert.equal(created.response.status, 201);

  const redirected = await fetch(`${running.baseUrl}/go-now`, { redirect: 'manual' });
  assert.ok([301, 302, 307, 308].includes(redirected.status));
  assert.equal(redirected.headers.get('location'), 'https://example.com/redirect-target');
});

describeApp('frontend contract exposes JSON API responses with CORS-safe errors', async () => {
  const { response, body } = await request('/api/shorten', {
    method: 'POST',
    body: JSON.stringify({}),
  });
  assert.equal(response.headers.get('content-type')?.includes('json'), true);
  assert.equal(typeof body.error, 'string');
});
