"""Where the custom firmware definitions live, free of Home Assistant.

registers/custom_fw/shared/<model>.yaml    registers any project can use
registers/custom_fw/<id>_<name>/           project.yaml and, if the project has
                                           registers of its own, <model>.yaml
"""

from __future__ import annotations

from pathlib import Path

import yaml

REGISTERS = Path(__file__).resolve().parent.parent / "registers"
CUSTOM_FW = REGISTERS / "custom_fw"
SHARED = CUSTOM_FW / "shared"


def _load(path: Path) -> dict:
    with open(path, encoding="utf-8") as handle:
        return yaml.safe_load(handle) or {}


def project_folders() -> dict[int, Path]:
    """Project ID -> folder, from the number each folder name starts with."""
    folders = {}
    for path in sorted(CUSTOM_FW.iterdir()):
        number = path.name.split("_", 1)[0]
        if path.is_dir() and number.isdigit():
            folders[int(number)] = path
    return folders


def load_projects() -> dict[int, dict]:
    """Project ID -> contents of its project.yaml. Blocking."""
    return {
        number: _load(folder / "project.yaml")
        for number, folder in project_folders().items()
    }


def has_own_definitions(name: str, project: int | None) -> bool:
    """Whether a project brings registers of its own for one model. Blocking."""
    folder = project_folders().get(project)
    return folder is not None and (folder / name).exists()


def load_custom_definitions(name: str, project: int | None) -> dict:
    """The CUSTOM_FW_* sections of one model: shared plus the project's own.

    `name` is the file name of the model's register map, such as "d.yaml".

    A project's own definition replaces a shared one of the same key and is
    marked with its `project`.
    Blocking.
    """
    files = [SHARED / name]
    folder = project_folders().get(project)
    if folder is not None:
        files.append(folder / name)
    merged: dict = {}
    for path in files:
        if not path.exists():
            continue
        own = path.parent != SHARED
        for section, body in _load(path).items():
            entries = body or {}
            if own:
                entries = {k: {**v, "project": project} for k, v in entries.items()}
            merged.setdefault(section, {}).update(entries)
    return merged
