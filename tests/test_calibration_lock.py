"""Writes refused with Modbus exception 6 while a calibration charge runs.

Needs Home Assistant and tmodbus; skipped without them.
"""
import asyncio
import pathlib
import sys
import types
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

try:
    from homeassistant.exceptions import ServiceValidationError
    from tmodbus.exceptions import ServerDeviceBusyError

    from custom_components.marstek_modbus_suite.coordinator import MarstekCoordinator
    from custom_components.marstek_modbus_suite.helpers.modbus_client import (
        DeviceBusyError,
        MarstekModbusClient,
    )
except ImportError:
    MarstekCoordinator = None


def _busy():
    return ServerDeviceBusyError(6)


@unittest.skipIf(MarstekCoordinator is None, "Home Assistant is not installed")
class ClientTest(unittest.TestCase):
    def _client(self):
        client = MarstekModbusClient("127.0.0.1", 1, message_wait_ms=0)
        self.calls = 0

        async def refuse(*args):
            self.calls += 1
            raise _busy()

        client.client = types.SimpleNamespace(
            write_single_register=refuse, write_multiple_registers=refuse, connected=True
        )
        type(client).is_connected = property(lambda self: True)

        async def connected():
            return True

        client._ensure_connected = connected
        client.async_reconnect = connected
        return client

    def setUp(self):
        self._is_connected = MarstekModbusClient.__dict__["is_connected"]

    def tearDown(self):
        MarstekModbusClient.is_connected = self._is_connected

    def test_busy_is_raised_after_one_attempt(self):
        async def run():
            client = self._client()
            with self.assertRaises(DeviceBusyError):
                await client.async_write_register(42010, 1, raise_busy=True)
            with self.assertRaises(DeviceBusyError):
                await client.async_write_registers(48000, [1, 2], raise_busy=True)

        asyncio.run(run())
        self.assertEqual(self.calls, 2)

    def test_other_models_keep_their_retries(self):
        async def run():
            return await self._client().async_write_register(42010, 1, retry_delay=0)

        self.assertFalse(asyncio.run(run()))
        self.assertEqual(self.calls, 3)


@unittest.skipIf(MarstekCoordinator is None, "Home Assistant is not installed")
class CoordinatorTest(unittest.TestCase):
    def _fake(self, status):
        async def read(*args, **kwargs):
            return status

        async def verify(force=False):
            return True

        return types.SimpleNamespace(
            async_verify_custom_fw=verify,
            custom_fw_features=frozenset({13}),
            data={"force_mode": 0},
            host="h",
            port=1,
            _calibration_lock_logged=False,
            async_read_value=read,
            async_update_listeners=lambda: None,
        )

    def test_running_calibration_raises_and_logs_once(self):
        fake = self._fake(11)
        with self.assertLogs("custom_components.marstek_modbus_suite", "INFO") as logs:
            for _ in range(3):
                with self.assertRaises(ServiceValidationError) as caught:
                    asyncio.run(MarstekCoordinator._async_refuse_if_calibrating(fake))
        self.assertEqual(caught.exception.translation_key, "calibration_locked")
        self.assertEqual(len(logs.records), 1)
        self.assertEqual(fake.data["custom_fw_calibration"], 11)

    def test_busy_without_calibration_is_not_reported_as_one(self):
        fake = self._fake(2)
        asyncio.run(MarstekCoordinator._async_refuse_if_calibrating(fake))
        self.assertNotIn("custom_fw_calibration", fake.data)

    def test_optimistic_values_are_taken_back(self):
        fake = self._fake(1)
        with self.assertRaises(ServiceValidationError):
            with MarstekCoordinator.undo_on_refusal(fake, "force_mode", "new_key"):
                fake.data["force_mode"] = 1
                fake.data["new_key"] = 5
                raise ServiceValidationError("refused")
        self.assertEqual(fake.data, {"force_mode": 0})


if __name__ == "__main__":
    unittest.main()
