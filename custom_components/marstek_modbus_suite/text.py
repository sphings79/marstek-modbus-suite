"""Text entities: the meter address and the CT ID of the custom firmware."""

from homeassistant.components.text import TextEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.entity import EntityCategory
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN, MANUFACTURER, MODEL
from .coordinator import MarstekCoordinator
from .helpers.meter import CT_ID_PATTERN, IPV4_PATTERN, ct_id_words, ip_words

# How a value becomes register words, its pattern, its longest length, the
# order the words are written in and the error that names a bad value. The
# firmware takes the IP over with its first word and the CT ID with its last.
_KINDS = {
    "ipv4": (ip_words, IPV4_PATTERN, 15, (1, 0), "meter_invalid_ip"),
    "char": (ct_id_words, CT_ID_PATTERN, 12, (0, 1, 2, 3, 4, 5), "meter_invalid_ct_id"),
}


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    coordinator = hass.data[DOMAIN][entry.entry_id]
    async_add_entities(
        MarstekText(coordinator, definition) for definition in coordinator.TEXT_DEFINITIONS
    )


class MarstekText(CoordinatorEntity, TextEntity):
    """A value that spans several registers and is typed as text."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: MarstekCoordinator, definition: dict):
        super().__init__(coordinator)
        self._key = definition["key"]
        self.definition = definition
        self.coordinator._entity_types[self._key] = self.entity_type
        self._attr_unique_id = f"{coordinator.config_entry.entry_id}_{self._key}"
        self._attr_translation_key = self._key
        self._words, pattern, length, self._order, self._error = _KINDS[definition["data_type"]]
        self._attr_pattern = pattern
        self._attr_native_min = 0
        self._attr_native_max = length
        if "category" in definition:
            self._attr_entity_category = EntityCategory(definition["category"])
        if "icon" in definition:
            self._attr_icon = definition["icon"]

    @property
    def entity_type(self) -> str:
        return "text"

    @property
    def available(self) -> bool:
        return (
            self.coordinator.controls_available
            and self.coordinator.last_update_success
            and self.coordinator.definition_available(self.definition)
        )

    @property
    def native_value(self) -> str | None:
        data = self.coordinator.data
        return data.get(self._key) if data else None

    async def async_set_value(self, value: str) -> None:
        value = value.strip()
        try:
            words = self._words(value)
        except ValueError as err:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key=self._error
            ) from err
        await self.coordinator.async_write_words(self._key, words, self._order, value)

    @property
    def extra_state_attributes(self) -> dict:
        return self.coordinator.storage_attributes(self.definition)

    @property
    def device_info(self) -> dict:
        return {
            "identifiers": {(DOMAIN, self.coordinator.config_entry.entry_id)},
            "name": self.coordinator.config_entry.title,
            "manufacturer": MANUFACTURER,
            "model": MODEL,
            "entry_type": "service",
        }
