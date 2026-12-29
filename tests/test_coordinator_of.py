"""Finding the coordinator behind a device, on old and new Home Assistant."""

import types
from unittest.mock import patch

from custom_components.marstek_modbus_suite import websocket


class NewDevice:
    config_entry_id = "entry"

    @property
    def config_entries(self):
        raise AssertionError("deprecated, must not be read")


def _find(device):
    registry = types.SimpleNamespace(async_get=lambda device_id: device)
    hass = types.SimpleNamespace(data={websocket.DOMAIN: {"entry": "coordinator"}})
    with patch.object(websocket.dr, "async_get", return_value=registry):
        return websocket._coordinator_of(hass, "device")


def test_new_core_uses_the_single_entry():
    assert _find(NewDevice()) == "coordinator"


def test_old_core_uses_the_set():
    assert _find(types.SimpleNamespace(config_entries={"entry"})) == "coordinator"


def test_unknown_device():
    assert _find(None) is None
