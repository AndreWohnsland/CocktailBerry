import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import ServingSizeButtons from './ServingSizeButtons';

const meta: Meta<typeof ServingSizeButtons> = {
  title: 'Elements/ServingSizeButtons',
  component: ServingSizeButtons,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ width: 358 }}>
        <Story />
      </div>
    ),
  ],
  args: { onSelect: fn() },
};

export default meta;
type Story = StoryObj<typeof ServingSizeButtons>;

export const Default: Story = {
  args: {
    servings: [{ amount: 200 }, { amount: 250 }, { amount: 300 }],
  },
};

export const WithPrices: Story = {
  args: {
    servings: [
      { amount: 200, price: '3.00 €' },
      { amount: 250, price: '4.50 €' },
      { amount: 300, price: '6.00 €' },
    ],
  },
};

export const SingleLabelled: Story = {
  args: {
    servings: [{ amount: 0, label: 'Be Surprised!' }],
  },
};

export const Disabled: Story = {
  args: {
    servings: [{ amount: 200 }, { amount: 250 }, { amount: 300 }],
    disabled: true,
  },
};
