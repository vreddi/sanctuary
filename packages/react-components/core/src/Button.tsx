import type { ComponentProps } from 'react';
import { cx } from './cx';

const variants = {
  primary: 'bg-(--accent) text-ink-950 hover:brightness-110',
  ghost: 'text-ink-100 ring-1 ring-ink-700 hover:bg-ink-800',
};

export type ButtonProps = ComponentProps<'button'> & {
  variant?: keyof typeof variants;
};

export function Button({
  variant = 'primary',
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex h-10 items-center justify-center gap-2 rounded-sm px-4 font-mono text-xs font-semibold tracking-widest uppercase transition',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent) disabled:pointer-events-none disabled:opacity-40',
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
