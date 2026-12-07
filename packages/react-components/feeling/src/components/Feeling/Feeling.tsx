import { type ComponentProps, type ComponentType, useState } from 'react';
import { cx } from '@sanctuary/react-core';
import { FeelingIntensity, FeelingType } from '../../feelings';
import { Angry } from './components/Angry/Angry';
import { Anxious } from './components/Anxious/Anxious';
import { Brave } from './components/Brave/Brave';
import { Calm } from './components/Calm/Calm';
import { Connected } from './components/Connected/Connected';
import { Focused } from './components/Focused/Focused';
import { Happiness } from './components/Happiness/Happiness';
import { Hero } from './components/Hero/Hero';
import { Lonely } from './components/Lonely/Lonely';
import { Masked } from './components/Masked/Masked';
import { Mischievous } from './components/Mischievous/Mischievous';
import { Misunderstood } from './components/Misunderstood/Misunderstood';
import { Proud } from './components/Proud/Proud';
import { Sadness } from './components/Sadness/Sadness';
import { Tired } from './components/Tired/Tired';
import { Villain } from './components/Villain/Villain';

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
  [FeelingType.Hero]: Hero,
  [FeelingType.Brave]: Brave,
  [FeelingType.Anxious]: Anxious,
  [FeelingType.Proud]: Proud,
  [FeelingType.Misunderstood]: Misunderstood,
  [FeelingType.Lonely]: Lonely,
  [FeelingType.Connected]: Connected,
  [FeelingType.Calm]: Calm,
  [FeelingType.Tired]: Tired,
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
