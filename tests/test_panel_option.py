"""Who the sidebar panel is for.

Needs no Home Assistant: python -m unittest discover -s tests
"""
import importlib.util
import pathlib
import unittest

_PATH = (
    pathlib.Path(__file__).resolve().parents[1]
    / "custom_components/marstek_modbus_suite/helpers/panel_option.py"
)
_SPEC = importlib.util.spec_from_file_location("panel_option", _PATH)
panel_option = importlib.util.module_from_spec(_SPEC)
_SPEC.loader.exec_module(panel_option)


def visibility(*options):
    return panel_option.panel_visibility(
        options, "panel_visibility", ["all", "admin", "off"]
    )


class PanelVisibilityTest(unittest.TestCase):
    def test_everyone_by_default(self):
        self.assertEqual(visibility({}, {}), "all")

    def test_new_battery_keeps_the_restriction(self):
        self.assertEqual(visibility({"panel_visibility": "admin"}, {}), "admin")

    def test_strictest_wins(self):
        self.assertEqual(
            visibility({"panel_visibility": "off"}, {"panel_visibility": "admin"}),
            "off",
        )

    def test_open_again(self):
        self.assertEqual(
            visibility({"panel_visibility": "all"}, {"panel_visibility": "all"}), "all"
        )

    def test_unknown_value_is_ignored(self):
        self.assertEqual(visibility({"panel_visibility": "kids"}), "all")


if __name__ == "__main__":
    unittest.main()
