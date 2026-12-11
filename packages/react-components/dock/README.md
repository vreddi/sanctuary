## Install

Add the workspace package to the app that uses it:

```sh
pnpm add @sanctuary/react-dock --workspace --filter <app>
```

Styling comes from `@sanctuary/react-core/theme.css`, which the app imports once, right after Tailwind.

## Usage

```tsx
import { Dock } from '@sanctuary/react-dock';
```

Components live in `src/components/<Name>/`; their stories, this file and `CHANGELOG.md` show up on the component's page in `apps/storybook` automatically.
