import type React from 'react';
import { useTranslation } from 'react-i18next';
import { MdLock } from 'react-icons/md';

export interface LockScreenProps {
  title?: string;
  message: string;
}

const LockScreen: React.FC<LockScreenProps> = ({ title, message }) => {
  const { t } = useTranslation();

  return (
    <div className='grow w-full max-w-md px-8 py-6 flex flex-col items-center justify-center gap-5 text-center'>
      <div className='size-42 rounded-full flex items-center justify-center bg-surface border border-border'>
        <MdLock aria-hidden size={88} />
      </div>
      <h2 className='text-display font-bold leading-tight'>{title ?? t('lockScreen.defaultTitle')}</h2>
      <p className='text-muted'>{message}</p>
    </div>
  );
};

export default LockScreen;
