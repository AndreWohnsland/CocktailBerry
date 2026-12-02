import type { Meta, StoryObj } from '@storybook/react-vite';
import { eventResponses } from '../../../.storybook/fixtures/optionSubPages';
import { withApp } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/Options/Events',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [withApp({ route: '/options/events', responses: eventResponses })],
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
};
