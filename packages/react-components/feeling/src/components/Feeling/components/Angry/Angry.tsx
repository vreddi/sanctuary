import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './angry.css';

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
  // Annoyed: heavy lids and a tight mouth.
  [FeelingIntensity.Light]: {
    base: '#f9c4b4',
    shade: '#eba08c',
    light: '#fde3da',
    brow: 'M51.5 46.5 C44 44 36 43 29 43.5 C36 45 43.5 47 51 50.5 Z',
    eye: 'M31 54 L51 55.5 C50 64.5 32 64 31 54 Z',
    glint: [45, 58.5, 1.8],
    mouth: 'M49 87 Q60 80.5 71 87 Q60 84.5 49 87 Z',
  },
  // Angry: the brows cut the eyes into wedges.
  [FeelingIntensity.Moderate]: {
    base: '#f4907a',
    shade: '#d96a55',
    light: '#fbc0b2',
    brow: 'M53 48 C45 43.5 36 40 27.5 38.5 C34.5 43 43 48 52 54 Z',
    eye: 'M31 50 L52.5 57 C51 66.5 33.5 67 31 50 Z',
    glint: [45.5, 59.5, 2],
    mouth: 'M43 91 Q60 74 77 91 Q60 83 43 91 Z',
  },
  // Furious: gritted teeth and a throbbing vein.
  [FeelingIntensity.High]: {
    base: '#e55a48',
    shade: '#bd3a30',
    light: '#f59a8a',
    brow: 'M54 49 C45 42.5 36 37 26.5 34 C33 41 42 49 53 57 Z',
    eye: 'M30 48 L53.5 59 C52 68 33 68 30 48 Z',
    glint: [46, 61, 1.8],
    mouth: 'M42.5 80 Q60 75 77.5 80 L76 91 Q60 87 44 91 Z',
  },
};

export function Angry({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const { brow, eye, glint, mouth, ...tones } = levels[intensity];
  const furious = intensity === FeelingIntensity.High;

  const side = (
    <>
      <path className="angry-brow" d={brow} />
      <g className="angry-eye">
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
      <g className="angry-head">
        <Head {...tones} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          {side}
          <g transform="translate(120 0) scale(-1 1)">{side}</g>
          <g className="angry-mouth">
            {furious ? (
              <>
                <path d={mouth} fill="#fff" strokeWidth="3" />
                <path
                  d="M43.5 85.5 Q60 81 76.5 85.5 M51 78.5 V89 M60 77.5 V88 M69 78.5 V89"
                  fill="none"
                  strokeWidth="1.6"
                />
              </>
            ) : (
              <path d={mouth} />
            )}
          </g>
          {furious && (
            <path
              className="angry-vein"
              d="M74.8 20.5 Q74.8 24.8 70.5 24.8 M79.2 20.5 Q79.2 24.8 83.5 24.8 M70.5 29.2 Q74.8 29.2 74.8 33.5 M83.5 29.2 Q79.2 29.2 79.2 33.5"
              fill="none"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
        </g>
      </g>
    </svg>
  );
}
