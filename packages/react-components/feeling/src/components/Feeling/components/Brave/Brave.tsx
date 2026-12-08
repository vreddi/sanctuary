import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './brave.css';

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
  // Steady: level brows and a small, set smile.
  [FeelingIntensity.Light]: {
    base: '#bfead0',
    shade: '#93d5ad',
    light: '#e2f7ea',
    brow: 'M30 44 C37 42.5 44 42.5 51 44 L51 47.5 C44 46 37 46 30 47.5 Z',
    eye: 'M33 56.5 C33 50.5 50 50.5 50 56.5 C50 62.5 33 62.5 33 56.5 Z',
    glint: [45.5, 56, 1.9],
    mouth: 'M48.5 83 Q60 90 71.5 83 Q60 86.5 48.5 83 Z',
  },
  // Determined: the brows tip in a little, the grin pressed tight.
  [FeelingIntensity.Moderate]: {
    base: '#7fd49a',
    shade: '#55b474',
    light: '#b9ecc9',
    brow: 'M29 41.5 C37 42 44.5 43.5 51.5 46 L51 49.5 C44 47 37 45.5 29.5 45 Z',
    eye: 'M32.5 56 C32.5 50 50.5 50 50.5 56 C50.5 64.5 32.5 64.5 32.5 56 Z',
    glint: [45.5, 55.5, 2.1],
    mouth: 'M45 83 Q60 88 75 83 L75.5 85.5 Q60 92 44.5 85.5 Z',
  },
  // Fighting through it: fierce eyes and gritted teeth.
  [FeelingIntensity.High]: {
    base: '#45c277',
    shade: '#2a9656',
    light: '#8fdfae',
    brow: 'M28.5 39 C36 39 44 41 52 45 L51.5 49.5 C44 46 36 43.5 29 43.5 Z',
    eye: 'M32 52 L51.5 55.5 C50.5 64.5 33 65 32 52 Z',
    glint: [45.5, 58, 2],
    mouth: 'M42.5 79 Q60 84 77.5 79 L76 90 Q60 95 44 90 Z',
  },
};

// A cold, pale drop: the fear the face is standing through.
const drop =
  'M0 -11 C0 -11 -4.5 -4.5 -4.5 -1.5 a4.5 4.5 0 0 0 9 0 C4.5 -4.5 0 -11 0 -11 Z';

export function Brave({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const { brow, eye, glint, mouth, ...tones } = levels[intensity];
  const gritted = intensity === FeelingIntensity.High;

  const side = (
    <>
      <path className="brave-brow" d={brow} />
      <path d={eye} />
      <circle
        cx={glint[0]}
        cy={glint[1]}
        r={glint[2]}
        fill="#fff"
        stroke="none"
      />
    </>
  );

  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      data-intensity={intensity}
      {...props}
    >
      <g className="brave-head">
        <Head {...tones} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          {side}
          <g transform="translate(120 0) scale(-1 1)">{side}</g>
          <g className="brave-mouth">
            {gritted ? (
              <>
                <path d={mouth} fill="#fff" strokeWidth="3" />
                <path
                  d="M43.3 84.8 Q60 89.5 76.7 84.8 M51 81.5 V92.5 M60 82 V93 M69 81.5 V92.5"
                  fill="none"
                  strokeWidth="1.6"
                />
              </>
            ) : (
              <path d={mouth} />
            )}
          </g>
          {/* A CSS transform replaces the transform attribute, so each drop slides inside a placed group. */}
          <g fill="#e4f6ff" strokeWidth="2">
            <g transform="translate(97.5 55) scale(0.85)">
              <path className="brave-sweat" d={drop} />
            </g>
            {gritted && (
              <g transform="translate(80 34) scale(0.7)">
                <path className="brave-sweat" d={drop} />
              </g>
            )}
          </g>
        </g>
      </g>
    </svg>
  );
}
