import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { type AppOptions, appStory } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/Shell',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

const shell = (viewport: string, options?: AppOptions): Story =>
  appStory(viewport, { route: '/cocktails', ...options });

export const Phone: Story = {
  ...shell('phone'),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: 'Cocktails' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Options' })).toBeVisible();
  },
};

export const PhoneLandscape: Story = shell('phoneLandscape');

export const Tablet: Story = shell('tablet');

export const TabletPortrait: Story = shell('tabletPortrait');

export const Desktop: Story = shell('desktop');

export const PhoneSubPage: Story = {
  ...shell('phone', { route: '/options/time' }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'Back' })).toBeVisible();
    await expect(canvas.queryByRole('link', { name: 'Options' })).not.toBeInTheDocument();
  },
};

export const MakerOnly: Story = {
  ...shell('tablet', { config: { UI_ONLY_MAKER_TAB: true } }),
  play: async ({ canvasElement }) => {
    const { findByRole, queryByRole } = within(canvasElement.ownerDocument.body);
    await userEvent.click(await findByRole('button', { name: 'Enable Restricted Mode' }));
    await expect(queryByRole('navigation')).not.toBeInTheDocument();
    await expect(await findByRole('button', { name: 'Toggle light/dark mode' })).toBeVisible();
  },
};
