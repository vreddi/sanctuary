import { type ComponentProps, type ComponentType, useState } from 'react';
import { cx } from '@sanctuary/react-core';
import { FeelingIntensity, FeelingType } from '../../feelings';
import { Angry } from './art/Angry';
import { Focused } from './art/Focused';
import { Happiness } from './art/Happiness';
import { Masked } from './art/Masked';
import { Mischievous } from './art/Mischievous';
import { Sadness } from './art/Sadness';
import { Villain } from './art/Villain';

const art: Record<
  FeelingType,
  ComponentType<ComponentProps<'svg'> & { intensity: FeelingIntensity }>
> = {
  [FeelingType.Sadness]: Sadness,
  [FeelingType.Masked]: Masked,
  [FeelingType.Happiness]: Happiness,
  [FeelingType.Mischievous]: Mischievous,
  [FeelingType.Angry]: Angry,
  [FeelingType.Villain]: Villain,
  [FeelingType.Focused]: Focused,
};

export type FeelingProps = Omit<ComponentProps<'button'>, 'children'> & {
  feeling: FeelingType;
  intensity?: FeelingIntensity;
  selected?: boolean;
  /** How often the art animates on hover or keyboard focus. */
  loop?: 'single' | 'infinite';
};

export function Feeling({
  feeling,
  intensity = FeelingIntensity.Moderate,
  selected = false,
  loop = 'single',
  className,
  onPointerEnter,
  onFocus,
  onAnimationIteration,
  ...props
}: FeelingProps) {
  const [playing, setPlaying] = useState(false);
  const Art = art[feeling];

  return (
    <button
      type="button"
      aria-pressed={selected}
      data-playing={playing || undefined}
      className={cx(
        'grid justify-items-center gap-2 rounded-md p-3 font-mono text-xs tracking-widest uppercase transition',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)',
        selected
          ? 'bg-ink-800 text-ink-100 ring-2 ring-(--accent)'
          : 'text-ink-400 ring-1 ring-ink-800 hover:bg-ink-900',
        className,
      )}
      onPointerEnter={(event) => {
        setPlaying(true);
        onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        setPlaying(true);
        onFocus?.(event);
      }}
      // The art's CSS loops forever; stopping only on a loop boundary lands it back on the static pose.
      onAnimationIteration={(event) => {
        if (
          loop === 'single' ||
          !event.currentTarget.matches(':hover, :focus-visible')
        )
          setPlaying(false);
        onAnimationIteration?.(event);
      }}
      {...props}
    >
      <Art intensity={intensity} className="size-20" />
      {feeling}
    </button>
  );
}
