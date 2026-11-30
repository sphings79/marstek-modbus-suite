"""
Snapshot of the setup for the move to the domain `marstek_modbus_suite`.

4.0.0 changes the integration domain. The Marketplace does not update across a
domain change: the batteries have to be deleted, which also deletes their
entity and device registry entries. This module keeps a copy of everything
needed to recreate them in a store of its own, which survives that deletion.

The record of a battery is refreshed while its config entry exists and is kept
untouched once the entry is gone. Panel settings and charge forecast stores are
not copied: they stay on disk and the new domain reads them directly.
"""

from __future__ import annotations

import logging
from collections.abc import Mapping
from typing import Any

from homeassistant.config_entries import SIGNAL_CONFIG_ENTRY_CHANGED, ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.debounce import Debouncer
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)

# Deliberately not derived from DOMAIN: the new domain reads this very key.
STORAGE_KEY = "marstek_modbus_migration_snapshot"
STORAGE_VERSION = 1

# Registry changes arrive in bursts, one per entity while platforms are set up.
CAPTURE_COOLDOWN = 2.0

ISSUE_DOMAIN_MIGRATION = "domain_migration"
MIGRATION_URL = (
    "https://github.com/sphings79/marstek-modbus-suite/blob/main/docs/migration-4.0.md"
)


def _entity_record(entry_id: str, entity: er.RegistryEntry) -> dict[str, Any]:
    """Return what is needed to recreate one entity registry entry."""
    return {
        "entity_id": entity.entity_id,
        "platform_domain": entity.domain,
        # The part of the unique id that does not depend on the config entry.
        "unique_key": entity.unique_id.removeprefix(f"{entry_id}_"),
        "unique_id": entity.unique_id,
        "device_id": entity.device_id,
        "name": entity.name,
        "icon": entity.icon,
        "area_id": entity.area_id,
        "device_class": entity.device_class,
        "labels": sorted(entity.labels),
        "categories": dict(entity.categories),
        # Newer cores keep a marker object next to the strings; only the
        # aliases the user typed are worth carrying over.
        "aliases": sorted(a for a in entity.aliases if isinstance(a, str)),
        "disabled_by": entity.disabled_by,
        "hidden_by": entity.hidden_by,
        "options": {
            key: dict(value) if isinstance(value, Mapping) else value
            for key, value in entity.options.items()
        },
    }


def _device_record(device: dr.DeviceEntry) -> dict[str, Any]:
    """Return what is needed to restore the user's settings of one device."""
    return {
        # The panel settings refer to devices by this id.
        "id": device.id,
        "name_by_user": device.name_by_user,
        "area_id": device.area_id,
        "labels": sorted(device.labels),
        "disabled_by": device.disabled_by,
    }


@callback
def _entry_record(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any] | None:
    """Return the record of one battery, or None while it has no entities.

    An entry without entities is one that has not been set up in this run, for
    instance a disabled one that never was; it must not replace a fuller record.
    """
    entities = er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    if not entities:
        return None
    return {
        "title": entry.title,
        "data": dict(entry.data),
        "options": dict(entry.options),
        "unique_id": entry.unique_id,
        "disabled_by": entry.disabled_by,
        "devices": [_device_record(d) for d in sorted(devices, key=lambda d: d.id)],
        "entities": [
            _entity_record(entry.entry_id, e)
            for e in sorted(entities, key=lambda e: e.entity_id)
        ],
    }


class MigrationSnapshot:
    """Keep the stored snapshot in step with the registries."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Prepare the store; async_start loads it."""
        self.hass = hass
        self._store: Store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._entries: dict[str, dict[str, Any]] = {}
        self._debouncer = Debouncer(
            hass,
            _LOGGER,
            cooldown=CAPTURE_COOLDOWN,
            immediate=False,
            function=self.async_capture,
        )

    async def async_start(self) -> None:
        """Load the stored snapshot and start following changes."""
        stored = await self._store.async_load()
        if isinstance(stored, dict) and isinstance(stored.get("entries"), dict):
            self._entries = stored["entries"]

        for event_type in (
            er.EVENT_ENTITY_REGISTRY_UPDATED,
            dr.EVENT_DEVICE_REGISTRY_UPDATED,
        ):
            self.hass.bus.async_listen(event_type, self._async_registry_changed)
        async_dispatcher_connect(
            self.hass, SIGNAL_CONFIG_ENTRY_CHANGED, self._async_entry_changed
        )

    @callback
    def _async_registry_changed(self, _event: Any) -> None:
        """Schedule a capture after any registry change."""
        self.async_schedule_capture()

    @callback
    def _async_entry_changed(self, _change: Any, entry: ConfigEntry) -> None:
        """Schedule a capture after one of our entries changed."""
        if entry.domain == DOMAIN:
            self.async_schedule_capture()

    @callback
    def async_schedule_capture(self) -> None:
        """Capture once the current burst of changes is over."""
        self._debouncer.async_schedule_call()

    async def async_capture(self) -> None:
        """Refresh the records of all existing entries and save on change."""
        entries = dict(self._entries)
        existing = self.hass.config_entries.async_entries(DOMAIN)
        existing_ids = {entry.entry_id for entry in existing}

        for entry in existing:
            record = _entry_record(self.hass, entry)
            if record is None:
                continue
            # A battery that was deleted and set up again under the same name
            # supersedes its old record.
            for old_id, old in list(entries.items()):
                if old_id not in existing_ids and old.get("title") == entry.title:
                    del entries[old_id]
            previous = entries.get(entry.entry_id, {})
            captured_at = previous.get("captured_at")
            if {k: v for k, v in previous.items() if k != "captured_at"} != record:
                captured_at = dt_util.utcnow().isoformat()
            entries[entry.entry_id] = {**record, "captured_at": captured_at}

        if entries == self._entries:
            return
        self._entries = entries
        await self._store.async_save({"entries": entries})
        _LOGGER.debug("Migration snapshot saved for %d battery(ies)", len(entries))


@callback
def async_create_migration_issue(hass: HomeAssistant) -> None:
    """Tell the user in Repairs how the move to 4.0.0 works.

    Not persistent: the entry is gone together with this version of the code.
    """
    ir.async_create_issue(
        hass,
        DOMAIN,
        ISSUE_DOMAIN_MIGRATION,
        is_fixable=False,
        severity=ir.IssueSeverity.WARNING,
        translation_key=ISSUE_DOMAIN_MIGRATION,
        learn_more_url=MIGRATION_URL,
    )
