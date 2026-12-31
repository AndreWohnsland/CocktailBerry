from __future__ import annotations

from unittest.mock import MagicMock

import pytest

from src.config.config_types import (
    DispenserControlledReversionConfig,
    GlobalGPIOReversionConfig,
    GlobalI2CReversionConfig,
    PinId,
)
from src.machine.pin_controller import PinController
from src.machine.reverter import create_reverter


def test_reverter_switches_every_enabled_global_pin(monkeypatch: pytest.MonkeyPatch) -> None:
    pin_controller = PinController()
    pins: dict[PinId, MagicMock] = {}
    factory = MagicMock()
    factory.generate_single_pin_controller.side_effect = lambda pin_id, _: pins.setdefault(pin_id, MagicMock())
    monkeypatch.setattr(pin_controller, "_factory", factory)
    monkeypatch.setattr(pin_controller, "_pins", {})
    reverter = create_reverter(
        [
            GlobalGPIOReversionConfig(enabled=True, pin=14),
            GlobalGPIOReversionConfig(enabled=False, pin=15),
            DispenserControlledReversionConfig(enabled=True),
            GlobalI2CReversionConfig(enabled=True, pin=3, pin_type="PCF8574", board_number=2),
        ],
        pin_controller,
    )
    assert reverter is not None
    reverter.initialize_pins()
    assert set(pins) == {PinId("GPIO", 1, 14), PinId("PCF8574", 2, 3)}
    reverter.revert_on()
    for pin in pins.values():
        pin.activate.assert_called_once()
        pin.close.assert_not_called()
    reverter.revert_off()
    for pin in pins.values():
        pin.close.assert_called_once()
