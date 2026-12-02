import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaEdit, FaPlus, FaTrashAlt } from 'react-icons/fa';
import { createRole, deleteRole, updateRole, useRoles } from '../../../api/roles';
import type { OptionTiles, Role, TabPermission } from '../../../types/models';
import { confirmAndExecute, executeAndShow } from '../../../utils';
import Button from '../../common/Button';
import CheckBox from '../../common/CheckBox';
import Chip from '../../common/Chip';
import ErrorComponent from '../../common/ErrorComponent';
import ItemCard from '../../common/ItemCard';
import LoadingData from '../../common/LoadingData';
import TextInput from '../../common/TextInput';
import {
  ALL_TILE_KEYS,
  buildEmptyTiles,
  DEFAULT_PERMISSIONS,
  PERMISSION_KEYS,
  TILE_GROUPS,
  TILE_TRANSLATION_KEYS,
} from './constants';

const RolesTab: React.FC = () => {
  const { data: roles, isLoading, error, refetch } = useRoles();
  const [name, setName] = useState<string>('');
  const [permissions, setPermissions] = useState<TabPermission>({
    ...DEFAULT_PERMISSIONS,
  });
  const [tilePermissions, setTilePermissions] = useState<OptionTiles>(buildEmptyTiles());
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [editingRole, setEditingRole] = useState<number | null>(null);
  const [editName, setEditName] = useState<string>('');
  const [editPermissions, setEditPermissions] = useState<TabPermission>({
    ...DEFAULT_PERMISSIONS,
  });
  const [editTiles, setEditTiles] = useState<OptionTiles>(buildEmptyTiles());
  const { t } = useTranslation();

  const handleCreate = async () => {
    if (!name.trim()) return;
    setIsCreating(true);
    const success = await executeAndShow(async () => {
      const role = await createRole({
        name: name.trim(),
        permissions,
        tile_permissions: tilePermissions,
      });
      return { message: t('role.created', { name: role.name }) };
    });
    setIsCreating(false);
    if (success) {
      setName('');
      setPermissions({ ...DEFAULT_PERMISSIONS });
      setTilePermissions(buildEmptyTiles());
      refetch();
    }
  };

  const handleDelete = async (role: Role) => {
    const success = await confirmAndExecute(t('role.confirmDelete', { name: role.name }), () => deleteRole(role.id));
    if (success) {
      refetch();
    }
  };

  const handleEdit = (role: Role) => {
    setEditingRole(role.id);
    setEditName(role.name);
    setEditPermissions({ ...role.permissions });
    setEditTiles({ ...buildEmptyTiles(), ...role.tile_permissions });
  };

  const handleSaveEdit = async (roleId: number) => {
    if (!editName.trim()) return;
    const success = await executeAndShow(async () => {
      await updateRole(roleId, {
        name: editName.trim(),
        permissions: editPermissions,
        tile_permissions: editTiles,
      });
      return { message: t('role.updated') };
    });
    if (success) {
      setEditingRole(null);
      refetch();
    }
  };

  const handleCancelEdit = () => {
    setEditingRole(null);
  };

  if (isLoading)
    return (
      <div className='flex justify-center w-full'>
        <LoadingData />
      </div>
    );
  if (error) return <ErrorComponent text={error.message} />;

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleCreate();
        }}
      >
        <ItemCard title={t('role.create')}>
          <TextInput label={t('role.namePlaceholder')} value={name} handleInputChange={setName} />
          <PermissionGrid permissions={permissions} onChange={setPermissions} />
          <TilePermissionGrid tiles={tilePermissions} onChange={setTilePermissions} />
          <Button
            type='submit'
            filled
            icon={FaPlus}
            label={isCreating ? t('waiter.creating') : t('create')}
            disabled={!name.trim() || isCreating}
          />
        </ItemCard>
      </form>

      <div className='flex flex-col gap-2'>
        {roles?.length === 0 && <p className='text-muted'>{t('role.noRoles')}</p>}
        {roles?.map((role) => {
          if (editingRole === role.id) {
            return (
              <ItemCard key={role.id} highlighted>
                <TextInput label={t('role.namePlaceholder')} value={editName} handleInputChange={setEditName} />
                <PermissionGrid permissions={editPermissions} onChange={setEditPermissions} />
                <TilePermissionGrid tiles={editTiles} onChange={setEditTiles} />
                <div className='grid grid-cols-2 gap-2'>
                  <Button label={t('cancel')} onClick={handleCancelEdit} />
                  <Button filled label={t('save')} onClick={() => handleSaveEdit(role.id)} />
                </div>
              </ItemCard>
            );
          }

          const activePermissions = PERMISSION_KEYS.filter((key) => role.permissions[key]);
          const activeTiles = ALL_TILE_KEYS.filter((key) => role.tile_permissions[key]);

          return (
            <ItemCard
              key={role.id}
              title={role.name}
              actions={
                <>
                  <Button
                    icon={FaEdit}
                    label=''
                    aria-label={t('edit')}
                    className='w-action'
                    onClick={() => handleEdit(role)}
                  />
                  <Button
                    style='danger'
                    icon={FaTrashAlt}
                    label=''
                    aria-label={t('delete')}
                    className='w-action'
                    onClick={() => handleDelete(role)}
                  />
                </>
              }
            >
              {activePermissions.length > 0 && (
                <div className='flex flex-wrap gap-2'>
                  {activePermissions.map((key) => (
                    <Chip key={key} tone='secondary'>
                      {t(`waiter.permissions.${key}`)}
                    </Chip>
                  ))}
                </div>
              )}
              {activeTiles.length > 0 && (
                <div className='flex flex-wrap gap-2'>
                  {activeTiles.map((key) => (
                    <Chip key={key}>{t(TILE_TRANSLATION_KEYS[key])}</Chip>
                  ))}
                </div>
              )}
            </ItemCard>
          );
        })}
      </div>
    </>
  );
};

interface PermissionGridProps {
  permissions: TabPermission;
  onChange: (next: TabPermission) => void;
}

const PermissionGrid: React.FC<PermissionGridProps> = ({ permissions, onChange }) => {
  const { t } = useTranslation();
  return (
    <div>
      <p className='text-caption text-muted'>{t('role.tabPermissions')}</p>
      <div className='grid grid-cols-1 sm:grid-cols-2 gap-x-2 *:min-h-control'>
        {PERMISSION_KEYS.map((key) => (
          <CheckBox
            key={key}
            value={permissions[key]}
            checkName={t(`waiter.permissions.${key}`)}
            handleInputChange={(val) => onChange({ ...permissions, [key]: val })}
          />
        ))}
      </div>
    </div>
  );
};

interface TilePermissionGridProps {
  tiles: OptionTiles;
  onChange: (next: OptionTiles) => void;
}

const TilePermissionGrid: React.FC<TilePermissionGridProps> = ({ tiles, onChange }) => {
  const { t } = useTranslation();
  return (
    <div className='flex flex-col gap-3'>
      <p className='text-caption text-muted'>{t('role.tilePermissions')}</p>
      {Object.entries(TILE_GROUPS).map(([group, keys]) => (
        <div key={group}>
          <p className='text-caption font-bold uppercase'>{t(`role.tileGroups.${group}`)}</p>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-x-2 *:min-h-control'>
            {keys.map((key) => (
              <CheckBox
                key={key}
                value={tiles[key]}
                checkName={t(TILE_TRANSLATION_KEYS[key])}
                handleInputChange={(val) => onChange({ ...tiles, [key]: val })}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default RolesTab;
