"""The self-consumption offset is bounded by the configured power limits."""

from pathlib import Path
from unittest.mock import MagicMock

import yaml

from custom_components.marstek_modbus_suite.number import MarstekNumber

ROOT = Path(__file__).parents[1] / "custom_components/marstek_modbus_suite"
OFFSET = "custom_fw_power_offset"


def entity(data):
    definitions = yaml.safe_load((ROOT / "registers/d.yaml").read_text(encoding="utf-8"))
    definition = {**definitions["CUSTOM_FW_NUMBER_DEFINITIONS"][OFFSET], "key": OFFSET}
    coordinator = MagicMock()
    coordinator.data = data
    coordinator._entity_types = {}
    return MarstekNumber(coordinator, definition)


def bounds(data):
    number = entity(data)
    return number.native_min_value, number.native_max_value


def test_range_follows_the_power_limits():
    assert bounds({"max_charge_power": 1500, "max_discharge_power": 800}) == (-800, 1500)


def test_full_range_while_the_limits_are_unread():
    assert bounds({}) == (-2500, 2500)
    assert bounds(None) == (-2500, 2500)


def test_never_wider_than_the_register_allows():
    assert bounds({"max_charge_power": 9000, "max_discharge_power": 9000}) == (-2500, 2500)
