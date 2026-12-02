import type { Meta, StoryObj } from '@storybook/react-vite';
import RowBar from '.';

const meta: Meta<typeof RowBar> = {
  title: 'Elements/RowBar',
  component: RowBar,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    sharePercent: { control: { type: 'range', min: 0, max: 100, step: 1 } },
  },
  args: {
    name: 'Cuba Libre',
    value: '14 x',
    sharePercent: 60,
    className: 'w-80',
  },
};

export default meta;

type Story = StoryObj<typeof RowBar>;

export const Default: Story = {};

const recipes = [
  { name: 'Cuba Libre', count: 14 },
  { name: 'Bahama Mama', count: 9 },
  { name: 'Blue Lagoon', count: 8 },
  { name: 'Mai Tai', count: 6 },
  { name: 'Hurricane', count: 5 },
];

export const Ranking: Story = {
  render: () => (
    <div className='flex flex-col gap-1.5 w-80 bg-surface border border-border rounded-xl p-3.5'>
      {recipes.map(({ name, count }) => (
        <RowBar key={name} name={name} value={`${count} x`} sharePercent={(count / recipes[0].count) * 100} />
      ))}
    </div>
  ),
};
