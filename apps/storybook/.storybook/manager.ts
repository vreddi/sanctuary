import { addons } from 'storybook/manager-api';
import theme from './theme';

addons.setConfig({
  theme,
  // One page per component: its stories show on that page, not as sidebar entries.
  sidebar: { filters: { pages: (item) => item.type === 'docs' } },
});
