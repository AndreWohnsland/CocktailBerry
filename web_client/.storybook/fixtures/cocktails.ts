import type { Cocktail, CocktailIngredient, Ingredient } from '../../src/types/models';
import { coconutCream, grenadine, orangeJuice, pineappleJuice, tequila, vodka, whiteRum } from './ingredients';

const SERVING_SIZES = [200, 250, 350];

const part = ({ id, name, alcohol, hand, unit }: Ingredient, amount: number, recipe_order = 1): CocktailIngredient => ({
  id,
  name,
  alcohol,
  hand,
  amount,
  recipe_order,
  unit,
});

const cocktail = (
  id: number,
  name: string,
  recipe: CocktailIngredient[],
  virgin: Partial<Pick<Cocktail, 'virgin_available' | 'only_virgin' | 'is_naturally_virgin'>> = {},
): Cocktail => {
  const amount = recipe.reduce((sum, ingredient) => sum + ingredient.amount, 0);
  const pureAlcohol = recipe.reduce((sum, ingredient) => sum + ingredient.amount * ingredient.alcohol, 0);
  return {
    id,
    name,
    alcohol: Math.round(pureAlcohol / amount),
    amount,
    price_per_100_ml: 0,
    servings: SERVING_SIZES.map((size) => ({ amount: size, price: null, virgin_price: null })),
    is_allowed: true,
    enabled: true,
    virgin_available: false,
    only_virgin: false,
    is_naturally_virgin: false,
    ...virgin,
    ingredients: recipe,
    image: `/static/default/${id}.jpg`,
    default_image: `/static/default/${id}.jpg`,
  };
};

export const cocktails: Cocktail[] = [
  cocktail(1, 'Tequila Sunrise', [part(tequila, 60), part(orangeJuice, 170), part(grenadine, 20, 2)], {
    virgin_available: true,
  }),
  cocktail(2, 'Screwdriver', [part(vodka, 70), part(orangeJuice, 180)], { virgin_available: true }),
  cocktail(3, 'Piña Colada', [part(whiteRum, 60), part(pineappleJuice, 150), part(coconutCream, 40, 2)]),
  cocktail(5, 'Rum Punch', [part(whiteRum, 60), part(orangeJuice, 90), part(pineappleJuice, 90), part(grenadine, 10)]),
  cocktail(6, 'Vodka Pineapple', [part(vodka, 70), part(pineappleJuice, 180)]),
  cocktail(7, 'Sunrise Juice', [part(orangeJuice, 120), part(pineappleJuice, 110), part(grenadine, 20, 2)], {
    only_virgin: true,
    is_naturally_virgin: true,
  }),
];

const SERVING_PRICES = [3, 4.5, 6];

/** The cocktails as the backend sends them while payment is on: priced, and one the user may not order. */
export const pricedCocktails: Cocktail[] = cocktails.map((unpriced) => ({
  ...unpriced,
  is_allowed: unpriced.name !== 'Piña Colada',
  servings: unpriced.servings.map((serving, index) => ({
    ...serving,
    price: SERVING_PRICES[index],
    virgin_price: unpriced.virgin_available || unpriced.only_virgin ? SERVING_PRICES[index] - 0.5 : null,
  })),
}));
