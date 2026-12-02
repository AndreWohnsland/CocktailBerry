import type React from 'react';
import { useTranslation } from 'react-i18next';
import { MdClose } from 'react-icons/md';
import Modal from 'react-modal';

interface ModalFrameProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  /** For short content: a bottom sheet on phone and a narrow dialog from 640px, instead of the full screen. */
  compact?: boolean;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/** A modal with a title: title bar and footer stay, the body scrolls. */
const ModalFrame = ({ isOpen, title, onClose, compact = false, footer, children }: ModalFrameProps) => {
  const { t } = useTranslation();

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      className={`modal framed ${compact ? 'dialog' : 'card'}`}
      overlayClassName='overlay z-20'
      preventScroll
    >
      <div className='flex flex-col min-h-0'>
        <header className='flex items-center justify-between gap-2 shrink-0 h-14 pl-4 pr-1.5 bg-surface border-b border-border'>
          <h2 className='text-title font-bold truncate'>{title}</h2>
          <button
            type='button'
            aria-label={t('close')}
            onClick={onClose}
            className='flex items-center justify-center shrink-0 size-11 rounded-full pressable'
          >
            <MdClose size={24} aria-hidden='true' />
          </button>
        </header>
        <div className='grow min-h-0 overflow-y-auto p-4'>{children}</div>
        {footer && (
          <footer className='flex justify-between gap-2 shrink-0 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] bg-surface border-t border-border'>
            {footer}
          </footer>
        )}
      </div>
    </Modal>
  );
};

export default ModalFrame;
