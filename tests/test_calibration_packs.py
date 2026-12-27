"""48024: the packs of a calibration charge, from control firmware 9027."""

from pathlib import Path

import yaml

from custom_components.marstek_modbus_suite.helpers.firmware import serves_definition

D = Path(__file__).parents[1] / "custom_components/marstek_modbus_suite/registers/d.yaml"


def test_offered_from_9027_as_a_number():
    definitions = yaml.safe_load(D.read_text(encoding="utf-8"))
    number = definitions["CUSTOM_FW_NUMBER_DEFINITIONS"]["custom_fw_calibration_packs"]
    assert number["register"] == 48024 and number["storage"] == "ram"
    assert (number["min"], number["max"]) == (0, 127)
    assert not serves_definition(9026, number)
    assert serves_definition(9027, number)


def test_reread_after_a_start_or_stop():
    definitions = yaml.safe_load(D.read_text(encoding="utf-8"))
    switch = definitions["CUSTOM_FW_SWITCH_DEFINITIONS"]["custom_fw_calibration"]
    assert "custom_fw_calibration_packs" in switch["affects"]
