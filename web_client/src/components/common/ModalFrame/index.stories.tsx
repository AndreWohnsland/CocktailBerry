import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import ModalActions from '../ModalActions';
import TextInput from '../TextInput';
import ModalFrame from '.';

const meta: Meta<typeof ModalFrame> = {
  title: 'Elements/ModalFrame',
  component: ModalFrame,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    isOpen: true,
    title: 'Bahama Mama',
    onClose: fn(),
    footer: <ModalActions isNew={false} onDelete={fn()} onSave={fn()} deleteLabel='Delete' saveLabel='Apply' />,
    children: (
      <div className='flex flex-col gap-4'>
        {['Name', 'Unit', 'Supplier', 'Origin', 'Colour', 'Note', 'Shelf', 'Barcode', 'Batch', 'Comment'].map(
          (label) => (
            <TextInput key={label} label={label} value='' handleInputChange={fn()} />
          ),
        )}
      </div>
    ),
  },
};

export default meta;

type Story = StoryObj<typeof ModalFrame>;

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const close = await body.findByRole('button', { name: 'Close' });
    await waitFor(() => expect(close).toBeVisible());
    await expect(body.getByRole('button', { name: 'Apply' })).toBeVisible();
  },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};

const compact: Story['args'] = {
  compact: true,
  title: 'About',
  children: <p className='text-center text-muted'>Short content keeps the sheet as low as it needs to be.</p>,
  footer: undefined,
};

export const CompactPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  args: compact,
};

export const CompactTablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  args: compact,
};
