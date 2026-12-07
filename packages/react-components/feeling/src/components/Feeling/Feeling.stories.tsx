import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fireEvent, userEvent, within } from 'storybook/test';
import { FeelingIntensity, FeelingType } from '../../feelings';
import { Feeling } from './Feeling';

const meta = {
  title: 'Components/Feeling',
  component: Feeling,
  args: { feeling: FeelingType.Sadness },
  argTypes: {
    feeling: { control: 'select', options: Object.values(FeelingType) },
    intensity: {
      control: 'inline-radio',
      options: Object.values(FeelingIntensity),
    },
  },
} satisfies Meta<typeof Feeling>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Hover to play the animation once; click to toggle selection. */
export const Default: Story = {
  render: function Toggle(args) {
    const [selected, setSelected] = useState(false);
    return (
      <Feeling
        {...args}
        selected={selected}
        onClick={() => setSelected(!selected)}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await userEvent.hover(button);
    await expect(button).toHaveAttribute('data-playing');
    // A single loop stops on the first loop boundary, even while still hovered.
    await fireEvent.animationIteration(button);
    await expect(button).not.toHaveAttribute('data-playing');
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(button);
    await userEvent.unhover(button);
  },
};

/** Every feeling at every intensity; each has its own art and animation. */
export const Gallery: Story = {
  render: (args) => (
    <div className="grid grid-cols-3 gap-3">
      {Object.values(FeelingType).flatMap((feeling) =>
        Object.values(FeelingIntensity).map((intensity) => (
          <Feeling
            key={feeling + intensity}
            {...args}
            feeling={feeling}
            intensity={intensity}
            aria-label={`${feeling}, ${intensity}`}
          />
        )),
      )}
    </div>
  ),
};

export const Selected: Story = { args: { selected: true } };

/** Keeps looping while hovered or focused, then finishes the current loop. */
export const Infinite: Story = { args: { loop: 'infinite' } };
