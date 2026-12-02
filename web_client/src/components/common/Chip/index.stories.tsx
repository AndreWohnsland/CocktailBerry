import type { Meta, StoryObj } from '@storybook/react-vite';
import Chip from '.';

const meta: Meta<typeof Chip> = {
  title: 'Elements/Chip',
  component: Chip,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    children: 'INFO',
  },
};

export default meta;
type Story = StoryObj<typeof Chip>;

export const Muted: Story = {};

export const Secondary: Story = {
  args: { tone: 'secondary', children: 'WARNING' },
};

export const Danger: Story = {
  args: { tone: 'danger', children: 'ERROR' },
};

export const Highlight: Story = {
  args: { tone: 'highlight', children: 'Currently active' },
};

export const OnPhoto: Story = {
  args: { tone: 'onPhoto', children: 'Also alcohol-free' },
  decorators: [
    (Story) => (
      <div className='p-6 bg-[linear-gradient(135deg,#f59e0b,#be123c)]'>
        <Story />
      </div>
    ),
  ],
};
