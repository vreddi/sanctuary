import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './villain.css';

// Brow and eye are left-side shapes, mirrored for the right side.
const levels: Record<
  FeelingIntensity,
  Tones & {
    brow: string;
    eye: string;
    iris: [cx: number, cy: number, r: number];
    mouth: string;
  }
> = {
  // Tempted: a cool stare with the first red in the eyes.
  [FeelingIntensity.Light]: {
    base: '#c5c9d6',
    shade: '#9da3b5',
    light: '#e4e7ee',
    brow: 'M51.5 46.5 C44 44 36 43 29 43.5 C36 45 43.5 47 51 50.5 Z',
    eye: 'M31 53.5 L52 55.5 C51 64 32.5 64 31 53.5 Z',
    iris: [44.5, 58.5, 2.6],
    mouth: 'M48 84.5 Q62 87 73 79.5 Q64 89.5 48 86.5 Z',
  },
  // Turning: darker, scarred, and enjoying it.
  [FeelingIntensity.Moderate]: {
    base: '#8b90a6',
    shade: '#666b82',
    light: '#b9bdcc',
    brow: 'M53 48 C45 43.5 36 40 27.5 38.5 C34.5 43 43 48 52 54 Z',
    eye: 'M31 50.5 L52.5 57 C51 65.5 33.5 66 31 50.5 Z',
    iris: [45, 60, 3.3],
    mouth: 'M44 82.5 Q62 88 78 74.5 Q68 94 44 85.5 Z',
  },
  // Consumed: nothing left of the face but the glow.
  [FeelingIntensity.High]: {
    base: '#3f3b4f',
    shade: '#28252f',
    light: '#6a6582',
    brow: 'M54 49 C45 42.5 36 37 26.5 34 C33 41 42 49 53 57 Z',
    eye: 'M30 49 L53.5 59 C50 66 36 65 30 49 Z',
    iris: [0, 0, 0],
    mouth: 'M41 79 Q61 88 82 71 Q70 97 41 79 Z',
  },
};

const horn = 'M22 33 C11 27 7 14 14 3 C17 13 25 18.5 36 20.5 Z';
const glow = '#ff4b5f';
const mirror = 'translate(120 0) scale(-1 1)';

export function Villain({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const { brow, eye, iris, mouth, ...tones } = levels[intensity];
  const consumed = intensity === FeelingIntensity.High;

  const side = (
    <>
      <path d={brow} />
      <g className="villain-eye">
        <path d={eye} fill={consumed ? glow : ink} />
        {consumed ? (
          <path
            d="M35 54 L49.5 59.8 C47 63 39 62.5 35 54 Z"
            fill="#ffd3cf"
            stroke="none"
          />
        ) : (
          <>
            <circle
              className="villain-iris"
              cx={iris[0]}
              cy={iris[1]}
              r={iris[2]}
              fill={glow}
              stroke="none"
            />
            <circle
              cx={iris[0] + 1}
              cy={iris[1] - 1}
              r="0.9"
              fill="#fff"
              stroke="none"
            />
          </>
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
      <g className="villain-head">
        {/* Drawn before the head, so its outline covers the base of the horns. */}
        {consumed && (
          <g
            fill={tones.base}
            stroke={ink}
            strokeWidth="3.5"
            strokeLinejoin="round"
          >
            <path d={horn} />
            <path d={horn} transform={mirror} />
          </g>
        )}
        <Head {...tones} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          {side}
          <g transform={mirror}>{side}</g>
          {intensity !== FeelingIntensity.Light && (
            <path
              d="M85.5 40 L80 73"
              fill="none"
              stroke="#e3b9c1"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
          <path
            className="villain-mouth"
            d={mouth}
            fill={consumed ? '#f1ecf4' : ink}
          />
        </g>
      </g>
      {/* The high collar stays put in front, so the head dips into it. The rim keeps the black readable on dark backgrounds. */}
      <path
        d="M4 50 C12 72 32 94 60 104 C88 94 108 72 116 50 C117 75 116 100 114 120 L60 120 V104 V120 L6 120 C4 100 3 75 4 50 Z"
        fill={ink}
        stroke="#5a5570"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
