import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './lonely.css';

// Left-side shapes only; the right side is the same shapes mirrored.
// The pupils are not mirrored, so both look the same way; `pupil` is the left one.
const levels: Record<
  FeelingIntensity,
  Tones & {
    brow: string;
    eye: string;
    lid: string;
    pupil: [cx: number, cy: number, r: number];
    mouth: string;
  }
> = {
  // Missing someone: a glance to the side, as if they might be there.
  [FeelingIntensity.Light]: {
    base: '#c9cbee',
    shade: '#a3a6db',
    light: '#e5e6f8',
    brow: 'M50.5 43 C43 41.5 36 42.5 30 45 C36.5 44 43.5 44 50.5 45.8 Z',
    eye: 'M32.5 57 C33.5 48.5 50.5 48.5 51.5 57 C50.5 65.5 33.5 65.5 32.5 57 Z',
    lid: 'M32.5 57 C33.5 48.5 50.5 48.5 51.5 57 C49 51.5 35 51.5 32.5 57 Z',
    pupil: [45.5, 58, 4],
    mouth: 'M51.5 86 Q60 82.5 68.5 86 Q60 84.6 51.5 86 Z',
  },
  // Lonely: the eyes drop to the floor and the brows droop.
  [FeelingIntensity.Moderate]: {
    base: '#9a9ed6',
    shade: '#7478bd',
    light: '#c3c6ea',
    brow: 'M51 41 C43 40.5 35.5 43 30 47.5 C36 44.5 43 43.5 51.5 44 Z',
    eye: 'M33 58 C34 50 50 50 51 58 C50 65.5 34 65.5 33 58 Z',
    lid: 'M33 58 C34 50 50 50 51 58 C47 56.8 37 56.8 33 58 Z',
    pupil: [42, 60.5, 3],
    mouth: 'M50 87.5 Q60 80 70 87.5 Q60 84 50 87.5 Z',
  },
  // Alone at night: eyes all but shut, nobody left to look for.
  [FeelingIntensity.High]: {
    base: '#6e70bd',
    shade: '#4f509b',
    light: '#9799d6',
    brow: 'M51.5 40 C43 40.5 35 44 29.5 49.5 C35.5 46 43 43.5 52 43.2 Z',
    eye: 'M33 59.5 C34 52.5 50 52.5 51 59.5 C50 66.5 34 66.5 33 59.5 Z',
    lid: 'M33 59.5 C34 52.5 50 52.5 51 59.5 C47 61.6 37 61.6 33 59.5 Z',
    pupil: [42, 63.2, 2.4],
    mouth: 'M54.5 87 Q60 82.5 65.5 87 Q60 85.2 54.5 87 Z',
  },
};

const mirror = 'translate(120 0) scale(-1 1)';
const moonlight = '#fdf1c7';

export function Lonely({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const { brow, eye, lid, pupil, mouth, ...tones } = levels[intensity];
  const [cx, cy, r] = pupil;
  const night = intensity === FeelingIntensity.High;

  const white = <path d={eye} fill="#fff" stroke="none" />;
  // Drawn over the pupils, so the outline and lid crop them to the eye.
  const side = (
    <>
      <path className="lonely-brow" d={brow} />
      <path d={eye} fill="none" strokeWidth="2.4" />
      <path d={lid} />
    </>
  );

  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      data-intensity={intensity}
      {...props}
    >
      <g className="lonely-head">
        <Head {...tones} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          {white}
          <g transform={mirror}>{white}</g>
          <g className="lonely-pupils" stroke="none">
            {[cx, cx + 36].map((x) => (
              <g key={x}>
                <circle cx={x} cy={cy} r={r} />
                <circle
                  cx={x + r * 0.4}
                  cy={cy - r * 0.4}
                  r={r * 0.32}
                  fill="#fff"
                />
              </g>
            ))}
          </g>
          {side}
          <g transform={mirror}>{side}</g>
          <path className="lonely-mouth" d={mouth} />
          {night && (
            <>
              <path
                d="M109.8 18.8 A9 9 0 1 1 99.2 8.2 A7.5 7.5 0 0 0 109.8 18.8 Z"
                fill={moonlight}
                strokeWidth="2.2"
              />
              <path
                className="lonely-star"
                d="M86 4.5 Q86.6 8.4 90.5 9 Q86.6 9.6 86 13.5 Q85.4 9.6 81.5 9 Q85.4 8.4 86 4.5 Z"
                fill={moonlight}
              />
            </>
          )}
        </g>
      </g>
    </svg>
  );
}
