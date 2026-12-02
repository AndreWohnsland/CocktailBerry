import type { Meta, StoryObj } from '@storybook/react-vite';
import Modal from 'react-modal';
import { expect, fn, waitFor, within } from 'storybook/test';
import Button from '../common/Button';
import CocktailSheet from './CocktailSheet';

const meta = {
  title: 'Elements/CocktailSheet',
  component: CocktailSheet,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    title: 'Tequila Sunrise',
    chip: '14 % alcohol',
    image: '/static/default/1.jpg',
    onClose: fn(),
    onStep: fn(),
    children: (
      <ul>
        {['Orange Juice', 'Tequila', 'Grenadine'].map((name) => (
          <li key={name} className='min-h-11 py-1.5 flex items-center border-b border-border text-label'>
            {name}
          </li>
        ))}
      </ul>
    ),
    footer: <Button filled label='250 ml' className='w-full' onClick={fn()} />,
  },
  render: (args) => (
    <Modal isOpen className='modal framed' overlayClassName='overlay z-20'>
      <CocktailSheet {...args} />
    </Modal>
  ),
} satisfies Meta<typeof CocktailSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const next = await body.findByRole('button', { name: 'Next cocktail' });
    await waitFor(() => expect(next).toBeVisible());
    await expect(body.getByRole('button', { name: 'Close' })).toBeVisible();
  },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};

export const WithoutSteps: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  args: { onStep: undefined, chip: undefined },
};
