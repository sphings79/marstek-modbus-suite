"""The guards that decide whether a DHCP lease may move a battery.

Needs no Home Assistant: python -m unittest discover -s tests
"""
import importlib.util
import pathlib
import sys
import unittest
from types import SimpleNamespace

_PATH = (
    pathlib.Path(__file__).resolve().parents[1]
    / "custom_components/marstek_modbus_suite/helpers/mac_tracking.py"
)
_SPEC = importlib.util.spec_from_file_location("mac_tracking", _PATH)
tracking = importlib.util.module_from_spec(_SPEC)
sys.modules[_SPEC.name] = tracking
_SPEC.loader.exec_module(tracking)

MAC = "aa:bb:cc:dd:ee:ff"


def entry(entry_id="one", **changes):
    values = dict(
        entry_id=entry_id,
        host="192.168.1.50",
        port=502,
        unit_id=1,
        track=True,
        mac=MAC,
        healthy=False,
        paused=False,
    )
    values.update(changes)
    return tracking.Candidate(**values)


class NormaliseMac(unittest.TestCase):
    def test_common_notations_end_up_the_same(self):
        for raw in (
            "AABBCCDDEEFF",
            "aa:bb:cc:dd:ee:ff",
            "AA-BB-CC-DD-EE-FF",
            "aabb.ccdd.eeff",
            " aabbccddeeff ",
        ):
            self.assertEqual(tracking.normalise_mac(raw), MAC, raw)

    def test_anything_else_is_refused(self):
        for raw in (None, 12, "", "aa:bb:cc", "zz:bb:cc:dd:ee:ff", MAC + "00"):
            self.assertIsNone(tracking.normalise_mac(raw), raw)


class DetectMac(unittest.TestCase):
    LEASES = [SimpleNamespace(ip="192.168.1.50", macaddress="aabbccddeeff")]

    def test_found_by_address(self):
        self.assertEqual(tracking.detect_mac(self.LEASES, "192.168.1.50"), MAC)

    def test_unknown_or_empty_address(self):
        self.assertIsNone(tracking.detect_mac(self.LEASES, "192.168.1.51"))
        self.assertIsNone(tracking.detect_mac(self.LEASES, ""))


class EvaluateLease(unittest.TestCase):
    def verdict(self, entries, mac="aabbccddeeff", host="192.168.1.60"):
        return tracking.evaluate_lease(entries, mac, host)

    def test_offline_battery_with_a_new_address_is_moved(self):
        verdict = self.verdict([entry()])
        self.assertTrue(verdict.should_move)
        self.assertEqual(verdict.entry_id, "one")

    def test_each_guard_refuses(self):
        cases = {
            tracking.INVALID_MAC: self.verdict([entry()], mac="nonsense"),
            tracking.NO_MATCH: self.verdict([entry(track=False)]),
            tracking.AMBIGUOUS_MAC: self.verdict([entry(), entry("two")]),
            tracking.POLLING_PAUSED: self.verdict([entry(paused=True)]),
            tracking.UNCHANGED: self.verdict([entry()], host="192.168.1.50"),
            tracking.ENDPOINT_CONFLICT: self.verdict(
                [entry(), entry("two", host="192.168.1.60", mac=None, track=False)]
            ),
            tracking.STILL_REACHABLE: self.verdict([entry(healthy=True)]),
        }
        for reason, verdict in cases.items():
            self.assertEqual(verdict.reason, reason)
            self.assertFalse(verdict.should_move, reason)

    def test_same_address_behind_another_unit_is_no_conflict(self):
        other = entry("two", host="192.168.1.60", unit_id=2, mac=None, track=False)
        self.assertTrue(self.verdict([entry(), other]).should_move)


if __name__ == "__main__":
    unittest.main()
