import { useTranslation } from 'react-i18next';
import { MdClose } from 'react-icons/md';

interface CloseButtonProps {
  onClick: () => void;
  className?: string;
}

const CloseButton = ({ onClick, className }: CloseButtonProps) => {
  const { t } = useTranslation();
  return (
    <button
      type='button'
      aria-label={t('close')}
      onClick={onClick}
      className={`flex items-center justify-center shrink-0 size-11 rounded-full pressable ${className ?? ''}`}
    >
      <MdClose size={24} aria-hidden='true' />
    </button>
  );
};

export default CloseButton;
