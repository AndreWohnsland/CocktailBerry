import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, screen, userEvent } from 'storybook/test';
import { cocktails } from '../../../.storybook/fixtures/cocktails';
import { appStory } from '../../../.storybook/withApp';
import { API_URL } from '../../api/common';
import type { CocktailStatus, DefinedConfigData } from '../../types/models';
import ProgressModal from './ProgressModal';

const [cocktail] = cocktails;

const meta = {
  title: 'Pages/Preparation/Progress',
  component: ProgressModal,
  parameters: {
    layout: 'fullscreen',
  },
  // The modal closes itself after a finished preparation. Opening a fresh one keeps the story on its state.
  render: function Reopening(args) {
    const [run, setRun] = useState(0);
    return <ProgressModal key={run} {...args} onRequestClose={() => setRun(run + 1)} />;
  },
  args: {
    isOpen: true,
    onRequestClose: () => {},
    progress: 0,
    displayName: cocktail.name,
    imageSrc: `${API_URL}${cocktail.image}`,
    detail: '250 ml',
  },
} satisfies Meta<typeof ProgressModal>;

export default meta;
type Story = StoryObj<typeof meta>;

// The modal polls the preparation status, so each story answers that poll with one fixed state.
const preparation = (viewport: string, status: CocktailStatus, config?: Partial<DefinedConfigData>): Story =>
  appStory(viewport, { config, responses: { '/cocktails/prepare/status': status } });

const started: CocktailStatus = { progress: 0, status: 'IN_PROGRESS' };
const running: CocktailStatus = { progress: 64, status: 'IN_PROGRESS' };
const full: CocktailStatus = { progress: 100, status: 'IN_PROGRESS' };
const waitingForPayment: CocktailStatus = { progress: 0, status: 'WAITING_FOR_PAYMENT' };
const done: CocktailStatus = {
  progress: 100,
  status: 'FINISHED',
  message: 'Payment successful.\nNew balance: 12.50€',
};
const handAdd: CocktailStatus = {
  progress: 100,
  status: 'FINISHED',
  hand_adds: [
    { name: 'Lime Juice', amount: 20, unit: 'ml', measurable: true },
    { name: 'Coconut Liqueur', amount: 31, unit: 'ml', measurable: true },
    { name: 'Orange Slice', amount: 1, unit: 'piece', measurable: false },
    { name: 'Mint', amount: 6, unit: 'pieces', measurable: false },
  ],
};

const handAddByHand: CocktailStatus = { ...handAdd, hand_adds: handAdd.hand_adds?.filter((item) => !item.measurable) };
const resolveHandAdds = async () => {
  for (const button of await screen.findAllByRole('button', { name: 'Done' })) await userEvent.click(button);
  await expect(await screen.findByText(/All ingredients/)).toBeVisible();
};

export const PhoneStarted: Story = preparation('phone', started);

export const PhoneRunning: Story = {
  ...preparation('phone', running),
  play: async () => {
    await expect(await screen.findByText('64 %')).toBeVisible();
    await expect(screen.getByRole('button', { name: 'Cancel' })).toBeVisible();
  },
};

export const TabletStarted: Story = preparation('tablet', started);

export const TabletRunning: Story = preparation('tablet', running);

// The widest value the percentage takes, on the narrowest screen that puts it beside the picture.
export const TabletPortraitFull: Story = preparation('tabletPortrait', full);

export const PhoneLandscapeRunning: Story = preparation('phoneLandscape', running);

export const DesktopRunning: Story = preparation('desktop', running);

export const WithoutImage: Story = {
  ...preparation('phone', running),
  args: { imageSrc: undefined, detail: undefined },
};

export const PhoneWaitingForPayment: Story = preparation('phone', waitingForPayment, { PAYMENT_TYPE: 'CocktailBerry' });

export const TabletWaitingForPayment: Story = preparation('tablet', waitingForPayment, {
  PAYMENT_TYPE: 'CocktailBerry',
});

export const PhoneDone: Story = preparation('phone', done);

export const TabletDone: Story = preparation('tablet', done);

export const PhoneHandAdd: Story = preparation('phone', handAdd);

export const TabletHandAdd: Story = preparation('tablet', handAdd);

export const PhoneHandAddResolved: Story = { ...preparation('phone', handAddByHand), play: resolveHandAdds };

export const TabletHandAddResolved: Story = { ...preparation('tablet', handAddByHand), play: resolveHandAdds };
