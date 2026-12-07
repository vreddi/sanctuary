import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './anxious.css';

// The brow is a left-side shape, mirrored for the right side.
const levels: Record<
  FeelingIntensity,
  Tones & {
    brow: string;
    eye: [rx: number, ry: number];
    pupil: number;
    mouth: string;
    drops: Array<[x: number, y: number, scale: number]>;
  }
> = {
  // Worried: brows pulled up in the middle and an uneasy mouth.
  [FeelingIntensity.Light]: {
    base: '#d0f0f8',
    shade: '#a6dbea',
    light: '#ebf9fc',
    brow: 'M30.5 46 C40 45.5 46.5 44 51.5 38.5 L52.5 42 C48 46.5 40 48 31 48 Z',
    eye: [6.5, 8],
    pupil: 0,
    mouth: 'M50 86 Q55 82.5 60 86 T70 86',
    drops: [],
  },
  // Nervous: wide eyes, shrunk pupils, the first bead of sweat.
  [FeelingIntensity.Moderate]: {
    base: '#a5e2f2',
    shade: '#76c3da',
    light: '#d2f1f9',
    brow: 'M29 43 C39 42 46 40 51 33.5 L52.5 37.5 C47.5 43 40 44.5 29.5 45 Z',
    eye: [9.5, 10.5],
    pupil: 2.8,
    mouth: 'M45 86 Q48.75 82 52.5 86 T60 86 T67.5 86 T75 86',
    drops: [[98, 40, 1]],
  },
  // Panicking: pinprick pupils, chattering teeth, sweat everywhere.
  [FeelingIntensity.High]: {
    base: '#7ecfe8',
    shade: '#4eaac7',
    light: '#b6e6f4',
    brow: 'M28 40 C38 39 45.5 36.5 50.5 29.5 L52.5 33.5 C47 40 39 42 28.5 42.5 Z',
    eye: [11, 12.5],
    pupil: 1.7,
    mouth: 'M42.5 81.5 Q60 78.5 77.5 81.5 L76.5 92 Q60 89 43.5 92 Z',
    drops: [
      [98, 40, 1],
      [22, 44, 0.8],
      [79, 18, 0.7],
    ],
  },
};

const mirror = 'translate(120 0) scale(-1 1)';
const eyes = [43, 77];

export function Anxious({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const { brow, eye, pupil, mouth, drops, ...tones } = levels[intensity];
  const wide = pupil > 0;
  const panicking = intensity === FeelingIntensity.High;

  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      data-intensity={intensity}
      {...props}
    >
      <g className="anxious-head">
        <Head {...tones} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          <path className="anxious-brow" d={brow} />
          <g transform={mirror}>
            <path className="anxious-brow" d={brow} />
          </g>
          {wide &&
            eyes.map((cx) => (
              <ellipse
                key={cx}
                cx={cx}
                cy="58"
                rx={eye[0]}
                ry={eye[1]}
                fill="#fff"
                strokeWidth="2.5"
              />
            ))}
          {/* Not mirrored, so both eyes dart the same way. */}
          <g className="anxious-pupils">
            {eyes.map((cx) =>
              wide ? (
                <circle key={cx} cx={cx} cy="58" r={pupil} stroke="none" />
              ) : (
                <g key={cx}>
                  <ellipse cx={cx} cy="58" rx={eye[0]} ry={eye[1]} />
                  <circle
                    cx={cx + (cx < 60 ? 2 : -2)}
                    cy="55"
                    r="1.9"
                    fill="#fff"
                    stroke="none"
                  />
                </g>
              ),
            )}
          </g>
          {panicking ? (
            <>
              <path d={mouth} fill="#fff" strokeWidth="3" />
              <path
                d="M44 87 L48 83 L52 89.5 L56 83 L60 89.5 L64 83 L68 89.5 L72 83 L76 87"
                fill="none"
                strokeWidth="1.6"
              />
            </>
          ) : (
            <path d={mouth} fill="none" strokeWidth="3" strokeLinecap="round" />
          )}
          {drops.map(([x, y, scale]) => (
            <g key={x} className="anxious-drop">
              <g transform={`translate(${x} ${y}) scale(${scale})`}>
                <path
                  d="M0 0 c0 0 -4.5 6.5 -4.5 9.8 a4.5 4.5 0 0 0 9 0 c0 -3.3 -4.5 -9.8 -4.5 -9.8 Z"
                  fill="#effcff"
                  strokeWidth="2"
                />
                <path
                  d="M-1.8 9.5 a2 2 0 0 0 1.6 2.2"
                  fill="none"
                  stroke="#8fd3ea"
                  strokeLinecap="round"
                />
              </g>
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
