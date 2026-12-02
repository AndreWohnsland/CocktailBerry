import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { type ApiResponses, withApp } from '../../../../.storybook/withApp';
import PreparationFinalize from '.';

// NOTE: the Finish button is intentionally NOT part of this component — in the app it is
// rendered by the surrounding ProgressModal's bottom button slot. These stories exercise the
// measuring rows (scale sim) and the manual check rows; `onFinish` (a fn() spy here) fires via
// auto-finish once every row is resolved — weigh the ml rows and tap Done on the manual
// rows to see it trigger.

/**
 * Simulates the scale endpoints: each read adds a few grams so the progress bar visibly fills,
 * and a tare resets to zero. Lets reviewers exercise the full measure interaction in
 * Storybook without real hardware.
 */
const scaleSim = (stepGrams = 4): ApiResponses => {
  let grams = 0;
  return {
    '/scale/tare': () => {
      grams = 0;
      return { message: '', data: grams };
    },
    '/scale/read': () => {
      grams += stepGrams;
      return { message: '', data: grams };
    },
  };
};

const meta: Meta<typeof PreparationFinalize> = {
  title: 'Cocktail/PreparationFinalize',
  component: PreparationFinalize,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  decorators: [
    withApp({ responses: scaleSim() }),
    (Story) => (
      <div className='w-[min(30rem,calc(100vw-2rem))]'>
        <Story />
      </div>
    ),
  ],
  args: {
    onFinish: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof PreparationFinalize>;

export const TwoMeasurable: Story = {
  args: {
    handAdds: [
      { name: 'Lime Juice', amount: 10, unit: 'ml', measurable: true },
      { name: 'Sugar Syrup', amount: 20, unit: 'ml', measurable: true },
    ],
  },
  play: async ({ canvas }) => {
    const [weighLime] = await canvas.findAllByRole('button', { name: 'Weigh' });
    await userEvent.click(weighLime);
    await expect(await canvas.findByText('4 / 10 g')).toBeVisible();
    await expect(await canvas.findByText('Added', undefined, { timeout: 2000 })).toBeVisible();
  },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  args: {
    handAdds: [
      { name: 'Lime Juice', amount: 20, unit: 'ml', measurable: true },
      { name: 'Coconut Liqueur', amount: 31, unit: 'ml', measurable: true },
      { name: 'Orange Slice', amount: 1, unit: 'piece', measurable: false },
    ],
  },
};

export const WithTextOnlyAdds: Story = {
  args: {
    handAdds: [
      { name: 'Lime Juice', amount: 10, unit: 'ml', measurable: true },
      { name: 'Sirup', amount: 10, unit: 'ml', measurable: true },
      { name: 'Mint', amount: 6, unit: 'pieces', measurable: false },
      { name: 'Bitters', amount: 3, unit: 'dash', measurable: false },
    ],
  },
};

export const ManualOnly: Story = {
  args: {
    handAdds: [
      { name: 'Mint', amount: 6, unit: 'pieces', measurable: false },
      { name: 'Bitters', amount: 3, unit: 'dash', measurable: false },
    ],
  },
};

// no hand-adds, just a completion message (e.g. a payment balance) — renders the completion view
// directly and auto-closes after the linger
export const MessageOnly: Story = {
  args: {
    handAdds: [],
    message: 'Payment successful.<br />New balance: 12.50€',
  },
};

// hand-adds plus a message: the message shows in the completion view AFTER all rows resolve
export const MeasurableWithMessage: Story = {
  args: {
    handAdds: [
      { name: 'Lime Juice', amount: 10, unit: 'ml', measurable: true },
      { name: 'Sugar Syrup', amount: 20, unit: 'ml', measurable: true },
    ],
    message: 'Payment successful.<br />New balance: 12.50€',
  },
};
