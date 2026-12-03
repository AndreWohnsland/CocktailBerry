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

// a sub-page that still asks for its password: no Back header, the phone leaves through the tab bar
export const PhoneLockedSubPage: Story = {
  ...appStory('phone', {
    route: '/options/configuration',
    responses: optionResponses,
    config: { UI_MASTERPASSWORD: true },
  }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: /password/i })).toBeVisible();
    await expect(canvas.queryByRole('link', { name: 'Back' })).not.toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: 'Cocktails' })).toBeVisible();
  },
};
