import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MdNoDrinks } from 'react-icons/md';
import Modal from 'react-modal';
import { useCocktails } from '../../api/cocktails';
import { usePaymentWebSocket } from '../../api/payment';
import { useConfig } from '../../providers/ConfigProvider';
import { useWaiter } from '../../providers/WaiterProvider';
import type { Cocktail } from '../../types/models';
import ErrorComponent from '../common/ErrorComponent';
import LoadingData from '../common/LoadingData';
import LockScreen from '../common/LockScreen';
import SearchBar from '../common/SearchBar';
import UserDisplay from '../common/UserDisplay';
import WaiterDisplay from '../common/WaiterDisplay';
import CocktailSelection from './CocktailSelection';
import CocktailTile from './CocktailTile';
import RandomCocktailSelection from './RandomCocktailSelection';
import SingleIngredientSelection from './SingleIngredientSelection';
import { formatPrice } from './utils';

const CocktailList: React.FC = () => {
  const { config } = useConfig();
  const { data: cocktails, error, isLoading } = useCocktails(true, config.MAKER_MAX_HAND_INGREDIENTS ?? 0);
  const [selectedCocktail, setSelectedCocktail] = useState<Cocktail | null>(null);
  const [singleIngredientOpen, setSingleIngredientOpen] = useState(false);
  const [randomCocktailOpen, setRandomCocktailOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [showOnlyVirginPossible, setShowOnlyVirginPossible] = useState(false);
  const { t } = useTranslation();

  // Use payment websocket if payment is active
  const {
    user,
    cocktails: paymentCocktails,
    isConnected,
  } = usePaymentWebSocket(config.PAYMENT_TYPE === 'CocktailBerry');

  // Use waiter state from provider (single shared WebSocket + HTTP fallback)
  const { waiterState: effectiveWaiter, isLoading: isCurrentWaiterLoading } = useWaiter();

  if (isLoading) return <LoadingData />;
  if (error) return <ErrorComponent text={error.message} />;

  // Show lock screen if payment is active, lock screen is enabled, and no user is logged in
  // additionally if a cocktail is selected, we cannot show this because otherwise directly after preparation, this is shown again
  if (
    config.PAYMENT_TYPE === 'CocktailBerry' &&
    config.PAYMENT_LOCK_SCREEN_NO_USER &&
    user === null &&
    selectedCocktail === null
  ) {
    return <LockScreen title={t('lockScreen.paymentTitle')} message={t('lockScreen.paymentMessage')} />;
  }

  // Show lock screen if waiter mode is active but no registered waiter is logged in
  if (config.WAITER_MODE && selectedCocktail === null) {
    if (isCurrentWaiterLoading && effectiveWaiter === null) {
      return null;
    }

    if (!effectiveWaiter?.waiter) {
      return <LockScreen title={t('waiter.lockTitle')} message={t('waiter.lockMessage')} />;
    }
  }

  const handleCloseModal = () => {
    setSelectedCocktail(null);
  };

  // Use payment cocktails if payment is active, connected, and has data
  // Otherwise fall back to regular cocktails
  let displayedCocktails = cocktails;
  if (config.PAYMENT_TYPE === 'CocktailBerry' && isConnected && paymentCocktails && paymentCocktails.length > 0) {
    displayedCocktails = paymentCocktails;
  }

  if (search) {
    displayedCocktails = displayedCocktails?.filter(
      (cocktail) =>
        cocktail.name.toLowerCase().includes(search.toLowerCase()) ||
        cocktail.ingredients.some((ingredient) => ingredient.name.toLowerCase().includes(search.toLowerCase())),
    );
  }
  if (showOnlyVirginPossible) {
    displayedCocktails = displayedCocktails?.filter((cocktail) => cocktail.virgin_available || cocktail.only_virgin);
    displayedCocktails = displayedCocktails?.map((cocktail) => {
      return { ...cocktail, only_virgin: true };
    });
  }

  const sortedCocktails = [...(displayedCocktails ?? [])].sort((a, b) => a.name.localeCompare(b.name));

  const virginToggleButton = (
    <button
      type='button'
      onClick={() => setShowOnlyVirginPossible(!showOnlyVirginPossible)}
      aria-pressed={showOnlyVirginPossible}
      className={`h-control min-h-0 shrink-0 px-3 rounded-xl! flex items-center gap-1.5 text-caption ${
        showOnlyVirginPossible ? 'button-secondary-filled' : 'button-primary'
      }`}
    >
      <MdNoDrinks aria-hidden size={20} />
      {t('cocktails.alcoholFree')}
    </button>
  );

  const tileBadge = (cocktail: Cocktail, isNotAllowed: boolean) => {
    if (isNotAllowed) return t('cocktails.notAvailable');
    if (cocktail.only_virgin) return t('cocktails.alcoholFree');
    if (cocktail.virgin_available) return t('cocktails.virginOption');
    return undefined;
  };

  const tilePrice = (cocktail: Cocktail) => {
    const prices = cocktail.servings
      .map((serving) => (cocktail.only_virgin ? serving.virgin_price : serving.price))
      .filter((price) => price !== null);
    if (prices.length === 0) return undefined;
    const lowest = formatPrice(Math.min(...prices));
    return new Set(prices).size > 1 ? t('cocktails.priceFrom', { price: lowest }) : lowest;
  };

  return (
    <div className='w-full max-w-5xl px-3 sm:px-4 pb-4'>
      <div className='flex flex-wrap items-center gap-2 py-2.5 sm:py-3'>
        {config.PAYMENT_TYPE === 'CocktailBerry' && <UserDisplay user={user} />}
        {config.WAITER_MODE && <WaiterDisplay waiter={effectiveWaiter} />}
        <SearchBar
          search={search}
          setSearch={setSearch}
          trailing={virginToggleButton}
          className='grow basis-full sm:basis-60'
        />
      </div>
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:gap-5 short:grid-cols-5 short:gap-2.5'>
        {config.MAKER_RANDOM_COCKTAIL && sortedCocktails.length > 0 && !search && (
          <CocktailTile
            name={t('cocktails.randomCocktail')}
            image='/static/user/random.jpg'
            fallbackImage='/static/default/default.jpg'
            onClick={() => setRandomCocktailOpen(true)}
          />
        )}
        {sortedCocktails.map((cocktail) => {
          const isNotAllowed = config.PAYMENT_TYPE === 'CocktailBerry' && !cocktail.is_allowed;
          if (isNotAllowed && !config.PAYMENT_SHOW_NOT_POSSIBLE) {
            return null;
          }

          return (
            <CocktailTile
              key={cocktail.id}
              name={cocktail.name}
              image={cocktail.image}
              badge={tileBadge(cocktail, isNotAllowed)}
              price={tilePrice(cocktail)}
              unavailable={isNotAllowed}
              onClick={() => setSelectedCocktail(cocktail)}
            />
          );
        })}
        {config.MAKER_ADD_SINGLE_INGREDIENT && config.PAYMENT_TYPE === 'Disabled' && (
          <CocktailTile
            name={t('cocktails.singleIngredient')}
            image='/static/default/ingredient.jpg'
            onClick={() => setSingleIngredientOpen(true)}
          />
        )}
      </div>

      <Modal
        isOpen={!!selectedCocktail}
        onRequestClose={handleCloseModal}
        contentLabel={selectedCocktail?.name}
        className='modal framed'
        overlayClassName='overlay z-20'
        preventScroll={true}
      >
        {selectedCocktail && (
          <CocktailSelection
            selectedCocktail={selectedCocktail}
            handleCloseModal={handleCloseModal}
            cocktails={sortedCocktails}
            setSelectedCocktail={setSelectedCocktail}
          />
        )}
      </Modal>
      <SingleIngredientSelection isOpen={singleIngredientOpen} onClose={() => setSingleIngredientOpen(false)} />
      <Modal
        isOpen={randomCocktailOpen}
        onRequestClose={() => setRandomCocktailOpen(false)}
        contentLabel={t('cocktails.randomCocktail')}
        className='modal framed'
        overlayClassName='overlay z-20'
        preventScroll={true}
      >
        <RandomCocktailSelection handleCloseModal={() => setRandomCocktailOpen(false)} cocktails={sortedCocktails} />
      </Modal>
    </div>
  );
};

export default CocktailList;
