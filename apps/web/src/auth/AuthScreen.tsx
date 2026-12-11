import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useState,
} from 'react';
import { useForm, useStore } from '@tanstack/react-form';
import { Link, useNavigate } from '@tanstack/react-router';
import {
  useAuth,
  useClerk,
  useSignIn,
  useSignUp,
  useUser,
} from '@clerk/tanstack-react-start';
import { AppleLogo, ArrowLeft, ArrowRight, Key } from '@phosphor-icons/react';
import { CODE_LENGTH, digits } from './code';
import { PASSWORD_MIN, emailProblem, passwordProblem } from './rules';
import { Scene } from './Scene';
import './auth.css';

type Mode = 'sign-in' | 'sign-up';
type Fields = { firstName: string; email: string; password: string };
const blank: Fields = { firstName: '', email: '', password: '' };

const surface =
  'rounded-[18px] border border-white bg-white/70 dark:border-white/10 dark:bg-white/6';
const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-char';
// -mb-32 cancels the body padding the shell reserves for the dock.
const page = '-mb-32 min-h-dvh font-soft text-char scheme-light-dark';

const copy = {
  'sign-in': {
    tagline: ['Your whole life,', 'one calm place.'],
    eyebrow: 'Welcome back',
    title: 'Step inside.',
    lead: 'Pick up right where you left off.',
    submit: 'Continue',
    hint: "We'll email you a 6-digit code. No password needed here.",
  },
  'sign-up': {
    tagline: ['Build it', 'block by block.'],
    eyebrow: 'New here',
    title: 'Break ground.',
    lead: 'A private place for what you own, do and eat.',
    submit: 'Create my sanctuary',
    hint: "We'll email you a 6-digit code to confirm it's you.",
  },
};

const methods = [
  { strategy: 'oauth_google', label: 'Continue with Google', Icon: GoogleMark },
  { strategy: 'oauth_apple', label: 'Continue with Apple', Icon: AppleMark },
  { strategy: 'passkey', label: 'Use a passkey', Icon: KeyMark },
] as const;

/** Clerk's "session is active" callback: go to /sign-in, which shows the arrival and then home. */
export function useArrive() {
  const navigate = useNavigate();
  return ({ decorateUrl }: { decorateUrl: (to: string) => string }) => {
    const url = decorateUrl('/sign-in');
    // Clerk may hand back an absolute URL (Safari cookie refresh), which needs a full page load.
    if (url.startsWith('http')) window.location.href = url;
    else void navigate({ to: '/sign-in' });
  };
}

/** The whole signed-out experience: sign in, create an account, enter the emailed code, arrive. */
export function AuthScreen({ mode }: { mode: Mode }) {
  const { isSignedIn } = useAuth();
  const clerk = useClerk();
  const signInHook = useSignIn();
  const signUpHook = useSignUp();
  const arrive = useArrive();
  // What was typed on each tab, kept here because the form itself is rebuilt when the tab changes.
  const [drafts, setDrafts] = useState<Record<Mode, Fields>>({
    'sign-in': blank,
    'sign-up': blank,
  });
  const [email, setEmail] = useState('');
  // Both hold the mode they belong to: this screen stays mounted when the mode changes.
  const [sentFor, setSentFor] = useState<Mode>();
  const [stuckFor, setStuckFor] = useState<Mode>();
  // The tab a sign-in request was last made from, so its error shows only there.
  const [signInFrom, setSignInFrom] = useState<Mode>();
  const [code, setCode] = useState('');

  const arrived = !!isSignedIn;
  const verifying = sentFor === mode;
  const stuck = stuckFor === mode;
  const creating = mode === 'sign-up';
  const { signIn } = signInHook;
  const { signUp } = signUpHook;
  const { errors } = creating ? signUpHook : signInHook;
  // Either flow can be the one at work: Google, Apple and passkeys go through the sign-in on both tabs.
  const busy = [signInHook, signUpHook].some(
    (hook) => hook.fetchStatus === 'fetching',
  );
  const text = copy[mode];
  const lastUsed = clerk.client?.lastAuthenticationStrategy;
  // One block stands from the start; each filled field places another.
  const placed = 1 + Object.values(drafts['sign-up']).filter(Boolean).length;
  const formError =
    [
      ...((creating && signUpHook.errors.global) || []),
      ...((signInFrom === mode && signInHook.errors.global) || []),
    ]
      // Closing the passkey sheet is a choice, not a problem to report.
      .find((e) => e.code !== 'passkey_retrieval_cancelled')?.message ??
    signUp.verifications.externalAccount.error?.message ??
    (stuck
      ? 'This account needs an extra step that this screen cannot do yet.'
      : undefined);

  async function start({ firstName, email: emailAddress, password }: Fields) {
    if (!creating) setSignInFrom(mode);
    if (creating) {
      const created = await signUp.password({
        emailAddress,
        password,
        firstName,
      });
      if (created.error) return;
    }
    const sent = await (creating
      ? signUp.verifications.sendEmailCode()
      : signIn.emailCode.sendCode({ emailAddress }));
    if (sent.error) return;
    // The address is recorded only with its code, so a failed attempt never renames where the pending code went.
    setCode('');
    setEmail(emailAddress);
    setSentFor(mode);
  }

  async function verify(value: string) {
    if (!creating) setSignInFrom(mode);
    setStuckFor(undefined);
    const flow = creating ? signUp : signIn;
    const { error } = creating
      ? await signUp.verifications.verifyEmailCode({ code: value })
      : await signIn.emailCode.verifyCode({ code: value });
    if (error) return;
    if (flow.status === 'complete') await flow.finalize({ navigate: arrive });
    else setStuckFor(mode);
  }

  async function passkey() {
    const { error } = await signIn.passkey({ flow: 'discoverable' });
    if (error) return;
    if (signIn.status === 'complete')
      await signIn.finalize({ navigate: arrive });
    else setStuckFor(mode);
  }

  function resend() {
    if (!creating) setSignInFrom(mode);
    setCode('');
    void (creating
      ? signUp.verifications.sendEmailCode()
      : signIn.emailCode.sendCode());
  }

  function restart() {
    void (creating ? signUp : signIn).reset();
    setSentFor(undefined);
    setCode('');
    setStuckFor(undefined);
  }

  return (
    <main
      className={`${page} grid bg-canvas ${arrived ? '' : 'lg:grid-cols-[57fr_43fr]'}`}
    >
      {/* The scene stays mounted from the first paint to the open door, so signing in never restarts it. */}
      <section className="relative m-3 flex min-h-64 flex-col overflow-hidden rounded-4xl border-[1.5px] border-white p-6 shadow-[0_24px_60px_-30px_rgb(60_50_35/0.35)] lg:p-10 dark:border-white/10">
        <Scene
          step={arrived ? 'arrive' : verifying ? 'verify' : mode}
          placed={creating ? placed : 4}
          className="absolute inset-0"
        />
        {arrived ? (
          <Arrival />
        ) : (
          <>
            <p className="relative flex items-center gap-2.5 text-xl font-semibold">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="size-7"
                aria-hidden
              >
                <rect width="24" height="24" rx="8" fill="var(--color-char)" />
                <path
                  d="M7.5 18.5V11a4.5 4.5 0 0 1 9 0v7.5"
                  stroke="var(--color-card)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="13.6" r="1.4" fill="var(--color-apricot)" />
              </svg>
              Sanctuary
            </p>
            <p className="relative mt-6 hidden text-[3.5rem] leading-[1.04] font-semibold tracking-[-0.03em] lg:block">
              {verifying ? 'One key' : text.tagline[0]}
              <br />
              <span className="text-mute">
                {verifying ? "and you're in." : text.tagline[1]}
              </span>
            </p>
            <p className="absolute bottom-10 left-10 hidden items-center gap-2.5 rounded-full border border-white bg-white/70 px-4.5 py-2.5 text-[15px] font-medium lg:flex dark:border-white/10 dark:bg-white/8">
              <span className="size-2 rounded-full bg-sage" />
              {verifying
                ? 'Door locked'
                : creating
                  ? `${placed} of 4 blocks placed`
                  : 'Your place is ready'}
            </p>
          </>
        )}
      </section>

      {!arrived && (
        <section className="flex flex-col gap-10 px-6 py-8 lg:px-16 lg:py-12">
          {verifying ? (
            <button
              type="button"
              onClick={restart}
              className={`${surface} ${focusRing} flex items-center gap-2.5 self-start rounded-full px-5 py-2.5 text-[15px] font-medium`}
            >
              <ArrowLeft weight="bold" aria-hidden />
              Use a different email
            </button>
          ) : (
            <nav
              aria-label="Account"
              className={`${surface} flex gap-1 self-start rounded-full p-1.25 text-[15px] font-medium`}
            >
              {(['sign-in', 'sign-up'] as const).map((to) => (
                <Link
                  key={to}
                  to={`/${to}`}
                  className={`${focusRing} rounded-full px-5.5 py-2.5 ${to === mode ? 'bg-char text-canvas' : 'text-mute'}`}
                  aria-current={to === mode ? 'page' : undefined}
                >
                  {to === 'sign-in' ? 'Sign in' : 'Create account'}
                </Link>
              ))}
            </nav>
          )}

          <div className="my-auto w-full max-w-120">
            <p className="font-medium text-mute">
              {verifying ? 'Check your email' : text.eyebrow}
            </p>
            <h1 className="mt-2 text-5xl font-semibold tracking-[-0.03em] lg:text-6xl">
              {verifying ? 'Enter your key.' : text.title}
            </h1>
            <p className="mt-3 mb-8 text-lg text-mute">
              {verifying ? (
                <>
                  We sent a 6-digit code to{' '}
                  <span className="font-medium text-char">{email}</span>
                </>
              ) : (
                text.lead
              )}
            </p>

            {verifying ? (
              <form
                className="grid gap-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  void verify(code);
                }}
              >
                <label className="group relative block">
                  <span className="sr-only">6-digit code</span>
                  {/* One real input over six drawn cells, so typing, paste and SMS/email autofill all just work. */}
                  <input
                    autoFocus
                    value={code}
                    onChange={(event) => {
                      const value = digits(event.target.value);
                      setCode(value);
                      // Only a newly completed code sends itself; a rejected one waits for an edit or for Unlock.
                      if (
                        value.length === CODE_LENGTH &&
                        value !== code &&
                        !busy
                      )
                        void verify(value);
                    }}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    aria-invalid={!!errors.fields.code}
                    className="absolute inset-0 size-full cursor-text opacity-0"
                  />
                  <span aria-hidden className="grid grid-cols-6 gap-2.5">
                    {Array.from({ length: CODE_LENGTH }, (_, i) => (
                      <span
                        key={i}
                        data-active={
                          i === Math.min(code.length, CODE_LENGTH - 1) ||
                          undefined
                        }
                        className={`${surface} grid h-20 place-items-center text-3xl font-semibold ring-char/10 group-focus-within:data-active:border-char group-focus-within:data-active:bg-white group-focus-within:data-active:ring-4 dark:group-focus-within:data-active:bg-white/12`}
                      >
                        {code[i]}
                      </span>
                    ))}
                  </span>
                </label>
                <Problem>{errors.fields.code?.message ?? formError}</Problem>
                <p className="flex justify-between text-[15px] text-mute">
                  Didn't get it?
                  <button
                    type="button"
                    onClick={resend}
                    disabled={busy}
                    className={`${focusRing} rounded font-medium text-char underline`}
                  >
                    Send a new code
                  </button>
                </p>
                <Submit disabled={busy || code.length < CODE_LENGTH}>
                  Unlock
                </Submit>
                <p className="text-[15px] text-mute">
                  Paste the whole code and it fills in and submits.
                </p>
              </form>
            ) : (
              <>
                <div className="grid gap-2.5">
                  {methods
                    // A passkey belongs to an account that exists, so it cannot create one.
                    .filter(
                      ({ strategy }) => !creating || strategy !== 'passkey',
                    )
                    .map(({ strategy, label, Icon }) => (
                      <button
                        key={strategy}
                        type="button"
                        disabled={busy}
                        // A Google or Apple account Clerk has not seen becomes a new account on the callback route.
                        onClick={() => {
                          setSignInFrom(mode);
                          void (strategy === 'passkey'
                            ? passkey()
                            : signIn.sso({
                                strategy,
                                redirectUrl: '/sign-in',
                                redirectCallbackUrl: '/sso-callback',
                              }));
                        }}
                        className={`${surface} ${focusRing} flex h-15 items-center gap-3.5 px-5 text-left text-[17px] font-medium transition hover:bg-white dark:hover:bg-white/12`}
                      >
                        <Icon />
                        <span className="flex-1">{label}</span>
                        {lastUsed === strategy && (
                          <span className="flex items-center gap-1.5 rounded-full bg-sage/25 px-3 py-1 text-[13px]">
                            <span className="size-1.75 rounded-full bg-sage" />
                            Last used
                          </span>
                        )}
                      </button>
                    ))}
                </div>
                <p className="my-6 flex items-center gap-4 text-[15px] text-mute before:h-px before:flex-1 before:bg-char/10 after:h-px after:flex-1 after:bg-char/10">
                  or
                </p>
                {/* Keyed by mode: each mode gets a fresh form, so one mode's errors never block the other. */}
                <StartForm
                  key={mode}
                  draft={drafts[mode]}
                  onDraft={(fields) =>
                    setDrafts((all) => ({ ...all, [mode]: fields }))
                  }
                  creating={creating}
                  busy={busy}
                  submit={text.submit}
                  hint={text.hint}
                  serverProblems={{
                    firstName: signUpHook.errors.fields.firstName?.message,
                    email: (creating
                      ? signUpHook.errors.fields.emailAddress
                      : signInHook.errors.fields.identifier
                    )?.message,
                    password: signUpHook.errors.fields.password?.message,
                  }}
                  onStart={start}
                >
                  <Problem>{formError}</Problem>
                </StartForm>
              </>
            )}
          </div>

          <p className="text-[15px] text-mute">
            {creating ? 'Already have one? ' : 'New here? '}
            <Link
              to={creating ? '/sign-in' : '/sign-up'}
              className={`${focusRing} rounded font-medium text-char underline`}
            >
              {creating ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </section>
      )}
    </main>
  );
}

/** The first step's form: an email to sign in, or a name, email and password to create an account. */
function StartForm({
  draft,
  onDraft,
  creating,
  busy,
  submit,
  hint,
  serverProblems,
  onStart,
  children,
}: {
  /** What this tab's form held when it was last on screen. */
  draft: Fields;
  onDraft: (fields: Fields) => void;
  creating: boolean;
  busy: boolean;
  submit: string;
  hint: string;
  /** What Clerk said about a field after the last attempt. */
  serverProblems: Partial<Fields>;
  onStart: (fields: Fields) => Promise<void>;
  children: ReactNode;
}) {
  const form = useForm({
    defaultValues: draft,
    listeners: { onChange: ({ formApi }) => onDraft(formApi.state.values) },
    // Lets a submit run with a known problem, so it checks every field and shows all of them at once. Invalid values still never reach onSubmit.
    canSubmitWhenInvalid: true,
    onSubmit: ({ value }) => onStart(value),
  });
  const attempted = useStore(
    form.store,
    (state) => state.submissionAttempts > 0,
  );
  // A field speaks up once it has been left or a submit was tried, never while it is first being typed.
  const problem = (meta: { isBlurred: boolean; errors: unknown[] }) =>
    meta.isBlurred || attempted
      ? (meta.errors[0] as string | undefined)
      : undefined;

  return (
    <form
      className="grid gap-4"
      // Our own messages replace the browser's validation bubbles.
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      {creating && (
        <form.Field name="firstName">
          {(field) => (
            <Field
              label="First name"
              autoComplete="given-name"
              value={field.state.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
              error={serverProblems.firstName}
            />
          )}
        </form.Field>
      )}
      <form.Field
        name="email"
        validators={{ onChange: ({ value }) => emailProblem(value) }}
      >
        {(field) => (
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={field.state.value}
            onChange={(event) => field.handleChange(event.target.value)}
            onBlur={field.handleBlur}
            error={problem(field.state.meta) ?? serverProblems.email}
          />
        )}
      </form.Field>
      {creating && (
        <form.Field
          name="password"
          validators={{ onChange: ({ value }) => passwordProblem(value) }}
        >
          {(field) => (
            <Field
              label="Password"
              type="password"
              autoComplete="new-password"
              required
              hint={`At least ${PASSWORD_MIN} characters.`}
              value={field.state.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
              error={problem(field.state.meta) ?? serverProblems.password}
            />
          )}
        </form.Field>
      )}
      {children}
      {/* Clerk mounts its bot check here when it decides to challenge a sign-up. */}
      {creating && <div id="clerk-captcha" />}
      <Submit disabled={busy}>{submit}</Submit>
      <p className="text-[15px] text-mute">{hint}</p>
    </form>
  );
}

/** The welcome that sits over the scene while the door opens, then hands over to home. */
function Arrival() {
  const { user } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    // shortcut: a fixed 2.4s welcome (the door opening), home runs the Convex user sync itself; wait on that sync here if home ever needs the row first.
    const timer = setTimeout(() => void navigate({ to: '/' }), 2400);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div
      className="relative grid justify-items-center pt-4 text-center"
      role="status"
    >
      {user?.imageUrl && (
        <img
          src={user.imageUrl}
          alt=""
          className="size-18 rounded-full border-[5px] border-white shadow-[0_16px_32px_-14px_rgb(60_50_35/0.4)]"
        />
      )}
      <p className="mt-4 flex items-center gap-2 rounded-full bg-sage/25 px-3.5 py-1.5 text-sm font-medium">
        <span className="size-2 rounded-full bg-sage" />
        Signed in
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em] lg:text-6xl">
        Welcome home{user?.firstName ? `, ${user.firstName}` : ''}.
      </h1>
      <p className="mt-3 flex items-center gap-3.5 text-mute">
        Opening your sanctuary
        <span className="h-1.5 w-40 overflow-hidden rounded-full bg-char/10">
          <span className="auth-progress block h-full origin-left rounded-full bg-apricot" />
        </span>
      </p>
    </div>
  );
}

function Field({
  label,
  hint,
  error,
  ...props
}: ComponentProps<'input'> & { label: string; hint?: string; error?: string }) {
  const id = useId();
  const note = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-[15px] font-medium text-mute">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={note}
        className={`${surface} h-15 px-5 text-[17px] outline-none focus:border-char focus:bg-white focus:ring-4 focus:ring-char/10 aria-invalid:border-red-700 dark:focus:bg-white/12 dark:aria-invalid:border-red-400`}
        {...props}
      />
      <Problem id={`${id}-error`}>{error}</Problem>
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-mute">
          {hint}
        </p>
      )}
    </div>
  );
}

function Problem({ children, ...props }: ComponentProps<'p'>) {
  return children ? (
    <p
      role="alert"
      className="text-sm text-red-700 dark:text-red-400"
      {...props}
    >
      {children}
    </p>
  ) : null;
}

function Submit({ children, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="submit"
      className={`${focusRing} mt-1 flex h-15 items-center justify-center gap-3 rounded-[18px] bg-char text-lg font-medium text-canvas shadow-[0_18px_36px_-18px_rgb(27_26_25/0.55)] transition hover:bg-char/90 disabled:opacity-50`}
      {...props}
    >
      {children}
      <ArrowRight weight="bold" aria-hidden />
    </button>
  );
}

function AppleMark() {
  return <AppleLogo weight="fill" className="size-5" aria-hidden />;
}

function KeyMark() {
  return <Key weight="fill" className="size-5 text-apricot" aria-hidden />;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 18 18" className="size-5" aria-hidden>
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}
