import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './calm.css';

// Left-side shapes only; the right side is the same shapes mirrored.
const levels: Record<
  FeelingIntensity,
  Tones & {
    brow: string;
    eye: string;
    glint?: [cx: number, cy: number, r: number];
    mouth: string;
  }
> = {
  // At ease: soft lids rest low over open eyes.
  [FeelingIntensity.Light]: {
    base: '#f3e6c8',
    shade: '#dcc697',
    light: '#faf3e2',
    brow: 'M31 45.5 C37 42.5 45 42.5 51 44.5 C45 43.8 37.5 44 31 45.5 Z',
    eye: 'M33 55.5 Q42 51.5 51 55.5 C51 66.5 33 66.5 33 55.5 Z',
    glint: [45.5, 57.5, 2],
    mouth: 'M50 80 Q60 87 70 80 Q60 84 50 80 Z',
  },
  // Calm: the eyes close into soft downward arcs.
  [FeelingIntensity.Moderate]: {
    base: '#e6d2a8',
    shade: '#c9ad78',
    light: '#f3e7cc',
    brow: 'M30.5 44 C37 40.5 45.5 40.5 51.5 43 C45.5 42 37.5 42.3 30.5 44 Z',
    eye: 'M31.5 57 Q42 65 52.5 57 Q42 61.5 31.5 57 Z',
    mouth: 'M47 79 Q60 89 73 79 Q60 84.5 47 79 Z',
  },
  // Serene: breathing slow enough to ripple the air.
  [FeelingIntensity.High]: {
    base: '#dcbd85',
    shade: '#b8955a',
    light: '#eedcb5',
    brow: 'M30 43 C37 39 46 39 52 42 C46 40.8 37.5 41.2 30 43 Z',
    eye: 'M30.5 58 Q42 67 53.5 58 Q42 62.8 30.5 58 Z',
    mouth: 'M45 78 Q60 91 75 78 Q60 86 45 78 Z',
  },
};

export function Calm({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const { brow, eye, glint, mouth, ...tones } = levels[intensity];
  const closed = intensity !== FeelingIntensity.Light;

  const side = (
    <>
      {closed && (
        <ellipse
          cx="33"
          cy="69.5"
          rx="5.5"
          ry="3.5"
          fill="#eda98a"
          opacity="0.7"
          stroke="none"
        />
      )}
      <path className="calm-brow" d={brow} />
      <g className="calm-eye">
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
      {intensity === FeelingIntensity.High && (
        // Still-water ripples on either side of the head's base.
        <path
          className="calm-ripple"
          d="M20.6 107.2 A40 7 0 0 0 37.1 111.7 M82.9 111.7 A40 7 0 0 0 99.4 107.2 M11.7 107.3 A50 9 0 0 0 27.9 111.9 M92.1 111.9 A50 9 0 0 0 108.3 107.3"
          fill="none"
          stroke={tones.shade}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}
      <g className="calm-head">
        <Head {...tones} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          {side}
          <g transform="translate(120 0) scale(-1 1)">{side}</g>
          <path className="calm-mouth" d={mouth} />
        </g>
      </g>
    </svg>
  );
}
