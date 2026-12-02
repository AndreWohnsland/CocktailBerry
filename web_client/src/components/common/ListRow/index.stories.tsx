import type { Meta, StoryObj } from '@storybook/react-vite';
import { MdNoDrinks } from 'react-icons/md';
import { fn } from 'storybook/test';
import ListRow from '.';

const meta: Meta<typeof ListRow> = {
  title: 'Elements/ListRow',
  component: ListRow,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    label: 'Bahama Mama',
    onClick: fn(),
  },
  decorators: [
    (Story) => (
      <div className='w-80'>
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof ListRow>;

export const Default: Story = {};

export const WithState: Story = {
  args: {
    children: <MdNoDrinks size={20} aria-label='Alcohol-free available' className='shrink-0' />,
  },
};

export const Muted: Story = {
  args: {
    muted: true,
    children: <span className='shrink-0 text-caption'>Disabled</span>,
  },
};

export const LongLabel: Story = {
  args: {
    label: 'Long Island Iced Tea with a very long name',
  },
};
