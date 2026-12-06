import type { ComponentProps, ReactNode } from 'react';
import Chip from '../common/Chip';

interface EntryRowProps {
  chip: string;
  tone?: ComponentProps<typeof Chip>['tone'];
  meta: string;
  trailing?: string;
  children?: ReactNode;
}

/** One line of a log or event list: what kind of entry, when, and its text below. */
const EntryRow = ({ chip, tone, meta, trailing, children }: EntryRowProps) => {
  return (
    <div className='flex flex-col gap-1 py-2.5 border-b border-border last:border-b-0'>
      <div className='flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-muted'>
        <Chip tone={tone}>{chip}</Chip>
        <span>{meta}</span>
        {trailing && <span className='ml-auto'>{trailing}</span>}
      </div>
      {children && <div className='wrap-anywhere'>{children}</div>}
    </div>
  );
};

export default EntryRow;
