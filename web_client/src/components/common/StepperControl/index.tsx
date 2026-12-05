import { useTranslation } from 'react-i18next';
import { FaMinus, FaPlus } from 'react-icons/fa';

interface StepperControlProps {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  unit?: string;
  /** Names what the buttons change, for screen readers. */
  label?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeConfig = {
  sm: { iconSize: 20, padding: 'p-2', textSize: 'text-xl' },
  md: { iconSize: 25, padding: 'p-3', textSize: 'text-2xl' },
  lg: { iconSize: 30, padding: 'p-4', textSize: 'text-3xl' },
};

const StepperControl = ({
  value,
  onIncrement,
  onDecrement,
  unit,
  label,
  disabled = false,
  size = 'md',
  className,
}: StepperControlProps) => {
  const { t } = useTranslation();
  const { iconSize, padding, textSize } = sizeConfig[size];
  const buttonClass = `button-primary ${padding} flex justify-center items-center ${disabled ? 'disabled' : ''}`;
  const describe = (action: string) => (label ? `${label}: ${action}` : action);

  return (
    <div className={`flex items-center space-x-4 ${className ?? ''}`}>
      <button
        type='button'
        aria-label={describe(t('decrease'))}
        className={buttonClass}
        onClick={onDecrement}
        disabled={disabled}
      >
        <FaMinus size={iconSize} aria-hidden='true' />
      </button>
      <span className={`text-secondary-text ${textSize} min-w-[3ch] text-center`}>
        {value}
        {unit && <span className='text-muted ml-1'>{unit}</span>}
      </span>
      <button
        type='button'
        aria-label={describe(t('increase'))}
        className={buttonClass}
        onClick={onIncrement}
        disabled={disabled}
      >
        <FaPlus size={iconSize} aria-hidden='true' />
      </button>
    </div>
  );
};

export default StepperControl;
