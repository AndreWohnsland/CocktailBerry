import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { optionResponses } from '../../../.storybook/fixtures/options';
import { appStory } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/Options',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

const page = (viewport: string, config?: { UI_LANGUAGE: string }) =>
  appStory(viewport, { route: '/options', responses: optionResponses, config });

export const Phone: Story = {
  ...page('phone'),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('button', { name: 'Cleaning' })).toBeVisible();
    // the fixture machine has no scale and no SumUp payment
    await expect(canvas.queryByRole('button', { name: 'Scale Calibration' })).not.toBeInTheDocument();
    await expect(canvas.queryByRole('button', { name: 'SumUp' })).not.toBeInTheDocument();
  },
};

export const Tablet: Story = page('tablet');

// long German words have to break at syllables, not at the last letter
export const PhoneGerman: Story = page('phone', { UI_LANGUAGE: 'de' });
