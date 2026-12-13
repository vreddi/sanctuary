import assert from 'node:assert/strict';
import { test } from 'node:test';
import handler from './microfrontends.server.ts';

// Stub service bindings that record what they were handed.
const call = (path: string) => {
  const forwarded: Request[] = [];
  const bind = { fetch: (req: Request) => (forwarded.push(req), 'forwarded') };
  const req = Object.assign(new Request(`https://sanctuary.test${path}`), {
    runtime: { cloudflare: { env: { WARDROBE: bind, FOOD: bind } } },
  });
  const result = (handler as (event: unknown) => unknown)({
    url: new URL(req.url),
    req,
  });
  return { result, forwarded, req };
};

test('forwards a micro-frontend path, and its root, with the original request', () => {
  for (const path of ['/food', '/food/', '/food/assets/x.js?v=1']) {
    const { result, forwarded, req } = call(path);
    assert.equal(result, 'forwarded');
    assert.deepEqual(forwarded, [req]);
  }
});

test('lets other paths fall through to the web app', () => {
  for (const path of ['/', '/wardrobex', '/foods/', '/sign-in']) {
    const { result, forwarded } = call(path);
    assert.equal(result, undefined);
    assert.equal(forwarded.length, 0);
  }
});
