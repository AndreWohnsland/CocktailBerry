import type { Meta, StoryObj } from '@storybook/react-vite';
import PaymentWaiting from '.';

const meta: Meta<typeof PaymentWaiting> = {
  title: 'Payment/PaymentWaiting',
  component: PaymentWaiting,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className='max-w-sm text-center'>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
