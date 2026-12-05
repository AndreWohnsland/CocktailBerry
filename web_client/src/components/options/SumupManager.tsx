import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaCheck, FaPlus, FaTrashAlt } from 'react-icons/fa';
import { createSumupReader, deleteSumupReader, setActiveSumupReader, useSumupReaders } from '../../api/options';
import { useConfig } from '../../providers/ConfigProvider';
import type { SumupReader } from '../../types/models';
import { confirmAndExecute, executeAndShow } from '../../utils';
import Button from '../common/Button';
import Chip from '../common/Chip';
import ErrorComponent from '../common/ErrorComponent';
import ItemCard from '../common/ItemCard';
import LoadingData from '../common/LoadingData';
import TextInput from '../common/TextInput';

const SumupManager: React.FC = () => {
  const { data: readers, isLoading, error, refetch } = useSumupReaders();
  const { config, refetchConfig } = useConfig();
  const [name, setName] = useState<string>('');
  const [pairingCode, setPairingCode] = useState<string>('');
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const { t } = useTranslation();

  const activeReaderId = config.PAYMENT_SUMUP_TERMINAL_ID;

  const handleCreate = async () => {
    if (!name.trim() || !pairingCode.trim()) return;

    setIsCreating(true);
    const success = await executeAndShow(async () => {
      const reader = await createSumupReader({ name: name.trim(), pairing_code: pairingCode.trim() });
      return { message: t('sumup.readerCreated', { name: reader.name }) };
    });
    setIsCreating(false);

    if (success) {
      setName('');
      setPairingCode('');
      refetch();
    }
  };

  const handleDelete = async (reader: SumupReader) => {
    const success = await confirmAndExecute(t('sumup.deleteReader', { name: reader.name }), () =>
      deleteSumupReader(reader.id),
    );
    if (success) {
      refetch();
    }
  };

  const handleUse = async (reader: SumupReader) => {
    const success = await executeAndShow(() => setActiveSumupReader(reader.id));
    if (success) {
      refetch();
      refetchConfig();
    }
  };

  if (isLoading) return <LoadingData />;
  if (error) return <ErrorComponent text={error.message} />;

  const isFormValid = name.trim() !== '' && pairingCode.trim() !== '';

  return (
    <div className='flex flex-col gap-4 w-full max-w-xl p-3 pt-4'>
      <div className='flex flex-col gap-2'>
        {readers?.length === 0 && <p className='text-muted'>{t('sumup.noReaders')}</p>}
        {readers?.map((reader) => {
          const isActive = reader.id === activeReaderId;
          return (
            <ItemCard
              key={reader.id}
              title={reader.name}
              highlighted={isActive}
              actions={
                <>
                  {isActive ? (
                    <Chip tone='highlight'>{t('sumup.activeReader')}</Chip>
                  ) : (
                    <Button icon={FaCheck} label={t('sumup.use')} className='px-3' onClick={() => handleUse(reader)} />
                  )}
                  <Button
                    style='danger'
                    icon={FaTrashAlt}
                    label=''
                    aria-label={t('delete')}
                    className='w-action'
                    onClick={() => handleDelete(reader)}
                  />
                </>
              }
            />
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleCreate();
        }}
      >
        <ItemCard title={t('sumup.createReader')}>
          <TextInput
            label={t('sumup.readerName')}
            value={name}
            handleInputChange={setName}
            placeholder={t('sumup.readerNamePlaceholder')}
          />
          <TextInput
            label={t('sumup.pairingCode')}
            value={pairingCode}
            handleInputChange={setPairingCode}
            placeholder={t('sumup.pairingCodePlaceholder')}
          />
          <Button
            type='submit'
            filled
            icon={FaPlus}
            label={isCreating ? t('sumup.creating') : t('sumup.create')}
            disabled={!isFormValid || isCreating}
          />
        </ItemCard>
      </form>
    </div>
  );
};

export default SumupManager;
