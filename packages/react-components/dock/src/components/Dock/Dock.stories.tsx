import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import {
  Barbell,
  BowlFood,
  CoatHanger,
  House,
  ListChecks,
  MagnifyingGlass,
} from '@phosphor-icons/react';
import { Dock } from './Dock';

const meta = {
  title: 'Components/Dock',
  component: Dock,
  args: {
    items: [
      { href: '/', label: 'Home', icon: House },
      { href: '/search', label: 'Search', icon: MagnifyingGlass },
      { href: '/wardrobe/', label: 'Wardrobe', icon: CoatHanger },
      { href: '/fitness/', label: 'Fitness', icon: Barbell },
      { href: '/tasks/', label: 'Tasks', icon: ListChecks },
      { href: '/food/', label: 'Food', icon: BowlFood },
    ],
    current: '/',
  },
  // Only the link matching `current` is marked as the current page.
  play: async ({ args, canvasElement }) => {
    for (const link of within(canvasElement).getAllByRole('link')) {
      const current = link.getAttribute('href') === args.current;
      await expect(link.getAttribute('aria-current')).toBe(
        current ? 'page' : null,
      );
    }
  },
} satisfies Meta<typeof Dock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {};
export const Fitness: Story = { args: { current: '/fitness/' } };
