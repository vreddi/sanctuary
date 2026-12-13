import { type ReactNode, useId } from 'react';

// How one material's tuft is painted: its fill from light to shade, its outline, and the detail that sets it apart.
type Paint = {
  tones: [light: string, mid: string, shade: string];
  line: string;
  /** The thread colour of a stitch mark. */
  accent?: string;
};
type Look = Paint & { mark?: keyof typeof marks };

const looks: Record<string, Look> = {
  Cotton: {
    tones: ['#ffffff', '#f7f0e4', '#e2d3bb'],
    line: '#a9875c',
    mark: 'boll',
  },
  Linen: {
    tones: ['#f6ecd0', '#e7d5a6', '#cbb27a'],
    line: '#96783f',
    mark: 'weave',
  },
  Wool: {
    tones: ['#fdf6e8', '#f0e0c3', '#d6be97'],
    line: '#a17e50',
    mark: 'curl',
  },
  Cashmere: {
    tones: ['#f6ddc9', '#e5bfa2', '#c89878'],
    line: '#906247',
    mark: 'curl',
  },
  Denim: {
    tones: ['#aac2e8', '#7494cc', '#4d6cab'],
    line: '#31467a',
    mark: 'stitch',
    accent: '#f6b25e',
  },
  Leather: {
    tones: ['#d29a6c', '#ab6f45', '#85502e'],
    line: '#59331c',
    mark: 'stitch',
    accent: '#f6e2bd',
  },
  Suede: {
    tones: ['#e0bd97', '#c69d75', '#a57c56'],
    line: '#775533',
    mark: 'dots',
  },
  Silk: {
    tones: ['#fff0f4', '#f8ccd8', '#e8a3b8'],
    line: '#b26a82',
    mark: 'sheen',
  },
  Polyester: {
    tones: ['#def5f5', '#aadee2', '#79bec7'],
    line: '#448894',
    mark: 'sheen',
  },
  Nylon: {
    tones: ['#ebe6fb', '#c6baee', '#a091d8'],
    line: '#6858a4',
    mark: 'sheen',
  },
  Elastane: {
    tones: ['#ffe0d4', '#ffb7a2', '#ee8c76'],
    line: '#b25544',
    mark: 'zigzag',
  },
  Viscose: {
    tones: ['#e4f6df', '#b7e1b0', '#8ac584'],
    line: '#508a4d',
    mark: 'sheen',
  },
  Fleece: {
    tones: ['#f4f6fa', '#d7deea', '#b3bfd2'],
    line: '#717f99',
    mark: 'curl',
  },
  Canvas: {
    tones: ['#f2ead8', '#ddcfb0', '#c0ad86'],
    line: '#887244',
    mark: 'weave',
  },
};
// A material we have no look for still gets a tuft.
const plain: Look = {
  tones: ['#f5f1ea', '#ded6c9', '#c1b6a4'],
  line: '#8a7e6d',
};
// Other names the same fibres go by.
const words: Record<string, Look> = {
  ...looks,
  Spandex: looks.Elastane,
  Lycra: looks.Elastane,
  Rayon: looks.Viscose,
};

/** The materials that have a look of their own, for suggesting as the user types. */
export const fabrics = Object.keys(looks);

// The tuft is these overlapping puffs, the big middle one last.
const puffs = [
  [24, 15, 9],
  [14, 19.5, 8],
  [34, 19.5, 8],
  [10.5, 29, 7.5],
  [37.5, 29, 7.5],
  [17, 36, 8],
  [31, 36, 8],
  [24, 26, 13],
];

const marks = {
  // The leaves a cotton boll sits in.
  boll: () => (
    <g stroke="#6d8647" strokeWidth="1.4" strokeLinejoin="round" fill="#a9c376">
      <path d="M24 45.5c-5.5-.6-8.6-3.6-9.6-7.6 3.8.2 7.2 1.8 9.6 4.6z" />
      <path d="M24 45.5c5.5-.6 8.6-3.6 9.6-7.6-3.8.2-7.2 1.8-9.6 4.6z" />
    </g>
  ),
  curl: ({ line }) => (
    <g
      fill="none"
      stroke={line}
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity=".7"
    >
      <path d="M17 27.5a3.2 3.2 0 1 1 3.2 3.2" />
      <path d="M27.5 31a3 3 0 1 1 3 3" />
      <path d="M24 19.5a2.4 2.4 0 1 1 2.4 2.4" />
    </g>
  ),
  weave: ({ line }) => (
    <path
      d="M16 24h16M15 29h18M17 34h14M19.5 20.5v16M24 19.5v18M28.5 20.5v16"
      fill="none"
      stroke={line}
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity=".55"
    />
  ),
  stitch: ({ accent }) => (
    <path
      d="M12 30.5Q24 40 36 30.5"
      fill="none"
      stroke={accent}
      strokeWidth="2"
      strokeLinecap="round"
      strokeDasharray="3.2 3"
    />
  ),
  dots: ({ line }) => (
    <g fill={line} opacity=".5">
      {[
        [18, 26],
        [24, 31],
        [30, 26],
        [20, 35],
        [29, 36],
        [24, 21],
      ].map(([cx, cy]) => (
        <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r="1.2" />
      ))}
    </g>
  ),
  sheen: () => (
    <g fill="none" stroke="#fff" strokeLinecap="round" opacity=".85">
      <path d="M25 32l9-8" strokeWidth="2.4" />
      <path d="M30 34.5l5.5-5" strokeWidth="1.6" />
    </g>
  ),
  // Stretch.
  zigzag: ({ line }) => (
    <path
      d="M13 31l3.7-3.6 3.7 3.6 3.6-3.6 3.7 3.6 3.7-3.6 3.6 3.6"
      fill="none"
      stroke={line}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity=".7"
    />
  ),
} satisfies Record<string, (paint: Paint) => ReactNode>;

/**
 * A soft tuft in the material's own colours, to sit beside its name. "Organic cotton" and "Merino wool" find
 * their fibre by the word inside them. Decorative: the name next to it says what it is.
 */
export function Fluff({
  material,
  className,
}: {
  material: string;
  className?: string;
}) {
  const shade = useId();
  const typed = material.toLowerCase();
  const word = Object.keys(words).find((name) =>
    typed.includes(name.toLowerCase()),
  );
  const look = word ? words[word] : plain;
  const { tones, line } = look;
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      {/* One gradient across the whole tuft, so the puffs shade as a single form. */}
      <linearGradient
        id={shade}
        gradientUnits="userSpaceOnUse"
        x1="13"
        y1="8"
        x2="36"
        y2="45"
      >
        <stop offset="0" stopColor={tones[0]} />
        <stop offset=".55" stopColor={tones[1]} />
        <stop offset="1" stopColor={tones[2]} />
      </linearGradient>
      {/* Stroked puffs first, filled puffs over them: only the outer edge of the outline is left showing. */}
      {puffs.map(([cx, cy, r]) => (
        <circle
          key={`${cx} ${cy}`}
          cx={cx}
          cy={cy}
          r={r}
          fill={line}
          stroke={line}
          strokeWidth="5"
        />
      ))}
      {puffs.map(([cx, cy, r]) => (
        <circle
          key={`${cx} ${cy}`}
          cx={cx}
          cy={cy}
          r={r}
          fill={`url(#${shade})`}
        />
      ))}
      <path
        d="M15.5 25.5q1.5-5 6.5-6M33 26q-.5-4.500-5-6M12 34.5q2.5 3.5 7 2.5M36.5 34q-3 4-8 2.5"
        fill="none"
        stroke={tones[2]}
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity=".9"
      />
      {look.mark && marks[look.mark](look)}
      <g fill="none" stroke="#fff" strokeLinecap="round" opacity=".9">
        <path d="M18.5 13q2-3.6 6-4" strokeWidth="2.2" />
        <path d="M9.5 17.5q.7-2.2 2.6-3.3" strokeWidth="1.8" />
      </g>
      <path
        d="M40 3.5q.7 4.8 5.5 5.5-4.800.7-5.500 5.5-.7-4.800-5.500-5.500 4.800-.7 5.500-5.500z"
        fill="#fff8dc"
        stroke="#e6b45a"
        strokeWidth=".9"
        strokeLinejoin="round"
      />
    </svg>
  );
}
