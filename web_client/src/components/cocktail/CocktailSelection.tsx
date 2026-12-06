import type React from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { prepareCocktail } from '../../api/cocktails';
import { API_URL } from '../../api/common';
import { Tabs } from '../../constants/tabs';
import { useConfig } from '../../providers/ConfigProvider';
import type { Cocktail, PrepareResult } from '../../types/models';
import { errorToast, scaleCocktail } from '../../utils';
import Chip from '../common/Chip';
import ProgressModal from '../common/ProgressModal';
import CocktailSheet from './CocktailSheet';
import RefillPrompt from './RefillPrompt';
import ServingSizeButtons from './ServingSizeButtons';
import StrengthControl, { type Strength } from './StrengthControl';
import TeamSelection from './TeamSelection';
import { formatPrice } from './utils';

interface CocktailModalProps {
  selectedCocktail: Cocktail;
  handleCloseModal: () => void;
  cocktails: Cocktail[];
  setSelectedCocktail: (cocktail: Cocktail) => void;
}

const alcoholFactor = {
  high: 1.25,
  low: 0.75,
  normal: 1,
  virgin: 0,
};

const CocktailSelection: React.FC<CocktailModalProps> = ({
  selectedCocktail,
  handleCloseModal,
  cocktails,
  setSelectedCocktail,
}) => {
  const originalCocktail = structuredClone(selectedCocktail);
  const [alcohol, setAlcohol] = useState<Strength>('normal');
  const [displayCocktail, setDisplayCocktail] = useState<Cocktail>(selectedCocktail);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  // Refill state
  const [isRefillOpen, setIsRefillOpen] = useState(false);
  const [refillMessage, setRefillMessage] = useState('');
  const [emptyBottleNumber, setEmptyBottleNumber] = useState(0);
  const [isTeamOpen, setIsTeamOpen] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const { config } = useConfig();
  const { t } = useTranslation();
  const alcoholFreeSuffix =
    alcohol === 'virgin' && !selectedCocktail.is_naturally_virgin ? ` (${t('cocktails.alcoholFree')})` : '';

  useEffect(() => {
    const initialAlcoholState = selectedCocktail.only_virgin ? 'virgin' : 'normal';
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAlcohol(initialAlcoholState);
    setDisplayCocktail(initialAlcoholState === 'virgin' ? scaleCocktail(selectedCocktail, 0) : selectedCocktail);
  }, [selectedCocktail]);

  const changeCocktailBy = (number: number) => {
    const currentIndex = cocktails.findIndex((c) => c.id === selectedCocktail.id);
    const nextIndex = (currentIndex + number + cocktails.length) % cocktails.length;
    setSelectedCocktail(cocktails[nextIndex]);
  };

  const handleAlcoholState = (state: Strength) => {
    setAlcohol(state);
    setDisplayCocktail(state === 'normal' ? originalCocktail : scaleCocktail(originalCocktail, alcoholFactor[state]));
  };

  const prepareCocktailClick = async (amount: number) => {
    setSelectedAmount(amount);
    if (config.TEAMS_ACTIVE) {
      setIsTeamOpen(true);
    } else {
      handlePrepareCocktail(amount);
    }
  };

  const handlePrepareCocktail = async (amount: number, teamName: string | undefined = undefined) => {
    const factor = alcoholFactor[alcohol];
    prepareCocktail(displayCocktail, amount, factor, teamName)
      .then(() => {
        setIsProgressModalOpen(true);
      })
      .catch((error) => {
        const errorReason = error.status as PrepareResult | undefined;
        const refillAllowed = !(config.UI_MAKER_PASSWORD && config.UI_LOCKED_TABS[Tabs.Bottles]);
        if (errorReason === 'NOT_ENOUGH_INGREDIENTS' && refillAllowed) {
          setRefillMessage(error.detail);
          setEmptyBottleNumber(error.bottle);
          setIsRefillOpen(true);
          return;
        }
        errorToast(error);
      });
  };

  const ingredients = displayCocktail.ingredients
    .filter((ingredient) => ingredient.amount > 0)
    .sort((a, b) => Number(a.hand) - Number(b.hand) || b.amount - a.amount);

  const availableStrengths: Strength[] = [];
  if (selectedCocktail.virgin_available && !selectedCocktail.only_virgin) {
    availableStrengths.push('virgin');
  }
  if (selectedCocktail.ingredients.length > 1 && config.PAYMENT_TYPE === 'Disabled' && !selectedCocktail.only_virgin) {
    availableStrengths.push('low', 'high');
  }

  // the backend prices every serving the way it will charge it, the client only picks and formats
  const servings = selectedCocktail.servings.map((serving) => {
    const price = alcohol === 'virgin' ? serving.virgin_price : serving.price;
    return { amount: serving.amount, price: price === null ? undefined : formatPrice(price) };
  });

  return (
    <>
      <CocktailSheet
        title={selectedCocktail.name}
        chip={
          selectedCocktail.ingredients.length > 1
            ? t('cocktails.alcoholContent', { percent: displayCocktail.alcohol })
            : undefined
        }
        image={selectedCocktail.image}
        onClose={handleCloseModal}
        onStep={changeCocktailBy}
        footer={<ServingSizeButtons servings={servings} onSelect={prepareCocktailClick} />}
      >
        {availableStrengths.length > 0 && (
          <StrengthControl available={availableStrengths} value={alcohol} onChange={handleAlcoholState} />
        )}
        <ul>
          {ingredients.map((ingredient) => (
            <li
              key={ingredient.id}
              className='min-h-9 py-1 sm:min-h-11 sm:py-1.5 flex items-center justify-between gap-3 border-b border-border last:border-b-0 text-label'
            >
              <span className='min-w-0 flex flex-wrap items-center gap-x-2 gap-y-1'>
                {ingredient.name}
                {ingredient.hand && <Chip>{t('cocktails.byHand')}</Chip>}
              </span>
              <span className='font-bold text-secondary-text whitespace-nowrap'>
                {ingredient.amount} {ingredient.unit}
              </span>
            </li>
          ))}
        </ul>
      </CocktailSheet>
      <RefillPrompt
        isOpen={isRefillOpen}
        bottleNumber={emptyBottleNumber}
        message={refillMessage}
        onClose={() => setIsRefillOpen(false)}
      />
      <ProgressModal
        isOpen={isProgressModalOpen}
        onRequestClose={() => setIsProgressModalOpen(false)}
        progress={0}
        displayName={displayCocktail.name + alcoholFreeSuffix}
        imageSrc={`${API_URL}${selectedCocktail.image}`}
        detail={
          selectedAmount === null ? undefined : `${selectedAmount} ${selectedCocktail.ingredients[0]?.unit ?? ''}`
        }
        triggerOnClose={handleCloseModal}
      />
      <TeamSelection
        isOpen={isTeamOpen}
        amount={selectedAmount || 0}
        prepareCocktail={handlePrepareCocktail}
        onClose={() => setIsTeamOpen(false)}
      />
    </>
  );
};

export default CocktailSelection;
