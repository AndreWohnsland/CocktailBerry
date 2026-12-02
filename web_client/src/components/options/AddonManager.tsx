import type React from 'react';
import { useTranslation } from 'react-i18next';
import { FaPlus, FaTrashAlt } from 'react-icons/fa';
import { addAddon, deleteAddon, updateAddon, useAddonData } from '../../api/options';
import type { AddonData } from '../../types/models';
import { confirmAndExecute, executeAndShow } from '../../utils';
import Button from '../common/Button';
import Chip from '../common/Chip';
import ErrorComponent from '../common/ErrorComponent';
import ItemCard from '../common/ItemCard';
import LoadingData from '../common/LoadingData';

const AddonManager: React.FC = () => {
  const { data: addons, isLoading, error, refetch } = useAddonData();
  const { t } = useTranslation();

  if (isLoading) return <LoadingData />;
  if (error) return <ErrorComponent text={error.message} />;

  const sortedAddons = addons?.sort((a, b) => {
    const getPriority = (addon: AddonData) => {
      if (!addon.official) return 10;
      if (addon.is_installable && addon.installed) return 1;
      if (addon.installed) return 2;
      if (addon.is_installable && !addon.installed) return 3;
      return 4;
    };
    const priorityDifference = getPriority(a) - getPriority(b);
    if (priorityDifference !== 0) {
      return priorityDifference;
    }
    return a.name.localeCompare(b.name);
  });

  const handleInstall = async (addon: AddonData) => {
    executeAndShow(() => addAddon(addon)).then((success) => {
      if (success) {
        refetch();
      }
    });
  };

  const handleDelete = async (addon: AddonData) => {
    confirmAndExecute(t('addons.deleteTheAddon', { addon: addon.name }), () => deleteAddon(addon)).then((success) => {
      if (success) {
        refetch();
      }
    });
  };

  const handleUpdate = async (addon: AddonData) => {
    confirmAndExecute(t('addons.updateTheAddon', { addon: addon.name }), () => updateAddon(addon)).then((success) => {
      if (success) {
        refetch();
      }
    });
  };

  // An addon gets either the one action it allows or the reason why it has none.
  const addonState = (addon: AddonData): { action?: React.ReactNode; note?: string } => {
    if (addon.is_installable && addon.official && !addon.installed) {
      return {
        action: (
          <Button filled icon={FaPlus} label={`${t('add')} (${addon.version})`} onClick={() => handleInstall(addon)} />
        ),
      };
    }
    if (!addon.satisfy_min_version && !addon.installed) {
      return { note: t('addons.minVersionNotMet', { version: addon.minimal_version }) };
    }
    if (!addon.is_installable && !addon.installed) return { note: t('addons.cannotBeInstalled') };
    if (!addon.official) return { note: t('addons.notOfficial') };
    return {
      action: <Button style='danger' icon={FaTrashAlt} label={t('delete')} onClick={() => handleDelete(addon)} />,
    };
  };

  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 items-start gap-2 w-full max-w-5xl p-3 pt-4'>
      {sortedAddons?.map((addon) => {
        const { action, note } = addonState(addon);
        return (
          <ItemCard
            key={addon.name}
            title={addon.name}
            subtitle={addon.local_version ? t('addons.localVersion', { version: addon.local_version }) : undefined}
            description={addon.description}
            actions={note && <Chip>{note}</Chip>}
          >
            {(action || addon.can_update) && (
              <div className='grid grid-flow-col auto-cols-fr gap-2'>
                {addon.can_update && (
                  <Button
                    filled
                    label={t('addons.update', { version: addon.version })}
                    onClick={() => handleUpdate(addon)}
                  />
                )}
                {action}
              </div>
            )}
          </ItemCard>
        );
      })}
    </div>
  );
};

export default AddonManager;
