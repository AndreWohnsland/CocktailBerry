import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { withApp } from '../../../.storybook/withApp';
import { useConfig } from '../../providers/ConfigProvider';
import TeamSelection from './TeamSelection';

const meta = {
  title: 'Elements/TeamSelection',
  component: TeamSelection,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    // the config arrives with the first fetch, App holds its pages back the same way
    (Story) => (Object.keys(useConfig().config).length > 0 ? <Story /> : <div />),
    withApp({ config: { TEAM_BUTTON_NAMES: ['Team Red', 'Team Blue', 'Team Green', 'Team Yellow'] } }),
  ],
  args: { isOpen: true, amount: 250, prepareCocktail: fn(), onClose: fn() },
} satisfies Meta<typeof TeamSelection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ args, canvasElement }) => {
    const dialog = within(canvasElement.ownerDocument.body);
    await userEvent.click(await dialog.findByRole('button', { name: 'Team Blue' }));
    await expect(args.prepareCocktail).toHaveBeenCalledWith(250, 'Team Blue');
  },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};
