"""Registers of control firmware 9021 to 9024 and their gating.

Needs no Home Assistant, only PyYAML: python -m unittest discover -s tests
"""
import importlib.util
import json
import pathlib
import unittest

import yaml

_ROOT = pathlib.Path(__file__).resolve().parents[1] / "custom_components/marstek_modbus_suite"
_SPEC = importlib.util.spec_from_file_location("firmware", _ROOT / "helpers/firmware.py")
firmware = importlib.util.module_from_spec(_SPEC)
_SPEC.loader.exec_module(firmware)

_MAP = yaml.safe_load((_ROOT / "registers/d.yaml").read_text(encoding="utf-8"))
SENSORS = _MAP["CUSTOM_FW_SENSOR_DEFINITIONS"]
NUMBERS = _MAP["CUSTOM_FW_NUMBER_DEFINITIONS"]
LIMIT = NUMBERS["custom_fw_charge_limit"]
OFFSET = NUMBERS["custom_fw_charge_limit_offset"]


def _packs(*versions):
    return {f"battery_{i}_bms_version": v for i, v in enumerate(versions, 1)}


class RegisterTest(unittest.TestCase):
    def test_limit_registers(self):
        self.assertEqual((LIMIT["register"], LIMIT["min"], LIMIT["max"]), (48020, 50, 100))
        self.assertEqual((OFFSET["register"], OFFSET["min"], OFFSET["max"]), (48021, 2, 20))
        for definition in (LIMIT, OFFSET):
            self.assertTrue(definition["write_on_change"])
            self.assertEqual(definition["scan_interval"], "ultra")

    def test_counters(self):
        for kind, base in (("days_since_full", 20046), ("cycles_since_full", 20053)):
            for pack in range(1, 8):
                definition = SENSORS[f"custom_fw_pack_{pack}_{kind}"]
                self.assertEqual(definition["register"], base + pack - 1)
                self.assertEqual(definition["pack_index"], pack)
                self.assertEqual(definition["unknown_value"], 65535)
                self.assertEqual(definition["min_firmware"], 9024)

    def test_intervals(self):
        self.assertEqual(SENSORS["custom_fw_balancing_mask"]["scan_interval"], "high")
        self.assertEqual(NUMBERS["custom_fw_calibration_power"]["scan_interval"], "ultra")
        self.assertEqual(NUMBERS["custom_fw_calibration_hold_power"]["scan_interval"], "ultra")
        self.assertEqual(_MAP["NUMBER_DEFINITIONS"]["charge_to_soc"]["scan_interval"], "low")

    def test_target_soc_stays_writable_from_13(self):
        target = _MAP["NUMBER_DEFINITIONS"]["charge_to_soc"]
        self.assertEqual((target["min"], target["max"]), (13, 100))

    def test_no_new_register_is_in_the_mirror_block(self):
        mirror = yaml.safe_load((_ROOT / "registers/d_mirror.yaml").read_text(encoding="utf-8"))
        sources = {source for block in mirror["blocks"].values() for source, _ in block["entries"]}
        self.assertFalse(sources & (set(range(20046, 20060)) | {48020, 48021}))


class FirmwareGateTest(unittest.TestCase):
    def test_9024(self):
        for version in (9024, 903):
            self.assertTrue(firmware.serves_definition(version, LIMIT), version)
        for version in (None, 902, 9023, 9999):
            self.assertFalse(firmware.serves_definition(version, LIMIT), version)

    def test_mask_from_9021(self):
        mask = SENSORS["custom_fw_balancing_mask"]
        self.assertTrue(firmware.serves_definition(9021, mask))
        self.assertFalse(firmware.serves_definition(9013, mask))


class BmsGateTest(unittest.TestCase):
    def test_every_installed_pack_has_to_serve_it(self):
        self.assertTrue(firmware.bms_serves(LIMIT, _packs(7024, 7025), 2))
        self.assertTrue(firmware.bms_serves(LIMIT, _packs(703, 704), 2))
        self.assertFalse(firmware.bms_serves(LIMIT, _packs(7024, 7023), 2))
        self.assertFalse(firmware.bms_serves(LIMIT, _packs(702), 1))

    def test_an_unread_pack_does_not_serve(self):
        self.assertFalse(firmware.bms_serves(LIMIT, _packs(7024), 2))
        self.assertFalse(firmware.bms_serves(LIMIT, {}, 1))

    def test_absent_packs_are_not_asked(self):
        self.assertTrue(firmware.bms_serves(LIMIT, _packs(7024, 0, 0), 1))

    def test_other_definitions_need_no_bms(self):
        self.assertTrue(firmware.bms_serves(SENSORS["custom_fw_pack_1_days_since_full"], {}, 7))

    def test_every_version_is_a_dependency(self):
        keys = set(LIMIT["dependency_keys"].values())
        self.assertEqual(keys, {"bms_pack_count"} | {f"battery_{i}_bms_version" for i in range(1, 8)})


class TextTest(unittest.TestCase):
    def test_names_and_lock_message_in_every_language(self):
        for path in (_ROOT / "translations").glob("*.json"):
            data = json.loads(path.read_text(encoding="utf-8"))
            self.assertIn("calibration_locked", data["exceptions"], path.name)
            for key in ("custom_fw_charge_limit", "custom_fw_charge_limit_offset"):
                self.assertIn(key, data["entity"]["number"], path.name)
            for pack in range(1, 8):
                for kind in ("days", "cycles"):
                    self.assertIn(f"custom_fw_pack_{pack}_{kind}_since_full", data["entity"]["sensor"], path.name)


if __name__ == "__main__":
    unittest.main()
