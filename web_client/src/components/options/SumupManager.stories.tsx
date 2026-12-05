import type { Meta, StoryObj } from '@storybook/react-vite';
import { ACTIVE_SUMUP_READER, sumupResponses } from '../../../.storybook/fixtures/optionSubPages';
import { withApp } from '../../../.storybook/withApp';
import App from '../../App';

const meta = {
  title: 'Pages/Options/SumUp',
  component: App,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    withApp({
      route: '/options/sumup',
      config: { PAYMENT_SUMUP_TERMINAL_ID: ACTIVE_SUMUP_READER },
      responses: sumupResponses,
    }),
  ],
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
};
