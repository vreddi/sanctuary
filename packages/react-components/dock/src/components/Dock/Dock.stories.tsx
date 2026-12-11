import type { Meta, StoryObj } from '@storybook/react-vite';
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
} satisfies Meta<typeof Dock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {};
export const Fitness: Story = { args: { current: '/fitness/' } };
