import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent } from 'storybook/test';
import { withApp } from '../../../.storybook/withApp';
import RefillPrompt from './RefillPrompt';

const meta = {
  title: 'Pages/Preparation/Refill prompt',
  component: RefillPrompt,
  decorators: [withApp()],
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    isOpen: true,
    bottleNumber: 6,
    message: 'Not enough Vodka in bottle 6: 120 ml needed, 80 ml left.',
    onClose: fn(),
  },
} satisfies Meta<typeof RefillPrompt>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async () => {
    const apply = await screen.findByRole('button', { name: 'Apply Refill' });
    await expect(apply).toBeDisabled();
    await userEvent.click(screen.getByRole('checkbox'));
    await expect(apply).toBeEnabled();
  },
};

export const Tablet: Story = { globals: { viewport: { value: 'tablet', isRotated: false } } };
