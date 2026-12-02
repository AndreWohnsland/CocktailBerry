import type React from 'react';
import { Outlet } from 'react-router';
import { useRestrictedMode } from '../../providers/RestrictedModeProvider';
import { TabBar, TopBar } from './Navigation';

/** Layout route of the section pages: the pages a nav item leads to. */
export const SectionLayout: React.FC = () => {
  const { restrictedModeActive } = useRestrictedMode();

  if (restrictedModeActive) {
    return <Outlet />;
  }

  return (
    // display: contents keeps the bars and the page direct children of the app's flex column
    <div className='contents [--tab-bar-height:calc(4rem+env(safe-area-inset-bottom))] topbar:[--tab-bar-height:0px]'>
      <TopBar />
      <Outlet />
      <TabBar />
    </div>
  );
};

/** Layout route of the sub-pages: they give up the tab bar, their SubPageHeader leads back. */
export const SubPageLayout: React.FC = () => {
  const { restrictedModeActive } = useRestrictedMode();

  return (
    <>
      {!restrictedModeActive && <TopBar />}
      <Outlet />
    </>
  );
};
