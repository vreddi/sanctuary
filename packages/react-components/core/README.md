## Install

Add the workspace package to the app that uses it:

```sh
pnpm add @sanctuary/react-core --workspace --filter <app>
```

Import the design tokens once, right after Tailwind:

```css
@import 'tailwindcss';
@import '@sanctuary/react-core/theme.css';
```

## Usage

```tsx
import { Button, Card, Dock, Stat, StatBar } from '@sanctuary/react-core';
```
