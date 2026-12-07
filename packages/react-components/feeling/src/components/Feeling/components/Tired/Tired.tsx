import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './tired.css';

// Left-side shapes only; the right side is the same shapes mirrored.
const levels: Record<
  FeelingIntensity,
  Tones & {
    lid?: string;
    shadow?: string;
    eye: string;
    glint?: [cx: number, cy: number, r: number];
    bag?: string;
    mouth: string;
  }
> = {
  // Drowsy: the lids sit halfway down over a slack mouth.
  [FeelingIntensity.Light]: {
    base: '#d8dcc8',
    shade: '#b7bea3',
    light: '#ecefe2',
    lid: 'M31 53.5 Q41 49 51.5 51.5',
    eye: 'M30 59 Q40 54.5 52 56.5 C51 64.5 32 65 30 59 Z',
    glint: [44, 61, 1.7],
    mouth: 'M48.5 85.5 Q60 83 71.5 85.5 Q60 88.5 48.5 85.5 Z',
  },
  // Worn out: heavy lids, bags, and a yawn coming on.
  [FeelingIntensity.Moderate]: {
    base: '#c3c9b0',
    shade: '#9fa78a',
    light: '#dde1cf',
    lid: 'M30.5 55 Q41 50 52 53',
    eye: 'M29.5 60 Q40 55 52.5 57.5 C51 64.5 32 65.5 29.5 60 Z',
    glint: [44, 61.5, 1.5],
    bag: 'M33 68 Q42 73 50.5 67.5 Q42 70.5 33 68 Z',
    mouth:
      'M53.5 86.5 C53.5 78.5 66.5 78.5 66.5 86.5 C66.5 94.5 53.5 94.5 53.5 86.5 Z',
  },
  // Exhausted: the eyes have given up and the jaw hangs open.
  [FeelingIntensity.High]: {
    base: '#a7ad92',
    shade: '#80876c',
    light: '#c6cbb4',
    shadow: 'M30 64 Q41 58 53 61 C52 70 42 75 30 64 Z',
    eye: 'M28.5 64 Q40 59.5 53 59.5 Q40 62.5 28.5 64 Z',
    bag: 'M31.5 66.5 Q42 77.5 52.5 66 Q42 73 31.5 66.5 Z',
    mouth: 'M48 89 Q60 79.5 72 89 Q71.5 97.5 60 97.5 Q48.5 97.5 48 89 Z',
  },
};

// Thick ink under a thin cream stroke, so the letters read on any background.
const zs = 'M93 22 H99 L93 29 H99 M103 6 H113 L103 17 H113';

export function Tired({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const { lid, shadow, eye, glint, bag, mouth, ...tones } = levels[intensity];
  const exhausted = intensity === FeelingIntensity.High;

  const side = (
    <>
      {/* The sunken shade around the shut eye sits under the ink. */}
      {shadow && <path d={shadow} fill={tones.shade} stroke="none" />}
      {lid && (
        <path d={lid} fill="none" strokeWidth="1.6" strokeLinecap="round" />
      )}
      <g className="tired-eye">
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
      {bag && <path d={bag} />}
    </>
  );

  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      data-intensity={intensity}
      {...props}
    >
      <g className="tired-head">
        <Head {...tones} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          {side}
          <g transform="translate(120 0) scale(-1 1)">{side}</g>
          <g className="tired-mouth">
            <path d={mouth} />
            {exhausted && (
              <path
                d="M53 95.5 C56 92 64 92 67 95.5 C64 97.5 56 97.5 53 95.5 Z"
                fill="#e8607a"
                stroke="none"
              />
            )}
          </g>
        </g>
      </g>
      {exhausted && (
        <g
          className="tired-zs"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={zs} stroke={ink} strokeWidth="5" />
          <path d={zs} stroke="#fbf4e1" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
