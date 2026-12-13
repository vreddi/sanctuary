import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchVersion } from './fetch-version.ts';

const answer = (respond: (url: string) => Promise<Response>) => {
  globalThis.fetch = (url) => respond(String(url));
};

test('reads the version from <base>version.json', async () => {
  let asked = '';
  answer(async (url) => {
    asked = url;
    return Response.json({ version: '1.2.3' });
  });
  assert.equal(await fetchVersion('/food/'), '1.2.3');
  assert.equal(asked, '/food/version.json');
});

test('reports unreachable instead of failing', async () => {
  for (const respond of [
    async () => new Response('Service Unavailable', { status: 503 }),
    async () => new Response('<html>'),
    async () => Response.json({}),
    () => Promise.reject(new TypeError('Failed to fetch')),
  ]) {
    answer(respond);
    assert.equal(await fetchVersion('/food/'), 'unreachable');
  }
});
