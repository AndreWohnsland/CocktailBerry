import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { pricedCocktails } from '../../../.storybook/fixtures/cocktails';
import { currentWaiter } from '../../../.storybook/fixtures/waiters';
import { mockWebSocket } from '../../../.storybook/mockWebSocket';
import { type AppOptions, appStory } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/CocktailsPayment',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

const payment: AppOptions = { route: '/cocktails', config: { PAYMENT_TYPE: 'CocktailBerry' } };

const userLoggedIn = () =>
  mockWebSocket({
    '/cocktails/ws/payment/user': {
      user: { balance: 23.5, is_adult: true },
      cocktails: pricedCocktails,
      changeReason: 'USER_FOUND',
    },
  });

export const Locked: Story = {
  ...appStory('phone', payment),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: 'Card or Chip Scan Required' })).toBeVisible();
  },
};

export const UserLoggedIn: Story = {
  ...appStory('phone', payment),
  beforeEach: userLoggedIn,
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('23.5 €')).toBeVisible();
    await expect(canvas.getByRole('button', { name: /Not available.*Piña Colada/ })).toBeDisabled();
  },
};

export const UserLoggedInTablet: Story = {
  ...appStory('tablet', payment),
  beforeEach: userLoggedIn,
};

export const NotPossibleHidden: Story = {
  ...appStory('phone', { ...payment, config: { ...payment.config, PAYMENT_SHOW_NOT_POSSIBLE: false } }),
  beforeEach: userLoggedIn,
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('23.5 €')).toBeVisible();
    await expect(canvas.queryByText('Piña Colada')).not.toBeInTheDocument();
  },
};

const waiterMode: AppOptions = { route: '/cocktails', config: { WAITER_MODE: true } };

export const WaiterLocked: Story = {
  ...appStory('phone', { ...waiterMode, responses: { '/waiters/current': null } }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: 'Service Personnel Scan Required' })).toBeVisible();
  },
};

export const WaiterLoggedIn: Story = {
  ...appStory('phone', { ...waiterMode, responses: { '/waiters/current': currentWaiter } }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Alice')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Logout' })).toBeVisible();
  },
};
