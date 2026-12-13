import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

// Serves `<base>version.json` with the app's package.json version, in dev and as a built asset, so the
// Versions devtools panel can ask each deployed app which version it runs.
export function appVersion(): Plugin {
  let base = '/';
  let json = '';
  return {
    name: 'sanctuary:app-version',
    configResolved(config) {
      base = config.base;
      const { version } = JSON.parse(
        readFileSync(join(config.root, 'package.json'), 'utf8'),
      );
      json = JSON.stringify({ version });
    },
    configureServer(server) {
      server.middlewares.use(`${base}version.json`, (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(json);
      });
    },
    generateBundle() {
      if (this.environment.name === 'client')
        this.emitFile({
          type: 'asset',
          fileName: 'version.json',
          source: json,
        });
    },
  };
}
