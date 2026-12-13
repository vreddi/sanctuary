// The light, soft look first used by sign-in (apps/web/src/auth): frosted cards on the greige canvas.
export const surface =
  'rounded-[18px] border border-white bg-white/70 dark:border-white/10 dark:bg-white/6';
export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-char';
// A soft red edge on a field marked aria-invalid.
export const invalidEdge =
  'aria-invalid:border-red-400 aria-invalid:ring-4 aria-invalid:ring-red-400/25 dark:aria-invalid:border-red-400';
export const control = `${surface} ${focusRing} ${invalidEdge} h-12 w-full px-4 text-base font-normal`;
