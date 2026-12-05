import { AiOutlineCloseCircle } from 'react-icons/ai';

interface RemoveButtonProps {
  /** What the button removes; it has no visible text. */
  label: string;
  iconSize?: number;
  onClick?: () => void;
}

const RemoveButton = ({ label, iconSize = 35, onClick }: RemoveButtonProps) => {
  return (
    <button
      type='button'
      aria-label={label}
      className='shrink-0 min-w-control min-h-control flex items-center justify-center text-danger-text'
      onClick={onClick}
    >
      <AiOutlineCloseCircle aria-hidden='true' size={iconSize} />
    </button>
  );
};

export default RemoveButton;
