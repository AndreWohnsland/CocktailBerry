import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaExclamationTriangle } from 'react-icons/fa';
import { updateSoftware } from '../../api/options';
import { UPDATE_PATIENCE_MS, useRestartWait } from '../../providers/RestartWaitProvider';
import type { UpdateAvailability, UpdateVersion } from '../../types/models';
import { executeAndShow, isBackendUnreachable } from '../../utils';
import Button from '../common/Button';
import DropDown from '../common/DropDown';
import ModalFrame from '../common/ModalFrame';

interface UpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  info: UpdateAvailability | undefined;
}

// Default to the highest version that does not cross a major boundary (the safe
// step), falling back to the newest available version if only major bumps exist.
const pickDefault = (versions: UpdateVersion[]): string => {
  const nonMajor = versions.filter((v) => !v.is_major);
  const pool = nonMajor.length > 0 ? nonMajor : versions;
  return pool.at(-1)?.version ?? '';
};

const UpdateModal = ({ isOpen, onClose, info }: UpdateModalProps) => {
  const { t } = useTranslation();
  const [selected, setSelected] = useState('');
  const { startRestartWait } = useRestartWait();

  const versions = useMemo(() => info?.versions ?? [], [info]);

  useEffect(() => {
    if (versions.length > 0) setSelected(pickDefault(versions));
  }, [versions]);

  const selectedInfo = versions.find((v) => v.version === selected);

  const options = versions.map((v) => ({
    value: v.version,
    label: v.is_major ? `${v.version}  ⚠ ${t('options.update.major')}` : v.version,
  }));

  const handleUpdate = async () => {
    if (!selected) return;
    const applied = await executeAndShow(async () => {
      try {
        return await updateSoftware(selected);
      } catch (error) {
        // A backend that vanished mid-apply is restarting, not failing: the wait settles it.
        // Only a structured API error is a real failure.
        if (!isBackendUnreachable(error)) throw error;
        return { message: t('restart.title') };
      }
    });
    if (!applied) return;
    startRestartWait(UPDATE_PATIENCE_MS);
    onClose();
  };

  return (
    <ModalFrame
      isOpen={isOpen}
      compact
      title={t('options.update.title')}
      onClose={onClose}
      footer={
        <Button
          filled
          label={t('options.update.updateTo', { version: selected })}
          className='w-full px-4'
          onClick={handleUpdate}
          disabled={!selected}
        />
      }
    >
      <div className='flex flex-col gap-3'>
        <p>{t('options.update.selectHint')}</p>
        <DropDown value={selected} allowedValues={options} handleInputChange={setSelected} />
        {selectedInfo?.is_major && (
          <div className='flex items-center gap-2 text-danger-text'>
            <FaExclamationTriangle className='shrink-0' aria-hidden='true' />
            <span>{t('options.update.majorWarning')}</span>
          </div>
        )}
        {selectedInfo && (
          <pre className='whitespace-pre-wrap text-caption text-muted bg-track p-2 rounded-lg max-h-60 overflow-y-auto'>
            {selectedInfo.release_notes || t('options.update.notesUnavailable', { version: selectedInfo.version })}
          </pre>
        )}
      </div>
    </ModalFrame>
  );
};

export default UpdateModal;
