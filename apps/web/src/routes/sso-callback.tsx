import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { HandleSSOCallback } from '@clerk/tanstack-react-start';
import { useArrive } from '../auth/AuthScreen';

// Where Google and Apple send the browser back to. Clerk's handler finishes the sign-in (or turns it into a sign-up).
export const Route = createFileRoute('/sso-callback')({
  component: SsoCallback,
});

function SsoCallback() {
  const navigate = useNavigate();
  return (
    <main className="-mb-32 min-h-dvh bg-canvas">
      <HandleSSOCallback
        navigateToApp={useArrive()}
        navigateToSignIn={() => void navigate({ to: '/sign-in' })}
        navigateToSignUp={() => void navigate({ to: '/sign-up' })}
      />
    </main>
  );
}
