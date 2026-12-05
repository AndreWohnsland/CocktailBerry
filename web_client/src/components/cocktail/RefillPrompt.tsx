import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaWineBottle } from 'react-icons/fa';
import Modal from 'react-modal';
import { useNavigate } from 'react-router';
import { refillBottle, useBottles } from '../../api/bottles';
import { confirm } from '../../confirmDialog';
import { executeAndShow } from '../../utils';
import Button from '../common/Button';

interface RefillPromptProps {
  isOpen: boolean;
  message: string;
  bottleNumber: number;
  onClose: () => void;
}

const RefillPrompt: React.FC<RefillPromptProps> = ({ isOpen, message, bottleNumber, onClose }) => {
  // Reset checkbox when modal opens/closes by using isOpen in the initial state
  // The parent component should use a key prop to remount when needed
  const [isChecked, setIsChecked] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { data: bottles } = useBottles();

  // Reset checkbox when modal closes and reopens
  const handleClose = () => {
    setIsChecked(false);
    onClose();
  };

  const applyRefillBottle = async () => {
    if (!isChecked) return;
    const bottle = bottles?.find((b) => b.number === bottleNumber);
    const needsFlush = !!bottle?.has_tube_volume && !!bottle?.ingredient;
    const flushTubes = needsFlush ? await confirm(t('bottles.flushTubesQuestion')) : false;
    executeAndShow(() => refillBottle([bottleNumber], flushTubes)).then((success) => {
      if (success) onClose();
    });
  };

  return (
    <Modal isOpen={isOpen} className='modal dialog' overlayClassName='overlay z-30' preventScroll={true}>
      <div className='flex flex-col gap-4 w-full h-full p-1.5 sm:p-3'>
        <div className='flex items-center gap-3'>
          <span className='size-12 shrink-0 rounded-full bg-track flex items-center justify-center'>
            <FaWineBottle aria-hidden size={22} />
          </span>
          <p className='text-label font-bold'>{message}</p>
        </div>
        <label className='min-h-13 px-3 flex items-center gap-3 rounded-xl border bg-surface cursor-pointer'>
          <input
            type='checkbox'
            checked={isChecked}
            onChange={(e) => setIsChecked(e.target.checked)}
            className='shrink-0 cursor-pointer'
          />
          {t('cocktails.bottleRefilledCheck')}
        </label>
        <Button
          filled
          textSize='md'
          className='mt-auto min-h-13'
          label={t('cocktails.applyRefill')}
          onClick={applyRefillBottle}
          disabled={!isChecked}
        />
        <div className='grid grid-cols-2 gap-2'>
          <Button label={t('cocktails.goToBottles')} onClick={() => navigate('/manage/bottles')} />
          <Button label={t('cocktails.later')} onClick={handleClose} />
        </div>
      </div>
    </Modal>
  );
};

export default RefillPrompt;
