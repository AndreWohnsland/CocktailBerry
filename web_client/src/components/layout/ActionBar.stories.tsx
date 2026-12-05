import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import Button from '../common/Button';
import ActionBar from './ActionBar';

const meta = {
  title: 'Layout/ActionBar',
  component: ActionBar,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <div className='flex flex-col min-h-dvh'>
        <div className='flex flex-col gap-2 p-3'>
          {Array.from({ length: 30 }, (_, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static filler rows
            <p key={index}>Page content, row {index + 1}</p>
          ))}
        </div>
        <Story />
      </div>
    ),
  ],
  args: {
    className: 'max-w-5xl',
    children: (
      <>
        <Button label='Apply new' filled onClick={fn()} />
        <Button label='Available' onClick={fn()} />
      </>
    ),
  },
} satisfies Meta<typeof ActionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TwoActions: Story = {};

export const OneAction: Story = {
  args: { children: <Button label='Save' filled onClick={fn()} /> },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
};
