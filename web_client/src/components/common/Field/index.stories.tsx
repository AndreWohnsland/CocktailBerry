import type { Meta, StoryObj } from '@storybook/react-vite';
import Field from '.';

const meta: Meta<typeof Field> = {
  title: 'Input/Field',
  component: Field,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    label: 'Name',
    htmlFor: 'field-story-input',
    className: 'w-80',
    children: <input id='field-story-input' className='input-base' defaultValue='Bahama Mama' />,
  },
};

export default meta;

type Story = StoryObj<typeof Field>;

export const Default: Story = {};
