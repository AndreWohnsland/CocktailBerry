import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import CocktailTile from './CocktailTile';

const meta = {
  title: 'Elements/CocktailTile',
  component: CocktailTile,
  parameters: {
    layout: 'centered',
  },
  decorators: [
    (Story) => (
      <div className='grid w-45'>
        <Story />
      </div>
    ),
  ],
  args: { name: 'Tequila Sunrise', image: '/static/default/1.jpg', onClick: fn() },
} satisfies Meta<typeof CocktailTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const VirginOptionWithPrice: Story = {
  args: { badge: 'Also alcohol-free', price: 'from 3.00 €' },
};

export const Unavailable: Story = {
  args: { badge: 'Not available', price: '4.50 €', unavailable: true },
};

export const FallbackImage: Story = {
  args: { name: 'Random Cocktail', image: '/static/user/random.jpg', fallbackImage: '/static/default/default.jpg' },
};
