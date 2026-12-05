import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AiOutlineCloseCircle } from 'react-icons/ai';
import { FaCalculator, FaMartiniGlass } from 'react-icons/fa6';
import { calculateOptimal, useCocktails } from '../../api/cocktails.ts';
import { useConfig } from '../../providers/ConfigProvider';
import type { CocktailIngredient } from '../../types/models.ts';
import { confirmAndExecute } from '../../utils.tsx';
import Accordion from '../common/Accordion';
import Button from '../common/Button/index.tsx';
import CheckBox from '../common/CheckBox';
import ItemCard from '../common/ItemCard';
import NumberInput from '../common/NumberInput';

type CocktailIngredientWithRecipes = CocktailIngredient & { recipes: { id: number; name: string }[] };

function RecipeCalculator() {
  const { t } = useTranslation();
  const [selectedCocktails, setSelectedCocktails] = useState<number[]>([]);
  const [nIngredients, setNIngredients] = useState<number>(10);
  const { data: cocktails } = useCocktails(false, 0, false);
  const { config } = useConfig();
  const { data: possibleCocktails } = useCocktails(true, config.MAKER_MAX_HAND_INGREDIENTS ?? 0, false);

  // Select-all checkbox state
  const allCount = cocktails?.length ?? 0;
  const allSelected = allCount > 0 && selectedCocktails.length === allCount;

  const handleToggleAll = (checked: boolean) => {
    if (!cocktails) return;
    setSelectedCocktails(checked ? cocktails.map((c) => c.id) : []);
  };

  const handleCocktailSelect = (id: number) => {
    setSelectedCocktails((prev) =>
      prev.includes(id) ? prev.filter((cocktailId) => cocktailId !== id) : [...prev, id],
    );
  };

  const handleRemoveCocktail = (id: number) => {
    setSelectedCocktails((prev) => prev.filter((cocktailId) => cocktailId !== id));
  };

  const handleCalculate = async () => {
    await confirmAndExecute(t('recipeCalculation.confirmCalculation'), async () => {
      const result = await calculateOptimal(nIngredients, 'ilp');
      setSelectedCocktails(result.cocktails.map((c) => c.id));
      return { message: t('recipeCalculation.optimized') };
    });
  };

  const handleSelectPossible = () => {
    setSelectedCocktails((possibleCocktails ?? []).map((c) => c.id));
  };

  const ingredientWithRecipes = useMemo(() => {
    if (!cocktails) return [];
    const selected = cocktails.filter((c) => selectedCocktails.includes(c.id));
    const ingredients = new Map<number, CocktailIngredientWithRecipes>();

    for (const cocktail of selected) {
      for (const ingredient of cocktail.ingredients) {
        if (ingredients.has(ingredient.id)) {
          ingredients.get(ingredient.id)?.recipes.push({ id: cocktail.id, name: cocktail.name });
        } else {
          ingredients.set(ingredient.id, { ...ingredient, recipes: [{ id: cocktail.id, name: cocktail.name }] });
        }
      }
    }
    return [...ingredients.values()].sort((a, b) => {
      const diff = b.recipes.length - a.recipes.length;
      return diff !== 0 ? diff : a.name.localeCompare(b.name);
    });
  }, [cocktails, selectedCocktails]);

  return (
    <div className='w-full max-w-5xl px-3 pt-1 sm:pt-4 pb-4 flex flex-col gap-3'>
      <div className='grid grid-cols-2 sm:flex sm:items-end gap-2'>
        <NumberInput
          label={t('recipeCalculation.numberIngredients')}
          value={nIngredients}
          handleInputChange={(value) => setNIngredients(Math.max(1, value))}
          className='col-span-2 sm:w-64'
        />
        <Button label={t('recipeCalculation.optimize')} filled onClick={handleCalculate} icon={FaCalculator} />
        <Button label={t('recipeCalculation.selectPossible')} onClick={handleSelectPossible} icon={FaMartiniGlass} />
      </div>
      <div className='grid sm:grid-cols-2 gap-3 sm:h-[70vh]'>
        <ItemCard
          title={t('recipeCalculation.cocktailsHeader', { count: selectedCocktails.length })}
          className='min-h-0'
        >
          <div className='border-b border-border'>
            <CheckBox
              value={allSelected}
              checkName={t('recipeCalculation.selectAll')}
              handleInputChange={handleToggleAll}
              disabled={allCount === 0}
            />
          </div>
          <div className='min-h-0 sm:overflow-y-auto'>
            {cocktails
              ?.sort((a, b) => a.name.localeCompare(b.name))
              .map((cocktail) => (
                <CheckBox
                  key={cocktail.id}
                  value={selectedCocktails.includes(cocktail.id)}
                  checkName={cocktail.name}
                  handleInputChange={() => handleCocktailSelect(cocktail.id)}
                />
              ))}
          </div>
        </ItemCard>
        <ItemCard
          title={t('recipeCalculation.neededIngredientsHeader', { count: ingredientWithRecipes.length })}
          className='min-h-0'
        >
          <div className='min-h-0 sm:overflow-y-auto'>
            {ingredientWithRecipes.length === 0 && (
              <p className='text-muted'>{t('recipeCalculation.selectCocktailsHint')}</p>
            )}
            {ingredientWithRecipes.map((ingredient) => (
              <Accordion
                key={ingredient.id}
                title={
                  <>
                    <span className='font-bold'>{ingredient.name}</span>{' '}
                    <span className='text-muted'>
                      ({t('recipeCalculation.inNRecipes', { n: ingredient.recipes.length })})
                    </span>
                  </>
                }
              >
                <ul>
                  {ingredient.recipes
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map((recipe) => (
                      <li key={recipe.id}>
                        {/* the whole row removes the cocktail, so the rows can be lower than a lone icon button */}
                        <button
                          type='button'
                          aria-label={`${t('remove')}: ${recipe.name}`}
                          onClick={() => handleRemoveCocktail(recipe.id)}
                          className='flex items-center gap-2 w-full h-9 text-left pressable'
                        >
                          <AiOutlineCloseCircle aria-hidden className='shrink-0 text-danger-text' size={22} />
                          {recipe.name}
                        </button>
                      </li>
                    ))}
                </ul>
              </Accordion>
            ))}
          </div>
        </ItemCard>
      </div>
    </div>
  );
}

export default RecipeCalculator;
