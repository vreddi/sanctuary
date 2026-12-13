# Sanctuary web

TanStack Start + Clerk (auth) + Convex (database, and later the agent backend). Deployed on Cloudflare Workers.

## First-time setup

1. `cp .env.example .env.local` and fill in the Clerk keys (Clerk dashboard → API keys).
2. In the Clerk dashboard, activate the **Convex integration** and copy the **Frontend API URL**.
3. `pnpm exec convex dev --once` (from `apps/web`) — log in / pick a project on first run; it writes `CONVEX_DEPLOYMENT` and `VITE_CONVEX_URL` to `.env.local`.
4. Give each micro-frontend the same env (from `apps/web`): `for a in wardrobe fitness tasks food; do cp .env.local ../web-$a/.env.local; done`.
5. `pnpm nx dev @sanctuary/web` — runs `convex dev` alongside Vite on port 3000. It also starts the micro-frontends (`apps/web-wardrobe`, `web-fitness`, `web-tasks`, `web-food`) and sideloads them through the Vite proxy at http://localhost:3000/wardrobe/ etc. The list lives in `packages/web-shell/src/microfrontends.ts`.
6. `pnpm exec convex env set CLERK_JWT_ISSUER_DOMAIN <Frontend API URL>` (from `apps/web`).
7. Clerk dashboard → Webhooks → Add Endpoint: `https://<deployment>.convex.site/clerk-users-webhook`, events `user.created`, `user.updated`, `user.deleted`. Then `pnpm exec convex env set CLERK_WEBHOOK_SIGNING_SECRET <whsec_...>`.

Convex functions live in `convex/`; commit `convex/_generated`. Users sync into the Convex `users` table on sign-in (`users.store`) and via the Clerk webhook (`convex/http.ts`).

## Deploying (Cloudflare Workers)

The full picture, with diagrams, is in [docs/setup/deployment.md](../../docs/setup/deployment.md) and [docs/setup/systems.md](../../docs/setup/systems.md).

Every push to `main` that passes CI runs the `deploy` job in `.github/workflows/ci.yml`. It runs `nx affected -t deploy`, which builds each affected app with Nitro's `cloudflare_module` preset and runs `wrangler deploy`. `apps/web`'s deploy runs `convex deploy` first. Each app is its own Worker (`sanctuary-web`, `sanctuary-web-food`, …, named in its `wrangler.json`). The `sanctuary-web` Worker forwards `/food/*` etc. to the other Workers over service bindings (`src/microfrontends.server.ts`), the production twin of the dev proxy.

- GitHub repository secrets: `CLOUDFLARE_API_TOKEN` (the "Edit Cloudflare Workers" template), `CLOUDFLARE_ACCOUNT_ID`, `CONVEX_DEPLOY_KEY` (Convex dashboard → production deploy key), `CLERK_SECRET_KEY` (production instance; uploaded to every Worker on deploy).
- Also repository secrets: `VITE_CLERK_PUBLISHABLE_KEY` (production instance) and `VITE_CONVEX_URL` (the production `.convex.cloud` URL; the micro-frontends build with it).
- First deploy: Actions → CI → Run workflow on `main`. A manual run deploys every app; pushes deploy only the affected ones.
- On the Convex production deployment, set `CLERK_JWT_ISSUER_DOMAIN` to the production Clerk Frontend API URL, and add a production Clerk webhook endpoint pointing at the prod `.convex.site` URL with its own `CLERK_WEBHOOK_SIGNING_SECRET`.
- Add the Worker's URL (or a custom domain added to the `sanctuary-web` Worker) to the production Clerk instance's allowed origins.

# Getting Started

To run this application:

```bash
pnpm install
pnpm dev
```

# Building For Production

To build this application for production:

```bash
pnpm build
```

## Styling

This project uses [Tailwind CSS](https://tailwindcss.com/) for styling.

### Removing Tailwind CSS

If you prefer not to use Tailwind CSS:

1. Remove the demo pages in `src/routes/demo/`
2. Replace the Tailwind import in `src/styles.css` with your own styles
3. Remove `tailwindcss()` from the plugins array in `vite.config.ts`
4. Remove `@tailwindcss/vite` and `tailwindcss` from `package.json`

## Routing

This project uses [TanStack Router](https://tanstack.com/router) with file-based routing. Routes are managed as files in `src/routes`.

### Adding A Route

To add a new route to your application just add a new file in the `./src/routes` directory.

TanStack will automatically generate the content of the route file for you.

Now that you have two routes you can use a `Link` component to navigate between them.

### Adding Links

To use SPA (Single Page Application) navigation you will need to import the `Link` component from `@tanstack/react-router`.

```tsx
import { Link } from '@tanstack/react-router';
```

Then anywhere in your JSX you can use it like so:

```tsx
<Link to="/about">About</Link>
```

This will create a link that will navigate to the `/about` route.

More information on the `Link` component can be found in the [Link documentation](https://tanstack.com/router/v1/docs/framework/react/api/router/linkComponent).

### Using A Layout

In the File Based Routing setup the layout is located in `src/routes/__root.tsx`. Anything you add to the root route will appear in all the routes. The route content will appear in the JSX where you render `{children}` in the `shellComponent`.

Here is an example layout that includes a header:

```tsx
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'My App' },
    ],
  }),
  shellComponent: ({ children }) => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <header>
          <nav>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
          </nav>
        </header>
        {children}
        <Scripts />
      </body>
    </html>
  ),
});
```

More information on layouts can be found in the [Layouts documentation](https://tanstack.com/router/latest/docs/framework/react/guide/routing-concepts#layouts).

## Server Functions

TanStack Start provides server functions that allow you to write server-side code that seamlessly integrates with your client components.

```tsx
import { createServerFn } from '@tanstack/react-start';

const getServerTime = createServerFn({
  method: 'GET',
}).handler(async () => {
  return new Date().toISOString();
});

// Use in a component
function MyComponent() {
  const [time, setTime] = useState('');

  useEffect(() => {
    getServerTime().then(setTime);
  }, []);

  return <div>Server time: {time}</div>;
}
```

## API Routes

You can create API routes by using the `server` property in your route definitions:

```tsx
import { createFileRoute } from '@tanstack/react-router';
import { json } from '@tanstack/react-start';

export const Route = createFileRoute('/api/hello')({
  server: {
    handlers: {
      GET: () => json({ message: 'Hello, World!' }),
    },
  },
});
```

## Data Fetching

There are multiple ways to fetch data in your application. You can use TanStack Query to fetch data from a server. But you can also use the `loader` functionality built into TanStack Router to load the data for a route before it's rendered.

For example:

```tsx
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/people')({
  loader: async () => {
    const response = await fetch('https://swapi.dev/api/people');
    return response.json();
  },
  component: PeopleComponent,
});

function PeopleComponent() {
  const data = Route.useLoaderData();
  return (
    <ul>
      {data.results.map((person) => (
        <li key={person.name}>{person.name}</li>
      ))}
    </ul>
  );
}
```

Loaders simplify your data fetching logic dramatically. Check out more information in the [Loader documentation](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading#loader-parameters).

# Learn More

You can learn more about all of the offerings from TanStack in the [TanStack documentation](https://tanstack.com).

For TanStack Start specific documentation, visit [TanStack Start](https://tanstack.com/start).
