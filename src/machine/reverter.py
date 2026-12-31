from __future__ import annotations

from collections.abc import Sequence

from src.config.config_types import BaseReversionConfig, GlobalReversionConfig
from src.logger_handler import LoggerHandler
from src.machine.pin_controller import PinController

_logger = LoggerHandler("Reverter")


class Reverter:
    """Switches all global reversion pins together."""

    def __init__(self, pin_controller: PinController, configs: Sequence[GlobalReversionConfig]) -> None:
        self._pin_controller = pin_controller
        self._configs = configs
        self._pins = [config.pin_id for config in configs]

    def initialize_pins(self) -> None:
        _logger.info(f"<i> Initializing Reversion Pins: {self._pins}")
        for config in self._configs:
            self._pin_controller.initialize_pin(config.pin_id, invert_override=config.inverted)

    def revert_on(self) -> None:
        """Reverts the pumps to be inverted."""
        self._pin_controller.activate_pin_list(self._pins)

    def revert_off(self) -> None:
        """Disables the reversion pins."""
        self._pin_controller.close_pin_list(self._pins)

    def cleanup(self) -> None:
        """Clean up the reversion pins."""
        self._pin_controller.cleanup_pin_list(self._pins)


def create_reverter(configs: Sequence[BaseReversionConfig], pin_controller: PinController) -> Reverter | None:
    """Create a Reverter for all enabled global configs, returning None when there are none.

    DispenserControlledReversionConfig entries are left out because each dispenser
    manages its own direction; nothing needs a shared reverter instance.
    """
    global_configs = [config for config in configs if config.enabled and isinstance(config, GlobalReversionConfig)]
    if not global_configs:
        return None
    return Reverter(pin_controller, global_configs)
