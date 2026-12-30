"""48022: offered from control firmware 9025, stored in the EEPROM."""

import asyncio
import json
import types
from pathlib import Path

import pytest
import yaml
from homeassistant.exceptions import ServiceValidationError

from custom_components.marstek_modbus_suite.coordinator import MarstekCoordinator
from custom_components.marstek_modbus_suite.helpers.firmware import serves_definition
from custom_components.marstek_modbus_suite.helpers.modbus_client import DeviceBusyError
from register_map import load_d


ROOT = Path(__file__).resolve().parents[1] / "custom_components" / "marstek_modbus_suite"


def _find(node, key):
    for name, value in node.items():
        if name == key:
            return value
        if isinstance(value, dict) and (found := _find(value, key)):
            return found
    return None


def test_offered_from_9025():
    switch = _find(load_d(), "custom_fw_external_charge")
    assert switch["register"] == 48022 and switch["storage"] == "eeprom"
    assert not serves_definition(9024, switch)
    assert serves_definition(9025, switch)
    assert serves_definition(903, switch)


def test_own_charge_power_from_9026():
    number = _find(load_d(), "custom_fw_external_charge_power")
    assert number["register"] == 48023 and number["storage"] == "ram"
    assert (number["min"], number["max"]) == (0, 2500)
    assert not serves_definition(9025, number)
    assert serves_definition(9026, number)

def test_own_charge_power_is_a_number():
    definitions = load_d()
    assert "custom_fw_external_charge_power" in definitions["CUSTOM_FW_NUMBER_DEFINITIONS"]


@pytest.mark.parametrize("language", ["de", "en", "nl", "uk"])
def test_the_refusal_message_exists(language):
    path = ROOT / "translations" / f"{language}.json"
    message = json.loads(path.read_text(encoding="utf-8"))["exceptions"]["grid_present"]
    assert "30" in message["message"]


@pytest.mark.parametrize("value", [1, 0])
def test_a_refused_switch_says_to_unplug_in_both_directions(value):
    async def refuse(**kwargs):
        raise DeviceBusyError

    async def not_calibrating():
        return None

    fake = types.SimpleNamespace(
        client=types.SimpleNamespace(async_write_register=refuse),
        _custom_fw_keys=set(),
        _can_calibrate=True,
        _call_guard_timeout=lambda **kwargs: 5,
        _async_refuse_if_calibrating=not_calibrating,
        data={},
    )

    with pytest.raises(ServiceValidationError) as caught:
        asyncio.run(
            MarstekCoordinator.async_write_value(
                fake, 48022, value, "custom_fw_external_charge", entity_type="switch"
            )
        )
    assert caught.value.translation_key == "grid_present"
