"""The catalogues hold exactly what the custom firmware folders say."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[1] / "scripts"))

from build_translations import build, key_problem


def test_catalogues_are_up_to_date():
    assert build(write=False) == []


def test_names_of_a_project_carry_its_id():
    assert key_problem("shared", "custom_fw_led") is None
    assert key_problem("1_sphings79", "custom_fw_led") is None
    assert key_problem("2_example", "custom_fw_2_fan") is None
    assert key_problem("2_example", "custom_fw_led")
    assert key_problem("2_example", "custom_fw_3_fan")
    assert key_problem("shared", "custom_fw_2_fan")
    assert key_problem("shared", "soc")
