import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { cocktails } from '../../../.storybook/fixtures/cocktails';
import { appStory } from '../../../.storybook/withApp';
import App from '../../App';

const disabledRecipe = { ...cocktails[0], id: 90, name: 'Zombie', enabled: false, virgin_available: false };
const responses = { '/cocktails': [...cocktails, disabledRecipe] };

const meta = {
  title: 'Pages/Recipes',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

const page = (viewport: string): Story => appStory(viewport, { route: '/manage/recipes', responses });

const openEditor: Story['play'] = async ({ canvas, canvasElement }) => {
  await userEvent.click(await canvas.findByRole('button', { name: /Tequila Sunrise/ }));
  const body = within(canvasElement.ownerDocument.body);
  const apply = await body.findByRole('button', { name: 'Apply' });
  await waitFor(() => expect(apply).toBeVisible());
  await expect(body.getAllByRole('button', { name: 'Remove ingredient' })).toHaveLength(3);
};

export const Phone: Story = {
  ...page('phone'),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('button', { name: /Zombie.*Disabled/ })).toBeVisible();
    // a disabled recipe exists, so the menu with the bulk action shows
    await userEvent.click(canvas.getByRole('button', { name: 'More actions' }));
    await expect(canvas.getByRole('menuitem', { name: 'Enable All' })).toBeVisible();
  },
};

export const Tablet: Story = page('tablet');

export const Desktop: Story = page('desktop');

export const PhoneEditor: Story = { ...page('phone'), play: openEditor };

export const TabletEditor: Story = { ...page('tablet'), play: openEditor };
