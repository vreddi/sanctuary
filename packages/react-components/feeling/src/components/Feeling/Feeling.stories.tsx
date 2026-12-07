import type { Meta, StoryObj } from '@storybook/react-vite';
import { Feeling } from './Feeling';

const meta = {
  title: 'Components/Feeling',
  component: Feeling,
  args: { children: 'Feeling' },
} satisfies Meta<typeof Feeling>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
