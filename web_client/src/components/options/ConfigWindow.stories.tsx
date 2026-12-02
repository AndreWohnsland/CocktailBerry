import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { optionResponses } from '../../../.storybook/fixtures/options';
import { withApp } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/Configuration',
  component: App,
  decorators: [withApp({ route: '/options/configuration', responses: optionResponses })],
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
    await expect(await canvas.findByRole('heading', { name: 'Language' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'HARDWARE' }));
    await expect(await canvas.findByRole('heading', { name: 'Dispenser Configuration' })).toBeVisible();
    await expect(canvas.queryByRole('heading', { name: 'Language' })).not.toBeInTheDocument();
  },
};

export const Tablet: Story = { globals: viewport('tablet') };

// nested objects: scale and carriage in half-width cards, pumps over the full width
export const TabletHardware: Story = {
  globals: viewport('tablet'),
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'HARDWARE' }));
  },
};
