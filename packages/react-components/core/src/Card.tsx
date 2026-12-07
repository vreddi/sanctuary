import type { ComponentProps, ReactNode } from 'react';
import { cx } from './cx';
import { type Domain, domainAccent } from './domain';

export type CardProps = Omit<ComponentProps<'section'>, 'title'> & {
  domain?: Domain;
  title?: ReactNode;
};

export function Card({
  domain,
  title,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <section
      className={cx(
        'relative overflow-hidden rounded-md bg-ink-900 p-5 ring-1 ring-ink-800',
        domain && domainAccent[domain],
        className,
      )}
      {...props}
    >
      {domain && (
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-0.5 bg-(--accent)"
        />
      )}
      {title && (
        <h2 className="mb-4 font-mono text-xs tracking-[0.2em] text-ink-400 uppercase">
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}
