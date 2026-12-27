"""48025: balancing of empty packs, control firmware 9027 with BMS 7025."""

import asyncio
import types
from pathlib import Path

import yaml

from custom_components.marstek_modbus_suite.coordinator import MarstekCoordinator
from custom_components.marstek_modbus_suite.helpers.firmware import (
    bms_serves,
    serves_definition,
)

D = Path(__file__).parents[1] / "custom_components/marstek_modbus_suite/registers/d.yaml"
KEY = "custom_fw_low_balancing"
SWITCH = yaml.safe_load(D.read_text(encoding="utf-8"))["CUSTOM_FW_SWITCH_DEFINITIONS"][KEY]


def _packs(*versions):
    return {f"battery_{n}_bms_version": v for n, v in enumerate(versions, 1)}


def test_needs_control_9027_and_bms_7025_on_every_pack():
    assert SWITCH["register"] == 48025 and SWITCH["storage"] == "eeprom"
    assert not serves_definition(9026, SWITCH)
    assert serves_definition(9027, SWITCH)
    assert bms_serves(SWITCH, _packs(7025, 7025), 2)
    assert not bms_serves(SWITCH, _packs(7025, 7024), 2)


def _write(current, value):
    """Run a switch write up to the frame; returns (result, frames sent)."""
    frames = []

    async def verified(force=False):
        return True

    async def read(*args, **kwargs):
        return current

    async def send(**kwargs):
        frames.append(kwargs["value"])
        return False

    fake = types.SimpleNamespace(
        client=types.SimpleNamespace(async_write_register=send, value_refused=False),
        _custom_fw_keys={KEY},
        async_verify_custom_fw=verified,
        NUMBER_DEFINITIONS=[],
        SWITCH_DEFINITIONS=[{**SWITCH, "key": KEY}],
        definition_available=lambda definition: True,
        async_read_value=read,
        data={},
        _can_calibrate=False,
        _call_guard_timeout=lambda **kwargs: 5,
    )
    result = asyncio.run(
        MarstekCoordinator.async_write_value(fake, register=48025, value=value, key=KEY)
    )
    return result, frames


def test_same_value_is_not_written():
    assert _write(1, 1) == (True, [])


def test_unreadable_value_is_not_written():
    assert _write(None, 1) == (False, [])


def test_a_change_is_written_once():
    assert _write(0, 1)[1] == [1]
