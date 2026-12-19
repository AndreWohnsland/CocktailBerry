import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaMinus, FaPlus } from 'react-icons/fa';
import { MdChevronRight } from 'react-icons/md';
import { API_URL } from '../../api/common';
import { prepareIngredient, useIngredients } from '../../api/ingredients';
import { errorToast } from '../../utils';
import Button from '../common/Button';
import ModalFrame from '../common/ModalFrame';
import ProgressModal from '../common/ProgressModal';

const AMOUNT_PRESETS = [20, 40, 100, 200];
const DEFAULT_AMOUNT = 40;
const AMOUNT_STEP = 10;
const GLASS_VOLUME = 200;
const GLASS_SHAPE = '[clip-path:polygon(0_0,100%_0,86%_100%,14%_100%)]';
// both steps fill the same box from tablet width on, so the window keeps its size between them: five ingredient rows
const STEP_BOX = 'h-full sm:h-83';

const choiceClass = (isSelected: boolean) =>
  `rounded-xl border-2 font-bold pressable ${
    isSelected ? 'bg-secondary border-secondary text-on-secondary' : 'bg-surface border-primary text-content'
  }`;

const Glass = ({ amount, unit, className }: { amount: number; unit: string; className?: string }) => (
  <div aria-hidden className={`flex items-center justify-center gap-2 ${className ?? ''}`}>
    <div className={`relative w-42 h-60 sm:w-47 sm:h-67 bg-border-strong ${GLASS_SHAPE}`}>
      <div className={`absolute inset-1 top-0 bg-background ${GLASS_SHAPE}`}>
        <div
          className='absolute inset-x-0 bottom-0 bg-secondary transition-[height] duration-250 ease-out'
          style={{ height: `${Math.min(100, (amount / GLASS_VOLUME) * 100)}%` }}
        />
      </div>
    </div>
    <div className='flex flex-col justify-between h-60 sm:h-67 text-caption leading-none text-muted'>
      <span>{GLASS_VOLUME}</span>
      <span>{GLASS_VOLUME / 2}</span>
      <span>0 {unit}</span>
    </div>
  </div>
);

interface SingleIngredientSelectionProps {
  isOpen: boolean;
  onClose: () => void;
}

const SingleIngredientSelection: React.FC<SingleIngredientSelectionProps> = ({ isOpen, onClose }) => {
  const { data: allIngredients = [] } = useIngredients(false, true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [amount, setAmount] = useState(DEFAULT_AMOUNT);
  const [isManual, setIsManual] = useState(false);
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
    setAmount(DEFAULT_AMOUNT);
    setIsManual(false);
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

  const amountControlClass = 'flex items-center justify-center h-14 min-w-0';

  return (
    <>
      <ModalFrame
        isOpen={isOpen}
        closeOnOutsideTap={false}
        title={selected?.name ?? t('cocktails.singleIngredient')}
        onClose={close}
        onBack={selected ? () => setSelectedId(null) : undefined}
      >
        {selected ? (
          <div className={`flex flex-col sm:flex-row gap-4 sm:gap-6 ${STEP_BOX}`}>
            <Glass amount={amount} unit={unit} className='grow sm:grow-0 sm:w-70' />
            <div className='flex flex-col gap-3 sm:grow sm:min-w-0'>
              <p className='sm:grow flex items-center justify-center text-6xl sm:text-7xl font-bold leading-none whitespace-nowrap text-secondary-text'>
                {amount} {unit}
              </p>
              <div className='grid grid-cols-5 gap-2'>
                {isManual ? (
                  <>
                    <button
                      type='button'
                      aria-label={`${t('recipes.amount')}: ${t('decrease')}`}
                      onClick={() => setAmount((prev) => Math.max(AMOUNT_STEP, prev - AMOUNT_STEP))}
                      className={`col-span-2 ${amountControlClass} ${choiceClass(false)}`}
                    >
                      <FaMinus size={24} aria-hidden />
                    </button>
                    <button
                      type='button'
                      aria-label={`${t('recipes.amount')}: ${t('increase')}`}
                      onClick={() => setAmount((prev) => prev + AMOUNT_STEP)}
                      className={`col-span-2 ${amountControlClass} ${choiceClass(false)}`}
                    >
                      <FaPlus size={24} aria-hidden />
                    </button>
                  </>
                ) : (
                  AMOUNT_PRESETS.map((preset) => (
                    <button
                      type='button'
                      key={preset}
                      aria-pressed={preset === amount}
                      onClick={() => setAmount(preset)}
                      className={`text-title ${amountControlClass} ${choiceClass(preset === amount)}`}
                    >
                      {preset}
                    </button>
                  ))
                )}
                <button
                  type='button'
                  aria-pressed={isManual}
                  onClick={() => setIsManual((prev) => !prev)}
                  className={`text-caption ${amountControlClass} ${
                    isManual
                      ? choiceClass(true)
                      : 'rounded-xl border-2 border-border-strong font-bold text-muted pressable'
                  }`}
                >
                  {t('cocktails.manualAmount')}
                </button>
              </div>
              <Button
                filled
                label={t('cocktails.spendAmount', { amount, unit, ingredient: selected.name })}
                textSize='lg'
                className='w-full'
                onClick={handleSpend}
              />
            </div>
          </div>
        ) : (
          <fieldset
            aria-label={t('cocktails.selectIngredient')}
            className={`grid sm:grid-cols-2 auto-rows-[3.75rem] content-start gap-2 sm:overflow-y-auto ${STEP_BOX}`}
          >
            {connected.map((ingredient) => (
              <button
                type='button'
                key={ingredient.id}
                onClick={() => setSelectedId(ingredient.id)}
                className={`flex items-center gap-2 min-w-0 pl-4 pr-2 text-left ${choiceClass(false)}`}
              >
                <span className='grow min-w-0 truncate'>{ingredient.name}</span>
                <MdChevronRight aria-hidden size={24} className='shrink-0 text-muted' />
              </button>
            ))}
          </fieldset>
        )}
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
