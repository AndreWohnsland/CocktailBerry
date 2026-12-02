import type { Meta, StoryObj } from '@storybook/react-vite';
import { withApp } from '../../../.storybook/withApp';
import PageHeader from './PageHeader';

const meta = {
  title: 'Layout/PageHeader',
  component: PageHeader,
  decorators: [withApp()],
  parameters: {
    layout: 'fullscreen',
  },
  globals: { viewport: { value: 'phone', isRotated: false } },
  args: {
    title: 'Cocktails',
  },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongTitle: Story = {
  args: { title: 'Zutaten und Flaschen der Maschine verwalten' },
};
