import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { appStory } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/Ingredients',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

const page = (viewport: string): Story => appStory(viewport, { route: '/manage/ingredients' });

export const Phone: Story = {
  ...page('phone'),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('button', { name: /Coconut Cream/ })).toBeVisible();
  },
};

export const Tablet: Story = page('tablet');

export const Desktop: Story = page('desktop');

export const PhoneEditor: Story = {
  ...page('phone'),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(await canvas.findByRole('button', { name: /Vodka/ }));
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByRole('spinbutton', { name: /Alcohol/ })).toHaveValue(40);
  },
};
