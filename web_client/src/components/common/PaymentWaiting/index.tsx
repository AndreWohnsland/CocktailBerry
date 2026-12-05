import type React from 'react';
import { useTranslation } from 'react-i18next';
import { FaCreditCard } from 'react-icons/fa';

/** WAITING_FOR_PAYMENT text shown in ProgressModal while the user holds their NFC card to the reader. */
const PaymentWaiting: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className='flex flex-col gap-1.5'>
      <FaCreditCard aria-hidden className='mx-auto sm:mx-0 mb-1 animate-pulse' size={40} />
      <p className='text-title font-bold'>{t('payment.scanNFC')}</p>
      <p className='text-muted'>{t('payment.holdCard')}</p>
    </div>
  );
};

export default PaymentWaiting;
