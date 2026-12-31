"""Tests for `_migrate_reversion_to_list` (v5.1.0 migration)."""

from __future__ import annotations

from collections.abc import Callable
from pathlib import Path

from src.migration import migrator


def test_single_reversion_is_wrapped_once(
    config_path: Path,
    write_yaml: Callable[[Path, dict], None],
    read_yaml: Callable[[Path], dict],
) -> None:
    reversion = {"reversion_type": "Global over GPIO", "enabled": True, "pin": 14, "inverted": False}
    write_yaml(config_path, {"MAKER_PUMP_REVERSION_CONFIG": reversion, "MAKER_NAME": "Test"})
    migrator._migrate_reversion_to_list()
    migrator._migrate_reversion_to_list()
    assert read_yaml(config_path) == {"MAKER_PUMP_REVERSION_CONFIG": [reversion], "MAKER_NAME": "Test"}
