import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { confirm } from '../../confirmDialog';
import Button from './Button';
import ConfirmDialog from './ConfirmDialog';

const meta = {
  title: 'Feedback/ConfirmDialog',
  component: ConfirmDialog,
  parameters: {
    layout: 'centered',
  },
  render: () => (
    <>
      <ConfirmDialog />
      <Button label='Reboot' onClick={() => confirm('Do you want to reboot the system?')} />
    </>
  ),
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Asking: Story = {
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Reboot' }));
    const body = within(canvasElement.ownerDocument.body);
    const question = await body.findByText('Do you want to reboot the system?');
    await waitFor(() => expect(question).toBeVisible());
    await expect(body.getByRole('button', { name: 'Yes' })).toBeVisible();
  },
};
