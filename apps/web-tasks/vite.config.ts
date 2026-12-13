import { defineConfig } from 'vite';
import { devtools } from '@tanstack/devtools-vite';

import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import { nitro } from 'nitro/vite';

import viteReact from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { appVersion } from '@sanctuary/web-shell/vite';

const config = defineConfig({
  // Mounts the app at /tasks: Start derives the router basepath and the server function URL (/tasks/_serverFn) from this.
  base: '/tasks/',
  resolve: { tsconfigPaths: true },
  server: { port: 3003, strictPort: true },
  plugins: [
    // Kept in production builds: Ctrl+Alt+D opens them on the live site (RootDocument).
    devtools({ removeDevtoolsOnBuild: false }),
    appVersion(),
    tailwindcss(),
    tanstackStart(),
    nitro(),
    viteReact(),
  ],
});

export default config;
