import type React from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { refillBottle, useBottles } from '../../api/bottles';
import { useIngredients } from '../../api/ingredients';
import { confirm } from '../../confirmDialog';
import type { Ingredient } from '../../types/models';
import { executeAndShow } from '../../utils';
import Button from '../common/Button';
import ErrorComponent from '../common/ErrorComponent';
import LoadingData from '../common/LoadingData';
import ActionBar from '../layout/ActionBar';
import BottleComponent from './BottleComponent';

const BottleList: React.FC = () => {
  const { data: bottles, error: bottlesError, isLoading: bottlesLoading, refetch: bottleRefetch } = useBottles();
  const { data: ingredients, error: ingredientsError, isLoading: ingredientsLoading } = useIngredients(false);
  const [freeIngredients, setFreeIngredients] = useState<Ingredient[]>([]);
  const [toggledBottles, setToggledBottles] = useState<{ [key: number]: boolean }>({});
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    if (bottles && ingredients) {
      const bottleIngredients = new Set(bottles.map((bottle) => bottle.ingredient?.id));
      const missingIngredients = ingredients.filter((ingredient) => !bottleIngredients.has(ingredient.id));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFreeIngredients(missingIngredients);
    }
  }, [bottles, ingredients]);

  if (bottlesLoading || ingredientsLoading) return <LoadingData />;
  if (bottlesError || ingredientsError)
    return <ErrorComponent text={bottlesError?.message ?? ingredientsError?.message} />;

  const handleToggle = (bottleNumber: number) => {
    setToggledBottles((prev) => ({
      ...prev,
      [bottleNumber]: !prev[bottleNumber],
    }));
  };

  const handleApply = async () => {
    const toggledNumbers = Object.keys(toggledBottles)
      .filter((key) => toggledBottles[Number(key)])
      .map(Number);
    if (!toggledNumbers.length) return;
    const needsFlush =
      bottles?.some((bottle) => toggledBottles[bottle.number] && bottle.has_tube_volume && bottle.ingredient) ?? false;
    const flushTubes = needsFlush ? await confirm(t('bottles.flushTubesQuestion')) : false;
    const success = await executeAndShow(() => refillBottle(toggledNumbers, flushTubes));
    if (success) {
      await bottleRefetch();
      setToggledBottles({});
    }
  };

  return (
    <>
      <div className='grid sm:grid-cols-2 gap-1.5 sm:gap-3 max-w-5xl w-full px-3 py-2 sm:p-4'>
        {bottles?.map((bottle) => (
          <BottleComponent
            key={bottle.number}
            bottle={bottle}
            isToggled={toggledBottles[bottle.number] ?? false}
            onToggle={() => handleToggle(bottle.number)}
            freeIngredients={freeIngredients}
            setFreeIngredients={setFreeIngredients}
          />
        ))}
      </div>
      <ActionBar className='max-w-5xl'>
        <Button label={t('bottles.applyNew')} filled onClick={handleApply} />
        <Button label={t('bottles.available')} onClick={() => navigate('/manage/bottles/available')} />
      </ActionBar>
    </>
  );
};

export default BottleList;
