"""Merge the translations of the custom firmware into the catalogues.

Home Assistant reads entity texts from `translations/<language>.json` only. The
texts of custom firmware entities are therefore maintained next to their
registers, in `registers/custom_fw/<folder>/translations/<language>.json`
(`shared` or one folder per project), and copied into the catalogues by this
script.

    python3 scripts/build_translations.py            # write the catalogues
    python3 scripts/build_translations.py --check    # only report differences

A shared entity is named `custom_fw_<name>`, one of a project
`custom_fw_<project id>_<name>`.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

COMPONENT = Path(__file__).resolve().parent.parent / "custom_components" / "marstek_modbus_suite"
CUSTOM_FW = COMPONENT / "registers" / "custom_fw"
CATALOGUES = COMPONENT / "translations"
PREFIX = "custom_fw_"


def folders() -> list[Path]:
    return sorted(p for p in CUSTOM_FW.iterdir() if p.is_dir())


def key_problem(folder: str, key: str) -> str | None:
    """Why a key may not stand in this folder, or None."""
    if not key.startswith(PREFIX):
        return f"does not start with {PREFIX}"
    numbered = re.match(rf"{PREFIX}(\d+)_", key)
    number = folder.split("_", 1)[0]
    # The names of project 1 predate the rule and stay, so that history and
    # automations survive; its shared entities carry no number either.
    if number.isdigit() and int(number) != 1:
        if not numbered or numbered[1] != number:
            return f"does not start with {PREFIX}{number}_"
    elif numbered:
        return "carries a project number outside that project's folder"
    return None


def merge(catalogue: dict, language: str) -> tuple[dict, list[str]]:
    """The catalogue with every fragment of one language, and what is wrong."""
    merged = json.loads(json.dumps(catalogue))
    errors: list[str] = []
    owner: dict[tuple[str, str], str] = {}
    for folder in folders():
        path = folder / "translations" / f"{language}.json"
        if not path.exists():
            if (folder / "translations").is_dir():
                errors.append(f"{folder.name}: no translations for {language}")
            continue
        for platform, entries in json.loads(path.read_text(encoding="utf-8")).items():
            for key, texts in entries.items():
                problem = key_problem(folder.name, key)
                if problem:
                    errors.append(f"{folder.name}: {key} {problem}")
                elif (platform, key) in owner:
                    errors.append(f"{folder.name}: {key} is already in {owner[platform, key]}")
                else:
                    owner[platform, key] = folder.name
                    merged["entity"].setdefault(platform, {})[key] = texts
    for platform, entries in catalogue["entity"].items():
        errors += [
            f"{language}: {key} is in the catalogue but in no fragment"
            for key in entries
            if key.startswith(PREFIX) and (platform, key) not in owner
        ]
    return merged, errors


def build(write: bool) -> list[str]:
    """Merge every language. Returns the problems; with `write` saves the result."""
    problems: list[str] = []
    for path in sorted(CATALOGUES.glob("*.json")):
        catalogue = json.loads(path.read_text(encoding="utf-8"))
        merged, errors = merge(catalogue, path.stem)
        problems += errors
        if merged == catalogue:
            continue
        if write and not errors:
            path.write_text(json.dumps(merged, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        elif not write:
            problems.append(f"{path.name} is not up to date - run scripts/build_translations.py")
    return problems


if __name__ == "__main__":
    found = build(write="--check" not in sys.argv[1:])
    for line in found:
        print(line, file=sys.stderr)
    sys.exit(1 if found else 0)
