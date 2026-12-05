import type { Meta, StoryObj } from '@storybook/react-vite';
import { FaUserTie } from 'react-icons/fa6';
import SessionBadge from '.';

const meta = {
  title: 'Elements/SessionBadge',
  component: SessionBadge,
  parameters: {
    layout: 'centered',
  },
  decorators: [
    (Story) => (
      <div className='flex w-62'>
        <Story />
      </div>
    ),
  ],
  args: { icon: FaUserTie, children: 'Alice' },
} satisfies Meta<typeof SessionBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
