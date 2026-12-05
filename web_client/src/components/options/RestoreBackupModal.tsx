import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaExclamationTriangle } from 'react-icons/fa';
import { type BackupGroup, uploadBackup } from '../../api/options';
import { RESTART_PATIENCE_MS, useRestartWait } from '../../providers/RestartWaitProvider';
import { executeAndShow } from '../../utils';
import Button from '../common/Button';
import CheckBox from '../common/CheckBox';
import ModalFrame from '../common/ModalFrame';

interface RestoreBackupModalProps {
  file: File | null;
  onClose: () => void;
}

const ALL_GROUPS: BackupGroup[] = ['config', 'images', 'database'];

const RestoreBackupModal = ({ file, onClose }: RestoreBackupModalProps) => {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<BackupGroup[]>(ALL_GROUPS);
  const { startRestartWait } = useRestartWait();

  const toggle = (group: BackupGroup, checked: boolean) => {
    setSelected((current) => (checked ? [...current, group] : current.filter((g) => g !== group)));
  };

  const handleRestore = async () => {
    if (file === null || selected.length === 0) return;
    const restored = await executeAndShow(() => uploadBackup(file, selected));
    if (!restored) return;
    startRestartWait(RESTART_PATIENCE_MS);
    onClose();
  };

  return (
    <ModalFrame
      isOpen={file !== null}
      compact
      title={t('options.restoreBackup.title')}
      onClose={onClose}
      footer={
        <>
          <Button label={t('cancel')} className='flex-1' onClick={onClose} />
          <Button
            filled
            label={t('apply')}
            className='flex-1'
            onClick={handleRestore}
            disabled={selected.length === 0}
          />
        </>
      }
    >
      <div className='flex flex-col items-center gap-3 text-center'>
        <p className='text-muted'>{file?.name}</p>
        <div className='flex items-center gap-2 text-danger-text'>
          <FaExclamationTriangle size={28} className='shrink-0' aria-hidden='true' />
          <span className='ml-2'>{t('options.restoreBackup.overwriteHint')}</span>
        </div>
        <div className='flex flex-col gap-3'>
          {ALL_GROUPS.map((group) => (
            <CheckBox
              key={group}
              value={selected.includes(group)}
              checkName={t(`options.restoreBackup.${group}`)}
              handleInputChange={(checked) => toggle(group, checked)}
            />
          ))}
        </div>
      </div>
    </ModalFrame>
  );
};

export default RestoreBackupModal;
