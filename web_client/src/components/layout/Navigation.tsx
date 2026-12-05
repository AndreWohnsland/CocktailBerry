import type React from 'react';
import { useTranslation } from 'react-i18next';
import { MdLiquor, MdLocalBar, MdMenuBook, MdSettings, MdWaterDrop } from 'react-icons/md';
import { NavLink, useLocation } from 'react-router';
import ModeToggle from '../common/ModeToggle';

const NAV_ITEMS = [
  { to: '/cocktails', icon: MdLocalBar, label: 'header.cocktails' },
  { to: '/manage/ingredients', icon: MdWaterDrop, label: 'header.ingredients' },
  { to: '/manage/recipes', icon: MdMenuBook, label: 'header.recipes' },
  { to: '/manage/bottles', icon: MdLiquor, label: 'header.bottles' },
  { to: '/options', icon: MdSettings, label: 'header.options' },
] as const;

const ICON_SIZE = 22;

const useScrollToTopOnReselect = () => {
  const { pathname } = useLocation();
  return (to: string) => () => {
    if (pathname === to) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
};

export const TopBar: React.FC = () => {
  const { t } = useTranslation();
  const scrollToTopOnReselect = useScrollToTopOnReselect();

  return (
    <header className='hidden topbar:grid grid-cols-[1fr_minmax(0,auto)_1fr] sticky top-0 z-10 w-full h-13 [@media(min-height:500px)]:h-15 items-center gap-1 px-2 bg-surface border-b border-border'>
      {/* empty first column, as wide as the last one, keeps the navigation in the middle of the bar */}
      <span />
      <nav aria-label={t('header.navigation')} className='flex gap-1 overflow-x-auto'>
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={scrollToTopOnReselect(to)}
            className='flex items-center h-11 font-bold whitespace-nowrap'
          >
            {({ isActive }) => (
              // the link keeps the full touch height, the highlight is slimmer
              <span
                className={`flex items-center gap-2 h-9 px-3 rounded-full ${
                  isActive ? 'bg-secondary text-on-secondary' : 'text-content'
                }`}
              >
                <Icon size={ICON_SIZE} aria-hidden='true' />
                {t(label)}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className='justify-self-end'>
        <ModeToggle />
      </div>
    </header>
  );
};

export const TabBar: React.FC = () => {
  const { t } = useTranslation();
  const scrollToTopOnReselect = useScrollToTopOnReselect();

  return (
    <>
      {/* keeps the end of the page clear of the fixed bar */}
      <div className='topbar:hidden shrink-0 h-(--tab-bar-height)' />
      <nav
        aria-label={t('header.navigation')}
        className='topbar:hidden fixed bottom-0 inset-x-0 z-10 grid grid-cols-5 items-center h-(--tab-bar-height) pb-[env(safe-area-inset-bottom)] bg-surface border-t border-border'
      >
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} onClick={scrollToTopOnReselect(to)} className='h-full min-w-0'>
            {({ isActive }) => (
              <span
                className={`flex flex-col items-center justify-center gap-0.5 h-full text-xs ${
                  isActive ? 'text-secondary-text font-bold' : 'text-content font-medium'
                }`}
              >
                <span
                  className={`flex items-center justify-center w-14 h-7.5 rounded-full ${
                    isActive ? 'bg-secondary text-on-secondary' : ''
                  }`}
                >
                  <Icon size={ICON_SIZE} aria-hidden='true' />
                </span>
                <span className='max-w-full truncate'>{t(label)}</span>
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
};
