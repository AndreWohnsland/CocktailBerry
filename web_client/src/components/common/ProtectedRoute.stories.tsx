import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { optionResponses } from '../../../.storybook/fixtures/options';
import { withApp } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/Password',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
  globals: { viewport: { value: 'phone', isRotated: false } },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Master: Story = {
  decorators: [withApp({ route: '/options', responses: optionResponses, config: { UI_MASTERPASSWORD: true } })],
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: 'Master Password Needed' })).toBeVisible();
  },
};

export const WaiterHint: Story = {
  decorators: [
    withApp({
      route: '/options',
      responses: optionResponses,
      config: { UI_MASTERPASSWORD: true, WAITER_MODE: true },
    }),
  ],
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Authorized personnel can scan their NFC tag instead.')).toBeVisible();
  },
};
