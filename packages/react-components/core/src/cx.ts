// shortcut: plain join, no tailwind-merge, so a className override only wins if it does not clash with a base class; add tailwind-merge when overrides start fighting.
export const cx = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(' ');
