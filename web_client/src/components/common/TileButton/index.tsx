import type { IconType } from 'react-icons';

interface TileButtonProps {
  label: string;
  icon: IconType;
  onClick: () => void;
}

const TileButton = ({ label, icon: Icon, onClick }: TileButtonProps) => {
  return (
    <button
      type='button'
      onClick={onClick}
      // on the phone the icon sits above the label, so one-line and two-line labels look the same
      className='flex flex-col topbar:flex-row items-center justify-center gap-1 topbar:gap-2.5 w-full min-h-18 topbar:min-h-16 px-2.5 py-1 rounded-xl border-2 border-primary bg-surface text-content font-bold text-center pressable'
    >
      <Icon size={22} aria-hidden='true' className='shrink-0' />
      <span className='min-w-0 leading-tight hyphens-auto wrap-break-word'>{label}</span>
    </button>
  );
};

export default TileButton;
