import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './focused.css';

// Left-side shapes only; the right side is the same shapes mirrored.
const levels: Record<
  FeelingIntensity,
  Tones & {
    brow: string;
    eye: string;
    glint: [cx: number, cy: number, r: number];
    mouth: string;
  }
> = {
  // Attentive: wide eyes under level brows.
  [FeelingIntensity.Light]: {
    base: '#bfeae4',
    shade: '#93d0c9',
    light: '#e0f6f3',
    brow: 'M30 45.5 C37 44 45 44 51.5 45.5 L51.5 48.5 C45 47 37 47.2 30 47.5 Z',
    eye: 'M33 58 C33 50 51 50 51 58 C51 66 33 66 33 58 Z',
    glint: [45.5, 56, 1.9],
    mouth: 'M51 84.5 L69 84.5 Q60 87.5 51 84.5 Z',
  },
  // Concentrating: narrowed eyes and the tip of the tongue out.
  [FeelingIntensity.Moderate]: {
    base: '#8fd9d1',
    shade: '#62b8b1',
    light: '#c5eeea',
    brow: 'M52 48 C44.5 45.5 36 44.5 29.5 45 C36 46.5 43.5 48.5 51.5 52 Z',
    eye: 'M31 56.5 Q42 51.5 53 58 Q42 65.5 31 56.5 Z',
    glint: [45.5, 58, 1.7],
    mouth: 'M50 85 Q60 83 70 85 Q60 86.5 50 85 Z',
  },
  // Locked in: headband on, nothing else exists.
  [FeelingIntensity.High]: {
    base: '#55c2bd',
    shade: '#339995',
    light: '#a3e3df',
    brow: 'M52 49 C44.5 46 36 45 29 45.5 C36 47 43.5 49.5 51.5 53.5 Z',
    eye: 'M31 54.5 L52.5 57.5 C51 65 33 65.5 31 54.5 Z',
    glint: [45.5, 60, 1.8],
    mouth: 'M49 86.5 Q60 83.5 71 86.5 Q60 86 49 86.5 Z',
  },
};

const band = '#f25c54';

export function Focused({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const { brow, eye, glint, mouth, ...tones } = levels[intensity];

  const side = (
    <>
      <path className="focused-brow" d={brow} />
      <g className="focused-eye">
        <path d={eye} />
        <circle
          cx={glint[0]}
          cy={glint[1]}
          r={glint[2]}
          fill="#fff"
          stroke="none"
        />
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
      <g className="focused-head">
        <Head {...tones} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          {side}
          <g transform="translate(120 0) scale(-1 1)">{side}</g>
          <path d={mouth} />
          {intensity === FeelingIntensity.Moderate && (
            <path
              className="focused-tongue"
              d="M66 84.5 C66 91.5 75 91.5 75 85 C72 84 69 84 66 84.5 Z"
              fill="#e8607a"
              strokeWidth="1.6"
            />
          )}
          {intensity === FeelingIntensity.High && (
            <g fill={band} strokeWidth="2.5">
              {/* The band's ends follow the head's outline; its tails hang off the knot. */}
              <g className="focused-tails">
                <path d="M96 31.5 C102 27 108 26 114 28 C110 30.5 106 33 101 36 Z" />
                <path d="M97 34 C103 35 108 39 111 45 C106 43 101 41 97 38.5 Z" />
              </g>
              <path d="M28.4 28 Q60 23 91.6 28 A45 45 0 0 1 98.7 37 Q60 31 21.3 37 A45 45 0 0 1 28.4 28 Z" />
              <circle cx="97.5" cy="34" r="3.2" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
