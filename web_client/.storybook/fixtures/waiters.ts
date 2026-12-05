import type { Waiter } from '../../src/types/models';
import { blacklist } from './config';

const permissions = { maker: true, ingredients: false, recipes: false, bottles: false, options: false };

/** Answer of `/waiters/current` while a registered waiter is logged in. */
export const currentWaiter: Waiter = {
  nfc_id: 'ABC123',
  name: 'Alice',
  role_id: 1,
  role: { id: 1, name: 'Maker', permissions, tile_permissions: blacklist.options },
  permissions,
  tile_permissions: blacklist.options,
};
