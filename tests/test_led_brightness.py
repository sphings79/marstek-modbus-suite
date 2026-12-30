"""48009: 1 (dimmest) to 7. 0 is full brightness on the LED driver, so not offered."""

from register_map import load_d


def test_brightness_starts_at_one():
    definition = load_d()["CUSTOM_FW_NUMBER_DEFINITIONS"]["custom_fw_led_brightness"]
    assert (definition["min"], definition["max"]) == (1, 7)
