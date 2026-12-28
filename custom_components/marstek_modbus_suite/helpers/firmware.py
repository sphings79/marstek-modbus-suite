"""Rules of single custom firmware registers, free of Home Assistant."""

from .custom_fw_info import normalize_version

# A tool build (flash dump) that carries none of the registers.
TOOL_BUILD = 9999


def serves_definition(build, rules: dict) -> bool:
    """Whether a build (register 20903) serves what has these rules.

    Only rules with `min_build` tell builds apart.
    """
    minimum = rules.get("min_build")
    if minimum is None:
        return True
    if build is None or build == TOOL_BUILD:
        return False
    return normalize_version(build) >= minimum


def in_zero_gap(value, definition: dict) -> bool:
    """Whether a value lies between 0 (off) and the smallest power accepted."""
    minimum = definition.get("zero_or_min")
    return minimum is not None and 0 < value < minimum


def switch_is_on(value, definition: dict) -> bool:
    """Whether a register value means the switch is on."""
    return value in definition.get("on_values", [definition.get("command_on")])


def bms_serves(definition: dict, data: dict, pack_count: int) -> bool:
    """Whether every installed pack runs a BMS that serves a definition.

    Only definitions with `min_bms` are told apart; as with the control
    firmware, a release (three digits) has its own floor. A pack whose version
    has not been read yet counts as not serving it.
    """
    minimum = definition.get("min_bms")
    if minimum is None:
        return True
    release = definition.get("min_bms_release")
    for index in range(1, pack_count + 1):
        version = data.get(f"battery_{index}_bms_version")
        if not isinstance(version, int):
            return False
        if release is not None and release <= version <= 999:
            continue
        if not minimum <= version <= 9998:
            return False
    return True


def write_storage(rules: dict, build) -> str | None:
    """Where a write ends up: "eeprom", "ram" or unknown.

    Only what a firmware analysis shows is marked. Something a build turns into
    a stored value needs the build (register 20903) to answer.
    """
    storage = rules.get("storage")
    minimum = rules.get("eeprom_from_build")
    if minimum is None:
        return storage
    if build is None:
        return None
    if build == TOOL_BUILD:
        return storage
    return "eeprom" if normalize_version(build) >= minimum else storage
