import type React from 'react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaEdit, FaPlus, FaTrashAlt } from 'react-icons/fa';
import { useRoles } from '../../../api/roles';
import { createWaiter, deleteWaiter, updateWaiter, useWaiters, useWaiterWebSocket } from '../../../api/waiters';
import { useConfig } from '../../../providers/ConfigProvider';
import type { Waiter } from '../../../types/models';
import { confirmAndExecute, executeAndShow } from '../../../utils';
import Button from '../../common/Button';
import Chip from '../../common/Chip';
import DropDown from '../../common/DropDown';
import ErrorComponent from '../../common/ErrorComponent';
import ItemCard from '../../common/ItemCard';
import LoadingData from '../../common/LoadingData';
import TextInput from '../../common/TextInput';

const ManagementTab: React.FC = () => {
  const { config } = useConfig();
  const { data: waiters, isLoading, error, refetch } = useWaiters();
  const { data: roles, isLoading: rolesLoading } = useRoles();
  const { waiter: currentWaiter } = useWaiterWebSocket(config.WAITER_MODE);
  const [nfcId, setNfcId] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [createRoleId, setCreateRoleId] = useState<string>('');
  const [editingWaiter, setEditingWaiter] = useState<string | null>(null);
  const [editName, setEditName] = useState<string>('');
  const [editRoleId, setEditRoleId] = useState<string>('');
  const { t } = useTranslation();

  const roleOptions = useMemo(() => {
    if (!roles) return {};
    return Object.fromEntries(roles.map((r) => [String(r.id), r.name]));
  }, [roles]);

  const handleCreate = async () => {
    if (!nfcId.trim() || !name.trim() || !createRoleId) return;
    setIsCreating(true);
    const success = await executeAndShow(async () => {
      const waiter = await createWaiter({
        nfc_id: nfcId.trim(),
        name: name.trim(),
        role_id: Number(createRoleId),
      });
      return { message: t('waiter.created', { name: waiter.name }) };
    });
    setIsCreating(false);
    if (success) {
      setNfcId('');
      setName('');
      setCreateRoleId('');
      refetch();
    }
  };

  const handleDelete = async (waiter: Waiter) => {
    const success = await confirmAndExecute(t('waiter.confirmDelete', { name: waiter.name }), () =>
      deleteWaiter(waiter.nfc_id),
    );
    if (success) {
      refetch();
    }
  };

  const handleEdit = (waiter: Waiter) => {
    setEditingWaiter(waiter.nfc_id);
    setEditName(waiter.name);
    setEditRoleId(String(waiter.role_id));
  };

  const handleSaveEdit = async (nfcIdToEdit: string) => {
    if (!editName.trim() || !editRoleId) return;
    const success = await executeAndShow(async () => {
      await updateWaiter(nfcIdToEdit, {
        name: editName.trim(),
        role_id: Number(editRoleId),
      });
      return { message: t('waiter.updated') };
    });
    if (success) {
      setEditingWaiter(null);
      setEditName('');
      setEditRoleId('');
      refetch();
    }
  };

  const handleCancelEdit = () => {
    setEditingWaiter(null);
    setEditName('');
    setEditRoleId('');
  };

  const handleUseScannedNfc = () => {
    if (currentWaiter?.nfc_id) {
      setNfcId(currentWaiter.nfc_id);
    }
  };

  if (isLoading || rolesLoading)
    return (
      <div className='flex justify-center w-full'>
        <LoadingData />
      </div>
    );
  if (error) return <ErrorComponent text={error.message} />;

  const noRoles = !roles || roles.length === 0;
  const isFormValid = nfcId.trim() !== '' && name.trim() !== '' && createRoleId !== '';

  return (
    <>
      {currentWaiter?.nfc_id && (
        <ItemCard
          title={t('waiter.lastScanned')}
          subtitle={currentWaiter.waiter?.name ?? undefined}
          description={currentWaiter.nfc_id}
          actions={<Button label={t('waiter.useScanned')} className='px-4' onClick={handleUseScannedNfc} />}
        />
      )}

      {noRoles && (
        <p className='p-3 border border-danger-text rounded-xl text-danger-text'>{t('role.createFirstHint')}</p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleCreate();
        }}
      >
        <ItemCard title={t('waiter.registerWaiter')}>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
            <TextInput label={t('waiter.nfcIdPlaceholder')} value={nfcId} handleInputChange={setNfcId} />
            <TextInput label={t('waiter.namePlaceholder')} value={name} handleInputChange={setName} />
          </div>
          <DropDown
            label={t('waiter.roleLabel')}
            value={createRoleId}
            allowedValues={roleOptions}
            handleInputChange={setCreateRoleId}
            placeholder={t('waiter.selectRole')}
          />
          <Button
            type='submit'
            filled
            icon={FaPlus}
            label={isCreating ? t('waiter.creating') : t('create')}
            disabled={!isFormValid || isCreating || noRoles}
          />
        </ItemCard>
      </form>

      <div className='grid grid-cols-1 sm:grid-cols-2 items-start gap-2'>
        {waiters?.length === 0 && <p className='col-span-full text-muted'>{t('waiter.noWaiters')}</p>}
        {waiters?.map((waiter) => {
          const isActive = currentWaiter?.nfc_id === waiter.nfc_id;

          if (editingWaiter === waiter.nfc_id) {
            return (
              <ItemCard key={waiter.nfc_id} highlighted>
                <TextInput label={t('waiter.namePlaceholder')} value={editName} handleInputChange={setEditName} />
                <DropDown
                  label={t('waiter.roleLabel')}
                  value={editRoleId}
                  allowedValues={roleOptions}
                  handleInputChange={setEditRoleId}
                  placeholder={t('waiter.selectRole')}
                />
                <div className='grid grid-cols-2 gap-2'>
                  <Button label={t('cancel')} onClick={handleCancelEdit} />
                  <Button filled label={t('save')} onClick={() => handleSaveEdit(waiter.nfc_id)} />
                </div>
              </ItemCard>
            );
          }

          return (
            <ItemCard
              key={waiter.nfc_id}
              title={waiter.name}
              subtitle={waiter.nfc_id}
              highlighted={isActive}
              actions={
                <>
                  <Button
                    icon={FaEdit}
                    label=''
                    aria-label={t('edit')}
                    className='w-action'
                    onClick={() => handleEdit(waiter)}
                  />
                  <Button
                    style='danger'
                    icon={FaTrashAlt}
                    label=''
                    aria-label={t('delete')}
                    className='w-action'
                    onClick={() => handleDelete(waiter)}
                  />
                </>
              }
            >
              <div className='flex flex-wrap gap-2'>
                <Chip tone='secondary'>{waiter.role.name}</Chip>
                {isActive && <Chip tone='highlight'>{t('waiter.active')}</Chip>}
              </div>
            </ItemCard>
          );
        })}
      </div>
    </>
  );
};

export default ManagementTab;
