import type { Meta, StoryObj } from '@storybook/react-vite';
import { appStory } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/RecipeCalculator',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

const page = (viewport: string): Story => appStory(viewport, { route: '/manage/recipes/calculation' });

export const Phone: Story = page('phone');

export const Tablet: Story = page('tablet');

export const Desktop: Story = page('desktop');
