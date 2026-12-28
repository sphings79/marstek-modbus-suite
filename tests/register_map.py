"""The Venus D register map as project 1 sees it.

Stock plus shared custom registers, each with what its builds add to it.
"""

from pathlib import Path

import yaml

REGISTERS = Path(__file__).parents[1] / "custom_components/marstek_modbus_suite/registers"


def load_d() -> dict:
    data = {}
    for name in ("d.yaml", "custom_fw/shared/d.yaml"):
        data.update(yaml.safe_load((REGISTERS / name).read_text(encoding="utf-8")))
    rules = yaml.safe_load(
        (REGISTERS / "custom_fw/1_sphings79/d_builds.yaml").read_text(encoding="utf-8")
    )
    for section in data.values():
        if isinstance(section, dict):
            for key, definition in section.items():
                if isinstance(definition, dict):
                    definition.update(rules.get(key, {}))
    return data
