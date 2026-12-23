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
