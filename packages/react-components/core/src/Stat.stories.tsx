import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stat, domains } from '.';

const meta = {
  title: 'Core/Stat',
  component: Stat,
  argTypes: { domain: { control: 'select', options: domains } },
  args: { label: 'Resting HR', value: 58, unit: 'bpm', domain: 'health' },
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Level: Story = {
  args: { label: 'Level', value: 12, unit: undefined, domain: undefined },
};
