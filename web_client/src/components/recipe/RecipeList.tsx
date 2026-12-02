import type React from 'react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaCheckDouble, FaPlus, FaTrashAlt } from 'react-icons/fa';
import { MdNoDrinks } from 'react-icons/md';
import {
  deleteCocktail,
  deleteCocktailImage,
  enableAllRecipes,
  postCocktail,
  updateCocktail,
  uploadCocktailImage,
  useCocktails,
} from '../../api/cocktails';
import { useIngredients } from '../../api/ingredients';
import type { Cocktail, CocktailInput } from '../../types/models';
import { confirmAndExecute, errorToast, executeAndShow } from '../../utils';
import Button from '../common/Button';
import Chip from '../common/Chip';
import DropDown from '../common/DropDown';
import ErrorComponent from '../common/ErrorComponent';
import Field from '../common/Field';
import ImageUpload from '../common/ImageUpload';
import ItemCard from '../common/ItemCard';
import ListRow from '../common/ListRow';
import LoadingData from '../common/LoadingData';
import ModalActions from '../common/ModalActions';
import ModalFrame from '../common/ModalFrame';
import MoreMenu from '../common/MoreMenu';
import NumberInput from '../common/NumberInput';
import SearchBar from '../common/SearchBar';
import Switch from '../common/Switch';
import TextInput from '../common/TextInput';

const INGREDIENT_ROW = 'grid grid-cols-[minmax(0,1fr)_5.5rem_3.5rem_3rem] gap-2';

const RecipeList: React.FC = () => {
  const { data: cocktails, isLoading, error, refetch } = useCocktails(false, 10, false);
  const [selectedCocktail, setSelectedCocktail] = useState<CocktailInput | null>(null);
  const { data: ingredients, isLoading: ingredientsLoading, error: ingredientsError } = useIngredients();
  const imageInputId = useId();
  const [search, setSearch] = useState('');
  const { t } = useTranslation();

  if (isLoading || ingredientsLoading) return <LoadingData />;
  if (error || ingredientsError) return <ErrorComponent text={error?.message ?? ingredientsError?.message} />;

  let displayedCocktails = cocktails?.sort((a, b) => a.name.localeCompare(b.name));
  if (search) {
    displayedCocktails = displayedCocktails?.filter(
      (cocktail) =>
        cocktail.name.toLowerCase().includes(search.toLowerCase()) ||
        cocktail.ingredients.some((ingredient) => ingredient.name.toLowerCase().includes(search.toLowerCase())),
    );
  }

  const handleCocktailClick = (cocktail: Cocktail) => {
    setSelectedCocktail({
      id: cocktail.id,
      name: cocktail.name,
      enabled: cocktail.enabled,
      virgin_available: cocktail.virgin_available,
      price_per_100_ml: cocktail.price_per_100_ml,
      image: cocktail.image,
      default_image: cocktail.default_image,
      ingredients: cocktail.ingredients.map((ingredient) => ({
        id: ingredient.id,
        amount: ingredient.amount,
        recipe_order: ingredient.recipe_order,
      })),
    });
  };

  const handleNewCocktailClick = () => {
    setSelectedCocktail({
      id: undefined,
      name: '',
      enabled: true,
      virgin_available: false,
      price_per_100_ml: 0,
      image: '',
      default_image: '',
      ingredients: [],
    });
  };

  const handleFieldChange = <K extends keyof CocktailInput>(name: K, value: CocktailInput[K]) => {
    setSelectedCocktail((prev) => prev && { ...prev, [name]: value });
  };

  const handleIngredientSelect = (index: number, value: string) => {
    setSelectedCocktail((prev) => {
      if (!prev) return null;
      const ingredients = [...prev.ingredients];
      ingredients[index] = { ...ingredients[index], id: Number(value) };
      return { ...prev, ingredients };
    });
  };

  const handleIngredientField = (index: number, field: 'amount' | 'recipe_order', value: number) => {
    setSelectedCocktail((prev) => {
      if (!prev) return null;
      const ingredients = [...prev.ingredients];
      ingredients[index] = { ...ingredients[index], [field]: value };
      return { ...prev, ingredients };
    });
  };

  const handleEnableAllRecipes = async () => {
    const success = await confirmAndExecute(t('recipes.enableAllRecipes'), enableAllRecipes);
    if (success) {
      refetch();
    }
  };

  // the editor holds a copy of the recipe, so the stored image needs to be taken over after a change
  const refreshImage = async (cocktailId: number) => {
    const { data } = await refetch();
    const image = data?.find((cocktail) => cocktail.id === cocktailId)?.image;
    if (image !== undefined) handleFieldChange('image', image);
  };

  const handleUploadImage = async (file: File) => {
    const cocktailId = selectedCocktail?.id;
    if (!cocktailId) {
      errorToast(t('recipes.createBeforeImage'));
      return;
    }
    const success = await executeAndShow(() => uploadCocktailImage(cocktailId, file));
    if (success) await refreshImage(cocktailId);
  };

  const handleDeleteImage = async () => {
    const cocktailId = selectedCocktail?.id;
    if (!cocktailId) return;
    const success = await confirmAndExecute(t('recipes.deleteExistingImage'), () => deleteCocktailImage(cocktailId));
    if (success) await refreshImage(cocktailId);
  };

  const addIngredient = () => {
    setSelectedCocktail((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        ingredients: [...prev.ingredients, { id: 0, amount: 1, recipe_order: 1 }],
      };
    });
  };

  const removeIngredient = (index: number) => {
    setSelectedCocktail((prev) => {
      if (!prev) return null;
      const ingredients = prev.ingredients.filter((_, i) => i !== index);
      return { ...prev, ingredients };
    });
  };

  const closeModal = () => {
    setSelectedCocktail(null);
  };

  const isValidCocktail = (): boolean => {
    if (!selectedCocktail) return false;
    const { name, ingredients } = selectedCocktail;
    if (!name.trim()) return false;
    if (ingredients.length <= 0) return false;
    if (ingredients.some((ingredient) => !ingredient.id || !ingredient.amount || !ingredient.recipe_order))
      return false;
    return true;
  };

  const handleDelete = async () => {
    const cocktailId = selectedCocktail?.id;
    if (!cocktailId) return;
    const success = await confirmAndExecute(t('recipes.deleteRecipe'), () => deleteCocktail(cocktailId));
    if (success) {
      closeModal();
      refetch();
    }
  };

  const handlePost = async () => {
    const cocktail = selectedCocktail;
    if (!cocktail) return;
    const cocktailId = cocktail.id;
    const transaction = cocktailId ? updateCocktail : postCocktail;
    const success = await executeAndShow(() => transaction(cocktail));
    if (success) {
      closeModal();
      refetch();
    }
  };

  const sortedIngredients = ingredients?.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className='w-full max-w-5xl px-3 sm:px-4 pb-4'>
      <SearchBar
        search={search}
        setSearch={setSearch}
        className='py-2.5 sm:py-3'
        trailing={
          <>
            <Button
              label={t('new')}
              icon={FaPlus}
              className='h-control min-h-0 shrink-0 px-4 sm:w-36 rounded-xl!'
              onClick={handleNewCocktailClick}
            />
            {cocktails?.some((cocktail) => !cocktail.enabled) && (
              <MoreMenu
                items={[{ label: t('recipes.enableAll'), icon: FaCheckDouble, onClick: handleEnableAllRecipes }]}
              />
            )}
          </>
        }
      />
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2'>
        {displayedCocktails?.map((cocktail) => (
          <ListRow
            key={cocktail.id}
            label={cocktail.name}
            muted={!cocktail.enabled}
            onClick={() => handleCocktailClick(cocktail)}
          >
            {cocktail.virgin_available && (
              <MdNoDrinks size={20} aria-label={t('recipes.virginAvailable')} className='shrink-0' />
            )}
            {!cocktail.enabled && <Chip>{t('recipes.disabled')}</Chip>}
          </ListRow>
        ))}
      </div>

      <ModalFrame
        isOpen={!!selectedCocktail}
        title={selectedCocktail?.name || t('recipes.newRecipe')}
        onClose={closeModal}
        footer={
          <ModalActions
            onDelete={handleDelete}
            onSave={handlePost}
            isNew={!selectedCocktail?.id}
            deleteDisabled={!selectedCocktail?.id}
            saveDisabled={!isValidCocktail()}
            deleteLabel={t('delete')}
            saveLabel={t('apply')}
            createLabel={t('create')}
          />
        }
      >
        {selectedCocktail && (
          <form className='grid gap-x-7 gap-y-4 md:grid-cols-[20rem_minmax(0,1fr)] md:grid-rows-[auto_1fr]'>
            <div className='flex flex-col gap-4'>
              <TextInput
                label={t('recipes.name')}
                value={selectedCocktail.name}
                handleInputChange={(value) => handleFieldChange('name', value)}
              />
              <ItemCard>
                <Switch
                  value={selectedCocktail.enabled}
                  label={t('recipes.enabled')}
                  handleInputChange={(value) => handleFieldChange('enabled', value)}
                />
                <Switch
                  value={selectedCocktail.virgin_available}
                  label={t('recipes.virginAvailable')}
                  handleInputChange={(value) => handleFieldChange('virgin_available', value)}
                />
              </ItemCard>
            </div>
            <div className='flex flex-col gap-2 md:col-start-2 md:row-start-1 md:row-span-2'>
              <div className={`${INGREDIENT_ROW} text-caption text-muted`}>
                <span>{t('header.ingredients')}</span>
                <span>{t('recipes.amount')}</span>
                <span>{t('recipes.order')}</span>
              </div>
              {selectedCocktail.ingredients.map((ingredient, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: new rows share id 0, index is the only unique key
                <div key={index} className={`${INGREDIENT_ROW} items-center`}>
                  <DropDown
                    aria-label={t('recipes.selectIngredient')}
                    value={ingredient.id ? ingredient.id.toString() : ''}
                    allowedValues={
                      sortedIngredients?.map((ing) => ({ value: ing.id.toString(), label: ing.name })) ?? []
                    }
                    handleInputChange={(value) => handleIngredientSelect(index, value)}
                    placeholder={t('recipes.selectIngredient')}
                  />
                  <NumberInput
                    aria-label={t('recipes.amount')}
                    value={ingredient.amount}
                    handleInputChange={(value) => handleIngredientField(index, 'amount', value)}
                    suffix='ml'
                  />
                  <NumberInput
                    aria-label={t('recipes.order')}
                    value={ingredient.recipe_order}
                    handleInputChange={(value) => handleIngredientField(index, 'recipe_order', value)}
                  />
                  <Button
                    style='danger'
                    icon={FaTrashAlt}
                    label=''
                    aria-label={t('recipes.removeIngredient')}
                    onClick={() => removeIngredient(index)}
                  />
                </div>
              ))}
              <Button icon={FaPlus} label={t('recipes.addIngredient')} onClick={addIngredient} />
            </div>
            <div className='flex flex-col gap-4 md:col-start-1'>
              <NumberInput
                label={t('recipes.price')}
                value={selectedCocktail.price_per_100_ml}
                handleInputChange={(value) => handleFieldChange('price_per_100_ml', value)}
                suffix='€/100ml'
                step={0.1}
              />
              <Field label={t('recipes.image')} htmlFor={imageInputId}>
                <ImageUpload
                  id={imageInputId}
                  onUpload={handleUploadImage}
                  onDelete={handleDeleteImage}
                  deleteDisabled={!selectedCocktail.id || selectedCocktail.image === selectedCocktail.default_image}
                />
              </Field>
            </div>
          </form>
        )}
      </ModalFrame>
    </div>
  );
};

export default RecipeList;
