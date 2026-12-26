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
