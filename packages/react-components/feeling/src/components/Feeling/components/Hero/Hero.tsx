import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './hero.css';

// A four-point star, pinched in towards its centre.
const star = (cx: number, cy: number, r: number) => {
  const k = r * 0.16;
  return `M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + r} Q${cx - k} ${cy + k} ${cx - r} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - r} Z`;
};

// Brow and eye are left-side shapes, mirrored for the right side.
const levels: Record<
  FeelingIntensity,
  Tones & {
    brow: string;
    eye: string;
    starGlint: number;
    mouth: string;
  }
> = {
  // Kind: bright eyes, lifted brows and a sure smile.
  [FeelingIntensity.Light]: {
    base: '#ffd3a8',
    shade: '#f2ad72',
    light: '#ffeada',
    brow: 'M31.5 43 C37 38 45.5 38 50.5 41.5 C45 40.2 37.5 40.6 31.5 43 Z',
    eye: 'M34 56 C34 47 50 47 50 56 C50 65 34 65 34 56 Z',
    starGlint: 0,
    mouth: 'M46 78.5 Q60 90 74 78.5 Q60 84.5 46 78.5 Z',
  },
  // Assured: a toothy grin, stars in the eyes, brows set with purpose.
  [FeelingIntensity.Moderate]: {
    base: '#ffb067',
    shade: '#e8863a',
    light: '#ffd5aa',
    brow: 'M30 41.5 C36.5 36 45.5 36.5 52 42.5 C45.5 40 37 39.8 30 43.5 Z',
    eye: 'M33 56 C33 46 51 46 51 56 C51 66 33 66 33 56 Z',
    starGlint: 4,
    mouth: 'M43 76 Q60 80.5 77 76 C76.5 92 43.5 92 43 76 Z',
  },
  // Beaming: the grin opens wide and the stars spill out.
  [FeelingIntensity.High]: {
    base: '#ff9340',
    shade: '#d9681c',
    light: '#ffc187',
    brow: 'M29.5 39.5 C36 32.5 46 32.5 52.5 38.5 C46 36 37 36 29.5 41.5 Z',
    eye: 'M32.5 55.5 C32.5 44.5 51.5 44.5 51.5 55.5 C51.5 66.5 32.5 66.5 32.5 55.5 Z',
    starGlint: 5,
    mouth: 'M39.5 73.5 Q60 79.5 80.5 73.5 C80 98 40 98 39.5 73.5 Z',
  },
};

const mirror = 'translate(120 0) scale(-1 1)';

export function Hero({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const { brow, eye, starGlint, mouth, ...tones } = levels[intensity];
  const kind = intensity === FeelingIntensity.Light;
  const beaming = intensity === FeelingIntensity.High;

  const side = (
    <>
      <path className="hero-brow" d={brow} />
      <path d={eye} />
      <g className="hero-glint" fill="#fff" stroke="none">
        {starGlint ? (
          <path d={star(45, 53.5, starGlint)} />
        ) : (
          <circle cx="45" cy="54" r="2.2" />
        )}
        <circle cx="38.5" cy="60" r="1.2" />
      </g>
      {/* Dimples at the corners turn the light smile confident. */}
      {kind && (
        <path
          d="M44.5 75.5 Q42.5 78.5 45 81.5"
          fill="none"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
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
      <g className="hero-head">
        <Head {...tones} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          <g className="hero-face">
            {side}
            <g transform={mirror}>{side}</g>
            <g className="hero-mouth">
              <path d={mouth} />
              {!kind && (
                <path
                  d={
                    beaming
                      ? 'M42.5 76.5 Q60 81.5 77.5 76.5 Q77 81.5 75.5 83 Q60 86.5 44.5 83 Q43 81.5 42.5 76.5 Z'
                      : 'M45.5 78.5 Q60 82.5 74.5 78.5 Q74 82.5 72.5 83.5 Q60 86 47.5 83.5 Q46 82.5 45.5 78.5 Z'
                  }
                  fill="#fff"
                  stroke="none"
                />
              )}
              {beaming && (
                <path
                  d="M50 91 C54 87 66 87 70 91 C66 94 54 94 50 91 Z"
                  fill="#e8607a"
                  stroke="none"
                />
              )}
            </g>
          </g>
          {/* A heroic spit curl hangs from the top of the head. */}
          {beaming && (
            <path
              className="hero-curl"
              d="M55.5 13.5 C64 15.5 67 23 63.5 27.5 C61 30.5 57 28.5 58.5 25.5"
              fill="none"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          )}
          {beaming && (
            <g fill="#fff1b8" strokeWidth="1.8">
              <path className="hero-sparkle" d={star(100.5, 17.5, 9)} />
              <path className="hero-sparkle-small" d={star(19, 22, 7.5)} />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
