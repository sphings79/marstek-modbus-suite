"""Whether the sidebar panel is wanted.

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


def wanted(*options):
    return panel_option.panel_wanted(options, "show_panel")


class PanelWantedTest(unittest.TestCase):
    def test_on_by_default(self):
        self.assertTrue(wanted({}, {}))

    def test_one_no_hides_it_also_with_a_new_battery(self):
        self.assertFalse(wanted({"show_panel": False}, {}))

    def test_on_again(self):
        self.assertTrue(wanted({"show_panel": True}, {"show_panel": True}))


if __name__ == "__main__":
    unittest.main()
