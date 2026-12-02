import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { API_URL } from '../../api/common';
import { prepareIngredient, useIngredients } from '../../api/ingredients';
import { errorToast } from '../../utils';
import Button from '../common/Button';
import ModalFrame from '../common/ModalFrame';
import ProgressModal from '../common/ProgressModal';
import StepperControl from '../common/StepperControl';

const AMOUNT_STEP = 10;

interface SingleIngredientSelectionProps {
  isOpen: boolean;
  onClose: () => void;
}

const SingleIngredientSelection: React.FC<SingleIngredientSelectionProps> = ({ isOpen, onClose }) => {
  const { data: allIngredients = [] } = useIngredients(false, true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [amount, setAmount] = useState(AMOUNT_STEP);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const { t } = useTranslation();

  const connected = allIngredients
    .filter((ingredient) => ingredient.bottle != null)
    .sort((a, b) => a.name.localeCompare(b.name));
  const selected = connected.find((ingredient) => ingredient.id === selectedId);
  const unit = selected?.unit ?? 'ml';

  // the next opening starts without a selection
  const close = () => {
    setSelectedId(null);
    setAmount(AMOUNT_STEP);
    onClose();
  };

  const handleSpend = () => {
    if (!selected) return;
    prepareIngredient(selected.id, amount)
      .then(() => {
        setIsProgressModalOpen(true);
      })
      .catch((error) => {
        errorToast(error);
      });
  };

  return (
    <>
      <ModalFrame
        isOpen={isOpen}
        compact
        closeOnOutsideTap={false}
        title={t('cocktails.singleIngredient')}
        onClose={close}
        footer={
          <Button
            filled
            label={
              selected
                ? t('cocktails.spendAmount', { amount, unit, ingredient: selected.name })
                : t('cocktails.selectIngredient')
            }
            textSize='lg'
            disabled={!selected}
            className='w-full'
            onClick={handleSpend}
          />
        }
      >
        <div className='flex flex-col gap-5'>
          <fieldset aria-label={t('cocktails.selectIngredient')} className='grid grid-cols-2 sm:grid-cols-3 gap-2'>
            {connected.map((ingredient) => {
              const isSelected = ingredient.id === selectedId;
              return (
                <button
                  type='button'
                  key={ingredient.id}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(ingredient.id)}
                  className={`flex items-center gap-2 min-w-0 min-h-13 py-1 pl-2 pr-3 rounded-xl border-2 text-left font-bold pressable ${
                    isSelected
                      ? 'bg-secondary border-secondary text-on-secondary'
                      : 'bg-surface border-primary text-content'
                  }`}
                >
                  <span
                    aria-hidden
                    className={`flex items-center justify-center shrink-0 size-7 rounded-full text-caption ${
                      isSelected ? 'bg-background text-secondary-text' : 'bg-track text-muted'
                    }`}
                  >
                    {ingredient.bottle}
                  </span>
                  <span className='min-w-0 leading-tight wrap-anywhere'>{ingredient.name}</span>
                </button>
              );
            })}
          </fieldset>
          <div className='p-2.5 rounded-2xl bg-surface border border-border'>
            <StepperControl
              value={amount}
              unit={unit}
              label={t('recipes.amount')}
              onDecrement={() => setAmount((prev) => Math.max(AMOUNT_STEP, prev - AMOUNT_STEP))}
              onIncrement={() => setAmount((prev) => prev + AMOUNT_STEP)}
              size='lg'
              className='justify-between'
            />
          </div>
        </div>
      </ModalFrame>
      <ProgressModal
        isOpen={isProgressModalOpen}
        onRequestClose={() => setIsProgressModalOpen(false)}
        progress={0}
        displayName={selected?.name ?? ''}
        imageSrc={`${API_URL}/static/default/ingredient.jpg`}
        detail={`${amount} ${unit}`}
        triggerOnClose={close}
      />
    </>
  );
};

export default SingleIngredientSelection;
