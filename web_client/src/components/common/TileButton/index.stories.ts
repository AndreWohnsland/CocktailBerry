import type { Meta, StoryObj } from '@storybook/react-vite';
import { FaGear } from 'react-icons/fa6';
import { fn } from 'storybook/test';
import TileButton from '.';

const meta = {
  title: 'Elements/TileButton',
  component: TileButton,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    icon: { control: false },
  },
  args: { label: 'Configuration', icon: FaGear, onClick: fn() },
} satisfies Meta<typeof TileButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Quiet: Story = {};

export const LongLabel: Story = {
  args: {
    label: 'System Resource Usage',
  },
};
