import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { withApp } from '../../../../.storybook/withApp';
import ModeToggle from '.';

const meta = {
  title: 'Elements/ModeToggle',
  component: ModeToggle,
  decorators: [withApp()],
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof ModeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('button', { name: 'Toggle light/dark mode' })).toBeVisible();
  },
};
