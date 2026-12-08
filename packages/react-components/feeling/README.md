## Install

Add the workspace package to the app that uses it:

```sh
pnpm add @sanctuary/react-feeling --workspace --filter <app>
```

Styling comes from `@sanctuary/react-core/theme.css`, which the app imports once, right after Tailwind:

```css
@import 'tailwindcss';
@import '@sanctuary/react-core/theme.css';
```

## Usage

```tsx
import {
  Feeling,
  FeelingIntensity,
  FeelingType,
} from '@sanctuary/react-feeling';

<Feeling
  feeling={FeelingType.Sadness}
  intensity={FeelingIntensity.Moderate} // Light | Moderate | High, each with its own art
  selected={selected}
  loop="single" // or "infinite": how often the art animates on hover
  onClick={() => setSelected(!selected)}
/>;
```

## Adding a feeling

Each feeling's art is an inline SVG (one variant per intensity) plus a CSS file, in its own folder under `src/components/Feeling/components/`. Its keyframes start and end on the static pose, so the animation can stop on a loop boundary without a jump.

Add the feeling to `FeelingType` in `src/feelings.ts`; typecheck fails until it has art.
