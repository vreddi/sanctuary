import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { microfrontends } from '@sanctuary/web-shell/microfrontends';

// The dev proxy (vite.config.ts) and the shell nav trust this list, so each app must serve its path on its port.
for (const { name, port } of microfrontends) {
  test(`web-${name} serves /${name}/ on port ${port}`, () => {
    const config = readFileSync(
      new URL(`../../web-${name}/vite.config.ts`, import.meta.url),
      'utf8',
    );
    assert.match(config, new RegExp(`base: '/${name}/'`));
    assert.match(config, new RegExp(`port: ${port}, strictPort: true`));
  });
}

// In production the web Worker forwards /<name>/* over the <NAME> service binding (microfrontends.server.ts).
test('web binds every micro-frontend Worker', () => {
  const read = (path: string) =>
    JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
  assert.deepEqual(
    read('../wrangler.json').services,
    microfrontends.map(({ name }) => ({
      binding: name.toUpperCase(),
      service: read(`../../web-${name}/wrangler.json`).name,
    })),
  );
});
