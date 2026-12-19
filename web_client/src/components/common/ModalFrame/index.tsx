import type React from 'react';
import { useTranslation } from 'react-i18next';
import { MdArrowBack } from 'react-icons/md';
import Modal from 'react-modal';
import CloseButton from '../CloseButton';

interface ModalFrameProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  /** Shows a back button before the title, for a modal that walks through steps. */
  onBack?: () => void;
  /** For short content: a bottom sheet on phone and a narrow dialog from 640px, instead of the full screen. */
  compact?: boolean;
  /** False where an accidental tap beside the modal must not discard what the user set up. */
  closeOnOutsideTap?: boolean;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/** A modal with a title: title bar and footer stay, the body scrolls. */
const ModalFrame = ({
  isOpen,
  title,
  onClose,
  onBack,
  compact = false,
  closeOnOutsideTap = true,
  footer,
  children,
}: ModalFrameProps) => {
  const { t } = useTranslation();
  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={closeOnOutsideTap ? onClose : undefined}
      className={`modal framed ${compact ? 'dialog' : 'card'}`}
      overlayClassName='overlay z-20'
      preventScroll
    >
      <div className='flex flex-col min-h-0'>
        <header
          className={`flex items-center gap-2 shrink-0 h-14 pr-1.5 bg-surface border-b border-border ${onBack ? 'pl-1.5' : 'pl-4'}`}
        >
          {onBack && (
            <button
              type='button'
              aria-label={t('back')}
              onClick={onBack}
              className='flex items-center justify-center shrink-0 size-11 rounded-full pressable'
            >
              <MdArrowBack size={24} aria-hidden='true' />
            </button>
          )}
          <h2 className='grow text-title font-bold truncate'>{title}</h2>
          <CloseButton onClick={onClose} />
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
