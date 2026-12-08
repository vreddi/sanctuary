import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { microfrontends } from '@sanctuary/web-shell/microfrontends';

// The dev proxy (vite.config.ts) and the shell nav trust this list, so each app must serve its path on its port.
for (const { name, port } of microfrontends) {
  test(`web-${name} serves /${name}/ on port ${port}`, () => {
    const app = new URL(`../../web-${name}/`, import.meta.url);
    const { scripts } = JSON.parse(
      readFileSync(new URL('package.json', app), 'utf8'),
    );
    assert.match(scripts.dev, new RegExp(`--port ${port}\\b`));
    assert.match(scripts.dev, /--strictPort/);
    assert.match(
      readFileSync(new URL('vite.config.ts', app), 'utf8'),
      new RegExp(`base: '/${name}/'`),
    );
  });
}
