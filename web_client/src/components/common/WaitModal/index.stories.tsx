import type { Meta, StoryObj } from '@storybook/react-vite';
import WaitModal from '.';

const meta: Meta<typeof WaitModal> = {
  title: 'Feedback/WaitModal',
  component: WaitModal,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    open: true,
    title: 'Restarting',
    description: 'The machine restarts. This page reloads when it is back.',
    takesLong: false,
    takesLongText: 'This takes longer than expected.',
  },
};

export default meta;

type Story = StoryObj<typeof WaitModal>;

export const Default: Story = {};

export const TakesLong: Story = { args: { takesLong: true } };
