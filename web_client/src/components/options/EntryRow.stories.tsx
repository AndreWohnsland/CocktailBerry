import type { Meta, StoryObj } from '@storybook/react-vite';
import EntryRow from './EntryRow';

const meta: Meta<typeof EntryRow> = {
  title: 'Elements/EntryRow',
  component: EntryRow,
  parameters: {
    layout: 'centered',
  },
  decorators: [
    (Story) => (
      <div style={{ width: 360 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    chip: 'INFO',
    meta: '2026-12-02 12:41:07',
    children: 'Prepared 250 ml of Bahama Mama [CocktailBerry]',
  },
};

export default meta;
type Story = StoryObj<typeof EntryRow>;

export const Default: Story = {};

export const Repeated: Story = {
  args: { chip: 'WARNING', tone: 'secondary', trailing: '3x' },
};

export const LongMessage: Story = {
  args: {
    chip: 'ERROR',
    tone: 'danger',
    children:
      'Could not reach the scale: /sys/class/gpio/gpio17/direction_with_a_very_long_path_that_has_no_spaces_at_all [ScaleController]',
  },
};

export const WithoutText: Story = {
  args: { chip: 'COCKTAIL_PREPARATION', tone: 'secondary', children: undefined },
};
