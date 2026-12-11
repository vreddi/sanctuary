import { useEffect } from 'react';
import { createFileRoute, redirect } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { UserButton, useAuth } from '@clerk/tanstack-react-start';
import { auth } from '@clerk/tanstack-react-start/server';
import { useConvexAuth, useMutation, useQuery } from 'convex/react';
import { Card, Stat, StatBar } from '@sanctuary/react-core';
import { api } from '../../convex/_generated/api';

const requireUser = createServerFn().handler(async () => {
  if (!(await auth()).isAuthenticated) throw redirect({ to: '/sign-in' });
});

export const Route = createFileRoute('/')({
  beforeLoad: () => requireUser(),
  component: Home,
});

function Home() {
  return (
    <main className="mx-auto grid max-w-5xl gap-6 p-8">
      <header className="flex items-end justify-between">
        <h1 className="text-4xl font-semibold">Character</h1>
        <div className="flex items-center gap-4">
          <Stat label="Level" value={12} />
          <UserButton />
        </div>
      </header>
      <ConvexUserStatus />
      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Health" domain="health">
          <StatBar label="Sleep" value={7} max={8} domain="health" />
        </Card>
        <Card title="Fitness" domain="fitness">
          <StatBar label="Workouts" value={3} max={5} domain="fitness" />
        </Card>
      </div>
    </main>
  );
}

// Syncs the signed-in Clerk user into Convex and shows what Convex sees.
function ConvexUserStatus() {
  const { userId } = useAuth();
  const { isLoading, isAuthenticated } = useConvexAuth();
  const storeUser = useMutation(api.users.store);
  const user = useQuery(api.users.current);

  useEffect(() => {
    if (isAuthenticated) void storeUser();
  }, [isAuthenticated, userId, storeUser]);

  if (!userId) return null;
  if (isLoading) return <p className="text-sm">Convex: connecting…</p>;
  if (!isAuthenticated) {
    return (
      <p className="text-sm text-red-600" role="alert">
        Convex: not authenticated. Check the Clerk Convex integration and
        CLERK_JWT_ISSUER_DOMAIN.
      </p>
    );
  }
  return (
    <p className="text-sm">
      Convex user:{' '}
      {user
        ? `${user._id} · ${user.clerkId}${user.email ? ` · ${user.email}` : ''}`
        : 'syncing…'}
    </p>
  );
}
