import type React from 'react';
import { useRestrictedMode } from '../../providers/RestrictedModeProvider';
import ModeToggle from '../common/ModeToggle';

interface PageHeaderProps {
  title: string;
}

/** First row of a section page wherever the top bar is absent; it scrolls away with the page. */
const PageHeader: React.FC<PageHeaderProps> = ({ title }) => {
  const { restrictedModeActive } = useRestrictedMode();

  return (
    <header
      className={`${restrictedModeActive ? '' : 'topbar:hidden'} flex items-center justify-between shrink-0 w-full h-14 pl-4 pr-1`}
    >
      <h1 className='text-title font-bold truncate'>{title}</h1>
      <ModeToggle />
    </header>
  );
};

export default PageHeader;
