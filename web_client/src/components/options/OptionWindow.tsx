import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { IconType } from 'react-icons';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { BsBootstrapReboot, BsInfoCircleFill } from 'react-icons/bs';
import {
  FaCocktail,
  FaCreditCard,
  FaExclamationTriangle,
  FaInfoCircle,
  FaNewspaper,
  FaRegClock,
  FaUserTie,
} from 'react-icons/fa';
import { FaCalculator, FaChartSimple, FaDownload, FaGear, FaScaleUnbalanced, FaUpload, FaWifi } from 'react-icons/fa6';
import { GrUpdate } from 'react-icons/gr';
import {
  MdEventNote,
  MdOpacity,
  MdOutlineSignalWifiStatusbarConnectedNoInternet4,
  MdWaterDrop,
  MdWifiTethering,
} from 'react-icons/md';
import { RiShutDownLine } from 'react-icons/ri';
import { TiDocumentAdd } from 'react-icons/ti';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import {
  checkInternetConnection,
  cleanMachine,
  createBackup,
  initializeBottles,
  listSoftwareUpdates,
  rebootSystem,
  shutdownSystem,
  updateSystem,
  updateTheme,
  useAboutInfo,
} from '../../api/options';
import { useAuth } from '../../providers/AuthProvider';
import { useConfig } from '../../providers/ConfigProvider';
import { REBOOT_PATIENCE_MS, useRestartWait } from '../../providers/RestartWaitProvider';
import { useWaiter } from '../../providers/WaiterProvider';
import type { OptionTileName, UpdateAvailability } from '../../types/models';
import { askYesNo, confirmAndExecute, errorToast, executeAndShow } from '../../utils';
import DropDown from '../common/DropDown';
import ProgressModal from '../common/ProgressModal';
import TileButton from '../common/TileButton';
import AboutModal from './AboutModal';
import RestoreBackupModal from './RestoreBackupModal';
import UpdateModal from './UpdateModal';
import { TILE_GROUPS, TILE_TRANSLATION_KEYS } from './waiter/constants';

// The role editor groups the tiles the same way, so a waiter's permissions read like this page.
const SECTIONS = ['hardware', 'configuration', 'data', 'maintenance', 'system'] as const;

interface Tile {
  icon: IconType;
  onClick: () => void;
}

const OptionWindow = () => {
  const { theme, changeTheme, config, isTileBlacklisted, scale, changeScale } = useConfig();
  const navigate = useNavigate();
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [progressName, setProgressName] = useState('');
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UpdateAvailability>();
  const [backupFile, setBackupFile] = useState<File | null>(null);
  const { data: aboutInfo } = useAboutInfo();
  const { startRestartWait } = useRestartWait();
  const themes = ['default', 'berry', 'bavaria', 'alien', 'tropical', 'purple', 'custom'];
  const { t } = useTranslation();
  const { masterAuthenticated } = useAuth();
  const { waiterState } = useWaiter();
  const showTile = (tile: OptionTileName) => {
    if (isTileBlacklisted(tile)) return false;
    if (masterAuthenticated || !config.WAITER_MODE) return true;
    const waiter = waiterState?.waiter;
    return waiter == null ? true : Boolean(waiter.tile_permissions?.[tile]);
  };

  const hasTubeVolume = (config.PUMP_CONFIG ?? [])
    .slice(0, config.MAKER_NUMBER_BOTTLES)
    .some((pump) => pump.tube_volume > 0);

  const cleanClick = async () => {
    const started = await confirmAndExecute(t('options.startCleaningProgram'), async () => {
      const revertPumps = config.MAKER_PUMP_REVERSION_CONFIG?.some((reversion) => reversion.enabled)
        ? await askYesNo(t('options.useReversion'))
        : false;
      return cleanMachine(revertPumps);
    });
    if (!started) return;
    setProgressName(t('options.cleaningTheMachine'));
    setIsProgressModalOpen(true);
  };

  const initializeBottlesClick = async () => {
    const started = await confirmAndExecute(t('options.startInitializeBottles'), initializeBottles);
    if (!started) return;
    setProgressName(t('options.initializingTheBottles'));
    setIsProgressModalOpen(true);
  };

  const getBackupClick = async () => {
    const { data, fileName } = await createBackup();
    const blob = new Blob([data], { type: 'application/octet-stream' });

    if (globalThis.window.isSecureContext) {
      const options = {
        suggestedName: fileName,
        types: [
          {
            description: 'Backup Files',
            accept: { 'application/octet-stream': ['.zip'] },
          },
        ],
      };

      const fileHandle = await globalThis.window.showSaveFilePicker(options);
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();

      return t('options.backupSavedSuccessfully', { fileName: fileHandle.name });
    }

    // Fallback: force browser download
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    return t('options.backupSavedSuccessfully', { fileName });
  };

  // Returns null when the user backed out. Picking and uploading are separate so a cancelled
  // picker stays silent instead of being reported as a successful, empty restore.
  const pickBackupFile = async (): Promise<File | null> => {
    if (globalThis.window.isSecureContext && 'showOpenFilePicker' in globalThis.window) {
      try {
        const [fileHandle] = await globalThis.window.showOpenFilePicker();
        return await fileHandle.getFile();
      } catch {
        return null;
      }
    }

    // Fallback for plain http and browsers without the file system access API
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.onchange = () => resolve(input.files?.[0] ?? null);
      // without this a dismissed picker never settles and the caller waits forever
      input.oncancel = () => resolve(null);
      input.click();
    });
  };

  const restoreBackupClick = async () => {
    setBackupFile(await pickBackupFile());
  };

  const rebootClick = async () => {
    const rebooting = await confirmAndExecute(t('options.rebootTheSystem'), rebootSystem);
    if (rebooting) startRestartWait(REBOOT_PATIENCE_MS);
  };

  const themeSelect = async (theme: string) => {
    const success = await executeAndShow(() => updateTheme(theme));
    if (success) changeTheme(theme);
  };

  // Only open the version picker when there is actually something to pick;
  // otherwise (up to date, error, disabled) just toast the reason, like before.
  const updateSoftwareClick = async () => {
    try {
      const info = await listSoftwareUpdates();
      if (info.status === 'updates_available' && info.versions.length > 0) {
        setUpdateInfo(info);
        setIsUpdateModalOpen(true);
      } else {
        toast(info.message || t('options.update.upToDate'), { toastId: 'update-check' });
      }
    } catch (error) {
      errorToast(error);
    }
  };

  const tiles: Partial<Record<OptionTileName, Tile>> = {
    cleaning: { icon: MdWaterDrop, onClick: cleanClick },
    initialize_bottles: hasTubeVolume ? { icon: MdOpacity, onClick: initializeBottlesClick } : undefined,
    calibration: { icon: FaScaleUnbalanced, onClick: () => navigate('calibration') },
    scale_calibration: config.SCALE_CONFIG?.enabled
      ? { icon: FaCalculator, onClick: () => navigate('scale-calibration') }
      : undefined,
    configuration: { icon: FaGear, onClick: () => navigate('configuration') },
    data: { icon: FaChartSimple, onClick: () => navigate('data') },
    backup: { icon: FaDownload, onClick: () => executeAndShow(getBackupClick) },
    restore: { icon: FaUpload, onClick: restoreBackupClick },
    reboot: { icon: BsBootstrapReboot, onClick: rebootClick },
    shutdown: {
      icon: RiShutDownLine,
      onClick: () => confirmAndExecute(t('options.shutdownTheSystem'), shutdownSystem),
    },
    logs: { icon: FaInfoCircle, onClick: () => navigate('logs') },
    system_resource_usage: { icon: AiOutlineLoading3Quarters, onClick: () => navigate('resources') },
    events: { icon: MdEventNote, onClick: () => navigate('events') },
    update_system: {
      icon: GrUpdate,
      onClick: () => confirmAndExecute(t('options.updateTheSystem'), updateSystem),
    },
    update_software: { icon: FaCocktail, onClick: updateSoftwareClick },
    wifi: { icon: FaWifi, onClick: () => navigate('wifi') },
    access_point: { icon: MdWifiTethering, onClick: () => navigate('ap') },
    internet_check: {
      icon: MdOutlineSignalWifiStatusbarConnectedNoInternet4,
      onClick: () => executeAndShow(checkInternetConnection),
    },
    addons: { icon: TiDocumentAdd, onClick: () => navigate('addons') },
    adjust_time: { icon: FaRegClock, onClick: () => navigate('time') },
    issues: { icon: FaExclamationTriangle, onClick: () => navigate('/issues') },
    recipe_calculation: { icon: FaCalculator, onClick: () => navigate('/options/recipe-calculation') },
    news: { icon: FaNewspaper, onClick: () => navigate('news') },
    sumup: config.PAYMENT_TYPE === 'SumUp' ? { icon: FaCreditCard, onClick: () => navigate('sumup') } : undefined,
    waiters: config.WAITER_MODE ? { icon: FaUserTie, onClick: () => navigate('waiters') } : undefined,
    about: { icon: BsInfoCircleFill, onClick: () => setIsAboutModalOpen(true) },
  };

  return (
    <>
      <ProgressModal
        isOpen={isProgressModalOpen}
        onRequestClose={() => setIsProgressModalOpen(false)}
        progress={0}
        displayName={progressName}
      />
      <div className='flex flex-col gap-4 w-full max-w-5xl p-3 topbar:p-5'>
        <div className='grid grid-cols-2 gap-2 w-full max-w-md mx-auto'>
          <DropDown
            label={t('options.theme')}
            value={theme}
            allowedValues={Object.fromEntries(themes.map((t) => [t, t.charAt(0).toUpperCase() + t.slice(1)]))}
            handleInputChange={(value) => themeSelect(value)}
          />
          <DropDown
            label={t('options.displayScale')}
            value={String(scale)}
            allowedValues={Object.fromEntries([70, 80, 90, 100, 110, 120, 130, 140, 150].map((s) => [s, `${s}%`]))}
            handleInputChange={(value) => changeScale(Number(value))}
          />
        </div>
        {SECTIONS.map((section) => {
          const visibleTiles = TILE_GROUPS[section].flatMap((name) => {
            const tile = tiles[name];
            return tile && showTile(name) ? [{ name, ...tile }] : [];
          });
          if (visibleTiles.length === 0) return null;
          return (
            <section key={section} className='flex flex-col gap-2'>
              <h2 className='text-caption font-bold tracking-widest uppercase text-secondary-text text-center'>
                {t(`role.tileGroups.${section}`)}
              </h2>
              {/* a column is wide enough for a two-word label on one line, a wrapped label would push its icon to the tile edge;
                  a flex row instead of a grid, so the tiles of an incomplete last row sit in the middle */}
              <div className='flex flex-wrap justify-center gap-2 topbar:gap-3 *:w-[calc(50%-var(--spacing))] topbar:max-lg:*:w-[calc(50%-var(--spacing)*1.5)] lg:*:w-[calc((100%-var(--spacing)*6)/3)]'>
                {visibleTiles.map(({ name, ...tile }) => (
                  <TileButton key={name} label={t(TILE_TRANSLATION_KEYS[name])} {...tile} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <AboutModal isOpen={isAboutModalOpen} onClose={() => setIsAboutModalOpen(false)} aboutInfo={aboutInfo} />
      <UpdateModal isOpen={isUpdateModalOpen} onClose={() => setIsUpdateModalOpen(false)} info={updateInfo} />
      <RestoreBackupModal file={backupFile} onClose={() => setBackupFile(null)} />
    </>
  );
};

export default OptionWindow;
