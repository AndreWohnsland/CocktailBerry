import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import ImageUpload from '.';

const meta: Meta<typeof ImageUpload> = {
  title: 'Elements/ImageUpload',
  component: ImageUpload,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className='w-[min(22rem,calc(100vw-2rem))]'>
        <Story />
      </div>
    ),
  ],
  args: {
    onUpload: fn(),
    onDelete: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof ImageUpload>;

export const Default: Story = {
  play: async ({ canvas, args }) => {
    const file = new File(['image'], 'mojito.jpg', { type: 'image/jpeg' });
    await userEvent.upload(canvas.getByLabelText('Image'), file);
    await userEvent.click(canvas.getByRole('button', { name: 'Upload image' }));
    await expect(args.onUpload).toHaveBeenCalledWith(file);
  },
};

export const NothingStored: Story = {
  args: { deleteDisabled: true },
};
