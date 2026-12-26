"""
This module defines a SelectEntity for setting and reading the user work mode
and force mode of a Marstek Venus battery via Modbus within Home Assistant.
"""

import logging
from typing import Any

from homeassistant.components.select import SelectEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.entity import EntityCategory
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.helpers.device_registry import DeviceEntryType

from .const import (DOMAIN, MANUFACTURER, MODEL, POLLING_MODE_KEY,
                    POLLING_MODES)
from .coordinator import MarstekCoordinator
from .schedules import (DAY_BITS, OPTION_CUSTOM, OPTION_NONE,
                        async_write_slot, days_from_mask, option_from_mask,
                        parse_key)

_LOGGER = logging.getLogger(__name__)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """
    Set up select entities when the config entry is loaded.
    """
    coordinator: MarstekCoordinator = hass.data[DOMAIN][entry.entry_id]

    sel_defs = getattr(coordinator, "SELECT_DEFINITIONS", None)

    # Defensive normalisation: accept list (preferred) or mapping
    try:
        if isinstance(sel_defs, dict):
            # Mapping {key: def} -> List with set 'key'
            normalized: list[dict[str, Any]] = []
            for key, definition in sel_defs.items():
                d = dict(definition or {})
                d.setdefault("key", key)
                normalized.append(d)
            sel_defs = normalized
        elif isinstance(sel_defs, list):
            # Make sure that 'key' is present
            for d in sel_defs:
                if "key" not in d:
                    raise ValueError(f"Select definition ohne 'key': {d}")
        else:
            _LOGGER.error("SELECT_DEFINITIONS is empty or unknown Typ: %r", type(sel_defs))
            sel_defs = []
    except Exception as err:
        _LOGGER.exception("Error normalising SELECT_DEFINITIONS: %s", err)
        sel_defs = []

    entities: list[MarstekSelect] = []
    for definition in sel_defs:
        try:
            entities.append(MarstekSelect(coordinator, definition))
        except Exception as err:
            _LOGGER.exception("Error creating a select entity from %r: %s", definition, err)

    _LOGGER.debug(
        "Set up %d Select Entities: %s",
        len(entities),
        [getattr(e, "_key", "?") for e in entities],
    )

    if entities:
        # No update_before_add here: for a CoordinatorEntity it ends up in
        # coordinator.async_request_refresh(), whose debouncer runs immediately
        # and is awaited — a full poll of every register inside the platform
        # setup. The values arrive with the coordinator's first refresh anyway.
        async_add_entities(entities)

    # Added separately, and unconditionally: this one describes the integration
    # rather than the device, so it exists on every model and has to be there
    # even when no register was ever read.
    async_add_entities([MarstekPollingModeSelect(coordinator)])


class MarstekSelect(CoordinatorEntity, SelectEntity):
    """
    Representation of a Modbus select entity for Marstek Venus.

    Select state is read and write asynchronously via
    the coordinator communicating with the Modbus device.
    """

    def __init__(
        self, coordinator: MarstekCoordinator, definition: dict[str, Any]
    ) -> None:
        """
        Initialize the select entity.

        Args:
            coordinator: The MarstekCoordinator instance managing data updates.
            definition: A dictionary defining the select entity's properties.
        """
        super().__init__(coordinator)

        # Store the key and definition
        self._key = definition["key"]
        self.definition = definition

        # Defensive: Make sure the map exists in the coordinator
        if not hasattr(self.coordinator, "_entity_types") or self.coordinator._entity_types is None:
            self.coordinator._entity_types = {}
        # Assign the entity type to the coordinator mapping
        self.coordinator._entity_types[self._key] = self.entity_type

        # Set entity attributes from definition
        self._attr_unique_id = f"{coordinator.config_entry.entry_id}_{self._key}"
        self._attr_has_entity_name = True

        # Use key as translation_key for automatic translations
        self._attr_translation_key = definition["key"]

        # Internal state variables
        self._state = None
        self._register = definition["register"]

        # Set category if defined in the definition
        if "category" in self.definition:
            self._attr_entity_category = EntityCategory(self.definition.get("category"))

        # Set icon if defined in the definition
        if "icon" in self.definition:
            self._attr_icon = self.definition.get("icon")

        # Optional: disable entity by default if specified in the definition
        if definition.get("enabled_by_default") is False:
            self._attr_entity_registry_enabled_default = False

        # Force entity_id to use key regardless of language setting
        # This ensures English entity_ids while friendly_name follows user language
        self._attr_suggested_object_id = definition["key"]

        # A bit mask register (the schedule days) holds any combination of its
        # options. Single days keep their names; "none" and "custom" cover an
        # empty mask and a combination.
        self._bitmask = bool(definition.get("bitmask"))

        # You can rely on the property below, but pre-fill for HA caching behavior
        self._attr_options = self.options

    @property
    def entity_type(self) -> str:
        """
        Return the type of this entity for logging purposes.
        This allows the coordinator to show more descriptive messages.
        """
        return "select"

    @property
    def available(self) -> bool:
        """
        Return True if the coordinator has successfully fetched data.

        A paused entry offers no controls: writing would reopen the connection
        and wake the battery the pause was meant to leave alone.
        """
        return (
            self.coordinator.controls_available
            and self.coordinator.last_update_success
            and self.coordinator.definition_available(self.definition)
        )

    @property
    def options(self) -> list[str]:
        """
        Return a list of available options for selection.
        """
        if self._bitmask:
            return [OPTION_NONE, *DAY_BITS, OPTION_CUSTOM]
        options = list(self.definition.get("options", {}))
        # A mode the firmware reports but nobody can write is listed only while
        # it is active, so that the select can show it.
        applies, active = self.coordinator.source_option(self.definition)
        if applies and active is not None and active not in self.definition.get("options", {}):
            options.append(active)
        return options

    def _mask(self) -> int | None:
        """Return the register value of a bit mask select, or None."""
        data = self.coordinator.data
        value = data.get(self._key) if data is not None else None
        try:
            return int(value) & 0x7F if value is not None else None
        except (TypeError, ValueError):
            return None

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        """Expose the full set of days, which the state alone cannot show."""
        attributes = self.coordinator.storage_attributes(self.definition)
        if self._bitmask and (mask := self._mask()) is not None:
            attributes |= {"days_mask": mask, "days": days_from_mask(mask)}
        return attributes or None

    @property
    def current_option(self) -> str | None:
        """
        Return the currently selected option.

        The value is obtained from the coordinator's shared data dictionary.
        Maps the numeric register value back to the option string.
        """
        data = self.coordinator.data
        if data is None:
            return None

        applies, option = self.coordinator.source_option(self.definition)
        if applies:
            return option

        value = data.get(self._key)
        if value is None:
            return None

        if self._bitmask:
            mask = self._mask()
            return option_from_mask(mask) if mask is not None else None

        options_map = self.definition.get("options", {})
        # Reverse the mapping: {int_value: option_name}
        try:
            reversed_map = {int(v): k for k, v in options_map.items()}
            return reversed_map.get(int(value))
        except Exception:
            _LOGGER.debug("current_option: value=%r passt nicht zu options_map=%r", value, options_map)
            return None

    async def async_select_option(self, option: str) -> None:
        """
        Change the selected option by writing to the device register.
        """
        if self._bitmask:
            if option == OPTION_CUSTOM:
                raise ServiceValidationError(
                    "'custom' describes several days and cannot be selected; "
                    "set the days in the Marstek Modbus panel"
                )
            if option != OPTION_NONE and option not in DAY_BITS:
                _LOGGER.warning("Invalid option '%s' for %s", option, self._key)
                return
            slot = parse_key(self._key)
            if slot is None:
                _LOGGER.warning("%s is not a schedule day register", self._key)
                return
            await async_write_slot(
                self.coordinator, slot[0], {"days": DAY_BITS.get(option, 0)}
            )
            return

        options_map = self.definition.get("options", {})
        source = self.definition.get("state_source")
        if option not in options_map and source and option in source["options"].values():
            raise ServiceValidationError(
                f"'{option}' only shows what the battery is doing and cannot be selected"
            )
        if option not in options_map:
            _LOGGER.warning("Invalid option '%s' for %s", option, self._key)
            return

        value = options_map[option]

        keys = [self._key]
        if self.definition.get("state_source"):
            keys.append(self.definition["state_source"]["key"])
        with self.coordinator.undo_on_refusal(*keys):
            # Optimistically update the coordinator data so HA shows the new state immediately
            self.coordinator.data[self._key] = value
            if self.coordinator.source_option(self.definition)[0]:
                source = self.definition["state_source"]
                for raw, name in source["options"].items():
                    if name == option:
                        self.coordinator.data[source["key"]] = raw
            self.async_write_ha_state()

            # Write the new value to the register via the coordinator
            await self.coordinator.async_write_value(
                register=self._register,
                value=value,
                key=self._key,
                scale=self.definition.get("scale", 1),
                unit=self.definition.get("unit"),
                entity_type=self.entity_type,
            )

    @property
    def device_info(self) -> dict:
        """
        Return device information for Home Assistant's device registry.
        Includes identifiers, name, manufacturer, model, and entry type.
        """
        return {
            "identifiers": {(DOMAIN, self.coordinator.config_entry.entry_id)},
            "name": self.coordinator.config_entry.title,
            "manufacturer": MANUFACTURER,
            "model": MODEL,
            "entry_type": DeviceEntryType.SERVICE,
        }


class MarstekPollingModeSelect(SelectEntity):
    """Whether this entry polls its battery, and what happens while it does not.

    Deliberately not a CoordinatorEntity. Everything else here reports what a
    register said; this reports what the user asked for, and it has to keep
    working when there is nothing on the other end of the wire - otherwise a
    battery switched off for the winter could never be switched back on from
    Home Assistant.
    """

    _attr_has_entity_name = True
    _attr_translation_key = POLLING_MODE_KEY
    _attr_entity_category = EntityCategory.CONFIG
    _attr_icon = "mdi:sync"

    def __init__(self, coordinator: MarstekCoordinator) -> None:
        """Initialize the polling mode entity."""
        self.coordinator = coordinator
        self._attr_unique_id = (
            f"{coordinator.config_entry.entry_id}_{POLLING_MODE_KEY}"
        )
        self._attr_options = list(POLLING_MODES)

    @property
    def available(self) -> bool:
        """Always. It is the way back out of a pause."""
        return True

    @property
    def current_option(self) -> str:
        """Return the mode this entry is in."""
        return self.coordinator.polling_mode

    async def async_select_option(self, option: str) -> None:
        """Pause or resume polling, and remember the choice."""
        await self.coordinator.async_set_polling_mode(option)
        self.async_write_ha_state()

    @property
    def device_info(self) -> dict:
        """Return device information for Home Assistant's device registry."""
        return {
            "identifiers": {(DOMAIN, self.coordinator.config_entry.entry_id)},
            "name": self.coordinator.config_entry.title,
            "manufacturer": MANUFACTURER,
            "model": MODEL,
            "entry_type": DeviceEntryType.SERVICE,
        }
