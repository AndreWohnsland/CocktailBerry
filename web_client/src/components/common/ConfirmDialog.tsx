import { useEffect, useState } from 'react';
import Modal from 'react-modal';
import { type ConfirmRequest, registerConfirmListener, unregisterConfirmListener } from '../../confirmDialog';
import Button from './Button';

const ConfirmDialog = () => {
  const [pending, setPending] = useState<ConfirmRequest | null>(null);

  useEffect(() => {
    registerConfirmListener((request) => {
      setPending(request);
    });
    return () => unregisterConfirmListener();
  }, []);

  const handleResponse = (value: boolean) => {
    pending?.resolve(value);
    setPending(null);
  };

  return (
    <Modal
      isOpen={pending !== null}
      shouldCloseOnOverlayClick={false}
      shouldCloseOnEsc={false}
      className='modal dialog'
      overlayClassName='overlay z-40'
    >
      <div className='flex flex-col gap-6 p-6'>
        <p className='my-auto text-content text-center text-label leading-relaxed'>{pending?.message}</p>
        <div className='flex justify-between gap-2'>
          <Button filled label={pending?.yesLabel ?? ''} className='min-w-36' onClick={() => handleResponse(true)} />
          <Button label={pending?.noLabel ?? ''} className='min-w-36' onClick={() => handleResponse(false)} />
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
