import { create } from 'storybook/theming/create';

// Hex copies of the ink tokens in @sanctuary/react-core/theme.css: Storybook's theme cannot read CSS variables.
export default create({
  base: 'dark',
  brandTitle: 'Sanctuary',
  fontBase: "'Space Grotesk Variable', ui-sans-serif, system-ui, sans-serif",
  fontCode: "'JetBrains Mono Variable', ui-monospace, monospace",
  appBg: '#090a14',
  appContentBg: '#090a14',
  appPreviewBg: '#090a14',
  appBorderColor: '#1d2130',
  barBg: '#10131f',
  inputBg: '#10131f',
  inputBorder: '#303448',
  textColor: '#eceef5',
  textMutedColor: '#8c91a5',
});
