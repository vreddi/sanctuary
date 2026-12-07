import { useOf } from '@storybook/addon-docs/blocks';
import type { Preview } from '@storybook/react-vite';
import { ComponentPage } from '@sanctuary/tools-storybook';
import theme from './theme';
import './preview.css';

// Each component package documents itself: README.md feeds the Code tab, CHANGELOG.md the Changelog tab.
const packages = '../../../packages/react-components';
const markdown = import.meta.glob<string>(
  '../../../packages/react-components/*/{README,CHANGELOG}.md',
  { query: '?raw', import: 'default', eager: true },
);
const names = import.meta.glob<string>(
  '../../../packages/react-components/*/package.json',
  { import: 'name', eager: true },
);

function Page() {
  // fileName is the stories file, e.g. ../../packages/react-components/feeling/src/…
  const { fileName } = useOf('meta', ['meta']).preparedMeta.parameters;
  const root = `${packages}/${/react-components\/([^/]+)/.exec(fileName)?.[1]}`;
  return (
    <ComponentPage
      packageName={names[`${root}/package.json`]}
      readme={markdown[`${root}/README.md`]}
      changelog={markdown[`${root}/CHANGELOG.md`]}
    />
  );
}

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: { matchers: { color: /(background|color)$/i } },
    a11y: { test: 'error' },
    docs: { page: Page, theme },
  },
};

export default preview;
