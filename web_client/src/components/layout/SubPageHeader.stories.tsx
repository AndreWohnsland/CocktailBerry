import type { Meta, StoryObj } from '@storybook/react-vite';
import { withApp } from '../../../.storybook/withApp';
import SubPageHeader from './SubPageHeader';

const meta = {
  title: 'Layout/SubPageHeader',
  component: SubPageHeader,
  decorators: [withApp({ route: '/options/configuration' })],
  parameters: {
    layout: 'fullscreen',
  },
  globals: { viewport: { value: 'phone', isRotated: false } },
  args: {
    title: 'Configuration',
    width: 'medium',
  },
} satisfies Meta<typeof SubPageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongTitle: Story = {
  args: { title: 'Kalibrierung der Waage und der Pumpen' },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};
