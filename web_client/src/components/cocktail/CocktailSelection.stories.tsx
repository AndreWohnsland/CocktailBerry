import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { pricedCocktails } from '../../../.storybook/fixtures/cocktails';
import { type AppOptions, appStory } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/CocktailDetail',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

const withPrices: AppOptions = {
  route: '/cocktails',
  config: { PAYMENT_TYPE: 'SumUp' },
  responses: { '/cocktails': pricedCocktails },
};

type PlayContext = Parameters<NonNullable<Story['play']>>[0];

const openTequilaSunrise = async ({ canvas, canvasElement }: PlayContext) => {
  await userEvent.click(await canvas.findByRole('button', { name: /Tequila Sunrise/ }));
  const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog');
  // the overlay fades in
  await waitFor(() => expect(within(dialog).getByRole('heading', { name: 'Tequila Sunrise' })).toBeVisible());
  return dialog;
};

export const Phone: Story = {
  ...appStory('phone', { route: '/cocktails' }),
  play: async (context) => {
    const dialog = within(await openTequilaSunrise(context));
    await userEvent.click(dialog.getByRole('button', { name: 'Strong' }));
    await expect(dialog.getByRole('button', { name: 'Strong' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(dialog.getByRole('button', { name: 'Normal' }));
    await expect(dialog.getByText('60 ml')).toBeVisible();
  },
};

export const Tablet: Story = {
  ...appStory('tablet', { route: '/cocktails' }),
  play: async (context) => {
    await openTequilaSunrise(context);
  },
};

export const PhoneWithPrices: Story = {
  ...appStory('phone', withPrices),
  play: async (context) => {
    const dialog = within(await openTequilaSunrise(context));
    await expect(dialog.getByText('4.50 €')).toBeVisible();
    await expect(dialog.queryByRole('button', { name: 'Strong' })).not.toBeInTheDocument();
    await userEvent.click(dialog.getByRole('button', { name: 'Virgin' }));
    await expect(dialog.getByText('4.00 €')).toBeVisible();
  },
};

export const TabletWithPrices: Story = {
  ...appStory('tablet', withPrices),
  play: async (context) => {
    await openTequilaSunrise(context);
  },
};
