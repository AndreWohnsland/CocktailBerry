import type React from 'react';
import { useTranslation } from 'react-i18next';
import { FaSearch, FaTimes } from 'react-icons/fa';

interface SearchBarProps {
  search: string;
  setSearch: (value: string) => void;
  trailing?: React.ReactNode;
  className?: string;
}

const SearchBar = ({ search, setSearch, trailing, className }: SearchBarProps) => {
  const { t } = useTranslation();

  return (
    <div className={`flex gap-2 min-w-0 ${className ?? ''}`}>
      <div className='grow min-w-0 h-control flex items-center gap-2 pl-3 rounded-xl border-2 border-primary bg-background focus-within:border-secondary focus-within:outline-2 focus-within:outline-secondary'>
        <FaSearch aria-hidden className='shrink-0 text-muted' size={18} />
        <input
          type='text'
          name='searchInput'
          aria-label={t('search')}
          placeholder={t('search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className='grow self-stretch min-w-0 -my-0.5 bg-transparent text-content outline-none'
        />
        {search && (
          <button
            type='button'
            aria-label={t('clear')}
            onClick={() => setSearch('')}
            className='shrink-0 self-stretch -my-0.5 w-control flex items-center justify-center text-muted pressable'
          >
            <FaTimes aria-hidden size={18} />
          </button>
        )}
      </div>
      {trailing}
    </div>
  );
};

export default SearchBar;
