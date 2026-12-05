import { getServingSizeIconIndex, servingSizeIcons } from './utils';

export interface ServingOption {
  amount: number;
  /** Replaces the amount as button text. */
  label?: string;
  price?: string;
}

interface ServingSizeButtonsProps {
  servings: ServingOption[];
  onSelect: (amount: number) => void;
  disabled?: boolean;
}

const ServingSizeButtons = ({ servings, onSelect, disabled }: ServingSizeButtonsProps) => {
  const sorted = [...servings].sort((a, b) => a.amount - b.amount);
  return (
    <div className='grid grid-flow-col auto-cols-fr gap-2 w-full'>
      {sorted.map(({ amount, label, price }, index) => {
        const Icon = servingSizeIcons[getServingSizeIconIndex(index, sorted.length)];
        return (
          <button
            type='button'
            key={amount}
            onClick={() => onSelect(amount)}
            disabled={disabled}
            className={`button-primary-filled min-h-14 min-w-0 px-1 flex flex-col items-center justify-center gap-1 ${
              disabled ? 'disabled' : ''
            }`}
          >
            <span className='flex items-center gap-2 text-title leading-none'>
              <Icon aria-hidden size={22} className='shrink-0' />
              {label ?? amount}
            </span>
            {price && <span className='text-caption font-semibold leading-none'>{price}</span>}
          </button>
        );
      })}
    </div>
  );
};

export default ServingSizeButtons;
