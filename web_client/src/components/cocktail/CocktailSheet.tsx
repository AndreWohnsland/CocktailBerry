import type React from 'react';
import { useTranslation } from 'react-i18next';
import { MdChevronLeft, MdChevronRight, MdClose } from 'react-icons/md';
import Chip from '../common/Chip';
import CocktailImage from './CocktailImage';

interface CocktailSheetProps {
  title: string;
  /** Short fact next to the title, e.g. the alcohol content. */
  chip?: string;
  image: string;
  fallbackImage?: string;
  onClose: () => void;
  /** Shows the previous and next buttons on the photo. */
  onStep?: (direction: -1 | 1) => void;
  children: React.ReactNode;
  /** Stays fixed below the scrolling content. */
  footer: React.ReactNode;
}

const ROUND_BUTTON = 'absolute size-11 sm:size-12 rounded-full flex items-center justify-center text-content pressable';
const ON_PHOTO = `${ROUND_BUTTON} top-1/2 -translate-y-1/2 bg-background/80`;

/** Content of a full-bleed `.modal`: photo on top (phone) or left (from 640px), details beside it. */
const CocktailSheet = ({
  title,
  chip,
  image,
  fallbackImage,
  onClose,
  onStep,
  children,
  footer,
}: CocktailSheetProps) => {
  const { t } = useTranslation();

  return (
    <div className='relative h-full min-h-0 flex flex-col sm:grid sm:grid-cols-[minmax(0,7fr)_minmax(0,8fr)] sm:grid-rows-[minmax(0,1fr)]'>
      <div className='relative shrink-0 h-[36dvh] max-h-75 sm:h-auto sm:max-h-none'>
        <CocktailImage image={image} fallbackImage={fallbackImage} className='absolute inset-0 size-full' />
        {onStep && (
          <>
            <button
              type='button'
              aria-label={t('cocktails.previous')}
              onClick={() => onStep(-1)}
              className={`${ON_PHOTO} left-3`}
            >
              <MdChevronLeft aria-hidden size={28} />
            </button>
            <button
              type='button'
              aria-label={t('cocktails.next')}
              onClick={() => onStep(1)}
              className={`${ON_PHOTO} right-3`}
            >
              <MdChevronRight aria-hidden size={28} />
            </button>
          </>
        )}
      </div>
      <div className='grow min-h-0 flex flex-col'>
        <div className='grow min-h-0 overflow-y-auto flex flex-col gap-4 sm:gap-5 p-4 sm:px-6 sm:pt-5'>
          <div className='flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:flex-col sm:items-start sm:pr-14'>
            <h2 className='text-display font-bold leading-tight'>{title}</h2>
            {chip && <Chip tone='secondary'>{chip}</Chip>}
          </div>
          {children}
        </div>
        <div className='shrink-0 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-5 bg-surface border-t border-border'>
          {footer}
        </div>
      </div>
      <button
        type='button'
        aria-label={t('close')}
        onClick={onClose}
        className={`${ROUND_BUTTON} top-3 right-3 bg-background/80 sm:bg-surface sm:border sm:border-border`}
      >
        <MdClose aria-hidden size={24} />
      </button>
    </div>
  );
};

export default CocktailSheet;
