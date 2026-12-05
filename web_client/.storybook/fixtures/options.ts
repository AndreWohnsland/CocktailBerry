import type { ConsumeData } from '../../src/types/models';

/** A cut of what `/options/full` returns: one entry per kind of config field and per tab. */
const fullConfig = {
  UI_MASTERPASSWORD: {
    value: 0,
    description: 'Password for critical actions and to get to settings, use 0 for no password',
    readable_name: 'Master Password',
    default: 0,
  },
  UI_LOCKED_TABS: {
    value: [false, true, true, true],
    description:
      'Tabs, which should only be accessible with the maker password, 1: Maker 2: Ingredients, 3: Recipes, 4: Bottles',
    readable_name: 'Locked Tabs',
    default: false,
    immutable: true,
    check_name: 'locked',
  },
  UI_LANGUAGE: {
    value: 'en',
    description: 'Displayed language of the program',
    readable_name: 'Language',
    default: 'en',
    allowed: ['en', 'de', 'pl'],
  },
  UI_ONLY_MAKER_TAB: {
    value: false,
    description:
      'Disable all other tabs than the maker one; You will only be prompted at program start if you want to go to config window with master password',
    readable_name: 'Only Show Maker Tab',
    default: false,
    check_name: 'Only Maker Tab Accessible',
  },
  MAKER_THEME: {
    value: 'default',
    description: 'Color theme of the application, use custom to select your own color',
    readable_name: 'Theme',
    default: 'default',
    allowed: ['default', 'bavaria', 'alien', 'berry', 'tropical', 'purple', 'custom'],
  },
  CUSTOM_COLOR_PRIMARY: {
    value: '#007bff',
    description: 'Custom primary (most elements) color if custom theme is selected',
    readable_name: 'Custom Primary Color',
    default: '',
  },
  MAKER_NAME: {
    value: 'CocktailBerry (#0283423)',
    description: 'Name of your CocktailBerry machine',
    readable_name: 'Machine Name',
    default: '',
  },
  MAKER_PREPARE_VOLUME: {
    value: [150, 250, 350],
    description:
      'List of volume of the cocktail to prepare for the user to choose from. Using one value will result in a fixed volume.',
    readable_name: 'Available Cocktail Volumes',
    suffix: 'ml',
    default: 100,
    immutable: false,
  },
  MAKER_RANDOM_COCKTAIL: {
    value: false,
    description: 'Adds a random cocktail tile to the maker tab that picks a surprise cocktail on prepare',
    readable_name: 'Random Cocktail Button',
    default: false,
    check_name: 'Random Cocktail Option',
  },
  PUMP_CONFIG: {
    value: [
      {
        pump_type: 'DC over GPIO',
        volume_flow: 30.0,
        tube_volume: 0,
        consumption_estimation: 'time',
        carriage_position: 0.0,
        pin: 14,
      },
      {
        pump_type: 'DC over GPIO',
        volume_flow: 30.0,
        tube_volume: 0,
        consumption_estimation: 'time',
        carriage_position: 0.0,
        pin: 15,
      },
    ],
    description:
      'Setting for each dispenser: Dispenser type (DC over GPIO, DC over I2C, DC over MotorKit or Stepper), pin connected to the dispenser, volume flow in ml/s, tube volume in ml, consumption estimation method (time or weight based) and carriage position (0-100%). "DC over GPIO" and "DC over I2C" both drive relay-style dispensers (membrane, peristaltic, valves); the I2C variant additionally lets you choose the expander chip and board number. Stepper is for stepper motor driven dispensers. I2C pins start at 0-7 or 0-15 depending on the board type. "DC over MotorKit" is for DC motors connected to an Adafruit DC & Stepper Motor HAT or compatible PCA9685-based board, identified by its I2C address and motor channel (1-4).',
    readable_name: 'Dispenser Configuration',
    default: {
      pump_type: 'DC over GPIO',
      volume_flow: 0.0,
      tube_volume: 0,
      consumption_estimation: 'time',
      carriage_position: 0.0,
      pin: 0,
    },
    immutable: false,
    discriminator: 'pump_type',
    variants: {
      'DC over GPIO': {
        pump_type: {
          default: 'DC over GPIO',
          allowed: ['DC over GPIO', 'DC over I2C'],
        },
        volume_flow: {
          suffix: 'ml/s',
          default: 0.0,
        },
        tube_volume: {
          suffix: 'ml',
          default: 0,
        },
        consumption_estimation: {
          default: 'time',
          allowed: ['time', 'weight'],
        },
        carriage_position: {
          prefix: 'pos:',
          suffix: '%',
          default: 0.0,
        },
        pin: {
          prefix: 'Pin:',
          default: 0,
        },
      },
      'DC over I2C': {
        pump_type: {
          default: 'DC over GPIO',
          allowed: ['DC over GPIO', 'DC over I2C'],
        },
        volume_flow: {
          suffix: 'ml/s',
          default: 0.0,
        },
        tube_volume: {
          suffix: 'ml',
          default: 0,
        },
        consumption_estimation: {
          default: 'time',
          allowed: ['time', 'weight'],
        },
        carriage_position: {
          prefix: 'pos:',
          suffix: '%',
          default: 0.0,
        },
        pin_type: {
          default: 'PCF8574',
          allowed: ['MCP23017', 'PCF8574', 'PCA9535'],
        },
        board_number: {
          prefix: 'Board Nr.',
          default: 1,
        },
        pin: {
          prefix: 'Pin:',
          default: 0,
        },
      },
    },
  },
  CARRIAGE_CONFIG: {
    value: {
      carriage_type: 'NoCarriage',
      enabled: false,
      home_position: 0,
      speed_pct_per_s: 10,
      move_during_cleaning: true,
      wait_after_dispense: 0,
    },
    description: 'Carriage hardware configuration: type, home position, speed and waiting time after dispensing',
    readable_name: 'Carriage Configuration',
    default: {
      carriage_type: 'NoCarriage',
      enabled: false,
      home_position: 0,
      speed_pct_per_s: 10,
      move_during_cleaning: true,
      wait_after_dispense: 0,
    },
    discriminator: 'carriage_type',
    variants: {
      NoCarriage: {
        carriage_type: { default: 'NoCarriage', allowed: ['NoCarriage'] },
        enabled: { default: false, check_name: 'Enabled' },
        home_position: { default: 0, prefix: 'pos:', suffix: '%' },
        speed_pct_per_s: { default: 10, suffix: '%/s' },
        move_during_cleaning: { default: true, check_name: 'Move During Cleaning' },
        wait_after_dispense: { default: 0, suffix: 's' },
      },
    },
  },
  SCALE_CONFIG: {
    value: {
      scale_type: 'HX711',
      enabled: false,
      calibration_factor: 1.0,
      zero_raw_offset: 0,
      minimal_weight: 0,
      data_pin: 5,
      clock_pin: 6,
    },
    description:
      'Scale hardware configuration: driver type, enable/disable and calibration factor for weight-based measurement',
    readable_name: 'Scale Configuration',
    default: {
      scale_type: 'HX711',
      enabled: false,
      calibration_factor: 0.0,
      zero_raw_offset: 0,
      minimal_weight: 0,
      data_pin: 0,
      clock_pin: 0,
    },
    discriminator: 'scale_type',
    variants: {
      HX711: {
        scale_type: {
          default: 'HX711',
          allowed: ['HX711', 'NAU7802'],
        },
        enabled: {
          default: false,
          check_name: 'Enabled',
        },
        calibration_factor: {
          prefix: 'cali:',
          default: 0.0,
        },
        zero_raw_offset: {
          prefix: 'offset:',
          default: 0,
        },
        minimal_weight: {
          prefix: 'min:',
          suffix: 'g',
          default: 0,
        },
        data_pin: {
          prefix: 'Data:',
          default: 0,
        },
        clock_pin: {
          prefix: 'Clock:',
          default: 0,
        },
      },
      NAU7802: {
        scale_type: {
          default: 'HX711',
          allowed: ['HX711', 'NAU7802'],
        },
        enabled: {
          default: false,
          check_name: 'Enabled',
        },
        calibration_factor: {
          prefix: 'cali:',
          default: 0.0,
        },
        zero_raw_offset: {
          prefix: 'offset:',
          default: 0,
        },
        minimal_weight: {
          prefix: 'min:',
          suffix: 'g',
          default: 0,
        },
        i2c_address: {
          prefix: '0x',
          default: '2A',
        },
      },
    },
  },
  PAYMENT_TYPE: {
    value: 'Disabled',
    description: 'Type of payment integration to use; official CocktailBerry Payment service (NFC) or SumUp',
    readable_name: 'Payment Type',
    default: 'Disabled',
    allowed: ['Disabled', 'CocktailBerry', 'SumUp'],
  },
  PAYMENT_SHOW_NOT_POSSIBLE: {
    value: true,
    description:
      'Show cocktails that are not possible to the user (missing balance, no alcohol allowed, etc.) in a disabled style',
    readable_name: 'Show Unaffordable Cocktails',
    default: false,
    check_name: 'Show Not Possible Cocktails',
  },
  PAYMENT_SUMUP_TERMINAL_ID: {
    value: '',
    description: 'Terminal ID for SumUp payment integration (usually auto-managed over setup UI)',
    readable_name: 'SumUp Terminal ID',
    default: '',
  },
};

const consume = (recipes: Record<string, number>, ingredients: Record<string, number>) => ({ recipes, ingredients });

const consumeData: ConsumeData = {
  data: {
    'AT RESET': consume(
      { 'Cuba Libre': 14, 'Bahama Mama': 9, 'Blue Lagoon': 8, 'Mai Tai': 6, Hurricane: 5 },
      { Cola: 2100, 'Orange Juice': 1400, 'White Rum': 980, 'Dark Rum': 760, Vodka: 540 },
    ),
    ALL: consume(
      { 'Cuba Libre': 120, 'Bahama Mama': 84, 'Blue Lagoon': 61, 'Mai Tai': 44, Hurricane: 37 },
      { Cola: 18400, 'Orange Juice': 12100, 'White Rum': 9300, 'Dark Rum': 6900, Vodka: 5200 },
    ),
    '20261128': consume({ 'Cuba Libre': 4, 'Mai Tai': 2 }, { Cola: 600, 'White Rum': 240, 'Dark Rum': 80 }),
  },
};

/** GET responses the options page and its sub-pages need on top of the defaults of `withApp`. */
export const optionResponses = {
  '/options/full': fullConfig,
  '/options/data': consumeData,
  '/scale/status': { message: '', data: true },
  '/waiters/current': null,
};
