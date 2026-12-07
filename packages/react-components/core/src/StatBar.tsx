import { cx } from './cx';
import { type Domain, domainAccent } from './domain';

export type StatBarProps = {
  label: string;
  value: number;
  max?: number;
  domain?: Domain;
  className?: string;
};

export function StatBar({
  label,
  value,
  max = 100,
  domain,
  className,
}: StatBarProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      className={cx('grid gap-1.5', domain && domainAccent[domain], className)}
    >
      <div className="flex justify-between font-mono text-xs tracking-widest uppercase">
        <span className="text-ink-400">{label}</span>
        <span className="tabular-nums">
          {value}
          <span className="text-ink-400">/{max}</span>
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        className="h-2 overflow-hidden rounded-full bg-ink-800"
      >
        <div
          className="h-full rounded-full bg-(--accent) shadow-[0_0_12px_var(--accent)] transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
