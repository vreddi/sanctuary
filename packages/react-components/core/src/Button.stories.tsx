import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '.';

const meta = {
  title: 'Core/Button',
  component: Button,
  args: { children: 'Log workout' },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Ghost: Story = { args: { variant: 'ghost' } };
export const Disabled: Story = { args: { disabled: true } };
