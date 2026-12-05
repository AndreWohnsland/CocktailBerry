import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { logResponses } from '../../../.storybook/fixtures/optionSubPages';
import { withApp } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/Options/Logs',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [withApp({ route: '/options/logs', responses: logResponses })],
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Prepared 250 ml of Bahama Mama [CocktailBerry]')).toBeVisible();
    await expect(canvas.getByText('WARNING')).toBeVisible();
    await expect(canvas.getByText('12x')).toBeVisible();
  },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};
