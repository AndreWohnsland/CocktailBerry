import type { Bottle } from '../../src/types/models';
import { ingredients } from './ingredients';

export const bottles: Bottle[] = ingredients
  .filter((ingredient) => ingredient.bottle !== undefined)
  .map((ingredient) => ({ number: ingredient.bottle as number, ingredient, has_tube_volume: true }));
