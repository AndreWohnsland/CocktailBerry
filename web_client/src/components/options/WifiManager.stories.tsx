import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { wifiResponses } from '../../../.storybook/fixtures/optionSubPages';
import { withApp } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/Options/Wifi',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [withApp({ route: '/options/wifi', responses: wifiResponses })],
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Type the name' }));
    await expect(canvas.getByRole('textbox', { name: 'SSID' })).toBeVisible();
    await expect(canvas.getByLabelText('Password')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Connect' })).toBeDisabled();
  },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};
