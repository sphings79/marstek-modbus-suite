"""PV power limit (48008): the suite stops at 2800 W, the firmware takes 4000."""

from contextlib import nullcontext
from unittest.mock import AsyncMock, MagicMock

import asyncio

import pytest
from homeassistant.components.number import async_set_value
from homeassistant.exceptions import ServiceValidationError

from custom_components.marstek_modbus_suite.number import MarstekNumber
from register_map import load_d

KEY = "custom_fw_pv_power_limit"


def entity(data):
    definition = {**load_d()["CUSTOM_FW_NUMBER_DEFINITIONS"][KEY], "key": KEY}
    coordinator = MagicMock()
    coordinator.data = data
    coordinator._entity_types = {}
    coordinator.undo_on_refusal = lambda *keys: nullcontext()
    coordinator.async_write_value = AsyncMock(return_value=True)
    number = MarstekNumber(coordinator, definition)
    number.entity_id = f"number.{KEY}"
    # Range check of the service, without a running Home Assistant.
    number.convert_to_native_value = lambda value: value
    number.async_write_ha_state = MagicMock()
    return number, coordinator


def call(number, value):
    service_call = MagicMock()
    service_call.data = {"value": value}
    asyncio.run(async_set_value(number, service_call))


def test_the_service_stops_at_2800():
    number, coordinator = entity({KEY: 2000})
    number.hass = MagicMock()
    assert number.native_max_value == 2800
    with pytest.raises(ServiceValidationError):
        call(number, 2810)
    coordinator.async_write_value.assert_not_awaited()


def test_a_higher_stored_value_is_shown_and_left_alone():
    number, coordinator = entity({KEY: 4000})
    assert number.native_value == 4000
    coordinator.async_write_value.assert_not_awaited()
