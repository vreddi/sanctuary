import { createFileRoute, useLocation } from '@tanstack/react-router';
import { AuthScreen } from '../auth/AuthScreen';

// One screen behind both /sign-in and /sign-up, so switching between them keeps the 3D scene and what was typed.
export const Route = createFileRoute('/_auth')({ component: Auth });

function Auth() {
  const creating = useLocation({
    select: (location) => location.pathname.startsWith('/sign-up'),
  });
  return <AuthScreen mode={creating ? 'sign-up' : 'sign-in'} />;
}
