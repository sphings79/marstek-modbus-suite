"""The Venus D register map as the integration loads it: stock plus custom."""

from pathlib import Path

import yaml

REGISTERS = Path(__file__).parents[1] / "custom_components/marstek_modbus_suite/registers"


def load_d() -> dict:
    data = {}
    for name in ("d.yaml", "custom_fw/shared/d.yaml"):
        data.update(yaml.safe_load((REGISTERS / name).read_text(encoding="utf-8")))
    return data
