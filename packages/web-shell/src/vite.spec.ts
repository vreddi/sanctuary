import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { appVersion } from './vite.ts';

// Hooks called the way Vite calls them, with only the fields the plugin reads.
const plugin = appVersion() as unknown as Record<
  string,
  (...args: unknown[]) => void
>;
const root = fileURLToPath(new URL('..', import.meta.url));
const { version } = (
  await import('../package.json', { with: { type: 'json' } })
).default;
plugin.configResolved({ base: '/food/', root });

test('serves <base>version.json in dev', () => {
  let route = '';
  let body = '';
  plugin.configureServer({
    middlewares: {
      use: (path: string, handle: (req: unknown, res: unknown) => void) => {
        route = path;
        handle({}, { setHeader() {}, end: (b: string) => (body = b) });
      },
    },
  });
  assert.equal(route, '/food/version.json');
  assert.deepEqual(JSON.parse(body), { version });
});

test('emits version.json into the client build only', () => {
  const emitted: unknown[] = [];
  for (const name of ['client', 'ssr'])
    plugin.generateBundle.call({
      environment: { name },
      emitFile: (f: unknown) => emitted.push(f),
    });
  assert.deepEqual(emitted, [
    {
      type: 'asset',
      fileName: 'version.json',
      source: JSON.stringify({ version }),
    },
  ]);
});
