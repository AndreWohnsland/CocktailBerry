import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaQuestion } from 'react-icons/fa';
import { prepareCocktail } from '../../api/cocktails';
import { API_URL } from '../../api/common';
import { Tabs } from '../../constants/tabs';
import { useConfig } from '../../providers/ConfigProvider';
import type { Cocktail, PrepareResult } from '../../types/models';
import { errorToast } from '../../utils';
import ProgressModal from '../common/ProgressModal';
import CocktailSheet from './CocktailSheet';
import RefillPrompt from './RefillPrompt';
import ServingSizeButtons, { type ServingOption } from './ServingSizeButtons';
import StrengthControl from './StrengthControl';
import TeamSelection from './TeamSelection';
import { FALLBACK_SERVING_SIZES } from './utils';

interface RandomCocktailSelectionProps {
  handleCloseModal: () => void;
  cocktails: Cocktail[];
}

const RandomCocktailSelection: React.FC<RandomCocktailSelectionProps> = ({ handleCloseModal, cocktails }) => {
  const [virginToggled, setVirginToggled] = useState(false);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [chosen, setChosen] = useState<{ displayName: string; imageSrc: string; detail: string } | null>(null);
  const [isRefillOpen, setIsRefillOpen] = useState(false);
  const [refillMessage, setRefillMessage] = useState('');
  const [emptyBottleNumber, setEmptyBottleNumber] = useState(0);
  const [isTeamOpen, setIsTeamOpen] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const { config } = useConfig();
  const { t } = useTranslation();

  // e.g. the virgin-only filter or a non-adult user: nothing alcoholic to pick from, so lock to virgin
  const virginOnly = cocktails.every((c) => c.only_virgin);
  const isVirgin = virginOnly || virginToggled;
  const pool = isVirgin
    ? cocktails.filter((c) => c.virgin_available || c.only_virgin)
    : cocktails.filter((c) => !c.only_virgin);
  const canToggleVirgin = !virginOnly && cocktails.some((c) => c.virgin_available || c.only_virgin);

  const pickAndPrepare = async (amount: number, teamName: string | undefined = undefined) => {
    if (pool.length === 0) return;
    const cocktail = pool[Math.floor(Math.random() * pool.length)];
    const factor = isVirgin ? 0 : 1;
    const prepareAmount = config.MAKER_USE_RECIPE_VOLUME ? cocktail.amount : amount;
    const suffix = isVirgin && !cocktail.is_naturally_virgin ? ` (${t('cocktails.alcoholFree')})` : '';
    setChosen({
      displayName: `${cocktail.name}${suffix}`,
      imageSrc: `${API_URL}${cocktail.image}`,
      detail: `${prepareAmount} ${cocktail.ingredients[0]?.unit ?? ''}`,
    });
    prepareCocktail(cocktail, prepareAmount, factor, teamName)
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

  const handlePrepareClick = (amount: number) => {
    if (config.TEAMS_ACTIVE) {
      setSelectedAmount(amount);
      setIsTeamOpen(true);
    } else {
      pickAndPrepare(amount);
    }
  };

  const servings: ServingOption[] = config.MAKER_USE_RECIPE_VOLUME
    ? [{ amount: 0, label: t('cocktails.beSurprised') }]
    : (config.MAKER_PREPARE_VOLUME ?? FALLBACK_SERVING_SIZES).map((amount) => ({ amount }));

  return (
    <>
      <CocktailSheet
        title={t('cocktails.randomCocktail')}
        chip='?'
        image='/static/user/random.jpg'
        fallbackImage='/static/default/default.jpg'
        onClose={handleCloseModal}
        footer={<ServingSizeButtons servings={servings} onSelect={handlePrepareClick} disabled={pool.length === 0} />}
      >
        {canToggleVirgin && (
          <StrengthControl
            available={['virgin']}
            value={isVirgin ? 'virgin' : 'normal'}
            onChange={(strength) => setVirginToggled(strength === 'virgin')}
          />
        )}
        <div className='grow flex flex-col items-center justify-center gap-4 py-4'>
          <FaQuestion aria-hidden className='text-secondary-text' size={60} />
          <p className='text-center text-title'>{t('cocktails.beSurprised')}</p>
        </div>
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
        displayName={chosen?.displayName ?? ''}
        imageSrc={chosen?.imageSrc}
        detail={chosen?.detail}
        triggerOnClose={handleCloseModal}
      />
      <TeamSelection
        isOpen={isTeamOpen}
        amount={selectedAmount || 0}
        prepareCocktail={(amount, teamName) => pickAndPrepare(amount, teamName)}
        onClose={() => setIsTeamOpen(false)}
      />
    </>
  );
};

export default RandomCocktailSelection;
