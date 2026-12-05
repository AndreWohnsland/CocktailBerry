import type React from 'react';
import { MdChevronRight } from 'react-icons/md';

interface ListRowProps {
  label: string;
  muted?: boolean;
  onClick: () => void;
  children?: React.ReactNode;
}

/** One entry of a list that opens on tap. The children sit between the label and the chevron. */
const ListRow = ({ label, muted = false, onClick, children }: ListRowProps) => {
  return (
    <button
      type='button'
      onClick={onClick}
      className={`pressable flex items-center gap-2 w-full h-13 pl-3.5 pr-2 rounded-xl border border-primary bg-surface text-left ${
        muted ? 'text-muted' : 'text-content'
      }`}
    >
      <span className='grow min-w-0 truncate text-label font-semibold'>{label}</span>
      {children}
      <MdChevronRight size={22} aria-hidden='true' className='shrink-0 text-muted' />
    </button>
  );
};

export default ListRow;
