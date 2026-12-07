import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink } from '../Head/Head';
import './sadness.css';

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
  [FeelingIntensity.Light]: {
    base: '#c3dcf7',
    shade: '#9dbfe8',
    light: '#e3f0fd',
    brow: 'M50 44.5 C42 43.5 35 45 29 48.5 C36 46.8 43 46.5 50.5 47.2 Z',
    eye: 'M51 53.5 Q40 52.5 29 56 C30 65.5 48.5 67 51 53.5 Z',
    glints: [[44.5, 58, 1.9]],
    mouth: 'M47.5 87 Q60 77.5 72.5 87 Q60 85 47.5 87 Z',
  },
  [FeelingIntensity.Moderate]: {
    base: '#9dc0f4',
    shade: '#7499dc',
    light: '#c6dcfb',
    brow: 'M51 39.5 C42 39.5 33 43.5 26.5 50 C34 46 42 44.2 51.5 44 Z',
    eye: 'M52 50 Q40 51.5 28 58.5 C29 68 47.5 70 52 50 Z',
    glints: [[45, 57.5, 2.2]],
    mouth: 'M44.5 89.5 Q60 73 75.5 89.5 Q60 84 44.5 89.5 Z',
  },
  [FeelingIntensity.High]: {
    base: '#8496e4',
    shade: '#5d6cc4',
    light: '#b3bff3',
    brow: 'M52 36 C43 37.5 33 43 26 51.5 C34 46.5 42.5 42.5 53 41 Z',
    eye: 'M53 48 Q40 52 26.5 61 C29 70 47 70.5 53 48 Z',
    glints: [
      [45.5, 57, 2.6],
      [39, 62.5, 1.3],
    ],
    mouth: 'M44 93 C44 77 76 77 76 93 C69 87.5 51 87.5 44 93 Z',
  },
};

export function Sadness({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const level = levels[intensity];
  const crying = intensity === FeelingIntensity.High;

  const side = (
    <>
      <path className="sadness-brow" d={level.brow} />
      <g className="sadness-eye">
        <path d={level.eye} />
        {level.glints.map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r} fill="#fff" stroke="none" />
        ))}
      </g>
      {crying && (
        <g className="sadness-tear">
          <path
            d="M36 68 c0 0 -4.5 6.5 -4.5 9.8 a4.5 4.5 0 0 0 9 0 c0 -3.3 -4.5 -9.8 -4.5 -9.8 Z"
            fill="#eaf7ff"
            strokeWidth="2"
          />
          <path
            d="M34.2 77.5 a2 2 0 0 0 1.6 2.2"
            fill="none"
            stroke="#9fd0f5"
            strokeLinecap="round"
          />
        </g>
      )}
    </>
  );

  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      data-intensity={intensity}
      {...props}
    >
      <g className="sadness-head">
        <Head base={level.base} shade={level.shade} light={level.light} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          {side}
          <g transform="translate(120 0) scale(-1 1)">{side}</g>
          <g className="sadness-mouth">
            <path d={level.mouth} />
            {crying && (
              <path
                d="M51.5 88.6 C56 86.9 64 86.9 68.5 88.6 C64 84 56 84 51.5 88.6 Z"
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
