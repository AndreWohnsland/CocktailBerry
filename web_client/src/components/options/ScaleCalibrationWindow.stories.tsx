import type { Meta, StoryObj } from '@storybook/react-vite';
import { scaleResponses } from '../../../.storybook/fixtures/optionSubPages';
import { withApp } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/Options/ScaleCalibration',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [withApp({ route: '/options/scale-calibration', responses: scaleResponses })],
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
};
