import { defineConfig, type Plugin } from 'vite';
import { devtools } from '@tanstack/devtools-vite';

import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import { nitro } from 'nitro/vite';

import viteReact from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { microfrontends } from '@sanctuary/web-shell/microfrontends';
import { appVersion } from '@sanctuary/web-shell/vite';

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  server: {
    // Dev-only sideloading: serves each micro-frontend on this origin, as production rewrites will.
    proxy: Object.fromEntries(
      microfrontends.map(({ name, port }) => [
        `^/${name}(/|\\?|$)`,
        { target: `http://localhost:${port}`, ws: true },
      ]),
    ),
  },
  plugins: [
    proxyFirst(),
    // Kept in production builds: Ctrl+Alt+D opens them on the live site (RootDocument).
    devtools({ removeDevtoolsOnBuild: false }),
    appVersion(),
    tailwindcss(),
    tanstackStart(),
    nitro({
      handlers: [
        {
          route: '/**',
          middleware: true,
          handler: './src/microfrontends.server.ts',
          env: 'cloudflare-module',
        },
      ],
    }),
    viteReact(),
  ],
});

// Start answers every request from middleware it adds ahead of Vite's `server.proxy`, so move the proxy to the front.
// shortcut: finds the proxy by Vite's internal function name; throws if a Vite upgrade renames it.
function proxyFirst(): Plugin {
  return {
    name: 'sanctuary:proxy-first',
    apply: 'serve',
    configureServer(server) {
      return () => {
        const { stack } = server.middlewares;
        const i = stack.findIndex(
          (layer) =>
            (layer.handle as () => void).name === 'viteProxyMiddleware',
        );
        if (i < 0)
          throw new Error('proxyFirst: Vite proxy middleware not found');
        stack.unshift(...stack.splice(i, 1));
      };
    },
  };
}

export default config;
