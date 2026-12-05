import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { MdNoDrinks } from 'react-icons/md';

import SearchBar from '.';

const meta = {
  title: 'Elements/SearchBar',
  component: SearchBar,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: { search: '', setSearch: () => {} },
  render: (args) => {
    const [search, setSearch] = useState(args.search);
    return <SearchBar {...args} search={search} setSearch={setSearch} className='w-80' />;
  },
} satisfies Meta<typeof SearchBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const WithSearch: Story = {
  args: { search: 'mojito' },
};

export const WithTrailingFilter: Story = {
  args: {
    trailing: (
      <button
        type='button'
        aria-label='Alcohol-free'
        className='button-primary size-control min-h-0 flex items-center justify-center'
      >
        <MdNoDrinks size={20} />
      </button>
    ),
  },
};
