import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { bottles } from '../../../.storybook/fixtures/bottles';
import { grenadine } from '../../../.storybook/fixtures/ingredients';
import { appStory } from '../../../.storybook/withApp';
import App from '../../App';
import type { Bottle } from '../../types/models';

const eightBottles: Bottle[] = [
  ...bottles,
  {
    number: 7,
    ingredient: { ...grenadine, id: 70, name: 'Cola', bottle: 7, bottle_volume: 700, fill_level: 301 },
    has_tube_volume: true,
  },
  { number: 8, has_tube_volume: true },
];

const meta = {
  title: 'Pages/Bottles',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

const bottlePage = (viewport: string): Story => ({
  ...appStory(viewport, { route: '/manage/bottles', responses: { '/bottles': eightBottles } }),
  play: async ({ canvas }) => {
    const newToggles = await canvas.findAllByRole('button', { name: 'New' });
    await userEvent.click(newToggles[1]);
    await expect(newToggles[1]).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByText('120 / 1000 ml · 12 %')).toBeVisible();
  },
});

export const Phone: Story = bottlePage('phone');

export const Tablet: Story = bottlePage('tablet');

export const Desktop: Story = bottlePage('desktop');

const withLevelSheet = (viewport: string): Story => ({
  ...bottlePage(viewport),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Adjust level of bottle 7' }));
    const sheet = within(canvasElement.ownerDocument.body);
    const heading = await sheet.findByRole('heading', { name: 'Bottle 7 · Cola' });
    await waitFor(() => expect(heading).toBeVisible());
    await userEvent.click(sheet.getByRole('button', { name: 'Full' }));
    await expect(sheet.getByText('100 % of 700 ml')).toBeVisible();
  },
});

export const PhoneLevelSheet: Story = withLevelSheet('phone');

export const TabletLevelSheet: Story = withLevelSheet('tablet');
