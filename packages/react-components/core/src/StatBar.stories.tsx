import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatBar, domains } from '.';

const meta = {
  title: 'Core/StatBar',
  component: StatBar,
  argTypes: { domain: { control: 'select', options: domains } },
  args: {
    label: 'Weekly goal',
    value: 4,
    max: 5,
    domain: 'goals',
    className: 'w-80',
  },
} satisfies Meta<typeof StatBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllDomains: Story = {
  render: (args) => (
    <div className="grid w-80 gap-4">
      {domains.map((domain, i) => (
        <StatBar
          key={domain}
          {...args}
          label={domain}
          domain={domain}
          value={(i + 1) * 18}
          max={100}
        />
      ))}
    </div>
  ),
};
