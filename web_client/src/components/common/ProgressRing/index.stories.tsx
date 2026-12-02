import type { Meta, StoryObj } from '@storybook/react-vite';
import ProgressRing from '.';

const meta: Meta<typeof ProgressRing> = {
  title: 'Elements/ProgressRing',
  component: ProgressRing,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    percent: { control: { type: 'range', min: 0, max: 100, step: 1 } },
  },
  args: {
    percent: 64,
    label: 'Progress',
    className: 'w-60 p-3',
    children: <div className='size-full rounded-full bg-surface' />,
  },
};

export default meta;

type Story = StoryObj<typeof ProgressRing>;

export const Default: Story = {};

export const Empty: Story = { args: { percent: 0 } };

export const Complete: Story = { args: { percent: 100 } };

export const Small: Story = { args: { className: 'w-32 p-3' } };
