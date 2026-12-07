import type { ReactNode } from 'react';
import { cx } from './cx';
import { type Domain, domainAccent } from './domain';

export type StatProps = {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  domain?: Domain;
  className?: string;
};

export function Stat({ label, value, unit, domain, className }: StatProps) {
  return (
    <div
      className={cx('grid gap-1', domain && domainAccent[domain], className)}
    >
      <span className="font-mono text-xs tracking-widest text-ink-400 uppercase">
        {label}
      </span>
      <span className="text-4xl font-semibold tabular-nums text-(--accent)">
        {value}
        {unit && (
          <span className="ml-1 text-base font-normal text-ink-400">
            {unit}
          </span>
        )}
      </span>
    </div>
  );
}
