import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './mischievous.css';

// The face is lopsided: only the eye shape is mirrored, and both glints sit to the right for a sideways glance.
const levels: Record<
  FeelingIntensity,
  Tones & {
    lowBrow: string;
    highBrow: string;
    eye: string;
    mouth: string;
    teeth?: string;
  }
> = {
  // Cheeky: one brow up and a smirk.
  [FeelingIntensity.Light]: {
    base: '#d7eda6',
    shade: '#b3d374',
    light: '#eef8d2',
    lowBrow: 'M51.5 47 C44 44.5 36 44 29.5 45 C36 46 43.5 48 51 50.5 Z',
    highBrow: 'M68 42 C74 36.5 85 36 91.5 41 C85 38.8 75.5 39.3 68.5 44.5 Z',
    eye: 'M32 55 Q42 51.5 52 55 C51 64 33 64 32 55 Z',
    mouth: 'M46 83.5 Q62 87.5 75 77 Q65 92 46 86.5 Z',
  },
  // Scheming: narrowed eyes over a crooked grin.
  [FeelingIntensity.Moderate]: {
    base: '#b5e06c',
    shade: '#8dbf45',
    light: '#dbf2a8',
    lowBrow: 'M52.5 48 C45 44 36 41.5 28.5 41 C35.5 44.5 43.5 48.5 52 53 Z',
    highBrow: 'M67.5 41 C74 34 86 33.5 93 39.5 C86 36.5 76 37 68.5 44.5 Z',
    eye: 'M31 52 L52 56.5 C50.5 65 32.5 64.5 31 52 Z',
    mouth: 'M42 80 Q61 86.5 79 73 Q75 93 57 92 Q45 90 42 80 Z',
    teeth: 'M46.5 83 Q61 87.5 75.5 78 Q74.5 82 72.5 84.5 Q61 90.5 49 86.5 Z',
  },
  // Devilish: horns out, grinning ear to ear.
  [FeelingIntensity.High]: {
    base: '#8fd04a',
    shade: '#63a52f',
    light: '#c4ec8d',
    lowBrow: 'M53 48.5 C45 43.5 36 40 27.5 39 C34.5 43.5 43 48.5 52 54 Z',
    highBrow: 'M67 46 C73 37 84 33.5 93.5 36.5 C85.5 36.5 77 40 68.5 49.5 Z',
    eye: 'M30 51 L52.5 57 C51 66 33 66 30 51 Z',
    mouth: 'M39.5 78 Q60 86 82 70.5 Q79 96 58 96 Q43 94 39.5 78 Z',
    teeth: 'M44.5 81.5 Q60 87.5 78.5 76 Q77.5 81 75 84 Q60 91.5 47.5 86 Z',
  },
};

const mirror = 'translate(120 0) scale(-1 1)';

export function Mischievous({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const { lowBrow, highBrow, eye, mouth, teeth, ...tones } = levels[intensity];
  const devilish = intensity === FeelingIntensity.High;

  // Drawn before the head, so its outline covers the base of the horn.
  const horn = (
    <path
      d="M28 26 C24 16 26 8 32 4 C32 11 37 16 44 17 Z"
      fill="#fbf4e1"
      stroke={ink}
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
  );

  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      data-intensity={intensity}
      {...props}
    >
      <g className="mischievous-head">
        {devilish && (
          <>
            {horn}
            <g transform={mirror}>{horn}</g>
          </>
        )}
        <Head {...tones} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          <path d={lowBrow} />
          <path className="mischievous-brow" d={highBrow} />
          <path d={eye} />
          <path d={eye} transform={mirror} />
          <g className="mischievous-glints" fill="#fff" stroke="none">
            <circle cx="47" cy="58.5" r="2" />
            <circle cx="83" cy="58.5" r="2" />
          </g>
          <g className="mischievous-mouth">
            <path d={mouth} />
            {teeth && <path d={teeth} fill="#fff" stroke="none" />}
            {devilish && (
              <path
                d="M52 92.5 Q60 87.5 69 91.5 Q61 95.5 52 92.5 Z"
                fill="#e8607a"
                stroke="none"
              />
            )}
          </g>
        </g>
      </g>
    </svg>
  );
}
