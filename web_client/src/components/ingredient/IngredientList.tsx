import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaPlus } from 'react-icons/fa';
import { IoHandLeft } from 'react-icons/io5';
import { deleteIngredient, postIngredient, updateIngredient, useIngredients } from '../../api/ingredients';
import type { Ingredient, IngredientInput } from '../../types/models';
import { confirmAndExecute, executeAndShow } from '../../utils';
import Button from '../common/Button';
import ErrorComponent from '../common/ErrorComponent';
import ItemCard from '../common/ItemCard';
import ListRow from '../common/ListRow';
import LoadingData from '../common/LoadingData';
import ModalActions from '../common/ModalActions';
import ModalFrame from '../common/ModalFrame';
import NumberInput from '../common/NumberInput';
import SearchBar from '../common/SearchBar';
import Switch from '../common/Switch';
import TextInput from '../common/TextInput';

const IngredientList: React.FC = () => {
  const { data: ingredients, isLoading, error, refetch } = useIngredients();
  const [selectedIngredient, setSelectedIngredient] = useState<IngredientInput | null>(null);
  const [search, setSearch] = useState('');
  const { t } = useTranslation();

  if (isLoading) return <LoadingData />;
  if (error) return <ErrorComponent text={error.message} />;

  let displayedIngredients = ingredients?.sort((a, b) => a.name.localeCompare(b.name));
  if (search) {
    displayedIngredients = displayedIngredients?.filter((ingredient) =>
      ingredient.name.toLowerCase().includes(search.toLowerCase()),
    );
  }

  const handleIngredientClick = (ingredient: Ingredient) => {
    setSelectedIngredient({ ...ingredient });
  };

  const handleNewIngredientClick = () => {
    setSelectedIngredient({
      id: undefined,
      name: '',
      alcohol: 0,
      bottle_volume: 0,
      fill_level: 0,
      cost: 0,
      pump_speed: 100,
      hand: false,
      unit: 'ml',
      disallow_pump_back: false,
    });
  };

  const updateField = <K extends keyof IngredientInput>(field: K, value: IngredientInput[K]) => {
    setSelectedIngredient((prev) => prev && { ...prev, [field]: value });
  };

  const closeModal = () => {
    setSelectedIngredient(null);
  };

  const handleDelete = async () => {
    const ingredientId = selectedIngredient?.id;
    if (!ingredientId) return;
    const success = await confirmAndExecute(t('ingredients.deleteIngredient'), () => deleteIngredient(ingredientId));
    if (success) {
      closeModal();
      refetch();
    }
  };

  const handlePost = async () => {
    const ingredient = selectedIngredient;
    if (!ingredient) return;
    const ingredientId = ingredient.id;
    const transaction = ingredientId ? updateIngredient : postIngredient;
    const success = await executeAndShow(() => transaction(ingredient));
    if (success) {
      closeModal();
      refetch();
    }
  };

  const isValidIngredient = (): boolean => {
    if (!selectedIngredient) return false;

    const { name, alcohol, bottle_volume, fill_level, cost, pump_speed } = selectedIngredient;

    if (!name.trim()) return false;
    if (!Number.isInteger(alcohol)) return false;
    if (!Number.isInteger(bottle_volume)) return false;
    if (!Number.isInteger(fill_level)) return false;
    if (!Number.isInteger(cost)) return false;
    if (!Number.isInteger(pump_speed)) return false;

    return true;
  };

  return (
    <div className='w-full max-w-5xl px-3 sm:px-4 pb-4'>
      <SearchBar
        search={search}
        setSearch={setSearch}
        className='py-2.5 sm:py-3'
        trailing={
          <Button
            label={t('new')}
            icon={FaPlus}
            className='h-control min-h-0 shrink-0 px-4 sm:w-36 rounded-xl!'
            onClick={handleNewIngredientClick}
          />
        }
      />
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2'>
        {displayedIngredients?.map((ingredient) => (
          <ListRow key={ingredient.id} label={ingredient.name} onClick={() => handleIngredientClick(ingredient)}>
            {ingredient.hand && (
              <IoHandLeft size={20} aria-label={t('ingredients.onlyAddByHand')} className='shrink-0' />
            )}
          </ListRow>
        ))}
      </div>

      <ModalFrame
        isOpen={!!selectedIngredient}
        title={selectedIngredient?.name || t('ingredients.newIngredient')}
        onClose={closeModal}
        footer={
          <ModalActions
            onDelete={handleDelete}
            onSave={handlePost}
            isNew={!selectedIngredient?.id}
            deleteDisabled={!selectedIngredient?.id}
            saveDisabled={!isValidIngredient()}
            deleteLabel={t('delete')}
            saveLabel={t('apply')}
            createLabel={t('create')}
          />
        }
      >
        {selectedIngredient && (
          <form className='grid grid-cols-2 gap-x-3 gap-y-4'>
            <TextInput
              label={t('ingredients.name')}
              value={selectedIngredient.name}
              handleInputChange={(v) => updateField('name', v)}
              className='col-span-2'
            />
            <NumberInput
              label={t('ingredients.alcohol')}
              value={selectedIngredient.alcohol}
              handleInputChange={(v) => updateField('alcohol', v)}
              suffix='%'
            />
            <NumberInput
              label={t('ingredients.bottleVolume')}
              value={selectedIngredient.bottle_volume}
              handleInputChange={(v) => updateField('bottle_volume', v)}
              suffix='ml'
            />
            <NumberInput
              label={t('ingredients.cost')}
              value={selectedIngredient.cost}
              handleInputChange={(v) => updateField('cost', v)}
            />
            <NumberInput
              label={t('ingredients.pumpSpeed')}
              value={selectedIngredient.pump_speed}
              handleInputChange={(v) => updateField('pump_speed', v)}
              suffix='%'
            />
            <TextInput
              label={t('ingredients.unit')}
              value={selectedIngredient.unit}
              handleInputChange={(v) => updateField('unit', v)}
            />
            <ItemCard className='col-span-2'>
              <Switch
                value={selectedIngredient.hand}
                label={t('ingredients.onlyAddByHand')}
                handleInputChange={(v) => updateField('hand', v)}
              />
              <Switch
                value={selectedIngredient.disallow_pump_back}
                label={t('ingredients.doNotRevert')}
                handleInputChange={(v) => updateField('disallow_pump_back', v)}
              />
            </ItemCard>
          </form>
        )}
      </ModalFrame>
    </div>
  );
};

export default IngredientList;
