# @sanctuary/tools-storybook

Components that shape the pages of `apps/storybook`. The app decides how Storybook looks and wires these in; stories stay next to their component.

- `ComponentPage`: the single page each component gets, with Overview (every story), Code (the package README) and Changelog tabs.

Styled with the tokens from `@sanctuary/react-core/theme.css`; `apps/storybook/.storybook/preview.css` adds this package as a Tailwind source.
