"""
Module for creating binary sensor entities for Marstek Venus battery devices.
Binary sensors read Modbus registers asynchronously via the coordinator.
All entities are registered through the coordinator to enable centralized polling.
"""

import logging
from datetime import timedelta

from homeassistant.config_entries import ConfigEntry
from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity import EntityCategory
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import dt as dt_util

from .coordinator import MarstekCoordinator
from .const import BALANCING_HOLD_SECONDS, BALANCING_MASK_KEY, DOMAIN, MANUFACTURER, MODEL

_LOGGER = logging.getLogger(__name__)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """
    Set up binary sensor entities when the config entry is loaded.

    This function retrieves the coordinator from hass.data,
    creates binary sensor entities based on BINARY_SENSOR_DEFINITIONS,
    and registers them with Home Assistant.

    Args:
        hass: Home Assistant instance.
        entry: Configuration entry.
        async_add_entities: Callback to add entities.
    """
    # Retrieve the coordinator instance from hass data and add entities
    coordinator = hass.data[DOMAIN][entry.entry_id]
    entities = [MarstekBinarySensor(coordinator, definition) for definition in coordinator.BINARY_SENSOR_DEFINITIONS]
    entities.extend(
        MarstekBalancingBinarySensor(coordinator, definition)
        for definition in getattr(coordinator, "BALANCING_BINARY_SENSOR_DEFINITIONS", [])
    )
    entities.append(MarstekConnectionBinarySensor(coordinator))
    async_add_entities(entities)


class MarstekBinarySensor(CoordinatorEntity, BinarySensorEntity):
    """
    Representation of a Modbus binary sensor entity for Marstek Venus.

    Sensor state is read asynchronously via
    the coordinator communicating with the Modbus device.
    """

    def __init__(self, coordinator: MarstekCoordinator, definition: dict):
        """
        Initialize the binary sensor entity.

        Args:
            coordinator: The data update coordinator instance.
            definition: Dictionary containing sensor configuration.
        """
        super().__init__(coordinator)

        # Store the key and definition
        self._key = definition["key"]
        self.definition = definition     

        # Assign the entity type to the coordinator mapping
        self.coordinator._entity_types[self._key] = self.entity_type

        # Set entity attributes from definition
        self._attr_unique_id = f"{coordinator.config_entry.entry_id}_{self.definition['key']}"
        self._attr_has_entity_name = True
        self._attr_translation_key = definition["key"]
        
        # Internal state variables
        self._state = None
        self._register = definition["register"]

        # set category if defined in the definition
        if "category" in self.definition:
            self._attr_entity_category = EntityCategory(self.definition.get("category"))

        # Set icon if defined in the button definition
        if "icon" in self.definition:
            self._attr_icon = self.definition.get("icon")

        # Optional: disable entity by default if specified in the definition
        if definition.get("enabled_by_default") is False:
            self._attr_entity_registry_enabled_default = False

    @property
    def entity_type(self) -> str:
        """
        Return the type of this entity for logging purposes.
        This allows the coordinator to show more descriptive messages.
        """
        return "binary_sensor"

    @property
    def available(self) -> bool:
        """
        Return True if the coordinator has successfully fetched data.

        A pause set to drop its readings takes these with it; the connection
        entity below keeps reporting either way.
        """
        return (
            self.coordinator.readings_available
            and self.coordinator.last_update_success
            and self.coordinator.definition_available(self.definition)
        )

    @property
    def is_on(self) -> bool | None:
        """
        Return True if binary sensor is on, False if off, None if unknown.
        State is obtained from the coordinator's shared data dictionary.
        """
        data = self.coordinator.data
        if data is None:
            return None
        return bool(data.get(self._key)) if self._key in data else None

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
            "entry_type": "service",
        }


class MarstekBalancingBinarySensor(CoordinatorEntity, BinarySensorEntity):
    """Cell balancing of one pack, or of any pack, read off register 20045.

    The mask flickers: the BMS drops it to 0 at the end of every round and a
    slave's bit can arrive some seconds late. So a pack counts as balancing for
    `BALANCING_HOLD_SECONDS` after its bit was last seen, and only a reading
    that is new counts as a sighting - the coordinator keeps the last value
    between polls and that must not extend the hold.
    """

    def __init__(self, coordinator: MarstekCoordinator, definition: dict):
        super().__init__(coordinator)
        self._key = definition["key"]
        self.definition = definition
        self._pack_index = definition.get("pack_index")
        self._bit = None if self._pack_index is None else 1 << (self._pack_index - 1)

        self.coordinator._entity_types[self._key] = "binary_sensor"
        # The mask is a sensor of its own; this only makes sure it is polled.
        self.coordinator._entity_types.setdefault(BALANCING_MASK_KEY, "sensor")
        self.coordinator._scales.setdefault(BALANCING_MASK_KEY, 1)

        self._attr_unique_id = f"{coordinator.config_entry.entry_id}_{self._key}"
        self._attr_has_entity_name = True
        self._attr_translation_key = self._key
        self._attr_entity_category = EntityCategory(definition["category"])
        self._attr_icon = definition["icon"]

        self._last_seen = None
        self._seen_stamp = None
        self._cancel_expiry = None

    def _mask(self) -> int | None:
        data = self.coordinator.data
        value = data.get(BALANCING_MASK_KEY) if isinstance(data, dict) else None
        try:
            return None if value is None else int(value)
        except (TypeError, ValueError):
            return None

    def _note_reading(self) -> None:
        """Record a new reading of the mask, if there is one since last time."""
        mask = self._mask()
        stamp = self.coordinator._last_update_times.get(BALANCING_MASK_KEY)
        if mask is None or stamp is None or stamp == self._seen_stamp:
            return
        self._seen_stamp = stamp
        if (mask & self._bit) if self._bit else mask:
            self._last_seen = stamp

    @property
    def available(self) -> bool:
        """Unavailable until the mask has been read, which an older control
        firmware (Modbus exception 2) never allows."""
        return (
            self.coordinator.readings_available
            and self.coordinator.last_update_success
            and self.coordinator.definition_available(self.definition)
            and self._mask() is not None
            and (
                self._pack_index is None
                or self._pack_index <= self.coordinator.active_pack_count
            )
        )

    @property
    def is_on(self) -> bool | None:
        if self._mask() is None:
            return None
        if self._last_seen is None:
            return False
        return dt_util.utcnow() - self._last_seen < timedelta(seconds=BALANCING_HOLD_SECONDS)

    def _handle_coordinator_update(self) -> None:
        self._note_reading()
        super()._handle_coordinator_update()
        # Nothing may come in to end the hold, so end it on time.
        if self._cancel_expiry is not None:
            self._cancel_expiry()
            self._cancel_expiry = None
        if self._last_seen is not None and self.is_on:
            remaining = BALANCING_HOLD_SECONDS - (dt_util.utcnow() - self._last_seen).total_seconds()
            self._cancel_expiry = async_call_later(
                self.hass, max(remaining, 0) + 0.2, self._expire
            )

    def _expire(self, _now) -> None:
        self._cancel_expiry = None
        self.async_write_ha_state()

    async def async_will_remove_from_hass(self) -> None:
        if self._cancel_expiry is not None:
            self._cancel_expiry()
            self._cancel_expiry = None
        await super().async_will_remove_from_hass()

    @property
    def device_info(self) -> dict:
        return {
            "identifiers": {(DOMAIN, self.coordinator.config_entry.entry_id)},
            "name": self.coordinator.config_entry.title,
            "manufacturer": MANUFACTURER,
            "model": MODEL,
            "entry_type": "service",
        }


class MarstekConnectionBinarySensor(CoordinatorEntity, BinarySensorEntity):
    """Diagnostic binary sensor exposing Modbus connection health."""

    def __init__(self, coordinator: MarstekCoordinator):
        """Initialize the Modbus connection binary sensor."""
        super().__init__(coordinator)
        self._attr_unique_id = f"{coordinator.config_entry.entry_id}_modbus_connection"
        self._attr_has_entity_name = True
        self._attr_translation_key = "modbus_connection"
        self._attr_entity_category = EntityCategory.DIAGNOSTIC
        self._attr_device_class = BinarySensorDeviceClass.CONNECTIVITY

    @property
    def available(self) -> bool:
        """Always expose the connection entity so health changes stay visible."""
        return True

    @property
    def is_on(self) -> bool:
        """Return True when the Modbus connection is currently healthy."""
        return self.coordinator.is_connection_healthy()

    @property
    def extra_state_attributes(self) -> dict:
        """Return diagnostic connection health attributes."""
        return self.coordinator.get_connection_health_attributes()

    @property
    def device_info(self) -> dict:
        """Return device information for Home Assistant's device registry."""
        return {
            "identifiers": {(DOMAIN, self.coordinator.config_entry.entry_id)},
            "name": self.coordinator.config_entry.title,
            "manufacturer": MANUFACTURER,
            "model": MODEL,
            "entry_type": "service",
        }