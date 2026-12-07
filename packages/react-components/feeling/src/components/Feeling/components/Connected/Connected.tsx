import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './connected.css';

// Left-side shapes only; the right side is the same shapes mirrored.
const levels: Record<
  FeelingIntensity,
  Tones & {
    brow: string;
    eye: string;
    glints: Array<[cx: number, cy: number, r: number]>;
    blush: [cx: number, cy: number, rx: number, ry: number, fill: string];
    mouth: string;
  }
> = {
  // Warm: soft open eyes and a gentle smile.
  [FeelingIntensity.Light]: {
    base: '#fbd3e3',
    shade: '#eeaac6',
    light: '#fdebf2',
    brow: 'M31 46 C37 42.5 45 42.5 50.5 45 C44.5 44 37.5 44.3 31 46 Z',
    eye: 'M34 57.5 C34 50.5 50 50.5 50 57.5 C50 64.5 34 64.5 34 57.5 Z',
    glints: [
      [45, 55.5, 1.9],
      [38.5, 60, 1],
    ],
    blush: [34, 70.5, 6, 3.5, '#f08bb1'],
    mouth: 'M48 80 Q60 89 72 80 Q60 84.5 48 80 Z',
  },
  // Close: the eyes melt into happy arcs above rosy cheeks.
  [FeelingIntensity.Moderate]: {
    base: '#f7a8c9',
    shade: '#e57fa9',
    light: '#fcd2e3',
    brow: 'M30 44 C36 38.5 45.5 38.5 51 42.5 C45 40.5 36.5 40.8 30 44 Z',
    eye: 'M32 60 C34.5 49 49.5 49 52 60 C48 54 36 54 32 60 Z',
    glints: [],
    blush: [33, 69.5, 7, 4, '#e2689a'],
    mouth: 'M45 76 Q60 79 75 76 C74.5 92 45.5 92 45 76 Z',
  },
  // Belonging: a beaming smile, flushed cheeks and hearts to spare.
  [FeelingIntensity.High]: {
    base: '#f083b2',
    shade: '#d25a90',
    light: '#f8b3d1',
    brow: 'M29 41 C35.5 34.5 46 34.5 52 39 C45.5 36.8 36.5 37.3 29 41 Z',
    eye: 'M31 60 C33.5 47 50.5 47 53 60 C48.5 53 35.5 53 31 60 Z',
    glints: [],
    blush: [32, 69.5, 8, 4.6, '#d4407a'],
    mouth: 'M40 74 Q60 80 80 74 C78 96 42 96 40 74 Z',
  },
};

const heart =
  'M0 5 C-4 2.2 -7 -0.5 -7 -3.2 C-7 -5.8 -5 -7 -3.4 -7 C-1.8 -7 -0.6 -6 0 -4.6 C0.6 -6 1.8 -7 3.4 -7 C5 -7 7 -5.8 7 -3.2 C7 -0.5 4 2.2 0 5 Z';

const heartSpots: Array<[x: number, y: number, scale: number]> = [
  [91, 22, 1.3],
  [106.5, 39, 0.8],
];

export function Connected({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const { brow, eye, glints, blush, mouth, ...tones } = levels[intensity];
  const [bx, by, rx, ry, blushFill] = blush;
  const hearts = intensity === FeelingIntensity.High;

  const side = (
    <>
      <ellipse
        className="connected-blush"
        cx={bx}
        cy={by}
        rx={rx}
        ry={ry}
        fill={blushFill}
        stroke="none"
      />
      <path className="connected-brow" d={brow} />
      <g className="connected-eye">
        <path d={eye} />
        {glints.map(([cx, cy, r]) => (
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
      <g className="connected-head">
        <Head {...tones} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          {side}
          <g transform="translate(120 0) scale(-1 1)">{side}</g>
          <g className="connected-mouth">
            <path d={mouth} />
            {intensity !== FeelingIntensity.Light && (
              <path
                d={
                  hearts
                    ? 'M50 87.5 C54 83 66 83 70 87.5 C66 91 54 91 50 87.5 Z'
                    : 'M52 85.5 C55.5 82.5 64.5 82.5 68 85.5 C64.5 88 55.5 88 52 85.5 Z'
                }
                fill="#e8607a"
                stroke="none"
              />
            )}
          </g>
          {/* The hearts sit on the head's upper-right edge; the outer group places them so CSS can animate the inner one. */}
          {hearts &&
            heartSpots.map(([x, y, s]) => (
              <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
                <g className="connected-heart">
                  <path d={heart} fill="#e23d6c" strokeWidth={2 / s} />
                  <circle
                    cx="-3.5"
                    cy="-3.5"
                    r="1.4"
                    fill="#fff"
                    stroke="none"
                  />
                </g>
              </g>
            ))}
        </g>
      </g>
    </svg>
  );
}
