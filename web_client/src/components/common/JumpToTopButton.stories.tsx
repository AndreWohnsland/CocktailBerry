import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { JumpToTopButton } from './JumpToTopButton';

const meta = {
  title: 'Elements/JumpToTopButton',
  component: JumpToTopButton,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <div className='flex flex-col min-h-dvh'>
        <div className='flex flex-col gap-2 p-3'>
          {Array.from({ length: 60 }, (_, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static filler rows
            <p key={index}>Log line {index + 1}</p>
          ))}
        </div>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof JumpToTopButton>;

export default meta;
type Story = StoryObj<typeof meta>;

// The button only shows once the page has left the top.
export const Scrolled: Story = {
  play: async ({ canvas }) => {
    window.scrollTo({ top: 400 });
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Scroll to top' })).toBeVisible());
  },
};
