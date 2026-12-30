"""48026: the 95 % intermediate stage, control firmware 9031 with BMS 703."""

from custom_components.marstek_modbus_suite.helpers.firmware import bms_serves
from register_map import load_d

KEY = "custom_fw_intermediate_stage"
SWITCH = load_d()["CUSTOM_FW_SWITCH_DEFINITIONS"][KEY]


def _packs(*versions):
    return {f"battery_{n}_bms_version": v for n, v in enumerate(versions, 1)}


def test_definition():
    assert (SWITCH["register"], SWITCH["feature"], SWITCH["storage"]) == (48026, 25, "ram")


def test_released_by_its_bit_not_by_a_build():
    assert "min_build" not in SWITCH


def test_needs_bms_703_on_every_pack():
    assert bms_serves(SWITCH, _packs(703, 703), 2)
    assert bms_serves(SWITCH, _packs(7031), 1)
    assert not bms_serves(SWITCH, _packs(703, 7025), 2)
