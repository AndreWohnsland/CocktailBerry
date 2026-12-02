import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import SegmentedControl from '.';

const meta: Meta<typeof SegmentedControl> = {
  title: 'Input/SegmentedControl',
  component: SegmentedControl,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    label: 'Strength',
    value: 'normal',
    options: [
      { value: 'virgin', label: 'Virgin' },
      { value: 'light', label: 'Light' },
      { value: 'normal', label: 'Normal' },
      { value: 'strong', label: 'Strong' },
    ],
    className: 'w-90',
  },
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return <SegmentedControl {...args} value={value} onChange={setValue} />;
  },
};

export default meta;

type Story = StoryObj<typeof SegmentedControl>;

export const Default: Story = {};

export const TwoOptions: Story = {
  args: {
    value: 'ml',
    options: [
      { value: 'ml', label: 'ml' },
      { value: 'oz', label: 'oz' },
    ],
    className: 'w-40',
  },
};
