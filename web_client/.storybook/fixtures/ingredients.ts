import type { Ingredient } from '../../src/types/models';

const machineIngredient = (
  id: number,
  name: string,
  alcohol: number,
  bottle: number,
  fill_level: number,
): Ingredient => ({
  id,
  name,
  alcohol,
  hand: false,
  amount: 0,
  recipe_order: 1,
  unit: 'ml',
  bottle_volume: 1000,
  fill_level,
  pump_speed: 100,
  cost: 0,
  bottle,
  disallow_pump_back: false,
});

export const whiteRum = machineIngredient(1, 'White Rum', 40, 1, 850);
export const vodka = machineIngredient(2, 'Vodka', 40, 2, 600);
export const tequila = machineIngredient(3, 'Tequila', 38, 3, 120);
export const orangeJuice = machineIngredient(4, 'Orange Juice', 0, 4, 1000);
export const pineappleJuice = machineIngredient(5, 'Pineapple Juice', 0, 5, 400);
export const grenadine = machineIngredient(6, 'Grenadine', 0, 6, 700);
export const coconutCream: Ingredient = {
  ...machineIngredient(7, 'Coconut Cream', 0, 0, 0),
  hand: true,
  bottle: undefined,
};

export const ingredients: Ingredient[] = [
  whiteRum,
  vodka,
  tequila,
  orangeJuice,
  pineappleJuice,
  grenadine,
  coconutCream,
];
