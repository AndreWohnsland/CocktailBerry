import type React from 'react';
import { Fragment, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaSave } from 'react-icons/fa';
import { updateOptions, useConfig } from '../../api/options';
import { useConfig as useConfigProvider } from '../../providers/ConfigProvider';
import { RESTART_PATIENCE_MS, useRestartWait } from '../../providers/RestartWaitProvider';
import { useRestrictedMode } from '../../providers/RestrictedModeProvider';
import type { ConfigData, PossibleConfigValue, PossibleConfigValueTypes } from '../../types/models';
import { executeAndShow, isInCurrentSubTab, isInCurrentTab, OPTIONTABS, subTabConfig } from '../../utils';
import Button from '../common/Button';
import ColorSelect from '../common/ColorSelect';
import DropDown from '../common/DropDown';
import ErrorComponent from '../common/ErrorComponent';
import ItemCard from '../common/ItemCard';
import ListDisplay from '../common/ListDisplay';
import LoadingData from '../common/LoadingData';
import NumberInput from '../common/NumberInput';
import ObjectDisplay from '../common/ObjectDisplay';
import Switch from '../common/Switch';
import TabSelector from '../common/TabSelector';
import TextInput from '../common/TextInput';
import ActionBar from '../layout/ActionBar';
import RandomImageUpload from './RandomImageUpload';

// some of the config are "old" meaning they are only used in the QT but not React UI
// we will define them here and skip the values for those (e.g. not generate input fields)
const configToIgnore = ['UI_WIDTH', 'UI_HEIGHT', 'UI_PICTURE_SIZE'];
const colorConfigs = [
  'CUSTOM_COLOR_PRIMARY',
  'CUSTOM_COLOR_SECONDARY',
  'CUSTOM_COLOR_NEUTRAL',
  'CUSTOM_COLOR_BACKGROUND',
  'CUSTOM_COLOR_DANGER',
];

/** The field name of an object config as a label, for example `tube_volume` becomes "Tube volume". */
const fieldLabel = (fieldKey: string): string => {
  const words = fieldKey.replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

/** A prefix like "pos:" only abbreviates the label "Carriage position" and is left out beside it; "0x" or "Motor:" say more and stay. */
const prefixBeside = (prefix: string | undefined, label: string | undefined): string | undefined => {
  if (!prefix || !label) return prefix;
  const abbreviation = prefix.replace(':', '').trim().toLowerCase();
  return label.toLowerCase().includes(abbreviation) ? undefined : prefix;
};

/** Returns true if `tab` contains any of the given config `keys` directly or in one of its sub-tabs. */
const isTabVisible = (tab: string, keys: string[]): boolean => {
  if (keys.some((key) => isInCurrentTab(key, tab))) return true;
  const subs = Object.keys(subTabConfig[tab] ?? {});
  return subs.some((sub) => keys.some((key) => isInCurrentSubTab(key, tab, sub)));
};

// the payment sub-tabs carry the names of the payment types, so the tab opens on the settings of the type in use
const defaultSubTab = (tab: string, configData: ConfigData): string | null => {
  const subs = Object.keys(subTabConfig[tab] ?? {});
  const paymentType = configData.PAYMENT_TYPE;
  return typeof paymentType === 'string' && subs.includes(paymentType) ? paymentType : (subs[0] ?? null);
};

const ConfigWindow: React.FC = () => {
  const { data, isLoading, error } = useConfig();
  const [configData, setConfigData] = useState<ConfigData>({});
  const [selectedTab, setSelectedTab] = useState('UI');
  const [selectedSubTab, setSelectedSubTab] = useState<string | null>(null);
  const { isConfigBlacklisted } = useConfigProvider();
  const { startRestartWait } = useRestartWait();
  const { restrictedModeActive } = useRestrictedMode();
  const { t } = useTranslation();

  // Sync configData when data from API changes - this is intentional external state sync
  useEffect(() => {
    if (data) {
      // need to extract ConfigDataWithUiInfo to ConfigData (extract key: {value: value} to key: value)
      const extractedData: { [key: string]: PossibleConfigValue } = {};
      Object.keys(data).forEach((key) => {
        if (configToIgnore.includes(key) || isConfigBlacklisted(key)) {
          return;
        }
        extractedData[key] = data[key].value;
      });
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Intentional: syncing local editable state with fetched API data
      setConfigData(extractedData);
    }
  }, [data, isConfigBlacklisted]);

  // After blacklist filtering, the current selectedTab may now be empty. Snap
  // to the first visible outer tab so the user never lands on a blank section.
  // Computed from current configData so it follows blacklist updates.
  useEffect(() => {
    const keys = Object.keys(configData);
    if (keys.length === 0) return;
    const visible = OPTIONTABS.filter((tab) => isTabVisible(tab, keys));
    if (visible.length === 0) return;
    if (!visible.includes(selectedTab)) {
      setSelectedTab(visible[0]);
      setSelectedSubTab(defaultSubTab(visible[0], configData));
    }
  }, [configData, selectedTab]);

  if (isLoading) return <LoadingData />;
  if (error) return <ErrorComponent text={error.message} />;

  /** Resolve the current discriminated object from configData for a given base config name.
   *  Handles both list items (PUMP_CONFIG[0]) and plain objects (SOME_CONFIG). */
  const resolveDiscriminatedObject = (baseConfigName: string, key: string): Record<string, PossibleConfigValue> => {
    const indexMatch = /\[(\d+)\]/.exec(key);
    if (indexMatch) {
      const list = configData[baseConfigName];
      return (list as PossibleConfigValue[])[Number(indexMatch[1])] as Record<string, PossibleConfigValue>;
    }
    return configData[baseConfigName] as Record<string, PossibleConfigValue>;
  };

  type BaseConfig = {
    prefix?: string;
    suffix?: string;
    immutable: boolean;
    allowed?: string[];
    checkName: string;
    default?: PossibleConfigValue;
  };

  const getBaseConfig = (key: string): BaseConfig => {
    const baseConfigName = /^([^[\].]+)/.exec(key)?.[0] ?? '';
    const nestedProperty = /\.([^.]+)$/.exec(key)?.[1] ?? '';
    const selectedData = data?.[baseConfigName];

    // For discriminated types, resolve variant-specific metadata for the nested property
    if (nestedProperty && selectedData?.discriminator && selectedData?.variants) {
      const obj = resolveDiscriminatedObject(baseConfigName, key);
      const currentVariant = String(obj[selectedData.discriminator as string] ?? '');
      const variants = selectedData.variants as Record<string, Record<string, Record<string, unknown>>>;
      const variantMeta = variants[currentVariant]?.[nestedProperty];
      if (variantMeta) {
        return {
          prefix: variantMeta.prefix as string | undefined,
          suffix: variantMeta.suffix as string | undefined,
          immutable: selectedData.immutable ?? false,
          allowed: variantMeta.allowed as string[] | undefined,
          checkName: (variantMeta.check_name as string) ?? 'on',
          default: variantMeta.default as PossibleConfigValue | undefined,
        };
      }
    }

    // Fallback: use nested property metadata or top-level config metadata
    const nestedData = selectedData?.[nestedProperty] ?? selectedData;
    return {
      prefix: nestedData?.prefix,
      suffix: nestedData?.suffix,
      immutable: selectedData?.immutable ?? false,
      allowed: nestedData?.allowed,
      checkName: nestedData?.check_name ?? 'on',
      default: nestedData?.default,
    };
  };

  const handleInputChange = (key: string, value: boolean | string | number) => {
    // this can be a little tricky, since we need to update nested objects and arrays
    // we can have just the key, key[index], key.attribute, key[index].attribute
    // exampled are: TEAM_BUTTON_NAMES[3] or PUMP_CONFIG[10].pin
    setConfigData((prevData) => {
      const newData = { ...prevData };
      const keyParts = key.match(/([^[\].]+)/g); // Split into parts: list names, indexes, and object attributes

      if (!keyParts) {
        return prevData; // If no valid key structure is found, return unchanged data
      }

      let current = newData;
      for (let i = 0; i < keyParts.length; i++) {
        const part = keyParts[i];

        if (i === keyParts.length - 1) {
          // If it's the last part, update the value
          current[part] = value;
        } else {
          const nextPart = keyParts[i + 1];

          if (/^\d+$/.test(nextPart)) {
            // If the next part is an index, ensure it's an array
            current[part] = current[part] ?? [];
            current = current[part] as { [key: string]: PossibleConfigValue };
          } else {
            // Otherwise, it's an object
            current[part] = current[part] ?? {};
            current = current[part] as { [key: string]: PossibleConfigValue };
          }
        }
      }
      return newData;
    });
  };

  const renderBooleanField = (key: string, value: boolean) => {
    const baseConfig = getBaseConfig(key);
    return (
      <Switch
        value={value}
        label={baseConfig.checkName}
        handleInputChange={(newValue) => handleInputChange(key, newValue)}
      />
    );
  };

  const renderSelectionField = (
    key: string,
    value: string | number,
    allowedValues: (string | number)[],
    label?: string,
  ) => (
    <DropDown
      label={label}
      value={String(value)}
      allowedValues={allowedValues.map(String)}
      handleInputChange={(newValue) => handleInputChange(key, newValue)}
    />
  );

  const renderNumberField = (key: string, value: number, label?: string) => {
    const baseConfig = getBaseConfig(key);
    return (
      <NumberInput
        label={label}
        value={value}
        prefix={prefixBeside(baseConfig.prefix, label)}
        suffix={baseConfig.suffix}
        handleInputChange={(newValue) => handleInputChange(key, newValue)}
      />
    );
  };

  const renderStringField = (key: string, value: string, label?: string) => {
    const baseConfig = getBaseConfig(key);
    return (
      <TextInput
        label={label}
        value={value}
        prefix={prefixBeside(baseConfig.prefix, label)}
        suffix={baseConfig.suffix}
        handleInputChange={(newValue) => handleInputChange(key, newValue)}
      />
    );
  };

  const getDiscriminatorInfo = (key: string) => {
    const baseConfigRegex = /^([^[\].]+)/;
    const baseConfigMatch = baseConfigRegex.exec(key);
    const baseConfigName = baseConfigMatch ? baseConfigMatch[0] : '';
    const selectedData = data?.[baseConfigName];
    if (selectedData?.discriminator && selectedData?.variants) {
      return {
        discriminator: selectedData.discriminator as string,
        variants: selectedData.variants as {
          [variantName: string]: {
            [fieldKey: string]: {
              prefix?: string;
              suffix?: string;
              allowed?: string[];
              check_name?: string;
              default?: PossibleConfigValue;
            };
          };
        },
      };
    }
    return null;
  };

  const handleDiscriminatorChange = (
    key: string,
    discriminator: string,
    newVariant: string,
    variants: { [variantName: string]: { [fieldKey: string]: { default?: PossibleConfigValue } } },
  ) => {
    setConfigData((prevData) => {
      const newData = structuredClone(prevData);
      // Parse the key to get the object reference (e.g. "PUMP_CONFIG[0]" -> navigate to that item)
      const keyParts = key.match(/([^[\].]+)/g);
      if (!keyParts) return prevData;

      let current: Record<string, unknown> = newData;
      for (let i = 0; i < keyParts.length; i++) {
        if (i === keyParts.length - 1) {
          // This is the object to replace
          const oldObj = current[keyParts[i]] as { [k: string]: PossibleConfigValue } | undefined;
          const newVariantFields = variants[newVariant] ?? {};
          const newObj: { [k: string]: PossibleConfigValue } = { [discriminator]: newVariant };
          // For each field in the new variant, copy old value if exists, else use default
          for (const [fieldKey, fieldMeta] of Object.entries(newVariantFields)) {
            if (fieldKey === discriminator) continue;
            newObj[fieldKey] = oldObj?.[fieldKey] ?? (fieldMeta.default as PossibleConfigValue) ?? '';
          }
          current[keyParts[i]] = newObj;
        } else {
          current = current[keyParts[i]] as Record<string, unknown>;
        }
      }
      return newData as ConfigData;
    });
  };

  const renderDiscriminatedObjectField = (
    key: string,
    value: { [key: string]: PossibleConfigValueTypes },
    discInfo: {
      discriminator: string;
      variants: {
        [variantName: string]: {
          [fieldKey: string]: {
            prefix?: string;
            suffix?: string;
            allowed?: string[];
            check_name?: string;
            default?: PossibleConfigValue;
          };
        };
      };
    },
  ) => {
    const currentVariant = String(value[discInfo.discriminator] ?? '');
    const variantNames = Object.keys(discInfo.variants);
    const variantFields = discInfo.variants[currentVariant] ?? {};

    return (
      <div className='flex flex-col items-center w-full gap-2'>
        <DropDown
          label={fieldLabel(discInfo.discriminator)}
          value={currentVariant}
          allowedValues={variantNames}
          handleInputChange={(newValue) =>
            handleDiscriminatorChange(key, discInfo.discriminator, String(newValue), discInfo.variants)
          }
        />
        <ObjectDisplay>
          {Object.keys(variantFields)
            .filter((subKey) => subKey !== discInfo.discriminator)
            .map((subKey) => (
              <Fragment key={subKey}>
                {renderInputField(`${key}.${subKey}`, value[subKey] ?? '', fieldLabel(subKey))}
              </Fragment>
            ))}
        </ObjectDisplay>
      </div>
    );
  };

  const renderObjectField = (key: string, value: { [key: string]: PossibleConfigValueTypes }) => {
    const discInfo = getDiscriminatorInfo(key);
    if (discInfo) {
      return renderDiscriminatedObjectField(key, value, discInfo);
    }
    return (
      <ObjectDisplay>
        {Object.keys(value).map((subKey) => (
          <Fragment key={subKey}>{renderInputField(`${key}.${subKey}`, value[subKey], fieldLabel(subKey))}</Fragment>
        ))}
      </ObjectDisplay>
    );
  };

  const renderColorField = (key: string, value: string) => {
    return <ColorSelect value={value} handleInputChange={(newValue) => handleInputChange(key, newValue)} />;
  };

  const renderListField = (key: string, value: PossibleConfigValue[]) => {
    const baseConfig = getBaseConfig(key);
    const defaultValue = baseConfig.default ?? value[0] ?? '';
    return (
      <ListDisplay
        defaultValue={defaultValue}
        divided={value.length > 0 && typeof value[0] === 'object' && !Array.isArray(value[0])}
        immutable={baseConfig.immutable}
        onAdd={(value) => handleAddItem(key, value)}
        onRemove={(index) => handleRemoveItem(key, index)}
      >
        {value.map((item, index) => renderInputField(`${key}[${index}]`, item))}
      </ListDisplay>
    );
  };

  /** `label` names a field inside an object; a top-level entry is named by its card instead. */
  const renderInputField = (key: string, value: PossibleConfigValue, label?: string) => {
    const baseConfig = getBaseConfig(key);
    if (Array.isArray(value)) {
      return renderListField(key, value);
    }
    if (typeof value === 'object') {
      return renderObjectField(key, value as { [key: string]: PossibleConfigValueTypes });
    }

    return (
      <div className='flex flex-row items-center w-full justify-center'>
        {typeof value !== 'boolean' && baseConfig.allowed ? (
          renderSelectionField(key, value, baseConfig.allowed, label)
        ) : (
          <>
            {typeof value === 'boolean' && renderBooleanField(key, value)}
            {typeof value === 'number' && renderNumberField(key, value, label)}
            {typeof value === 'string' && colorConfigs.includes(key) && renderColorField(key, value)}
            {typeof value === 'string' && !colorConfigs.includes(key) && renderStringField(key, value, label)}
          </>
        )}
      </div>
    );
  };

  const handleAddItem = (key: string, defaultValue: PossibleConfigValue) => {
    setConfigData((prevData) => {
      const currentValue = prevData[key];
      const clonedDefault = structuredClone(defaultValue);
      const newValue = Array.isArray(currentValue) ? [...currentValue, clonedDefault] : [clonedDefault];
      return {
        ...prevData,
        [key]: newValue,
      } as ConfigData;
    });
  };

  const handleRemoveItem = (key: string, index: number) => {
    setConfigData((prevData) => {
      const updatedArray = Array.isArray(prevData[key])
        ? (prevData[key] as PossibleConfigValueTypes[]).filter((_, i: number) => i !== index)
        : prevData[key];
      return {
        ...prevData,
        [key]: updatedArray as PossibleConfigValue,
      };
    });
  };

  // Saving the config always restarts the backend, so the reload that ends the wait is what
  // re-syncs the theme and every cached query. Nothing to invalidate by hand.
  const postConfig = async () => {
    const saved = await executeAndShow(() => updateOptions(configData));
    if (saved) startRestartWait(RESTART_PATIENCE_MS);
  };

  const renderConfigEntries = (keys: string[]) => (
    <div className='grid grid-flow-row-dense gap-2 md:grid-cols-2 md:gap-3'>
      {keys.map((key) => {
        const value = configData[key];
        const isObjectList = Array.isArray(value) && typeof value[0] === 'object';
        return (
          <ItemCard
            key={key}
            title={data?.[key]?.readable_name || key}
            subtitle={data?.[key]?.description}
            className={isObjectList ? 'md:col-span-2' : ''}
          >
            {renderInputField(key, value)}
            {key === 'MAKER_RANDOM_COCKTAIL' && <RandomImageUpload />}
          </ItemCard>
        );
      })}
    </div>
  );

  // After blacklist filtering, some outer/sub tabs may become empty. Hide them
  // so the selector never shows an empty section.
  const configKeys = Object.keys(configData);
  const visibleTabs = OPTIONTABS.filter((tab) => isTabVisible(tab, configKeys));
  const allSubTabs = subTabConfig[selectedTab] ? Object.keys(subTabConfig[selectedTab]) : [];
  const subTabs = allSubTabs.filter((sub) => configKeys.some((key) => isInCurrentSubTab(key, selectedTab, sub)));

  const handleSelectTab = (tab: string) => {
    setSelectedTab(tab);
    setSelectedSubTab(defaultSubTab(tab, configData));
  };

  const tabKeys = configKeys.filter((key) => isInCurrentTab(key, selectedTab));
  const subTabKeys = configKeys.filter(
    (key) => selectedSubTab !== null && isInCurrentSubTab(key, selectedTab, selectedSubTab),
  );
  // Sticks below whatever the shell keeps on top: the back bar on the phone, the top bar elsewhere.
  const stickyTop = restrictedModeActive
    ? 'top-14 topbar:top-0'
    : 'top-14 topbar:top-13 topbar:[@media(min-height:500px)]:top-15';

  return (
    <>
      <TabSelector
        tabs={visibleTabs}
        selectedTab={selectedTab}
        onSelectTab={handleSelectTab}
        className={`sticky z-9 px-3 bg-background border-b border-border ${stickyTop}`}
      />
      <div className='flex flex-col gap-3 w-full max-w-5xl p-3'>
        {tabKeys.length > 0 && renderConfigEntries(tabKeys)}
        {subTabs.length > 0 && (
          <>
            <TabSelector tabs={subTabs} selectedTab={selectedSubTab ?? ''} onSelectTab={setSelectedSubTab} />
            {renderConfigEntries(subTabKeys)}
          </>
        )}
      </div>
      <ActionBar className='max-w-5xl'>
        <Button filled icon={FaSave} label={t('save')} onClick={postConfig} />
      </ActionBar>
    </>
  );
};

export default ConfigWindow;
