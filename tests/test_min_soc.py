"""Minimum SoC: a second number on 48002, shown as 100 - depth of discharge."""

import asyncio
import json
from contextlib import nullcontext
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock

import yaml

from custom_components.marstek_modbus_suite.number import MarstekComplementNumber

ROOT = Path(__file__).parents[1] / "custom_components/marstek_modbus_suite"
DOD = "custom_fw_depth_of_discharge"


def entity(data):
    definitions = yaml.safe_load((ROOT / "registers/d.yaml").read_text(encoding="utf-8"))
    definition = {**definitions["CUSTOM_FW_NUMBER_DEFINITIONS"][DOD], "key": DOD}
    coordinator = MagicMock()
    coordinator.data = data
    coordinator._entity_types = {}
    coordinator.undo_on_refusal = lambda *keys: nullcontext()
    coordinator.async_write_value = AsyncMock(return_value=True)
    return MarstekComplementNumber(coordinator, definition), coordinator


def test_range_and_value_are_the_complement():
    number, _ = entity({DOD: 88})
    assert (number.native_min_value, number.native_max_value) == (5, 70)
    assert number.native_value == 12
    assert number.unique_id.endswith("_custom_fw_min_soc")


def test_a_write_goes_to_the_depth_of_discharge():
    number, coordinator = entity({DOD: 88})
    asyncio.run(number.async_set_native_value(5.0))
    call = coordinator.async_write_value.await_args.kwargs
    assert (call["register"], call["value"], call["key"]) == (48002, 95, DOD)
    assert coordinator.data[DOD] == 95
    coordinator.async_update_listeners.assert_called()


def test_named_in_every_language():
    for language in ("de", "en", "nl", "uk"):
        strings = json.loads((ROOT / f"translations/{language}.json").read_text(encoding="utf-8"))
        assert strings["entity"]["number"]["custom_fw_min_soc"]["name"]
