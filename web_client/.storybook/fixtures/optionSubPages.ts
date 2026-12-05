import type {
  AccessPointStatus,
  AddonData,
  EventData,
  ResourceInfo,
  ResourceStats,
  Role,
  SumupReader,
  Waiter,
  WaiterLogEntry,
  WifiStatus,
} from '../../src/types/models';
import { blacklist } from './config';

const wifiStatus: WifiStatus = {
  job: { state: 'idle', ssid: '', reason: '' },
  ssid: 'BarNet',
  ip: '192.168.1.42',
  hotspot_active: false,
};

export const wifiResponses = {
  '/options/wifi': ['BarNet', 'Guest WiFi', 'FRITZ!Box 7590 with a rather long network name'],
  '/options/wifi/status': wifiStatus,
};

// a 21 x 21 px stand-in pattern, not a scannable code
const accessPoint: AccessPointStatus = {
  enabled: true,
  ssid: 'CocktailBerry',
  password: 'cocktailconnect',
  configured: true,
  qr_code:
    'iVBORw0KGgoAAAANSUhEUgAAABUAAAAVAQAAAACBbJg7AAAAXUlEQVR42mNgCGBgqGX9wOBSKsDg0grEFwUYaiZ+YGDcw8Dg8T2DoZLFg+ExiwXDewEGBoMED4b1Mj8YFtyRYGDM12CoNdzB4DLvAINL5w4GV84dDDXzKxgY9h4AANDmGTit0yw3AAAAAElFTkSuQmCC',
};

export const accessPointResponses = { '/options/ap': accessPoint };

export const logResponses = {
  '/options/logs/production': {
    data: [
      'INFO     | Prepared 250 ml of Bahama Mama [CocktailBerry] (3x, latest: 2026-12-02 12:41:07)',
      'WARNING  | Bottle 7 (White Rum) is below 20 % [BottleController] (1x, latest: 2026-12-02 12:38:51)',
      'INFO     | Prepared 350 ml of Cuba Libre [CocktailBerry] (1x, latest: 2026-12-02 12:30:12)',
      'ERROR    | Could not reach the scale: OSError [Errno 121] Remote I/O error on /dev/i2c-1 at address 0x2a, reading skipped [ScaleController] (12x, latest: 2026-12-02 12:12:40)',
      'INFO     | <c> Cleaning up pin: GPIO-1-1 [PinControllerFactory] (2x, latest: 2026-12-02 11:58:03)',
      'CRITICAL | Database migration failed [Migrator] (1x, latest: 2026-12-02 11:02:00)',
      'INFO     | ------------------------ Machine initialized ------------------------- [MachineController] (4x, latest: 2026-12-02 11:02:00)',
    ],
  },
  '/options/logs/debug': {
    data: [
      '2026-12-02 11:02 Traceback (most recent call last):\n  File "/home/pi/CocktailBerry/src/machine/generic_board.py", line 38, in initialize\n    self.gpio = GPIO(self.pin, init_value)\nperiphery.gpio.GPIOError: [Errno 2] Exporting GPIO: No such file or directory',
    ],
  },
};

const events: EventData = {
  data: {
    event_keys: ['CLEANING', 'COCKTAIL_PREPARATION', 'COCKTAIL_CANCELED', 'SHUTDOWN', 'REBOOT', 'SOFTWARE_UPDATE'],
    events: [
      { timestamp: '2026-12-02 12:41:07', event_type: 'COCKTAIL_PREPARATION', additional_info: 'Bahama Mama, 250 ml' },
      { timestamp: '2026-12-02 12:30:12', event_type: 'COCKTAIL_PREPARATION', additional_info: 'Cuba Libre, 350 ml' },
      { timestamp: '2026-12-02 12:14:30', event_type: 'COCKTAIL_CANCELED', additional_info: 'Hurricane, 250 ml' },
      { timestamp: '2026-12-02 12:02:00', event_type: 'CLEANING', additional_info: null },
      { timestamp: '2026-12-02 11:02:00', event_type: 'REBOOT', additional_info: null },
      { timestamp: '2026-12-01 23:55:41', event_type: 'SHUTDOWN', additional_info: null },
      {
        timestamp: '2026-12-01 18:20:05',
        event_type: 'SOFTWARE_UPDATE',
        additional_info: 'Updated CocktailBerry from 1.36.2 to 2.0.0, the migration of the database ran afterwards',
      },
    ],
  },
};

export const eventResponses = { '/options/events': events };

const sessions: ResourceInfo[] = [
  { session_id: 1, start_time: '2026-11-30 17:12' },
  { session_id: 2, start_time: '2026-12-02 11:02' },
];

const wave = (base: number, swing: number, period: number) =>
  Array.from({ length: 240 }, (_, i) => base + swing * Math.sin(i / period) + (i % 7));

const resourceStats: ResourceStats = {
  min_cpu: 4.1,
  max_cpu: 93.5,
  mean_cpu: 21.3,
  min_ram: 38.2,
  max_ram: 61.0,
  mean_ram: 44.4,
  samples: 240,
  raw_cpu: wave(30, 25, 9),
  raw_ram: wave(44, 6, 40),
};

export const resourceResponses = {
  '/options/resource_tracker/sessions': sessions,
  '/options/resource_tracker/1': resourceStats,
  '/options/resource_tracker/2': resourceStats,
};

export const scaleResponses = { '/scale/status': { data: true } };

const addon = (name: string, description: string, overrides: Partial<AddonData>): AddonData => ({
  name,
  description,
  url: '',
  disabled_since: '',
  is_installable: true,
  disabled: false,
  satisfy_min_version: true,
  minimal_version: '1.30.0',
  version: '1.3.0',
  file_name: `${name.toLowerCase().replaceAll(' ', '_')}.py`,
  installed: false,
  official: true,
  can_update: false,
  ...overrides,
});

const addons: AddonData[] = [
  addon('Thermal Printer', 'Prints a receipt for each prepared cocktail.', {
    installed: true,
    local_version: '1.2.0',
    can_update: true,
  }),
  addon('Low Bottle Notification', 'Sends a message when a bottle runs low.', {
    installed: true,
    local_version: '1.3.0',
  }),
  addon('Party Lights', 'Own addon found in the addons folder.', {
    installed: true,
    official: false,
    local_version: '0.4.1',
  }),
  addon('Telegram Notifier', 'Sends a message for each cocktail.', {}),
  addon('Glass Detector', 'Starts the preparation only with a glass in place.', {
    is_installable: false,
    satisfy_min_version: false,
    minimal_version: '3.0.0',
  }),
  addon('Legacy Display', 'Support for the old display driver.', { is_installable: false }),
];

export const addonResponses = { '/options/addon': addons };

const readers: SumupReader[] = [
  { id: 'rdr_3MSAFM23CK82VSTT4BN6RWSQ65', name: 'Bar counter' },
  { id: 'rdr_7QKX02MM81PA4DE9Z5C3T6YH11', name: 'Garden bar' },
];

export const ACTIVE_SUMUP_READER = readers[0].id;
export const sumupResponses = { '/options/sumup/readers': readers };

const roles: Role[] = [
  {
    id: 1,
    name: 'Bartender',
    permissions: { maker: true, ingredients: false, recipes: false, bottles: true, options: false },
    tile_permissions: { ...blacklist.options, cleaning: true },
  },
  {
    id: 2,
    name: 'Manager',
    permissions: { maker: true, ingredients: true, recipes: true, bottles: true, options: true },
    tile_permissions: { ...blacklist.options, cleaning: true, data: true, logs: true, backup: true, waiters: true },
  },
];

const waiter = (nfc_id: string, name: string, role: Role): Waiter => ({
  nfc_id,
  name,
  role_id: role.id,
  role,
  permissions: role.permissions,
  tile_permissions: role.tile_permissions,
});

const waiters: Waiter[] = [
  waiter('04:9B:22:10:5E', 'Kim', roles[0]),
  waiter('04:11:C7:83:0A', 'Sam', roles[1]),
  waiter('04:A2:19:7F:3C', 'Alexandra-Maria von Hohenstein', roles[0]),
];

const waiterLogs: WaiterLogEntry[] = [
  {
    id: 1,
    timestamp: '2026-12-02 12:41:07',
    waiter_name: 'Kim',
    recipe_name: 'Bahama Mama',
    volume: 250,
    is_virgin: false,
  },
  {
    id: 2,
    timestamp: '2026-12-02 12:30:12',
    waiter_name: 'Kim',
    recipe_name: 'Cuba Libre',
    volume: 350,
    is_virgin: true,
  },
  {
    id: 3,
    timestamp: '2026-12-02 12:14:30',
    waiter_name: 'Sam',
    recipe_name: 'Hurricane',
    volume: 250,
    is_virgin: false,
  },
  {
    id: 4,
    timestamp: '2026-12-01 23:12:44',
    waiter_name: 'Sam',
    recipe_name: 'Mai Tai',
    volume: 250,
    is_virgin: false,
  },
];

export const waiterResponses = {
  '/waiters': waiters,
  '/roles': roles,
  '/waiters/logs': waiterLogs,
};
