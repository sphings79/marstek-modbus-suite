"""48022: offered from control firmware 9025, stored in the EEPROM."""

from pathlib import Path

import yaml

from custom_components.marstek_modbus_suite.helpers.firmware import serves_definition
from register_map import load_d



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
