import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { IconType } from 'react-icons';
import { FaEllipsisH } from 'react-icons/fa';

interface MoreMenuItem {
  label: string;
  icon?: IconType;
  onClick: () => void;
}

interface MoreMenuProps {
  items: MoreMenuItem[];
}

/** Icon button that opens a small menu for the rarely used actions of a page. */
const MoreMenu = ({ items }: MoreMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only catches Escape from the buttons inside
    <div className='relative shrink-0' onKeyDown={(e) => e.key === 'Escape' && setIsOpen(false)}>
      <button
        type='button'
        aria-label={t('moreActions')}
        aria-haspopup='menu'
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className='size-control min-h-0 p-0 rounded-xl! flex items-center justify-center button-primary'
      >
        <FaEllipsisH aria-hidden size={18} />
      </button>
      {isOpen && (
        <>
          {/* a backdrop closes the menu on a tap outside; a blur handler would miss it, Safari does not focus tapped buttons */}
          <div aria-hidden className='fixed inset-0 z-20' onClick={() => setIsOpen(false)} />
          <div
            role='menu'
            className='absolute right-0 top-full z-30 mt-1.5 min-w-56 p-1.5 flex flex-col rounded-xl border border-border-strong bg-surface shadow-lg'
          >
            {items.map(({ label, icon: Icon, onClick }) => (
              <button
                key={label}
                type='button'
                role='menuitem'
                onClick={() => {
                  setIsOpen(false);
                  onClick();
                }}
                className='min-h-control px-3 flex items-center gap-2.5 rounded-lg text-left font-bold whitespace-nowrap pressable'
              >
                {Icon && <Icon aria-hidden className='shrink-0' size={18} />}
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default MoreMenu;
