import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import StrengthControl from './StrengthControl';

const meta = {
  title: 'Input/StrengthControl',
  component: StrengthControl,
  parameters: {
    layout: 'centered',
  },
  args: { available: ['virgin', 'low', 'high'], value: 'normal', onChange: () => {} },
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return (
      <div className='w-90'>
        <StrengthControl {...args} value={value} onChange={setValue} />
      </div>
    );
  },
} satisfies Meta<typeof StrengthControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllStrengths: Story = {};

export const VirginOnly: Story = {
  args: { available: ['virgin'] },
};
