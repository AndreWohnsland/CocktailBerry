import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaCheck, FaCocktail } from 'react-icons/fa';
import Modal from 'react-modal';
import { cancelPayment, getCocktailStatus, stopCocktail } from '../../api/cocktails';
import { useConfig } from '../../providers/ConfigProvider';
import type { CocktailStatus, HandAddMeasure as HandAddItem, PrepareResult } from '../../types/models';
import { errorToast } from '../../utils';
import PreparationFinalize from '../cocktail/PreparationFinalize';
import Button from './Button';
import PaymentWaiting from './PaymentWaiting';
import ProgressRing from './ProgressRing';

// what the modal is currently doing; the body content and its footer button are picked from this
type ModalPhase = 'payment' | 'completion' | 'inProgress' | 'closing';

// single source of truth for what the modal is doing; both the body and the footer button derive from it
function getPhase(status: PrepareResult, handAdds: HandAddItem[], message: string | null): ModalPhase {
  if (status === 'WAITING_FOR_PAYMENT') return 'payment';
  if (status === 'IN_PROGRESS') return 'inProgress';
  if (handAdds.length > 0 || message !== null) return 'completion';
  return 'closing';
}

interface ProgressModalProps {
  isOpen: boolean;
  onRequestClose: () => void;
  progress: number;
  displayName: string;
  /** Picture inside the progress ring; a glass icon stands in without one. */
  imageSrc?: string;
  /** Shown under the name, for example the volume. */
  detail?: string;
  triggerOnClose?: (status: string) => void;
}

const ProgressModal: React.FC<ProgressModalProps> = ({
  isOpen,
  onRequestClose,
  progress,
  displayName,
  imageSrc,
  detail,
  triggerOnClose,
}) => {
  const { config } = useConfig();
  const [currentProgress, setCurrentProgress] = useState(progress);
  const initialStatus: PrepareResult = config.PAYMENT_TYPE !== 'Disabled' ? 'WAITING_FOR_PAYMENT' : 'IN_PROGRESS';
  const [currentStatus, setCurrentStatus] = useState<PrepareResult>(initialStatus);
  const [message, setMessage] = useState<string | null>(null);
  const [handAdds, setHandAdds] = useState<HandAddItem[]>([]);
  const [handAddsResolved, setHandAddsResolved] = useState(false);
  const { t } = useTranslation();

  const closeWindow = React.useCallback(
    (finalStatus?: string) => {
      setCurrentProgress(0);
      setCurrentStatus(initialStatus);
      setMessage(null);
      setHandAdds([]);
      setHandAddsResolved(false);
      onRequestClose();
      if (triggerOnClose) {
        triggerOnClose(finalStatus ?? 'CANCELED');
      }
    },
    [onRequestClose, triggerOnClose, initialStatus],
  );

  const handleCancelPayment = async () => {
    try {
      // the status poll closes or continues, the payment may have completed just before the cancel
      await cancelPayment();
    } catch (error) {
      errorToast(error);
    }
  };

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const cancelInterval = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    if (isOpen) {
      let inFlight = false;
      intervalId = setInterval(async () => {
        if (inFlight) return;
        inFlight = true;
        let cocktailStatus: CocktailStatus;
        try {
          cocktailStatus = await getCocktailStatus();
        } catch (error) {
          // a failed poll says nothing about the machine, which may still be pumping
          console.error('Error fetching cocktail status:', error);
          return;
        } finally {
          inFlight = false;
        }
        setCurrentStatus(cocktailStatus.status);
        setCurrentProgress(cocktailStatus.progress);
        if (cocktailStatus.status === 'IN_PROGRESS' || cocktailStatus.status === 'WAITING_FOR_PAYMENT') {
          return;
        }
        // terminal: show hand-adds and/or message in PreparationFinalize, else close
        cancelInterval();
        const adds = cocktailStatus.hand_adds ?? [];
        const msg = cocktailStatus.message ? cocktailStatus.message.replaceAll('\n', '<br />') : null;
        if (adds.length > 0) {
          setHandAdds(adds);
          setMessage(msg);
        } else if (msg) {
          setMessage(msg);
        } else {
          closeWindow(cocktailStatus.status);
        }
      }, 250);
    }

    return () => {
      cancelInterval();
    };
  }, [isOpen, closeWindow]);

  const phase = getPhase(currentStatus, handAdds, message);

  // hand-adds need the room for their rows, so the picture shrinks to a thumbnail beside the name
  const compact = handAdds.length > 0;
  const picture = imageSrc ? (
    <img
      src={imageSrc}
      alt=''
      className={`size-full object-cover ${phase === 'payment' ? 'grayscale brightness-60' : ''}`}
    />
  ) : (
    <div className='size-full flex items-center justify-center bg-surface text-muted'>
      <FaCocktail aria-hidden className='size-2/5' />
    </div>
  );
  const heading = (
    <>
      <h1 className='text-display font-bold leading-tight'>{displayName}</h1>
      {detail && <p className='text-muted'>{detail}</p>}
    </>
  );
  const percentage = (
    <p className='text-7xl font-bold leading-none whitespace-nowrap text-secondary-text'>{currentProgress} %</p>
  );
  // cocktail already finalized; Finish just closes
  const finalize = (
    <PreparationFinalize
      handAdds={handAdds}
      message={message}
      succeeded={currentStatus === 'FINISHED'}
      expFactor={config.EXP_MAKER_FACTOR}
      expUnit={config.EXP_MAKER_UNIT}
      onFinish={() => closeWindow('FINISHED')}
      onAllResolved={() => setHandAddsResolved(true)}
    />
  );

  // one switch over the phase picks the body and its footer button together
  const renderPhase = (): { body: React.ReactNode; footer: React.ReactNode } => {
    const footerClass = 'w-full min-h-14 shrink-0';
    switch (phase) {
      case 'payment':
        return {
          body: <PaymentWaiting />,
          footer: (
            <Button
              style='danger'
              textSize='md'
              className={footerClass}
              label={t('cancel')}
              onClick={handleCancelPayment}
            />
          ),
        };
      case 'completion':
        return {
          body: finalize,
          footer: (
            <Button
              filled
              textSize='md'
              className={footerClass}
              label={t('cocktails.handAdd.finish')}
              onClick={() => closeWindow('FINISHED')}
            />
          ),
        };
      case 'inProgress':
        return {
          body: percentage,
          footer: (
            <Button style='danger' textSize='md' className={footerClass} label={t('cancel')} onClick={stopCocktail} />
          ),
        };
      default:
        return {
          body: percentage,
          footer: (
            <Button
              filled
              textSize='md'
              className={footerClass}
              label={t('close')}
              onClick={() => closeWindow(currentStatus)}
            />
          ),
        };
    }
  };
  const { body, footer } = renderPhase();

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      contentLabel={displayName}
      className='modal card'
      overlayClassName='overlay z-30'
      shouldCloseOnOverlayClick={false}
      preventScroll={true}
    >
      <div className='h-full flex flex-col gap-5 sm:gap-7 p-1.5 sm:p-6'>
        {compact ? (
          <>
            <div className='flex items-center gap-3.5 sm:gap-6'>
              <div className='size-18 sm:size-30 shrink-0 rounded-full overflow-hidden'>{picture}</div>
              <div className='min-w-0 flex flex-col gap-1'>{heading}</div>
              {handAddsResolved && currentStatus === 'FINISHED' && (
                <span className='pop-in ml-auto shrink-0 flex size-14 items-center justify-center rounded-full bg-secondary text-on-secondary'>
                  <FaCheck aria-hidden size={26} />
                </span>
              )}
            </div>
            {body}
          </>
        ) : (
          <div className='flex flex-col sm:flex-row items-center gap-5 sm:gap-8 pt-14 sm:pt-0 text-center sm:text-left'>
            <ProgressRing
              percent={currentStatus === 'FINISHED' ? 100 : currentProgress}
              label={displayName}
              className='w-60 sm:w-[min(17.5rem,50dvh)] shrink-0 p-3'
            >
              <div className='size-full rounded-full overflow-hidden border-4 border-background bg-background'>
                {picture}
              </div>
            </ProgressRing>
            <div className='min-w-0 flex flex-col gap-1'>
              {heading}
              <div className='mt-3'>{body}</div>
            </div>
          </div>
        )}
        <div className='mt-auto flex'>{footer}</div>
      </div>
    </Modal>
  );
};

export default ProgressModal;
