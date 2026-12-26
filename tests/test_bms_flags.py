"""The BMS flag byte names its three bits in every language."""

from pathlib import Path

import yaml

from custom_components.marstek_modbus_suite.state_texts import localize

D = Path(__file__).parents[1] / "custom_components/marstek_modbus_suite/registers/d.yaml"


def _find(node, key):
    for name, value in node.items():
        if name == key:
            return value
        if isinstance(value, dict) and (found := _find(value, key)):
            return found
    return None


def test_bms_flags_are_named():
    bits = _find(yaml.safe_load(D.read_text(encoding="utf-8")), "custom_fw_bms_force_charge")
    texts = bits["bit_descriptions"]
    assert sorted(texts) == [0, 1, 2]
    for text in texts.values():
        for language in ("de", "nl", "uk"):
            assert localize(text, language) != text


def test_error_mask_and_restart_cause_are_named():
    data = yaml.safe_load(D.read_text(encoding="utf-8"))
    expected = {"custom_fw_error_mask": [0, 1, 2, 3, 8, 9, 10, 11], "custom_fw_warning_mask": list(range(7)),
        "custom_fw_pack_1_error_1": list(range(10)), "custom_fw_pack_1_error_2": [9, 11, 12, 14, 15]}
    for key, bits in expected.items():
        texts = _find(data, key)["bit_descriptions"]
        assert sorted(texts) == bits
        for text in texts.values():
            assert localize(text, "de") != text or text in ("Reset pin", "Pack offline")


def test_protection_2_of_every_pack_is_named():
    data = yaml.safe_load(D.read_text(encoding="utf-8"))
    for pack in range(1, 8):
        texts = _find(data, f"battery_{pack}_protection_2")["bit_descriptions"]
        assert sorted(texts) == [9, 11, 12, 14, 15]
