import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink } from '../Head/Head';
import './happiness.css';

// Left-side shapes only; the right side is the same shapes mirrored.
const levels: Record<
  FeelingIntensity,
  {
    base: string;
    shade: string;
    light: string;
    brow: string;
    eye: string;
    glints: Array<[cx: number, cy: number, r: number]>;
    mouth: string;
  }
> = {
  // Content: open eyes and a soft smile.
  [FeelingIntensity.Light]: {
    base: '#fbe9a6',
    shade: '#eccb6c',
    light: '#fff6d2',
    brow: 'M31 46.5 C37 42.5 45 42.5 50.5 45.5 C44.5 44.3 37.5 44.6 31 46.5 Z',
    eye: 'M33 57 C33 49 51 49 51 57 C51 65 33 65 33 57 Z',
    glints: [[45.5, 55, 1.9]],
    mouth: 'M47 79 Q60 90 73 79 Q60 85 47 79 Z',
  },
  // Happy: the cheeks push the eyes into domes.
  [FeelingIntensity.Moderate]: {
    base: '#f9d867',
    shade: '#e2ae35',
    light: '#fdeeb0',
    brow: 'M29.5 44 C36 37.5 46 37.5 51.5 42 C45 39.8 36.5 40.3 29.5 44 Z',
    eye: 'M31.5 60 C31.5 46 52.5 46 52.5 60 Q42 55 31.5 60 Z',
    glints: [[46, 54, 2.2]],
    mouth: 'M42 76 Q60 97 78 76 Q60 87.5 42 76 Z',
  },
  // Joy: eyes squeezed shut, laughing out loud.
  [FeelingIntensity.High]: {
    base: '#ffc54a',
    shade: '#e8912a',
    light: '#ffe39a',
    brow: 'M28.5 41 C35 33.5 46 33.5 52 38.5 C45 35.8 36.5 36.6 28.5 41 Z',
    eye: 'M30 59 C33 45.5 51 45.5 54 59 C49 51.5 35 51.5 30 59 Z',
    glints: [],
    mouth: 'M40 74 Q60 79.5 80 74 C80 98 40 98 40 74 Z',
  },
};

export function Happiness({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const level = levels[intensity];

  const side = (
    <>
      {intensity !== FeelingIntensity.Light && (
        <circle cx="32" cy="69" r="5" fill="#f6917f" stroke="none" />
      )}
      <path className="happiness-brow" d={level.brow} />
      <g className="happiness-eye">
        <path d={level.eye} />
        {level.glints.map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r} fill="#fff" stroke="none" />
        ))}
      </g>
    </>
  );

  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      data-intensity={intensity}
      {...props}
    >
      <g className="happiness-head">
        <Head base={level.base} shade={level.shade} light={level.light} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          {side}
          <g transform="translate(120 0) scale(-1 1)">{side}</g>
          <g className="happiness-mouth">
            <path d={level.mouth} />
            {intensity === FeelingIntensity.High && (
              <path
                d="M50 88 C54 84 66 84 70 88 C66 91.5 54 91.5 50 88 Z"
                fill="#e8607a"
                stroke="none"
              />
            )}
          </g>
        </g>
      </g>
    </svg>
  );
}
