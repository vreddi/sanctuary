import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './misunderstood.css';

// The face is lopsided: each brow is its own shape, and only the eye shape is mirrored.
const levels: Record<
  FeelingIntensity,
  Tones & {
    leftBrow: string;
    rightBrow: string;
    eye: string;
    glints: [left: number, right: number, cy: number, r: number];
    mouth: string;
  }
> = {
  // Puzzled: one brow up and a small mouth pushed to the side, "...huh?"
  [FeelingIntensity.Light]: {
    base: '#e6d5df',
    shade: '#cbb0c1',
    light: '#f3e9ef',
    leftBrow: 'M51 47.5 C44 46 36.5 46 30 47.5 C36.5 48 43.5 48.8 50.8 50.6 Z',
    rightBrow: 'M68 41.5 C74 35.5 85 35 91.5 40 C85 37.8 75.5 38.5 68.6 44 Z',
    eye: 'M35 57.5 C35 50.5 49 50.5 49 57.5 C49 65 35 65 35 57.5 Z',
    glints: [45, 81, 55.5, 2],
    mouth: 'M54.5 85 Q63 84.5 71.5 87.5 Q63 88.5 54.5 87.8 Z',
  },
  // Frustrated: one brow knit, one lifted, eyes glancing away and a wobbly mouth.
  [FeelingIntensity.Moderate]: {
    base: '#d0b3c6',
    shade: '#ae8aa2',
    light: '#e7d4e0',
    leftBrow: 'M52 47.5 C45 44.5 37 43 30 43 C37 45 44 48 51.5 51.5 Z',
    rightBrow: 'M68 39.5 C75.5 39 84.5 41 91 45.5 C84 43.5 76 43 68 43.5 Z',
    eye: 'M31 55 Q41 51.5 51 55 C50 65 32 65 31 55 Z',
    glints: [36.5, 72.5, 57.5, 2.1],
    mouth:
      'M45 86 C49 81.5 52.5 81.5 56 85 C59.5 88.5 63.5 88.5 67 85 C70.5 81.5 73.5 81.5 76 84.5 C73.5 85 71 85 68 88.5 C64 92 59 92 55.5 88.5 C52.5 85.5 49.5 85 45 86 Z',
  },
  // Deflated: brows sag apart, lids droop, and the words come out as a question.
  [FeelingIntensity.High]: {
    base: '#bf97b1',
    shade: '#9a6f8b',
    light: '#dab9ce',
    leftBrow: 'M52.5 36.5 C43 38 33.5 43.5 27 51.5 C34.5 46.8 43 43 53 41.5 Z',
    rightBrow: 'M67.5 39.5 C77 40 86 43 93 48.5 C86 46 77 44 67.5 44 Z',
    eye: 'M30.5 57.5 Q41 54 52 55.5 C51 66 33 66.5 30.5 57.5 Z',
    glints: [44, 76, 61, 1.9],
    mouth:
      'M43 93 C44.5 86 49 82.5 54 85 C57.5 86.8 62.5 86.8 66 85 C71 82.5 75.5 86 77 93 C73.5 89.5 70.5 88.5 67 90 C62.5 92 57.5 92 53 90 C49.5 88.5 46.5 89.5 43 93 Z',
  },
};

const mirror = 'translate(120 0) scale(-1 1)';
const cream = '#fbf4e1';
const question =
  'M98.5 15 C98.5 8.5 111.5 8.5 111.5 15.5 C111.5 20.5 105 21 105 26';

export function Misunderstood({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const { leftBrow, rightBrow, eye, glints, mouth, ...tones } =
    levels[intensity];
  const deflated = intensity === FeelingIntensity.High;

  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      data-intensity={intensity}
      {...props}
    >
      <g className="misunderstood-head">
        <Head {...tones} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          <path className="misunderstood-brow" d={leftBrow} />
          <path className="misunderstood-brow" d={rightBrow} />
          <path d={eye} />
          <path d={eye} transform={mirror} />
          <g fill="#fff" stroke="none">
            <circle cx={glints[0]} cy={glints[2]} r={glints[3]} />
            <circle cx={glints[1]} cy={glints[2]} r={glints[3]} />
          </g>
          <path className="misunderstood-mouth" d={mouth} />
        </g>
      </g>
      {/* Outside the head, so the head's tilt never swings it out of the corner. */}
      {deflated && (
        <g
          className="misunderstood-question"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* An ink outline under a cream stroke, like the other add-ons. */}
          <path d={question} stroke={ink} strokeWidth="8" />
          <path d={question} stroke={cream} strokeWidth="3.5" />
          <circle
            cx="105"
            cy="33"
            r="3"
            fill={cream}
            stroke={ink}
            strokeWidth="2.2"
          />
        </g>
      )}
    </svg>
  );
}
