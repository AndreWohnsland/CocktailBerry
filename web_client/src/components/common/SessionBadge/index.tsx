import type React from 'react';
import type { IconType } from 'react-icons';

interface SessionBadgeProps {
  icon: IconType;
  children: React.ReactNode;
}

/** Shows who is signed in at the machine. It is information, so it does not look like a button. */
const SessionBadge = ({ icon: Icon, children }: SessionBadgeProps) => (
  <div className='grow min-w-0 h-control px-3 flex items-center gap-2 rounded-xl border border-border bg-surface font-bold'>
    <Icon aria-hidden size={20} className='shrink-0 text-secondary-text' />
    {children}
  </div>
);

export default SessionBadge;
