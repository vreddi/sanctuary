import { defineHandler } from 'nitro/h3';
import { microfrontends } from '@sanctuary/web-shell/microfrontends';

// Production twin of the dev proxy in vite.config.ts: hands /<name>/* to that app's Worker over the service binding
// named <NAME> in wrangler.json. Registered for Cloudflare builds only, so dev never reaches it.
export default defineHandler((event) => {
  const { pathname } = event.url;
  const app = microfrontends.find(
    ({ name }) => pathname === `/${name}` || pathname.startsWith(`/${name}/`),
  );
  if (!app) return;
  const env = event.req.runtime?.cloudflare?.env as Record<
    string,
    { fetch: typeof fetch }
  >;
  return env[app.name.toUpperCase()].fetch(event.req);
});
