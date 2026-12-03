"""
Restore a battery from the snapshot written by 3.2.0 under the old domain.

4.0.0 changed the domain from `marstek_modbus`, which meant deleting every
battery and with it its registry entries. The config flow creates the new entry
from the snapshot and marks it; the first setup of that entry recreates the
registry entries before any platform does, so every entity comes up under its
old entity id from the first state on. Recorder history hangs on that id.
"""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.storage import Store
from homeassistant.util import slugify

from .const import DOMAIN, MANUFACTURER, MODEL
from .panel_settings import async_remap_devices

_LOGGER = logging.getLogger(__name__)

# Names the old version wrote under. Literals on purpose: they must not follow
# DOMAIN.
OLD_DOMAIN = "marstek_modbus"
SNAPSHOT_KEY = "marstek_modbus_migration_snapshot"
STORAGE_VERSION = 1

# Entry data key: the old entry id this entry still has to be restored from.
CONF_RESTORE_FROM = "restore_from"

# Whoever else disabled or hid something ("config_entry", "device") did so
# because of the old entry's own state, which does not carry over.
_KEPT_REASONS = ("user", "integration")


async def async_load_snapshot(hass: HomeAssistant) -> dict[str, dict[str, Any]]:
    """Return the records of the snapshot, keyed by old entry id."""
    stored = await Store(hass, STORAGE_VERSION, SNAPSHOT_KEY).async_load()
    if not isinstance(stored, dict) or not isinstance(stored.get("entries"), dict):
        return {}
    return stored["entries"]


async def async_restorable(hass: HomeAssistant) -> dict[str, dict[str, Any]]:
    """Return the records no battery of this domain has taken the name of."""
    taken = {
        slugify(entry.title or "")
        for entry in hass.config_entries.async_entries(DOMAIN)
    }
    return {
        entry_id: record
        for entry_id, record in (await async_load_snapshot(hass)).items()
        if slugify(record.get("title") or "") not in taken
    }


def _kept_reason(enum: type, value: str | None) -> Any:
    """Return the registry enum for a reason worth restoring, else None."""
    return enum(value) if value in _KEPT_REASONS else None


def _restore_device(
    hass: HomeAssistant, entry: ConfigEntry, record: dict[str, Any]
) -> dr.DeviceEntry:
    """Create the device of the battery with the user's settings."""
    registry = dr.async_get(hass)
    device = registry.async_get_or_create(
        config_entry_id=entry.entry_id,
        identifiers={(DOMAIN, entry.entry_id)},
        name=entry.title,
        manufacturer=MANUFACTURER,
        model=MODEL,
        entry_type=dr.DeviceEntryType.SERVICE,
    )
    changes: dict[str, Any] = {
        "name_by_user": record.get("name_by_user"),
        "labels": set(record.get("labels") or []),
    }
    if ar.async_get(hass).async_get_area(record.get("area_id") or ""):
        changes["area_id"] = record["area_id"]
    return registry.async_update_device(device.id, **changes) or device


def _restore_entity(
    hass: HomeAssistant,
    entry: ConfigEntry,
    device_id: str,
    record: dict[str, Any],
) -> bool:
    """Create one entity registry entry as the snapshot describes it.

    Returns False if the old entity id was no longer free.
    """
    registry = er.async_get(hass)
    domain = record["platform_domain"]
    wanted = record["entity_id"]
    created = registry.async_get_or_create(
        domain,
        DOMAIN,
        f"{entry.entry_id}_{record['unique_key']}",
        config_entry=entry,
        device_id=device_id,
        suggested_object_id=wanted.split(".", 1)[1],
        disabled_by=_kept_reason(er.RegistryEntryDisabler, record.get("disabled_by")),
        hidden_by=_kept_reason(er.RegistryEntryHider, record.get("hidden_by")),
    )

    changes: dict[str, Any] = {
        "name": record.get("name"),
        "icon": record.get("icon"),
        "device_class": record.get("device_class"),
        "labels": set(record.get("labels") or []),
        "categories": dict(record.get("categories") or {}),
    }
    if ar.async_get(hass).async_get_area(record.get("area_id") or ""):
        changes["area_id"] = record["area_id"]
    if aliases := record.get("aliases"):
        # Newer cores keep a list led by a marker for the computed name, older
        # ones a plain set.
        marker = getattr(er, "COMPUTED_NAME", None)
        changes["aliases"] = [marker, *aliases] if marker else set(aliases)
    registry.async_update_entity(created.entity_id, **changes)

    for options_domain, options in (record.get("options") or {}).items():
        registry.async_update_entity_options(created.entity_id, options_domain, options)

    if created.entity_id != wanted:
        _LOGGER.warning(
            "Restored %s as %s because the old entity id is taken",
            wanted,
            created.entity_id,
        )
        return False
    return True


async def _async_restore_forecast(
    hass: HomeAssistant, old_entry_id: str, entry: ConfigEntry
) -> None:
    """Copy what the charge forecast learned to the key of the new entry."""
    old: Store = Store(hass, STORAGE_VERSION, f"{OLD_DOMAIN}.charge_forecast.{old_entry_id}")
    if (learned := await old.async_load()) is None:
        return
    new: Store = Store(hass, STORAGE_VERSION, f"{DOMAIN}.charge_forecast.{entry.entry_id}")
    await new.async_save(learned)


async def async_restore_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Restore a marked entry and remove the mark. Safe to repeat.

    Raises:
        ValueError: if the snapshot no longer holds the record.
    """
    old_entry_id = entry.data.get(CONF_RESTORE_FROM)
    if not old_entry_id:
        return

    record = (await async_load_snapshot(hass)).get(old_entry_id)
    if record is None:
        raise ValueError(f"The snapshot has no record of entry {old_entry_id}")

    old_devices = record.get("devices") or [{}]
    device = _restore_device(hass, entry, old_devices[0])
    if old_device_id := old_devices[0].get("id"):
        await async_remap_devices(hass, {old_device_id: device.id})

    entities = record.get("entities") or []
    kept = sum(
        _restore_entity(hass, entry, device.id, entity) for entity in entities
    )
    await _async_restore_forecast(hass, old_entry_id, entry)

    data = dict(entry.data)
    del data[CONF_RESTORE_FROM]
    hass.config_entries.async_update_entry(entry, data=data)
    _LOGGER.info(
        "Restored %s from the snapshot: %d of %d entities under their old entity id",
        entry.title,
        kept,
        len(entities),
    )
