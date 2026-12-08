export const ink = '#141217';

export type Tones = { base: string; shade: string; light: string };

// The round head every feeling is drawn on, in a 120x120 viewBox.
export function Head({ base, shade, light }: Tones) {
  return (
    <>
      {/* The lighter disc sits up-left of the darker one, leaving a shade crescent bottom-right. */}
      <circle cx="60" cy="60" r="47" fill={shade} />
      <circle cx="57.5" cy="56.5" r="43.5" fill={base} />
      <path
        d="M27 44 A37 37 0 0 1 47 26"
        fill="none"
        stroke={light}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="60" cy="60" r="47" fill="none" stroke={ink} strokeWidth="5" />
    </>
  );
}
