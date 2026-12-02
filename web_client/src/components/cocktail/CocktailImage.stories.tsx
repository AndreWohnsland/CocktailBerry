import type { Meta, StoryObj } from '@storybook/react-vite';
import CocktailImage from './CocktailImage';

const meta = {
  title: 'Elements/CocktailImage',
  component: CocktailImage,
  parameters: {
    layout: 'centered',
  },
  args: { image: '/static/default/1.jpg', className: 'size-60 rounded-2xl' },
} satisfies Meta<typeof CocktailImage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Fallback: Story = {
  args: { image: '/static/user/missing.jpg', fallbackImage: '/static/default/default.jpg' },
};
