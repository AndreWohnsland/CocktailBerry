import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import Switch from '.';

const meta: Meta<typeof Switch> = {
  title: 'Elements/Switch',
  component: Switch,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className='w-80'>
        <Story />
      </div>
    ),
  ],
  args: {
    value: false,
    label: 'Use scale assist',
    handleInputChange: fn(),
  },
};

export default meta;

type Story = StoryObj<typeof Switch>;

export const Off: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByText('Use scale assist'));
    await expect(args.handleInputChange).toHaveBeenCalledWith(true);
  },
};

export const On: Story = { args: { value: true } };

export const Disabled: Story = { args: { value: true, disabled: true } };
