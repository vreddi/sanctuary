import { HeadContent, Scripts } from '@tanstack/react-router';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { TanStackDevtools } from '@tanstack/react-devtools';
import { ClerkProvider, useAuth } from '@clerk/tanstack-react-start';
import { ConvexReactClient } from 'convex/react';
import { ConvexProviderWithClerk } from 'convex/react-clerk';
import { microfrontends } from './microfrontends';

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL);

// Root route `head` shared by every app; each app passes its own title and stylesheet URL.
export function shellHead(title: string, stylesheet: string) {
  return {
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title },
    ],
    links: [{ rel: 'stylesheet', href: stylesheet }],
  };
}

// Root route `shellComponent`: the HTML document plus Clerk and Convex providers.
export function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {/* Plain <a>: each app is a separate router, so crossing apps is a full page load. */}
        <nav aria-label="Apps" className="flex gap-4 px-8 py-4 text-sm">
          <a href="/">Home</a>
          {microfrontends.map(({ name, label }) => (
            <a key={name} href={`/${name}/`}>
              {label}
            </a>
          ))}
        </nav>
        <ClerkProvider>
          <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
            {children}
          </ConvexProviderWithClerk>
        </ClerkProvider>
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  );
}
