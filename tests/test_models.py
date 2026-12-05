"""Tests for virgin related logic on the Cocktail model."""

import pytest

from src.models import Cocktail, Ingredient


def _ingredient(_id: int, name: str, *, alcohol: int, bottle: int | None = 1, amount: int = 100) -> Ingredient:
    return Ingredient(
        id=_id,
        name=name,
        alcohol=alcohol,
        bottle_volume=1000,
        fill_level=1000,
        hand=bottle is None,
        pump_speed=100,
        amount=amount,
        bottle=bottle,
    )


def _cocktail(ingredients: list[Ingredient], virgin_available: bool = False) -> Cocktail:
    return Cocktail(
        id=1,
        name="Test",
        alcohol=10,
        amount=sum(i.amount for i in ingredients),
        enabled=True,
        price_per_100_ml=0,
        virgin_available=virgin_available,
        ingredients=ingredients,
    )


def test_is_naturally_virgin_for_alcohol_free_recipe() -> None:
    cocktail = _cocktail([_ingredient(1, "Cola", alcohol=0), _ingredient(2, "Juice", alcohol=0)])
    assert cocktail.is_naturally_virgin is True


def test_is_not_naturally_virgin_with_alcoholic_ingredient() -> None:
    cocktail = _cocktail([_ingredient(1, "Cola", alcohol=0), _ingredient(2, "Rum", alcohol=40)])
    assert cocktail.is_naturally_virgin is False


def test_single_ingredient_recipe_is_not_naturally_virgin() -> None:
    cocktail = _cocktail([_ingredient(1, "Cola", alcohol=0)])
    assert cocktail.is_naturally_virgin is False


def test_is_possible_sets_only_virgin_for_naturally_virgin() -> None:
    cocktail = _cocktail([_ingredient(1, "Cola", alcohol=0), _ingredient(2, "Juice", alcohol=0)])
    assert cocktail.is_possible(hand_available=[], max_hand_ingredients=0) is True
    assert cocktail.only_virgin is True


def test_is_possible_keeps_only_virgin_false_for_alcoholic_cocktail() -> None:
    cocktail = _cocktail([_ingredient(1, "Cola", alcohol=0), _ingredient(2, "Rum", alcohol=40)])
    assert cocktail.is_possible(hand_available=[], max_hand_ingredients=0) is True
    assert cocktail.only_virgin is False


def test_display_name_has_no_virgin_tag_for_naturally_virgin() -> None:
    cocktail = _cocktail([_ingredient(1, "Cola", alcohol=0), _ingredient(2, "Juice", alcohol=0)])
    cocktail.scale_cocktail(200, 1.0)
    assert cocktail.is_virgin is True
    assert cocktail.display_name == "Test"


def test_display_name_has_virgin_tag_for_virginized_cocktail() -> None:
    cocktail = _cocktail([_ingredient(1, "Cola", alcohol=0), _ingredient(2, "Rum", alcohol=40)], virgin_available=True)
    cocktail.scale_cocktail(200, 0.0)
    assert cocktail.is_virgin is True
    assert cocktail.display_name == "Test (Virgin)"


def test_scaled_ingredients_add_up_to_the_requested_amount() -> None:
    cocktail = _cocktail([_ingredient(i, f"Part {i}", alcohol=0, amount=amount) for i, amount in enumerate([50, 50, 50])])
    cocktail.scale_cocktail(200, 1.0)
    assert sum(i.amount for i in cocktail.adjusted_ingredients) == 200


def test_virgin_multiplier_applies_only_to_a_virgin_serving_of_an_alcoholic_recipe() -> None:
    cocktail = _cocktail([_ingredient(1, "Cola", alcohol=0), _ingredient(2, "Rum", alcohol=40)])
    cocktail.price_per_100_ml = 10
    assert cocktail.current_price(0, virgin_multiplier=0.5) == 20
    cocktail.scale_cocktail(200, alcohol_factor=0)
    assert cocktail.current_price(0, virgin_multiplier=0.5) == 10
    assert cocktail.current_price(0, 200, virgin_multiplier=0.5, as_virgin=False) == 20


def test_naturally_virgin_recipe_never_gets_the_virgin_discount() -> None:
    cocktail = _cocktail([_ingredient(1, "Cola", alcohol=0), _ingredient(2, "Juice", alcohol=0)])
    cocktail.price_per_100_ml = 10
    assert cocktail.current_price(0, virgin_multiplier=0.5) == 20
    assert cocktail.current_price(0, virgin_multiplier=0.5, as_virgin=True) == 20


@pytest.mark.parametrize(
    ("price_per_100_ml", "amount", "round_to_next", "expected"),
    [
        (3.7, 100, 0.1, 3.7),
        (1.8, 250, 0.05, 4.5),
        (2.1, 300, 0.1, 6.3),
        (3.6, 250, 0.5, 9.0),
        (3.71, 100, 0.1, 3.8),
        (2.5, 100, 0.25, 2.5),
        (2.51, 100, 0.25, 2.75),
        # 5.505 raw: half a cent rounds up to 5.51, which the step then lifts to 5.75
        (3.67, 150, 0.25, 5.75),
    ],
)
def test_price_is_rounded_up_to_the_next_step_only(
    price_per_100_ml: float, amount: int, round_to_next: float, expected: float
) -> None:
    cocktail = _cocktail([_ingredient(1, "Cola", alcohol=0)])
    cocktail.price_per_100_ml = price_per_100_ml
    # exact, not approx: the Qt label and external payment apis get this float as is
    assert cocktail.current_price(round_to_next, amount) == expected
