import type React from 'react';

/**
 * The submit of a page that is one form. On the phone it rests at the bottom edge, in reach and clear of the keyboard;
 * wider screens keep it under the fields. The form has to grow (`max-sm:grow`) inside the page's 0.75rem padding.
 */
const PhoneSubmitBar = ({ children }: { children: React.ReactNode }) => (
  <div className='flex flex-col max-sm:sticky max-sm:bottom-0 max-sm:z-10 max-sm:mt-auto max-sm:-mx-3 max-sm:-mb-3 max-sm:px-3 max-sm:pt-2 max-sm:pb-[max(0.5rem,env(safe-area-inset-bottom))] max-sm:bg-surface max-sm:border-t max-sm:border-border'>
    {children}
  </div>
);

export default PhoneSubmitBar;
