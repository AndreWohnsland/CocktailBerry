import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { cocktails } from '../../../.storybook/fixtures/cocktails';
import { appStory } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/Cocktails',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

const page = (viewport: string) => appStory(viewport, { route: '/cocktails' });

export const Phone: Story = {
  ...page('phone'),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(cocktails[0].name)).toBeVisible();
    await expect(canvas.getByText('Random Cocktail')).toBeVisible();
    await expect(canvas.getByText('Single Ingredient')).toBeVisible();
  },
};

export const PhoneLandscape: Story = page('phoneLandscape');

export const Tablet: Story = page('tablet');

export const TabletPortrait: Story = page('tabletPortrait');

export const Desktop: Story = page('desktop');

const openSingleIngredient = async ({ canvas, canvasElement }: Parameters<NonNullable<Story['play']>>[0]) => {
  await userEvent.click(await canvas.findByText('Single Ingredient'));
  const body = within(canvasElement.ownerDocument.body);
  // the modal fades in
  await waitFor(async () => expect(await body.findByRole('button', { name: 'Vodka' })).toBeVisible());
  return body;
};

const pickVodka = async (context: Parameters<NonNullable<Story['play']>>[0]) => {
  const body = await openSingleIngredient(context);
  await userEvent.click(body.getByRole('button', { name: 'Vodka' }));
  await waitFor(() => expect(body.getByRole('button', { name: 'Spend 40 ml Vodka' })).toBeVisible());
  return body;
};

const setManualAmount: Story['play'] = async (context) => {
  const body = await pickVodka(context);
  await userEvent.click(body.getByRole('button', { name: 'Manual' }));
  await userEvent.click(body.getByRole('button', { name: 'Amount: Increase' }));
  await expect(body.getByRole('button', { name: 'Spend 50 ml Vodka' })).toBeVisible();
};

export const PhoneSingleIngredient: Story = {
  ...page('phone'),
  play: async (context) => {
    await openSingleIngredient(context);
  },
};

export const TabletSingleIngredient: Story = {
  ...page('tablet'),
  play: async (context) => {
    await openSingleIngredient(context);
  },
};

export const PhoneSingleIngredientAmount: Story = {
  ...page('phone'),
  play: async (context) => {
    await pickVodka(context);
  },
};

export const TabletSingleIngredientAmount: Story = {
  ...page('tablet'),
  play: async (context) => {
    await pickVodka(context);
  },
};

export const PhoneSingleIngredientManual: Story = { ...page('phone'), play: setManualAmount };

export const TabletSingleIngredientManual: Story = { ...page('tablet'), play: setManualAmount };

export const PhoneLight: Story = {
  ...page('phone'),
  globals: { ...page('phone').globals, mode: 'light' },
};

export const WithoutExtraTiles: Story = {
  ...appStory('phone', {
    route: '/cocktails',
    config: { MAKER_RANDOM_COCKTAIL: false, MAKER_ADD_SINGLE_INGREDIENT: false },
  }),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(cocktails[0].name)).toBeVisible();
    await expect(canvas.queryByText('Random Cocktail')).not.toBeInTheDocument();
    await expect(canvas.queryByText('Single Ingredient')).not.toBeInTheDocument();
  },
};
