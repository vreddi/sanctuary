import type { ComponentProps } from 'react';
import { FeelingIntensity } from '../../../../feelings';
import { Head, ink, type Tones } from '../Head/Head';
import './masked.css';

const tones: Record<FeelingIntensity, Tones> = {
  [FeelingIntensity.Light]: {
    base: '#d9d2ea',
    shade: '#b5aad3',
    light: '#eeeaf7',
  },
  [FeelingIntensity.Moderate]: {
    base: '#b9add9',
    shade: '#9183bd',
    light: '#d8d0ec',
  },
  [FeelingIntensity.High]: {
    base: '#9486bf',
    shade: '#6c5f9c',
    light: '#b9aedb',
  },
};

const cream = '#fbf4e1';
const mirror = 'translate(120 0) scale(-1 1)';

// The mask covers more of the face as the feeling grows: half, then all of it, then nobody behind it.
export function Masked({
  intensity,
  ...props
}: ComponentProps<'svg'> & { intensity: FeelingIntensity }) {
  const half = intensity === FeelingIntensity.Light;
  const hollow = intensity === FeelingIntensity.High;

  // Right-side shapes; the left side is the same shapes mirrored.
  const realSide = (
    <>
      <path d="M70 43.5 C78 42.5 85 44 91 47.5 C84 45.8 77 45.5 69.5 46.2 Z" />
      <path d="M69 52 Q80 51.5 91 55 C90 64.5 71.5 66 69 52 Z" />
      <circle cx="75.5" cy="56.5" r="1.9" fill="#fff" stroke="none" />
    </>
  );
  const maskSide = (
    <>
      <path d="M93.5 47 L101.5 45" fill="none" strokeWidth="3" />
      <circle cx="82.5" cy="71.5" r="5" fill="#f5a9b8" stroke="none" />
      <path d="M66 43 C72 38.5 81 38.5 87.5 43.5 C81 41.3 72.5 41.2 66 43 Z" />
      <path d="M65.5 55.5 C67 47 85 47 86.5 55.5 C85 62 67 62 65.5 55.5 Z" />
    </>
  );

  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      data-intensity={intensity}
      {...props}
    >
      <g className="masked-head">
        <Head {...tones[intensity]} />
        {/* The thin stroke only rounds off the tips of the filled shapes. */}
        <g fill={ink} stroke={ink} strokeWidth="1.2" strokeLinejoin="round">
          {/* The weary face underneath; the hollow mask never moves, so it needs none. */}
          {!hollow && (
            <>
              {realSide}
              <g transform={mirror}>{realSide}</g>
              <path d="M47 83.5 Q60 80 73 83.5 Q60 85.5 47 83.5 Z" />
            </>
          )}
          <g className="masked-mask">
            <path
              d={
                half
                  ? 'M57 32.5 C78 31 94 36 94 47 C94 75 80 98 62 98 C58 98 57 95 58 91 C60 76 54 56 57 32.5 Z'
                  : 'M26 47 C26 30 94 30 94 47 C94 75 80 98 60 98 C40 98 26 75 26 47 Z'
              }
              fill={cream}
              strokeWidth="3.5"
            />
            <path
              d="M92 54 C90.5 75 79 93.5 63 96 C79 91 88.5 75 92 54 Z"
              fill="#e5d8b9"
              stroke="none"
            />
            {maskSide}
            {!half && <g transform={mirror}>{maskSide}</g>}
            {/* Eyes behind the eyeholes; the hollow mask only shows them mid-animation. */}
            <g
              className="masked-pupils"
              fill="#fff"
              stroke="none"
              opacity={hollow ? 0 : 1}
            >
              {!half && <circle cx="45.5" cy="57" r="2.3" />}
              <circle cx="74.5" cy="57" r="2.3" />
            </g>
            {half ? (
              <path d="M59.5 84.5 Q69 86 77 77 Q71.5 91 59.5 88.8 Z" />
            ) : hollow ? (
              <g className="masked-grin">
                <path
                  d="M41.5 76.5 Q60 81.5 78.5 76.5 Q79 93 60 94 Q41 93 41.5 76.5 Z"
                  fill="#fff"
                  strokeWidth="3"
                />
                <path
                  d="M42.5 85.5 Q60 88.5 77.5 85.5 M51 79.5 V92.5 M60 80 V93.5 M69 79.5 V92.5"
                  fill="none"
                  strokeWidth="1.6"
                />
              </g>
            ) : (
              <path d="M44 78 Q60 96 76 78 Q60 87 44 78 Z" />
            )}
          </g>
        </g>
      </g>
    </svg>
  );
}
