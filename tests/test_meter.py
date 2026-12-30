"""Meter settings of the custom firmware (48500-48593, feature bits 26-31)."""

import asyncio
import types
from unittest.mock import AsyncMock, MagicMock

import pytest
from homeassistant.exceptions import ServiceValidationError

from custom_components.marstek_modbus_suite.coordinator import MarstekCoordinator
from custom_components.marstek_modbus_suite.helpers import meter
from custom_components.marstek_modbus_suite.number import MarstekNumber
from custom_components.marstek_modbus_suite.text import MarstekText
from register_map import load_d

D = load_d()


def test_bits_registers_and_storage():
    found = {
        key: (definition["feature"], definition["register"], definition.get("storage"))
        for section in D.values()
        if isinstance(section, dict)
        for key, definition in section.items()
        if isinstance(definition, dict) and definition.get("feature", 0) >= 27
    }
    assert found["custom_fw_meter_target"] == (27, 48500, "eeprom")
    assert found["custom_fw_shelly_ip"] == (28, 48503, "eeprom")
    assert found["custom_fw_meter_type"] == (29, 48507, "eeprom")
    assert found["custom_fw_ct_id"] == (30, 48508, "eeprom")
    assert found["custom_fw_meter_search_start"] == (31, 48520, "ram")


def test_unsupported_meters_are_not_offered():
    offered = D["CUSTOM_FW_SELECT_DEFINITIONS"]["custom_fw_meter_type"]["options"].values()
    assert not {2, 7, 12} & set(offered)


def test_words():
    assert meter.ip_words("192.168.1.20") == [0xC0A8, 0x0114]
    assert meter.words_ip([0xC0A8, 0x0114]) == "192.168.1.20"
    assert meter.ct_id_words("acd929a7ab12")[0] == 0x6163
    assert meter.words_ct_id(meter.ct_id_words("acd929a7ab12")) == "acd929a7ab12"
    assert meter.ct_id_words("") == [0] * 6
    for bad in ("short", "acd929a7ab1!"):
        with pytest.raises(ValueError):
            meter.ct_id_words(bad)


def test_hits():
    words = meter.ip_words("192.168.1.20") + [0] * 6 + meter.ip_words("192.168.1.31") + meter.ct_id_words("acd929a7ab12")
    assert meter.decode_hits(words, 2) == [
        {"number": 1, "ip": "192.168.1.20", "ct_id": ""},
        {"number": 2, "ip": "192.168.1.31", "ct_id": "acd929a7ab12"},
    ]


def _write(current, words, order):
    sent = []

    async def send(register, value):
        sent.append((register, value))

    async def definition(key):
        return {"register": 48503}

    fake = types.SimpleNamespace(
        _async_meter_definition=definition,
        _async_send_word=send,
        client=types.SimpleNamespace(async_read_holding_registers=AsyncMock(return_value=current)),
        data={},
        async_update_listeners=lambda: None,
    )
    asyncio.run(MarstekCoordinator.async_write_words(fake, "k", words, order, "v"))
    return sent


def test_ip_second_register_first():
    assert _write([0, 0], [0xC0A8, 0x0114], (1, 0)) == [(48504, 0x0114), (48503, 0xC0A8)]


def test_unchanged_value_is_not_written():
    assert _write([0xC0A8, 0x0114], [0xC0A8, 0x0114], (1, 0)) == []


def _offset(features):
    key = "custom_fw_power_offset"
    coordinator = MagicMock()
    coordinator.data = {"max_charge_power": 800, "max_discharge_power": 800}
    coordinator._entity_types = {}
    coordinator.custom_fw_features = features
    return MarstekNumber(coordinator, {**D["CUSTOM_FW_NUMBER_DEFINITIONS"][key], "key": key})


def test_offset_range_follows_bit_26():
    limited, free = _offset({9}), _offset({9, 26})
    assert (limited.native_min_value, limited.native_max_value) == (-800, 800)
    assert (free.native_min_value, free.native_max_value) == (-32768, 32767)


@pytest.mark.parametrize(
    ("key", "value"),
    [("custom_fw_shelly_ip", "0.0.0.0"), ("custom_fw_ct_id", ""), ("custom_fw_ct_id", "acd929a7ab12")],
)
def test_text_states_pass_home_assistant(key, value):
    coordinator = MagicMock()
    coordinator.data = {key: value}
    coordinator._entity_types = {}
    entity = MarstekText(coordinator, {**D["CUSTOM_FW_TEXT_DEFINITIONS"][key], "key": key})
    assert entity.state == value


def test_text_refuses_a_bad_value():
    coordinator = MagicMock()
    coordinator._entity_types = {}
    key = "custom_fw_shelly_ip"
    entity = MarstekText(coordinator, {**D["CUSTOM_FW_TEXT_DEFINITIONS"][key], "key": key})
    with pytest.raises(ServiceValidationError):
        asyncio.run(entity.async_set_value("192.168.1.300"))
    coordinator.async_write_words.assert_not_called()
