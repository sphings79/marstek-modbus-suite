"""Where a write ends up, as far as the register map states it."""

from pathlib import Path

import yaml

from custom_components.marstek_modbus_suite.helpers.firmware import write_storage

REGISTERS = Path(__file__).parents[1] / "custom_components/marstek_modbus_suite/registers"


def _writable():
    data = yaml.safe_load((REGISTERS / "d.yaml").read_text(encoding="utf-8"))
    for section, definitions in data.items():
        if isinstance(definitions, dict) and any(
            kind in section for kind in ("NUMBER", "SELECT", "SWITCH", "BUTTON")
        ):
            for key, definition in definitions.items():
                if isinstance(definition, dict) and "register" in definition:
                    yield key, definition


def test_only_the_unverified_one_is_unmarked():
    assert [k for k, d in _writable() if d.get("storage") not in ("eeprom", "ram")] == [
        "pack_coding"
    ]


def test_rs485_mode_is_stored_from_control_9010():
    mode = dict(_writable())["rs485_control_mode"]
    assert write_storage(mode, 149) == "ram"
    assert write_storage(mode, 9009) == "ram"
    assert write_storage(mode, 9010) == "eeprom"
    assert write_storage(mode, 902) == "eeprom"
    assert write_storage(mode, None) is None


def test_schedules_are_stored_from_control_9025():
    slots = {k: d for k, d in _writable() if k.startswith("schedule_")}
    assert len(slots) == 30
    for definition in slots.values():
        assert write_storage(definition, 149) == "ram"
        assert write_storage(definition, 9024) == "ram"
        assert write_storage(definition, 902) == "ram"
        assert write_storage(definition, 9025) == "eeprom"
        assert write_storage(definition, 903) == "eeprom"
