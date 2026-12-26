"""48022: offered from control firmware 9025, stored in the EEPROM."""

from pathlib import Path

import yaml

from custom_components.marstek_modbus_suite.helpers.firmware import serves_definition

D = Path(__file__).parents[1] / "custom_components/marstek_modbus_suite/registers/d.yaml"


def _find(node, key):
    for name, value in node.items():
        if name == key:
            return value
        if isinstance(value, dict) and (found := _find(value, key)):
            return found
    return None


def test_offered_from_9025():
    switch = _find(yaml.safe_load(D.read_text(encoding="utf-8")), "custom_fw_external_charge")
    assert switch["register"] == 48022 and switch["storage"] == "eeprom"
    assert not serves_definition(9024, switch)
    assert serves_definition(9025, switch)
    assert serves_definition(903, switch)
