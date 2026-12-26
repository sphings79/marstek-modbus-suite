"""Rules of single custom firmware registers, free of Home Assistant."""


def serves_definition(version, definition: dict) -> bool:
    """Whether the build in register 30200 serves a definition.

    Only definitions with `min_firmware` are told apart. Betas carry four digits
    (9022 is 902.2), releases three (903), so both floors are given. 9999 is a
    tool build without the registers.
    """
    minimum = definition.get("min_firmware")
    if minimum is None:
        return True
    if version is None:
        return False
    release = definition.get("min_release")
    if release is not None and release <= version <= 999:
        return True
    return minimum <= version <= 9998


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


def write_storage(definition: dict, version) -> str | None:
    """Where a write of this definition ends up: "eeprom", "ram" or unknown.

    Only what the firmware analysis shows is marked. A definition a custom build
    turns into a stored one needs the build (register 30200) to answer.
    """
    storage = definition.get("storage")
    minimum = definition.get("eeprom_from_firmware")
    if minimum is None:
        return storage
    if not isinstance(version, int):
        return None
    release = definition.get("eeprom_from_release")
    if release is not None and release <= version <= 999:
        return "eeprom"
    return "eeprom" if minimum <= version <= 9998 else storage
