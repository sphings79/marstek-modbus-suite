"""Register 48019 and the calibration states of control firmware 9022.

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
HOLD = _MAP["CUSTOM_FW_NUMBER_DEFINITIONS"]["custom_fw_calibration_hold_power"]
SWITCH = _MAP["CUSTOM_FW_SWITCH_DEFINITIONS"]["custom_fw_calibration"]
STATUS = _MAP["CUSTOM_FW_SENSOR_DEFINITIONS"]["custom_fw_calibration_status"]


class BuildTest(unittest.TestCase):
    def test_served_from_9022_and_release_903(self):
        for version in (9022, 9023, 9998, 903, 999):
            self.assertTrue(firmware.serves_definition(version, HOLD), version)

    def test_not_served_before(self):
        for version in (None, 149, 900, 902, 9013, 9021, 9999):
            self.assertFalse(firmware.serves_definition(version, HOLD), version)

    def test_other_definitions_are_not_told_apart(self):
        self.assertTrue(firmware.serves_definition(900, SWITCH))
        self.assertTrue(firmware.serves_definition(None, SWITCH))


class RangeTest(unittest.TestCase):
    def test_gap_between_off_and_25(self):
        for value in (0.5, 1, 24, 24.5):
            self.assertTrue(firmware.in_zero_gap(value, HOLD), value)
        for value in (0, 25, 100, 200):
            self.assertFalse(firmware.in_zero_gap(value, HOLD), value)

    def test_limits(self):
        self.assertEqual((HOLD["register"], HOLD["min"], HOLD["max"]), (48019, 0, 200))


class CalibrationTest(unittest.TestCase):
    def test_switch_is_on_while_running_and_holding(self):
        for status in range(13):
            self.assertEqual(firmware.switch_is_on(status, SWITCH), status in (1, 11), status)

    def test_switch_without_on_values(self):
        self.assertTrue(firmware.switch_is_on(0, {"command_on": 0}))
        self.assertFalse(firmware.switch_is_on(1, {"command_on": 0}))

    def test_every_state_has_a_text_in_every_language(self):
        states = set(STATUS["states"].values())
        self.assertLessEqual({"balance_hold", "finished_hold_timeout"}, states)
        for path in (_ROOT / "translations").glob("*.json"):
            data = json.loads(path.read_text(encoding="utf-8"))
            texts = data["entity"]["sensor"]["custom_fw_calibration_status"]["state"]
            self.assertEqual(set(texts), states, path.name)

    def test_the_panel_has_a_text_for_every_state(self):
        locales = _ROOT.parents[1] / "frontend/src/locales"
        for path in locales.glob("*.ts"):
            text = path.read_text(encoding="utf-8")
            for state in STATUS["states"].values():
                self.assertIn(f'"customfw.opt.{state}"', text, path.name)


if __name__ == "__main__":
    unittest.main()
