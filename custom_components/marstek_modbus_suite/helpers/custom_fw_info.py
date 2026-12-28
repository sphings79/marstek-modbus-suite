"""The identification block of a custom firmware, free of Home Assistant.

The layout is described in docs/custom-fw-interface.md.
"""

BLOCK_START = 20900
BLOCK_WORDS = 16
MAGIC = 0x4D43

# Register 20904.
MODEL_CODES = {"d": 1, "a": 2, "e v3": 3, "e v1/v2": 4}

MICRO_REGISTER = 30202
MPPT_REGISTER = 30205
BMS_REGISTER = 34010
BMS_STEP = 100


def decode_block(words) -> dict | None:
    """The block as fields, or None when the registers hold none."""
    if not words or len(words) < BLOCK_WORDS or words[0] != MAGIC:
        return None
    mask = 0
    for word in words[6:10]:
        mask = (mask << 16) | word
    return {
        "spec": words[1],
        "project": words[2],
        "build": words[3],
        "model": words[4],
        "stock_base": words[5],
        "features": [bit for bit in range(64) if mask >> bit & 1],
    }


def normalize_version(version: int) -> int:
    """Releases read three digits (702), development builds four (7025)."""
    return version * 10 if version <= 999 else version


def find_build(projects: dict, block: dict) -> tuple[dict | None, dict | None]:
    """The project of a block and the version set of its build, as far as listed."""
    project = projects.get(block["project"])
    if project is None:
        return None, None
    build = project.get("builds", {}).get(block["model"], {}).get(block["build"])
    return project, build


def check_versions(required: dict, installed: dict) -> list[dict]:
    """One row per part: installed versions, the minimum and whether it is met.

    `ok` is None for a part that could not be read, and True where any stock
    version will do.
    """
    rows = []
    for part in ("control", "micro", "bms", "mppt"):
        if part not in installed:
            continue
        versions = installed[part]
        if not isinstance(versions, list):
            versions = [versions]
        minimum = (required or {}).get(part)
        if not required:
            ok = None
        elif minimum is None:
            ok = True
        elif any(version is None for version in versions) or not versions:
            ok = None
        else:
            ok = all(
                normalize_version(v) >= normalize_version(minimum) for v in versions
            )
        rows.append(
            {"part": part, "installed": versions, "minimum": minimum, "ok": ok}
        )
    return rows
