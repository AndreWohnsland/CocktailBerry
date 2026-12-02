import type { Meta, StoryObj } from '@storybook/react-vite';

import RemoveButton from '.';

const meta: Meta<typeof RemoveButton> = {
  title: 'Elements/RemoveButton',
  component: RemoveButton,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    onClick: () => console.log('Remove button clicked'),
    label: 'Remove',
    iconSize: 35,
  },
};

export default meta;

type Story = StoryObj<typeof RemoveButton>;

export const Default: Story = {
  args: {
    onClick: () => alert('Remove button clicked'),
  },
};
