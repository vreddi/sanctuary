import { HeadContent, Scripts, useRouterState } from '@tanstack/react-router';
import {
  Barbell,
  BowlFood,
  CoatHanger,
  House,
  type Icon,
  ListChecks,
  MagnifyingGlass,
} from '@phosphor-icons/react';
import { Dock } from '@sanctuary/react-dock';
import { TanStackRouterDevtoolsPanelInProd } from '@tanstack/react-router-devtools';
import { TanStackDevtools } from '@tanstack/react-devtools';
import { ClerkProvider, Show, useAuth } from '@clerk/tanstack-react-start';
import { ConvexReactClient } from 'convex/react';
import { ConvexProviderWithClerk } from 'convex/react-clerk';
import { microfrontends } from './microfrontends';
import { Versions } from './versions';

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL);

const appIcons: Record<(typeof microfrontends)[number]['name'], Icon> = {
  wardrobe: CoatHanger,
  fitness: Barbell,
  tasks: ListChecks,
  food: BowlFood,
};

const dockItems = [
  { href: '/', label: 'Home', icon: House },
  { href: '/search', label: 'Search', icon: MagnifyingGlass },
  ...microfrontends.map(({ name, label }) => ({
    href: `/${name}/`,
    label,
    icon: appIcons[name],
  })),
];

// A micro-frontend owns one dock item (its base URL); only the web app (base '/') has several routes in the dock.
function useDockCurrent() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const base = import.meta.env.BASE_URL;
  return base === '/' ? pathname : base;
}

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
      {/* Bottom padding keeps page content clear of the floating dock. */}
      <body className="pb-32">
        {/* The web app owns /sign-in and /sign-up for every app, so Clerk never falls back to its hosted pages. */}
        <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up">
          <Show when="signed-in">
            <Dock
              items={dockItems}
              current={useDockCurrent()}
              className="fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 mx-auto w-fit [view-transition-name:dock]"
            />
          </Show>
          <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
            {children}
          </ConvexProviderWithClerk>
        </ClerkProvider>
        {/* Ships to production too, hidden until Ctrl+Alt+D (the apps' vite.config keep it in the build). */}
        <TanStackDevtools
          config={{
            position: 'bottom-right',
            openHotkey: ['Control', 'Alt', 'D'],
            triggerHidden: true,
          }}
          plugins={[
            { name: 'Versions', render: <Versions />, defaultOpen: true },
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanelInProd />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  );
}
