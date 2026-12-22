"""Hide the entities of battery packs that are not installed.

The register map of the Venus D and A describes every pack block the model can
carry, so a three-pack stack would show four (D: seven) rows of empty pack
entities. Register 32109 reports how many packs the BMS sees. After the first
poll cycle of a setup, the entities of the packs above that number are disabled
and the ones below it are enabled again - nothing is done during runtime, so a
pack that drops out for a minute does not make entities come and go.

Entities that were disabled before - by the user, or by default - are never
touched, and only entities this module disabled are enabled again.
"""

from __future__ import annotations

from collections.abc import Iterable

from homeassistant.helpers import entity_registry as er

from ..const import MAX_PACK_COUNT, PACK_REGISTER_BASE, PACK_REGISTER_STRIDE


def pack_index_of_register(register) -> int | None:
    """Return the one-based pack number a register belongs to, or None."""
    try:
        index = (int(register) - PACK_REGISTER_BASE) // PACK_REGISTER_STRIDE + 1
    except (TypeError, ValueError):
        return None
    if int(register) < PACK_REGISTER_BASE or not 1 <= index <= MAX_PACK_COUNT:
        return None
    return index


def pack_index_by_key(definitions: Iterable[dict]) -> dict[str, int]:
    """Map every entity key that belongs to exactly one pack to its pack number.

    A definition with its own register is a pack entity if the register lies in
    a pack block. A calculated one is, if it has dependencies and all of them
    are pack entities of the same pack (the cell voltage delta); one that mixes
    packs, such as an average, belongs to none and stays.
    """
    definitions = list(definitions)
    result: dict[str, int] = {}
    for definition in definitions:
        key = definition.get("key")
        # A definition built in code names its pack itself (the balancing
        # sensors read one bit of a mask and have no register of their own).
        index = definition.get("pack_index") or pack_index_of_register(
            definition.get("register")
        )
        if key and index is not None:
            result[key] = index
    for definition in definitions:
        key = definition.get("key")
        deps = (definition.get("dependency_keys") or {}).values()
        if not key or key in result or not deps:
            continue
        indexes = {result.get(dep) for dep in deps}
        if len(indexes) == 1 and None not in indexes:
            result[key] = indexes.pop()
    return result


def plan_pack_visibility(
    pack_keys: dict[str, int],
    pack_count: int,
    disabled_by: dict[str, object],
    hidden_by_us: set[str],
) -> tuple[set[str], set[str]]:
    """Return (keys to disable, keys to enable).

    `disabled_by` maps the keys that have a registry entry to their current
    disabled_by value, `hidden_by_us` holds the keys this module disabled
    earlier.
    """
    to_disable: set[str] = set()
    to_enable: set[str] = set()
    for key, index in pack_keys.items():
        if key not in disabled_by:
            continue
        if index > pack_count:
            if disabled_by[key] is None:
                to_disable.add(key)
        elif key in hidden_by_us and disabled_by[key] == er.RegistryEntryDisabler.INTEGRATION:
            to_enable.add(key)
    return to_disable, to_enable
