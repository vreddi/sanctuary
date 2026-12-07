import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './proud.css';

// Left-side shapes only; the right side is the same shapes mirrored.
const levels: Record<
  FeelingIntensity,
  Tones & {
    brow: string;
    eye: string;
    glint?: [cx: number, cy: number, r: number];
    blush?: string;
    mouth: string;
  }
> = {
  // Content: lids softly lowered over a small smile.
  [FeelingIntensity.Light]: {
    base: '#e3cdf5',
    shade: '#c6a5e6',
    light: '#f2e7fb',
    brow: 'M31 45.5 C37 40.5 45.5 40.5 51 43.5 C44.5 42.5 37.5 42.9 31 45.5 Z',
    eye: 'M29.5 52.5 C30.8 53 31.8 53.7 32.5 54.8 Q42 53 51.5 55 C50.5 62.5 33.5 62.5 32.5 54.8 C31.8 54 30.8 53.3 29.5 52.5 Z',
    glint: [45.5, 58.5, 1.8],
    mouth: 'M48.5 80.5 Q60 88.5 71.5 80.5 Q60 85 48.5 80.5 Z',
  },
  // Pleased with itself: chin up, eyes shut in lifted lids.
  [FeelingIntensity.Moderate]: {
    base: '#c99aeb',
    shade: '#a571d6',
    light: '#e3c6f6',
    brow: 'M30 41 C36.5 35.5 46 35.5 51.5 39.5 C45 37.5 36.5 37.8 30 41 Z',
    eye: 'M27 49 C29.5 49.3 31.2 50 32.5 51.5 Q42 60.5 51.5 52.5 Q42 54.5 32.5 51.5 C31 50.5 29.3 49.7 27 49 Z',
    blush: '#ee8fc0',
    mouth:
      'M45 76 Q47.5 78.5 50 79 Q60 84.5 70 79 Q72.5 78.5 75 76 Q74 81 70.5 81.5 Q60 88 49.5 81.5 Q46 81 45 76 Z',
  },
  // Earned it: chin high, a broad closed smile and a polished shine.
  [FeelingIntensity.High]: {
    base: '#a96ee0',
    shade: '#7f47bf',
    light: '#cda4f0',
    brow: 'M29 38 C35.5 31 46 31 52 35.5 C45 33 36 33.5 29 38 Z',
    eye: 'M26 46 C28.8 46.3 30.8 47 32.2 48.8 Q42 58.5 52 49.5 Q42 52 32.2 48.8 C30.6 47.6 28.6 46.8 26 46 Z',
    blush: '#e8649f',
    mouth:
      'M40.5 71.5 Q43.5 75 46.5 75.5 Q60 82.5 73.5 75.5 Q76.5 75 79.5 71.5 Q79 78 74.5 79 Q60 87.5 45.5 79 Q41 78 40.5 71.5 Z',
  },
};

export function Proud({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const { brow, eye, glint, blush, mouth, ...tones } = levels[intensity];
  const high = intensity === FeelingIntensity.High;

  const side = (
    <>
      {blush && (
        <ellipse
          className="proud-blush"
          cx="33"
          cy={high ? 62 : 65}
          rx="6.5"
          ry="4"
          fill={blush}
          stroke="none"
        />
      )}
      <path d={brow} />
      <g className="proud-eye">
        <path d={eye} />
        {glint && (
          <circle
            cx={glint[0]}
            cy={glint[1]}
            r={glint[2]}
            fill="#fff"
            stroke="none"
          />
        )}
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
      <g className="proud-head">
        <Head {...tones} />
        {high && (
          <path
            className="proud-shine"
            d="M71 22.5 Q80.5 23.5 87.5 30 M90.5 34 L91.5 35.8"
            fill="none"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g
          className="proud-face"
          fill={ink}
          stroke={ink}
          strokeWidth="1.2"
          strokeLinejoin="round"
        >
          {side}
          <g transform="translate(120 0) scale(-1 1)">{side}</g>
          <path className="proud-mouth" d={mouth} />
        </g>
      </g>
    </svg>
  );
}
