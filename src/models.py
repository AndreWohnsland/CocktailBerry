import copy
import functools
import math
from dataclasses import dataclass, field
from enum import Enum, StrEnum
from typing import Any, Literal, Self

from pydantic import BaseModel, computed_field, field_validator
from pydantic.dataclasses import dataclass as pydantic_dataclass

from src import __version__
from src.migration.version import Version

_NOT_SET = "Not Set"


class PrepareResult(Enum):
    """Result of the prepare_cocktail function."""

    VALIDATION_OK = "VALIDATION_OK"
    IN_PROGRESS = "IN_PROGRESS"
    FINISHED = "FINISHED"
    CANCELED = "CANCELED"
    NOT_ENOUGH_INGREDIENTS = "NOT_ENOUGH_INGREDIENTS"
    ADDON_ERROR = "ADDON_ERROR"
    WAITING_FOR_PAYMENT = "WAITING_FOR_PAYMENT"
    NO_WAITER_LOGGED_IN = "NO_WAITER_LOGGED_IN"
    NO_GLASS_DETECTED = "NO_GLASS_DETECTED"


class EventType(StrEnum):
    """Types of events that can be tracked in the system."""

    CLEANING = "CLEANING"
    COCKTAIL_PREPARATION = "COCKTAIL_PREPARATION"
    COCKTAIL_CANCELED = "COCKTAIL_CANCELED"
    SHUTDOWN = "SHUTDOWN"
    REBOOT = "REBOOT"
    SOFTWARE_UPDATE = "SOFTWARE_UPDATE"
    OS_UPDATE = "OS_UPDATE"
    UNKNOWN = "UNKNOWN"

    @classmethod
    def from_stored_value(cls, value: str) -> "EventType":
        """Resolve persisted event values, including renamed/removed legacy entries."""
        normalized = EVENT_TYPE_LEGACY_ALIASES.get(value, value)
        try:
            return cls(normalized)
        except ValueError:
            return cls.UNKNOWN


EVENT_TYPE_LEGACY_ALIASES: dict[str, str] = {
    "COCKTAIL_CANCELLATION": EventType.COCKTAIL_CANCELED.value,
}


@pydantic_dataclass
class HandAddMeasure:
    """One hand-add ingredient surfaced to the hand-add guidance window.

    ``measurable`` is set by the preparation flow: True only when the scale feature is on and a
    scale is present for a weighable (ml) ingredient (it gets a measure button); everything else is
    confirmed by hand via a check button.
    """

    name: str
    amount: int
    unit: str
    measurable: bool


@pydantic_dataclass
class CocktailStatus:
    progress: int = 0
    message: str | None = None
    status: PrepareResult = PrepareResult.FINISHED
    hand_adds: list[HandAddMeasure] = field(default_factory=list)


@functools.total_ordering
@pydantic_dataclass
class Ingredient:
    """Class to represent one ingredient."""

    id: int
    name: str
    alcohol: int
    bottle_volume: int
    fill_level: int
    hand: bool
    pump_speed: int
    amount: int = 0
    bottle: int | None = None
    selected: str | None = None
    cost: int = 0
    recipe_order: int = 2
    unit: str = "ml"
    consumption: float = 0.0
    disallow_pump_back: bool = False

    def __post_init__(self) -> None:
        # limit fill level to [0, bottle_volume]
        self.fill_level = max(0, min(self.fill_level, self.bottle_volume))

    def __lt__(self, other: "Ingredient") -> bool:
        """Sort machine first, then highest amount and longest name."""
        self_compare = (int(self.bottle is None), -self.amount, -len(self.name))
        other_compare = (int(other.bottle is None), -other.amount, -len(other.name))
        return self_compare < other_compare


@dataclass
class PreparationResult:
    """Result of a cocktail/ingredient preparation run."""

    ingredients: list[Ingredient]

    @property
    def completion_ratio(self) -> float:
        """Ratio of consumed volume to required volume (0.0 if no ingredients)."""
        total_required = sum(i.amount for i in self.ingredients)
        if total_required == 0:
            return 0.0
        total_consumed = sum(i.consumption for i in self.ingredients)
        return total_consumed / total_required

    @property
    def real_volume(self) -> int:
        """Total consumed volume."""
        return round(sum(i.consumption for i in self.ingredients))


@pydantic_dataclass
class Cocktail:
    """Class to represent one cocktail."""

    id: int
    name: str
    alcohol: int
    amount: int
    enabled: bool
    price_per_100_ml: float
    virgin_available: bool
    ingredients: list[Ingredient]
    is_allowed: bool = True
    only_virgin: bool = False
    adjusted_alcohol: float = 0
    adjusted_amount: int = 0
    adjusted_ingredients: list[Ingredient] = field(default_factory=list, init=False)

    def __post_init__(self) -> None:
        self.ingredients.sort()
        # shallow copy will keep same Ingredients as references
        self.adjusted_ingredients = copy.deepcopy(self.ingredients)
        self.adjusted_alcohol = self.alcohol
        self.adjusted_amount = self.amount

    @classmethod
    def from_ingredient(cls, ingredient: Ingredient, amount: int) -> Self:
        """Wrap a single ingredient as a cocktail, so it can go through the preparation flow.

        ``id=0`` marks it as belonging to no recipe, which is what keeps the recipe counter
        from being incremented for it. The alcohol stays 0 because the wrapper is not a
        recipe: ``is_virgin`` and ``is_naturally_virgin`` ignore single-ingredient cocktails.
        """
        ingredient.amount = amount
        return cls(
            id=0,
            name=ingredient.name,
            alcohol=0,
            amount=amount,
            price_per_100_ml=ingredient.cost,
            enabled=True,
            virgin_available=True,
            ingredients=[ingredient],
        )

    @property
    def display_name(self) -> str:
        """Display name for the cocktail, including virgin tag if applicable."""
        return f"{self.name} (Virgin)" if self.is_virgin and not self.is_naturally_virgin else self.name

    # also changes handadd to machine add if the handadd is currently at the machine
    # this way the user needs to add less, if it happens to be also on the machine
    @property
    def handadds(self) -> list[Ingredient]:
        """Returns a list of all handadd Ingredients."""
        return [x for x in self.adjusted_ingredients if x.bottle is None and x.amount > 0]

    @property
    def machineadds(self) -> list[Ingredient]:
        """Returns a list of all machine Ingredients."""
        return [x for x in self.adjusted_ingredients if x.bottle is not None and x.amount > 0]

    @property
    def virgin_handadds(self) -> list[Ingredient]:
        """Returns a list of all non-alcoholic handadd Ingredients."""
        return [x for x in self.handadds if x.alcohol == 0]

    @property
    def virgin_machineadds(self) -> list[Ingredient]:
        """Returns a list of all non-alcoholic machine Ingredients."""
        return [x for x in self.machineadds if x.alcohol == 0]

    @property
    def is_virgin(self) -> bool:
        """Returns if the cocktail is virgin."""
        # single ingredient cocktails will not be considered virgin, because they are an ingredient (wrapper)
        return self.adjusted_alcohol == 0 and len(self.ingredients) > 1

    @property
    def is_naturally_virgin(self) -> bool:
        """Returns if the recipe contains no alcoholic ingredients at all."""
        # single ingredient cocktails will not be considered virgin, because they are an ingredient (wrapper)
        return len(self.ingredients) > 1 and all(x.alcohol == 0 for x in self.ingredients)

    def set_handadd_consumption(self) -> None:
        """Set the consumption for handadds to their amount, as they are not tracked by the machine."""
        for ing in self.handadds:
            ing.consumption = float(ing.amount)

    @property
    def produced_volume(self) -> int:
        """Returns the total produced volume of the cocktail."""
        return round(sum(i.consumption for i in self.adjusted_ingredients))

    def current_price(
        self,
        round_to_next: float,
        amount: int | None = None,
        *,
        virgin_multiplier: float = 1.0,
        as_virgin: bool | None = None,
    ) -> float:
        """Return the price of the cocktail matched to next multiple of round_to_next.

        The raw price is rounded to cents first, half a cent rounds up, then the cents are
        raised to the next multiple of the step. The virgin multiplier only applies to a virgin
        serving of a recipe that has alcohol in it; a naturally virgin recipe costs full price.
        ``as_virgin`` overrides the scaled state for callers pricing a hypothetical virgin serving.
        """
        if amount is None:
            amount = self.adjusted_amount
        served_virgin = self.is_virgin if as_virgin is None else as_virgin
        multiplier = virgin_multiplier if served_virgin and not self.is_naturally_virgin else 1.0
        # work in integer cents, float steps like 0.1 carry noise that pushes ceil one step too high;
        # floor(x + 0.5) instead of round(), which would send half cents to the even neighbour
        cents = math.floor(self.price_per_100_ml * amount * multiplier + 0.5)
        step_cents = round(round_to_next * 100)
        if step_cents > 0:
            cents = math.ceil(cents / step_cents) * step_cents
        return cents / 100

    def is_possible(self, hand_available: list[int], max_hand_ingredients: int) -> bool:
        """Return if the recipe is possible with given additional hand add ingredients."""
        self.only_virgin = False
        if self._is_normal_cocktail_possible(hand_available, max_hand_ingredients):
            # recipes without any alcohol are handled like only virgin ones
            self.only_virgin = self.is_naturally_virgin
            return True
        if self.virgin_available and self._is_virgin_cocktail_possible(hand_available, max_hand_ingredients):
            self.only_virgin = True
            return True
        return False

    def _has_all_ingredients(
        self,
        hand_available: list[int],
        max_hand_ingredients: int,
        machine_adds: list[Ingredient],
        hand_adds: list[Ingredient],
    ) -> bool:
        """Return if the recipe is possible with given additional hand add ingredients."""
        # If machine got not at least 1 add (=all handadd) return false
        # We don't want to let the user do all the work
        if len(machine_adds) < 1:
            return False
        # if the number of hand adds is higher than the allowed hand adds, return false
        if len(hand_adds) > max_hand_ingredients:
            return False
        for ing in machine_adds:
            if ing.bottle is None:
                return False
        hand_id = {x.id for x in hand_adds}
        return not hand_id - set(hand_available)

    def _is_normal_cocktail_possible(self, hand_available: list[int], max_hand_ingredients: int) -> bool:
        """Check if the normal (alcoholic) cocktail is possible."""
        return self._has_all_ingredients(
            hand_available,
            max_hand_ingredients,
            self.machineadds,
            self.handadds,
        )

    def _is_virgin_cocktail_possible(self, hand_available: list[int], max_hand_ingredients: int) -> bool:
        """Check if the virgin cocktail is possible."""
        return self._has_all_ingredients(
            hand_available,
            max_hand_ingredients,
            self.virgin_machineadds,
            self.virgin_handadds,
        )

    def enough_fill_level(self) -> Ingredient | None:
        """Check if the needed volume is there.

        Accepts if there is at least 80% of needed volume
        to be more efficient with the remainder volume in the bottle.
        """
        for ing in self.machineadds:
            if ing.amount * 0.8 > ing.fill_level:
                return ing
        return None

    def scale_cocktail(self, amount: int, alcohol_factor: float) -> None:
        """Scale the base cocktail recipe to given volume and alcohol factor.

        The scaling is saved in the adjusted_* properties.
        """
        scaled_amount = 0
        concentration = 0
        # reset adjusted to recipe values
        self.adjusted_ingredients = copy.deepcopy(self.ingredients)
        # scale alcoholic ingredients with factor
        for ing in self.adjusted_ingredients:
            factor = alcohol_factor if bool(ing.alcohol) else 1
            # will just temporarily use float to remember exact values here, need to do rounding later to keep type
            ing.amount *= factor  # pyright: ignore[reportAttributeAccessIssue] # ty:ignore[invalid-assignment]
            scaled_amount += ing.amount
            concentration += ing.amount * ing.alcohol
        self.adjusted_alcohol = round(concentration / scaled_amount, 1)
        # scale all to desired amount
        scaling = amount / scaled_amount
        exact = [ing.amount * scaling for ing in self.adjusted_ingredients]
        scaled = [math.floor(x) for x in exact]
        # rounding each part on its own can miss the amount by some ml,
        # so the ml lost by flooring go to the parts with the largest remainder
        by_remainder = sorted(range(len(exact)), key=lambda i: exact[i] - scaled[i], reverse=True)
        for i in by_remainder[: amount - sum(scaled)]:
            scaled[i] += 1
        for ing, ing_amount in zip(self.adjusted_ingredients, scaled, strict=True):
            ing.amount = ing_amount
        self.adjusted_amount = amount
        self.adjusted_ingredients.sort()


@pydantic_dataclass
class ConsumeData:
    recipes: dict[str, int]
    ingredients: dict[str, int]
    cost: dict[str, int] | None


@pydantic_dataclass
class AddonData:
    name: str = _NOT_SET
    description: str = _NOT_SET
    url: str = _NOT_SET
    disabled_since: str = ""
    is_installable: bool = False
    disabled: bool = False
    satisfy_min_version: bool = False
    minimal_version: str = ""
    version: str = "1.0.0"
    local_version: str | None = None
    file_name: str = ""
    installed: bool = False
    official: bool = True

    def __post_init__(self) -> None:
        if not self.file_name:
            self.file_name = self.url.rsplit("/", maxsplit=1)[-1]
        current_version = Version(__version__)
        if self.minimal_version != "":
            self.satisfy_min_version = Version(self.minimal_version) <= current_version
        if self.disabled_since != "":
            self.disabled = current_version >= Version(self.disabled_since)
        self.is_installable = self.satisfy_min_version and not self.disabled

    @computed_field
    @property
    def can_update(self) -> bool:
        """Check if addon can be updated based on local and remote versions."""
        if self.local_version is None:
            return False
        return Version(self.local_version) < Version(self.version) and self.is_installable and self.official


@pydantic_dataclass
class ResourceStats:
    min_cpu: float
    max_cpu: float
    mean_cpu: float
    min_ram: float
    max_ram: float
    mean_ram: float
    samples: int
    raw_cpu: list[float]
    raw_ram: list[float]


@pydantic_dataclass
class ResourceInfo:
    session_id: int
    start_time: str


@pydantic_dataclass
class Event:
    """Class representing a tracked system event."""

    id: int
    event_type: EventType
    timestamp: str
    additional_info: str | None = None

    def __str__(self) -> str:
        additional_info = f" | {self.additional_info}" if self.additional_info else ""
        return f"{self.timestamp} | {self.event_type.value}{additional_info}"


PermissionKey = Literal["maker", "ingredients", "recipes", "bottles", "options"]


class OptionTiles(BaseModel):
    cleaning: bool = False
    initialize_bottles: bool = False
    configuration: bool = False
    calibration: bool = False
    scale_calibration: bool = False
    backup: bool = False
    restore: bool = False
    data: bool = False
    logs: bool = False
    wifi: bool = False
    access_point: bool = False
    addons: bool = False
    internet_check: bool = False
    update_system: bool = False
    update_software: bool = False
    system_resource_usage: bool = False
    about: bool = False
    news: bool = False
    sumup: bool = False
    waiters: bool = False
    events: bool = False
    reboot: bool = False
    shutdown: bool = False
    rfid: bool = False
    adjust_time: bool = False
    issues: bool = False
    recipe_calculation: bool = False


class BlackList(BaseModel):
    configs: list[str]
    options: OptionTiles

    @field_validator("options", mode="before")
    @classmethod
    def map_options(cls, v: Any) -> Any:
        """Accept either the CLI list-of-tile-names form or a native OptionTiles/dict.

        - ``["cleaning", "rfid"]`` → ``{cleaning: True, rfid: True, ...}``
        - ``OptionTiles(...)`` / ``{...}`` → passed through untouched.
        """
        if isinstance(v, list):
            if not all(isinstance(i, str) for i in v):
                raise ValueError("options list must contain only tile names")
            return dict.fromkeys(v, True)
        return v
