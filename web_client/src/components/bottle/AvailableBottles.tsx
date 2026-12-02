import type React from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { IconType } from 'react-icons';
import { FaMinus, FaPlus } from 'react-icons/fa';
import { useNavigate } from 'react-router';
import { postAvailableIngredients, useAvailableIngredients } from '../../api/bottles';
import { useIngredients } from '../../api/ingredients';
import type { Ingredient } from '../../types/models';
import { executeAndShow } from '../../utils';
import Button from '../common/Button';
import ErrorComponent from '../common/ErrorComponent';
import LoadingData from '../common/LoadingData';
import ActionBar from '../layout/ActionBar';

interface IngredientSectionProps {
  title: string;
  ingredients: Ingredient[];
  actionLabel: string;
  actionIcon: IconType;
  onAction: (ingredient: Ingredient) => void;
}

const IngredientSection = ({ title, ingredients, actionLabel, actionIcon, onAction }: IngredientSectionProps) => {
  const handFirstThenByName = [...ingredients].sort((a, b) =>
    a.hand === b.hand ? a.name.localeCompare(b.name) : a.hand ? -1 : 1,
  );
  return (
    <section className='flex flex-col gap-2 min-w-0'>
      <h2 className='text-caption font-bold tracking-widest uppercase text-secondary-text'>
        {title} · {ingredients.length}
      </h2>
      <ul className='flex flex-col gap-1.5'>
        {handFirstThenByName.map((ingredient) => (
          <li
            key={ingredient.id}
            className='flex items-center justify-between gap-2 min-h-14 py-1 pl-3.5 pr-1.5 rounded-xl border border-border bg-surface'
          >
            <span className='min-w-0 text-label font-bold wrap-anywhere'>{ingredient.name}</span>
            <Button
              icon={actionIcon}
              label={actionLabel}
              aria-label={`${actionLabel}: ${ingredient.name}`}
              className='shrink-0 w-36 min-h-control'
              onClick={() => onAction(ingredient)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};

const AvailableBottles: React.FC = () => {
  const { data: ingredients, error: ingredientsError, isLoading: ingredientsLoading } = useIngredients();
  const { data: available, error: availableError, isLoading: availableLoading } = useAvailableIngredients();
  const [availableIds, setAvailableIds] = useState<number[]>([]);
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAvailableIds(available ?? []);
  }, [available]);

  if (ingredientsLoading || availableLoading) return <LoadingData />;
  if (ingredientsError || availableError)
    return <ErrorComponent text={ingredientsError?.message ?? availableError?.message} />;

  const isAvailable = (ingredient: Ingredient) => availableIds.includes(ingredient.id);
  const availableIngredients = (ingredients ?? []).filter(isAvailable);

  const updateAvailable = async () => {
    const success = await executeAndShow(() =>
      postAvailableIngredients(availableIngredients.map((ingredient) => ingredient.id)),
    );
    if (success) navigate(-1);
  };

  return (
    <>
      <div className='grid items-start gap-4 sm:grid-cols-2 max-w-5xl w-full p-3'>
        <IngredientSection
          title={t('bottles.available')}
          ingredients={availableIngredients}
          actionLabel={t('remove')}
          actionIcon={FaMinus}
          onAction={(ingredient) => setAvailableIds((ids) => ids.filter((id) => id !== ingredient.id))}
        />
        <IngredientSection
          title={t('bottles.possibleToAdd')}
          ingredients={(ingredients ?? []).filter((ingredient) => !isAvailable(ingredient))}
          actionLabel={t('add')}
          actionIcon={FaPlus}
          onAction={(ingredient) => setAvailableIds((ids) => [...ids, ingredient.id])}
        />
      </div>
      <ActionBar className='max-w-5xl'>
        <Button label={t('apply')} filled onClick={updateAvailable} />
      </ActionBar>
    </>
  );
};

export default AvailableBottles;
