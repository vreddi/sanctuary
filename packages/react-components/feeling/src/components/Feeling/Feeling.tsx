import type { ComponentProps } from 'react';
import { cx } from '@sanctuary/react-core';

export type FeelingProps = ComponentProps<'div'>;

export function Feeling({ className, ...props }: FeelingProps) {
  return (
    <div
      className={cx('rounded-md bg-ink-900 p-4 ring-1 ring-ink-800', className)}
      {...props}
    />
  );
}
