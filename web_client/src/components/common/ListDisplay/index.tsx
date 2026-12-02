import { useTranslation } from 'react-i18next';
import { FaPlus, FaTrashAlt } from 'react-icons/fa';
import type { PossibleConfigValue } from '../../../types/models';
import Button from '../Button';
import RemoveButton from '../RemoveButton';

interface ListDisplayProps<T = PossibleConfigValue> {
  children: React.ReactNode[];
  defaultValue: T;
  divided?: boolean;
  immutable: boolean;
  onAdd?: (value: T) => void;
  onRemove?: (index: number) => void;
}

const ListDisplay = ({ children, defaultValue, divided, immutable, onAdd, onRemove }: ListDisplayProps) => {
  const { t } = useTranslation();
  return (
    <div className='flex flex-col items-center w-full'>
      {divided ? (
        // objects have several fields, so each one gets a card of its own
        <div className='grid items-start gap-2 md:grid-cols-2 md:gap-3 w-full mb-2'>
          {children.map((item, index) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: is always ordered here
              key={index}
              className='flex flex-col gap-2 min-w-0 p-3 rounded-xl border border-border bg-background'
            >
              <div className='flex items-center justify-between min-h-control'>
                <span className='text-label font-bold text-secondary-text'>{index + 1}</span>
                {!immutable && (
                  <Button
                    style='danger'
                    icon={FaTrashAlt}
                    label=''
                    aria-label={t('remove')}
                    className='w-control min-h-control'
                    onClick={() => onRemove?.(index)}
                  />
                )}
              </div>
              {item}
            </div>
          ))}
        </div>
      ) : (
        <div className='flex flex-col w-full'>
          {children.map((item, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: is always ordered here
            <div key={index} className='flex items-center w-full p-0.5'>
              <span className='mx-1 font-bold text-secondary-text min-w-4'>{index + 1}</span>
              {item}
              {!immutable && <RemoveButton label={t('remove')} iconSize={33} onClick={() => onRemove?.(index)} />}
            </div>
          ))}
        </div>
      )}
      {!immutable && (
        <Button icon={FaPlus} label={t('add')} className='mb-2 mt-1 w-full' onClick={() => onAdd?.(defaultValue)} />
      )}
    </div>
  );
};

export default ListDisplay;
