import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { appStory } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/AvailableBottles',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

const availablePage = (viewport: string): Story =>
  appStory(viewport, { route: '/manage/bottles/available', responses: { '/bottles/available': [1, 2, 3, 7] } });

export const Phone: Story = {
  ...availablePage('phone'),
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Remove: Vodka' }));
    await expect(await canvas.findByRole('button', { name: 'Add: Vodka' })).toBeVisible();
  },
};

export const Tablet: Story = availablePage('tablet');

export const Desktop: Story = availablePage('desktop');
