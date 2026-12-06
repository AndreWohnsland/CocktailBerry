import type React from 'react';
import { useTranslation } from 'react-i18next';
import { MdArrowBack } from 'react-icons/md';
import { Link } from 'react-router';

// the content widths of the pages; the row under the top bar takes the same one, so title and content share a left edge
const WIDTH_CLASS = {
  narrow: 'topbar:max-w-xl',
  medium: 'topbar:max-w-5xl',
} as const;

interface SubPageHeaderProps {
  title: string;
  width: keyof typeof WIDTH_CLASS;
}

/**
 * Title of a sub-page and the way back to its parent path.
 * On the phone it is the sticky back bar that replaces the tab bar; under the top bar it is a plain row that scrolls away.
 */
const SubPageHeader: React.FC<SubPageHeaderProps> = ({ title, width }) => {
  const { t } = useTranslation();

  return (
    <header
      className={`sticky top-0 z-10 flex items-center gap-1 shrink-0 w-full h-14 pl-1.5 pr-4 bg-surface border-b border-border topbar:static topbar:z-auto topbar:gap-3 topbar:h-auto topbar:mx-auto topbar:px-3 topbar:pt-3 topbar:bg-transparent topbar:border-b-0 ${WIDTH_CLASS[width]}`}
    >
      <Link
        to='..'
        relative='path'
        aria-label={t('back')}
        className='flex items-center justify-center gap-1.5 shrink-0 size-11 rounded-full pressable topbar:w-auto topbar:pl-3 topbar:pr-4 topbar:border-2 topbar:border-border topbar:font-bold'
      >
        <MdArrowBack size={22} aria-hidden='true' />
        <span className='hidden topbar:inline'>{t('back')}</span>
      </Link>
      <h1 className='text-title font-bold truncate'>{title}</h1>
    </header>
  );
};

export default SubPageHeader;
