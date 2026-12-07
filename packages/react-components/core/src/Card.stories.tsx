import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, domains } from '.';

const meta = {
  title: 'Core/Card',
  component: Card,
  argTypes: { domain: { control: 'select', options: domains } },
  args: {
    title: 'Fitness',
    domain: 'fitness',
    className: 'w-80',
    children: <p className="text-ink-400">Three sessions logged this week.</p>,
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithDomain: Story = {};
export const Plain: Story = { args: { domain: undefined, title: 'Character' } };
