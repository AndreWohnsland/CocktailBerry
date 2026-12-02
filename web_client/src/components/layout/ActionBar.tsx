import type React from 'react';

interface ActionBarProps {
  /** The max-width of the page content, so the actions line up with it. */
  className?: string;
  children: React.ReactNode;
}

/**
 * The actions of a page, in equal columns. They stay in reach while the page scrolls: above the phone tab bar, else at the bottom edge.
 * On desktop widths they follow a short page instead of resting at the bottom edge, far from the content.
 */
const ActionBar = ({ className, children }: ActionBarProps) => {
  return (
    <div className='sticky-bottom mt-auto xl:mt-0 flex justify-center w-full pt-2 pb-1 topbar:pt-2.5 topbar:pb-[max(0.625rem,env(safe-area-inset-bottom))] bg-surface topbar:bg-background border-t border-border'>
      <div className={`grid grid-flow-col auto-cols-fr gap-2 sm:gap-3 w-full px-3 sm:px-4 ${className ?? ''}`}>
        {children}
      </div>
    </div>
  );
};

export default ActionBar;
