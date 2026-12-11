// What the form checks before anything is sent. Clerk checks again on its side and has the last word.

// shortcut: Clerk does not tell a custom form its password rule, so this copies the dashboard setting; change both together.
export const PASSWORD_MIN = 15;

/** The problem with an email as typed, if any. Only the shape: Clerk decides whether the address is real. */
export const emailProblem = (email: string) =>
  /^\S+@\S+\.\S+$/.test(email.trim())
    ? undefined
    : 'Enter an email address, like you@example.com.';

/** The problem with a new password, if any. */
export const passwordProblem = (password: string) =>
  password.length >= PASSWORD_MIN
    ? undefined
    : `Use at least ${PASSWORD_MIN} characters.`;
