import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { optionResponses } from '../../../.storybook/fixtures/options';
import { withApp } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/Statistics',
  component: App,
  decorators: [withApp({ route: '/options/data', responses: optionResponses })],
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

const viewport = (value: string) => ({ viewport: { value, isRotated: false } });

export const Phone: Story = {
  globals: viewport('phone'),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Cuba Libre')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Reset Data' })).toBeVisible();
  },
};

export const Tablet: Story = { globals: viewport('tablet') };
