import type React from 'react';
import { useTranslation } from 'react-i18next';
import type { Ingredient } from '../../types/models';
import Button from '../common/Button';
import MinMaxInput from '../common/MinMaxInput';
import ModalFrame from '../common/ModalFrame';

interface BottleLevelSheetProps {
  bottleNumber: number;
  ingredient: Ingredient;
  /** The level being edited; null keeps the sheet closed. */
  fillLevel: number | null;
  onChange: (fillLevel: number) => void;
  onClose: () => void;
  onSave: () => void;
}

const BottleLevelSheet: React.FC<BottleLevelSheetProps> = ({
  bottleNumber,
  ingredient,
  fillLevel,
  onChange,
  onClose,
  onSave,
}) => {
  const { t } = useTranslation();
  const volume = ingredient.bottle_volume;
  const level = fillLevel ?? 0;
  const fillPercent = Math.round((level / volume) * 100);

  return (
    <ModalFrame
      isOpen={fillLevel !== null}
      compact
      title={t('bottles.levelTitle', { number: bottleNumber, ingredient: ingredient.name })}
      onClose={onClose}
      footer={
        <>
          <Button label={t('cancel')} className='flex-1' onClick={onClose} />
          <Button label={t('save')} filled className='flex-1' onClick={onSave} />
        </>
      }
    >
      <div className='flex flex-col gap-5'>
        <p className='text-caption text-muted text-center'>{t('bottles.adjustHeader', { maximum: volume })}</p>
        <div className='text-center'>
          <p className='text-[3.5rem] leading-none font-bold text-secondary-text'>{level} ml</p>
          <p className='mt-1 text-muted'>{t('bottles.levelOfVolume', { percent: fillPercent, volume })}</p>
        </div>
        <div
          aria-hidden
          className='level-bar h-5.5 rounded-full'
          style={{ '--fill': `${fillPercent}%` } as React.CSSProperties}
        />
        <MinMaxInput
          value={level}
          onChange={onChange}
          max={volume}
          minLabel={t('bottles.empty')}
          maxLabel={t('bottles.full')}
          delta={50}
        />
      </div>
    </ModalFrame>
  );
};

export default BottleLevelSheet;
