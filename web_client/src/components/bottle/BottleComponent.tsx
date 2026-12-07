import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaChevronDown, FaPen } from 'react-icons/fa';
import { updateBottle } from '../../api/bottles';
import type { Bottle, Ingredient } from '../../types/models';
import { errorToast, executeAndShow } from '../../utils';
import DropDown from '../common/DropDown';
import BottleLevelSheet from './BottleLevelSheet';

const LOW_BELOW_PERCENT = 20;

interface BottleProps {
  bottle: Bottle;
  isToggled: boolean;
  onToggle: () => void;
  freeIngredients: Ingredient[];
  setFreeIngredients: (value: Ingredient[]) => void;
}

const BottleComponent: React.FC<BottleProps> = ({
  bottle,
  isToggled,
  onToggle,
  freeIngredients,
  setFreeIngredients,
}) => {
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | undefined>(bottle.ingredient);
  // a refetch that brings changed data replaces the local selection, the list stays mounted meanwhile
  const [fetchedIngredient, setFetchedIngredient] = useState(bottle.ingredient);
  if (bottle.ingredient !== fetchedIngredient) {
    setFetchedIngredient(bottle.ingredient);
    setSelectedIngredient(bottle.ingredient);
  }
  // the level being edited in the sheet; null while the sheet is closed
  const [levelDraft, setLevelDraft] = useState<number | null>(null);
  const { t } = useTranslation();
  const dropDownId = `ingredient-bottle-${bottle.number}`;

  const fillLevel = Math.max(selectedIngredient?.fill_level ?? 0, 0);

  const saveFillLevel = async () => {
    if (!selectedIngredient || levelDraft === null) return;
    const success = await executeAndShow(() => updateBottle(bottle.number, selectedIngredient.id, levelDraft));
    if (!success) return;
    setSelectedIngredient({ ...selectedIngredient, fill_level: levelDraft });
    setLevelDraft(null);
  };

  const handleSelectionChange = async (value: string) => {
    const newIngredientId = Number.parseInt(value, 10);
    let possibleIngredients = freeIngredients;
    let newIngredient: Ingredient | undefined;

    // Find the new ingredient only if the selected ID is not 0
    if (newIngredientId !== 0) {
      newIngredient = freeIngredients.find((ingredient) => ingredient.id === newIngredientId);
      if (newIngredient) {
        // remove the selected ingredient from possible ones
        possibleIngredients = possibleIngredients.filter((ingredient) => ingredient.id !== newIngredientId);
      }
    }

    // add the old (previous) ingredient to the possible ones
    if (selectedIngredient) {
      possibleIngredients = [...possibleIngredients, selectedIngredient];
    }

    try {
      await updateBottle(bottle.number, newIngredientId);
      setSelectedIngredient(newIngredient);
      // an empty slot has nothing to renew
      if (!newIngredient && isToggled) onToggle();
      setFreeIngredients(possibleIngredients);
    } catch (error) {
      console.error('Error updating bottle:', error);
      errorToast(error);
    }
  };

  const fillPercent = selectedIngredient ? Math.round((fillLevel / selectedIngredient.bottle_volume) * 100) : 0;

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2.5 gap-y-2 min-h-17 p-2 rounded-xl border bg-surface ${isToggled ? 'border-primary' : 'border-border'}`}
    >
      <label htmlFor={dropDownId} className='shrink-0 w-7 text-center text-label font-bold text-secondary-text'>
        {bottle.number}
      </label>
      <div className='relative grow self-stretch min-w-0 flex flex-col justify-center gap-0.5 rounded-sm has-[select:focus-visible:not([data-pointer])]:outline-2 has-[select:focus-visible:not([data-pointer])]:outline-secondary'>
        {/* the native select lies invisibly over the name, so the name reads as a title and the whole text column opens the picker */}
        <div className='flex items-center gap-1.5 text-label font-bold leading-tight'>
          <span className={`wrap-anywhere ${selectedIngredient ? '' : 'text-muted'}`}>
            {selectedIngredient?.name ?? t('bottles.noIngredient')}
          </span>
          <FaChevronDown aria-hidden size={12} className='shrink-0 text-muted' />
          <DropDown
            className='absolute inset-0 min-h-0! p-0! opacity-0'
            id={dropDownId}
            value={(selectedIngredient?.id ?? 0).toString()}
            allowedValues={[
              ...(selectedIngredient
                ? [{ value: selectedIngredient.id.toString(), label: selectedIngredient.name }]
                : []),
              { value: '0', label: t('bottles.noIngredient') },
              ...freeIngredients
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((ingredient) => ({ value: ingredient.id.toString(), label: ingredient.name })),
            ]}
            handleInputChange={handleSelectionChange}
          />
        </div>
        {selectedIngredient && (
          <span className='text-caption text-secondary-text'>
            {fillLevel} / {selectedIngredient.bottle_volume} ml · {fillPercent} %
          </span>
        )}
      </div>
      <button
        type='button'
        aria-pressed={isToggled}
        disabled={!selectedIngredient}
        onClick={onToggle}
        className={`shrink-0 w-16 h-control border-2 border-primary rounded-lg font-bold pressable ${
          isToggled ? 'bg-primary text-on-primary' : 'text-content'
        } ${selectedIngredient ? '' : 'disabled'}`}
      >
        {t('new')}
      </button>
      <button
        type='button'
        aria-label={t('bottles.adjustLevel', { number: bottle.number })}
        onClick={() => setLevelDraft(fillLevel)}
        className={`shrink-0 size-control flex items-center justify-center border-2 border-primary rounded-lg text-content pressable ${selectedIngredient ? '' : 'invisible'}`}
      >
        <FaPen aria-hidden size={16} />
      </button>
      {/* kept in the layout for empty slots, so selecting an ingredient does not grow the card */}
      <div
        aria-hidden
        className={`level-bar basis-full h-1.5 mx-0.5 rounded-full ${selectedIngredient ? '' : 'invisible'} ${fillPercent < LOW_BELOW_PERCENT ? '[--level-bar-color:var(--danger-text-color)]' : ''}`}
        style={{ '--fill': `${fillPercent}%` } as React.CSSProperties}
      />

      {selectedIngredient && (
        <BottleLevelSheet
          bottleNumber={bottle.number}
          ingredient={selectedIngredient}
          fillLevel={levelDraft}
          onChange={setLevelDraft}
          onClose={() => setLevelDraft(null)}
          onSave={saveFillLevel}
        />
      )}
    </div>
  );
};

export default BottleComponent;
