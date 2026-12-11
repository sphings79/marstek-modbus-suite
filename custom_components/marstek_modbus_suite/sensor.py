"""
Marstek Modbus Suite sensor entities.

All sensors now derive their values from the shared coordinator data.
No separate async_update needed; coordinator handles polling.
"""

import logging
from datetime import datetime, timedelta

from homeassistant.config_entries import ConfigEntry
from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity import Entity, EntityCategory
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import dt as dt_util

from . import charge_forecast
from .coordinator import MarstekCoordinator
from .const import DOMAIN, MANUFACTURER, MODEL, RS485_CONTROL_MODE_KEY

_LOGGER = logging.getLogger(__name__)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up all Marstek sensors from definitions."""
    coordinator = hass.data[DOMAIN][entry.entry_id]

    # Create sensor entities from coordinator-provided definitions
    entities = []
    sensor_groups = (
        (MarstekSensor, coordinator.SENSOR_DEFINITIONS),
        (MarstekEfficiencySensor, coordinator.EFFICIENCY_SENSOR_DEFINITIONS),
        (MarstekSolarPowerSensor, coordinator.SOLAR_POWER_SENSOR_DEFINITIONS),
        (MarstekVersionSensor, coordinator.VERSION_SENSOR_DEFINITIONS),
        (MarstekStoredEnergySensor, coordinator.STORED_ENERGY_SENSOR_DEFINITIONS),
        (MarstekBatteryCycleSensor, coordinator.CYCLE_SENSOR_DEFINITIONS),
        (MarstekRuntimeSensor, coordinator.RUNTIME_SENSOR_DEFINITIONS),
        (MarstekBatteryLifeSensor, coordinator.BATTERY_LIFE_SENSOR_DEFINITIONS),
        (MarstekEnergyWindowSensor, coordinator.ENERGY_WINDOW_SENSOR_DEFINITIONS),
        (MarstekBackupReserveSensor, coordinator.BACKUP_RESERVE_SENSOR_DEFINITIONS),
        (MarstekCellVoltageDeltaSensor, coordinator.CELL_VOLTAGE_DELTA_SENSOR_DEFINITIONS),
        (MarstekBitfieldTextSensor, coordinator.BITFIELD_TEXT_SENSOR_DEFINITIONS),
        (MarstekGridPowerSensor, coordinator.GRID_POWER_SENSOR_DEFINITIONS),
        (MarstekBmsBatteryPowerSensor, coordinator.BMS_POWER_SENSOR_DEFINITIONS),
        (MarstekDerivedSensor, getattr(coordinator, "BATTERY_POWER_SENSOR_DEFINITIONS", []) or []),
        (MarstekMirrorSensor, getattr(coordinator, "MIRROR_SENSOR_DEFINITIONS", []) or []),
        (MarstekDerivedSensor, getattr(coordinator, "PACK_AGGREGATE_SENSOR_DEFINITIONS", []) or []),
        # getattr: Die DEV-Sektionen sind optional. Fehlt ein Attribut (z. B. weil
        # eine aeltere Coordinator-Version geladen ist), soll das nicht die gesamte
        # Sensor-Plattform scheitern lassen.
    )
    for entity_cls, definitions in sensor_groups:
        entities.extend(entity_cls(coordinator, definition) for definition in definitions)

    # Only where the mirror map is loaded: the Venus D with the custom registers
    # switched on. It reads "stock" until the firmware is confirmed.
    if getattr(coordinator, "_mirror", None) is not None:
        entities.append(MarstekReadSourceSensor(coordinator))

    # Add all entities to Home Assistant
    async_add_entities(entities)


class MarstekSensor(CoordinatorEntity, SensorEntity):
    """Generic Modbus sensor reading from the coordinator."""

    def __init__(self, coordinator: MarstekCoordinator, definition: dict):
        super().__init__(coordinator)

        # Store the key and definition
        self._key = definition["key"]
        self.definition = definition     

        # Assign the entity type to the coordinator mapping
        self.coordinator._entity_types[self._key] = self.entity_type

        # Set entity attributes from definition
        self._attr_unique_id = f"{coordinator.config_entry.entry_id}_{self.definition['key']}"
        self._attr_has_entity_name = True
        # The name normally comes from the translations under the key. A
        # definition can name another translation entry: the key is the unique
        # id of existing entities and must not change, but one model may need a
        # different display name for it (the Venus A radiator temperatures).
        self._attr_translation_key = definition.get("translation_key") or definition["key"]

        # Set basic attributes from definition
        self._attr_native_unit_of_measurement = definition.get("unit")
        self._attr_device_class = definition.get("device_class")
        self._attr_state_class = definition.get("state_class")

        # Optional: entity category and icon
        if "category" in definition:
            self._attr_entity_category = EntityCategory(definition["category"])
        if "icon" in definition:
            self._attr_icon = definition["icon"]
        if definition.get("enabled_by_default") is False:
            self._attr_entity_registry_enabled_default = False

        # Optional states mapping for int → label conversion
        self.states = definition.get("states")

        # Optional bit texts for a bit mask register. The state stays the raw
        # number, so automations comparing against it keep working; the set
        # bits are decoded into attributes instead.
        raw_bits = definition.get("bit_descriptions") or {}
        self._bit_descriptions = {int(bit): str(text) for bit, text in raw_bits.items()}

    @property
    def entity_type(self) -> str:
        """
        Return the type of this entity for logging purposes.
        This allows the coordinator to show more descriptive messages.
        """
        return "sensor"

    @property
    def available(self) -> bool:
        """Return True if coordinator has valid data for this sensor."""
        # Consider the sensor available when coordinator has provided a value
        # for this key. This avoids sensors remaining 'unknown' when the
        # coordinator had transient update failures but still supplies data.
        #
        # A pause set to drop its readings overrides that: the value is still in
        # the coordinator, it just no longer stands for anything current.
        if not self.coordinator.readings_available:
            return False
        data = getattr(self.coordinator, "data", None)
        return isinstance(data, dict) and self._key in data

    def _scale(self, value):
        """Apply the EMS version special case, or scale/offset/precision, to a number.

        Anything that is not a number (text, list) is returned unchanged. Shared
        by `native_value` and the `raw_value` attribute, so both see the same
        number.
        """
        if isinstance(value, (int, float)):
            # Special-case: EMS version is encoded as an integer where
            # values with 4 digits encode a decimal in the last digit
            # (e.g. 1573 -> 157.3), while 3-digit values are whole numbers
            # (e.g. 158 -> 158). Handle that before applying generic scale.
            if self._key == "ems_version":
                try:
                    iv = int(value)
                except Exception:
                    iv = None

                if iv is not None:
                    if iv >= 1000:
                        # interpret last digit as decimal (tenths)
                        value = round(iv / 10.0, 1)
                    else:
                        value = int(iv)
                    # the ems_version branch skips the generic scaling below
                    if isinstance(value, float) and value.is_integer():
                        value = int(value)
                    # the states mapping is applied by native_value
                else:
                    # fall back to generic handling if conversion fails
                    pass
            else:
                # Apply scaling/offset and round according to precision.
                scale = self.definition.get("scale", 1)
                offset = self.definition.get("offset", 0)
                precision = int(self.definition.get("precision", 0) or 0)

                value = float(value) * scale + offset
                value = round(value, precision)

                # If the rounded value has no fractional component, return int
                # so Home Assistant does not render an unnecessary trailing .0.
                if isinstance(value, float) and value.is_integer():
                    value = int(value)
        return value

    @property
    def native_value(self):
        """Return the value from coordinator data with scaling and states applied."""
        if self._key not in self.coordinator.data:
            return None
        value = self.coordinator.data[self._key]

        # Special handling for schedule data type: the sensor state should
        # represent whether the schedule is enabled (boolean). The raw
        # register list is exposed in attributes under `raw` and all decoding
        # / interpretation is performed in `extra_state_attributes`.
        if self.definition.get("data_type") == "schedule":
            data = getattr(self.coordinator, "data", {}) or {}
            # Prefer decoded attrs if coordinator provided them, otherwise
            # attempt to decode from the raw register list.
            attrs = data.get(f"{self._key}_attrs") or {}
            enabled = None

            if isinstance(attrs, dict) and "enabled" in attrs:
                try:
                    enabled = bool(int(attrs.get("enabled") or 0))
                except Exception:
                    enabled = bool(attrs.get("enabled"))
            else:
                # Try to decode from raw registers stored at data[self._key]
                raw = data.get(self._key)
                if isinstance(raw, (list, tuple)) and len(raw) >= 5:
                    try:
                        enabled = bool(int(raw[4]))
                    except Exception:
                        enabled = bool(raw[4])

            # If we couldn't determine enabled state, return None (unknown)
            if enabled is None:
                return None

            return enabled

        # A clock kept as local time, counted in seconds since 1970: read the
        # calendar fields and place them in Home Assistant's time zone.
        if self.definition.get("local_epoch"):
            if not isinstance(value, int):
                return None
            local = datetime(1970, 1, 1) + timedelta(seconds=value)
            return local.replace(tzinfo=dt_util.DEFAULT_TIME_ZONE)

        value = self._scale(value)

        # Firmware version registers are numbers on the wire but versions to a
        # reader: 1509 is release 150.9. Formatting them here keeps the single
        # sensors consistent with the combined firmware_version string.
        if self.definition.get("version_format") and isinstance(value, (int, float)):
            return _format_version_part(value)

        if self.states and value in self.states:
            return self.states[value]

        return value


    @property
    def suggested_display_precision(self) -> int | None:
        """Suggest display precision based on definition, but only if not a string or mapped state."""
        if self.states or self.definition.get("version_format"):
            return None
        return self.definition.get("precision")

    @property
    def suggested_display_unit(self) -> str | None:
        """Suggest display unit based on definition, but only if not a string or mapped state."""
        if self.states:
            return None
        return self.definition.get("unit")

    @property
    def device_info(self) -> dict:
        return {
            "identifiers": {(DOMAIN, self.coordinator.config_entry.entry_id)},
            "name": self.coordinator.config_entry.title,
            "manufacturer": MANUFACTURER,
            "model": MODEL,
            "entry_type": "service",
        }

    @property
    def extra_state_attributes(self) -> dict:
        """Return attributes for packed schedule sensors from coordinator data.

        A definition with `bit_descriptions` gets the set bits of its raw word
        decoded instead, the same attributes the bit text sensors carry.
        """
        data = self.coordinator.data or {}
        if self._bit_descriptions:
            raw = data.get(self._key)
            bits = MarstekBitfieldTextSensor._active_bits(raw)
            return {
                "active_bits": bits,
                "active_faults": [
                    self._bit_descriptions.get(bit, f"unknown bit {bit}") for bit in bits
                ],
            }
        if self.states:
            # A sensor that maps register values to texts keeps the text as its
            # state; the number it was mapped from goes into an attribute, so
            # automations and the panel need not match on the text. Left out
            # while there is no number (no data yet, or a non-numeric value).
            raw = self._scale(data.get(self._key))
            if isinstance(raw, (int, float)) and not isinstance(raw, bool):
                return {"raw_value": raw}
            return {}
        attrs = data.get(f"{self._key}_attrs") or {}

        # For schedule types, enrich attributes with human-readable fields.
        # If `_attrs` is not present but the coordinator stored the raw
        # 5-register list in `data[key]`, decode that here so we don't
        # duplicate decoding in the coordinator.
        if self.definition.get("data_type") == "schedule":
            if not isinstance(attrs, dict) or not attrs:
                raw = data.get(self._key)
                if isinstance(raw, (list, tuple)) and len(raw) >= 5:
                    try:
                        attrs = {
                            "days": int(raw[0]),
                            "start": int(raw[1]),
                            "end": int(raw[2]),
                            "mode": int(raw[3]) - 0x10000 if int(raw[3]) >= 0x8000 else int(raw[3]),
                            "enabled": int(raw[4]),
                        }
                    except Exception:
                        attrs = {}

            if isinstance(attrs, dict) and attrs:
                def _fmt_time(t):
                    try:
                        t = int(t)
                        # Heuristic: device encodes times as HHMM (e.g. 200 -> 02:00,
                        # 610 -> 06:10) when the low two digits are < 60 and the
                        # value is within 0..2359. Otherwise treat value as
                        # minutes-since-midnight.
                        if 0 <= t <= 2359 and (t % 100) < 60:
                            hh = t // 100
                            mm = t % 100
                        else:
                            hh = t // 60
                            mm = t % 60
                        return f"{hh:02d}:{mm:02d}"
                    except Exception:
                        return t

                # Debug logging for raw schedule data from coordinator
                _LOGGER.warning(
                    "Raw schedule data for %s: value=%s attrs=%s",
                    self._key,
                    data.get(self._key),
                    attrs,
                )

                days = attrs.get("days")
                try:
                    dmask = int(days) if days is not None else 0
                except Exception:
                    dmask = 0
                # Bits are encoded with Monday at bit 0 (device ordering), but
                # display should start with Sunday. Compute set using Monday-first
                # mapping, then reorder to Sunday-first for presentation.
                weekday_names_mon = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
                selected_mon = [weekday_names_mon[i] for i in range(7) if (dmask >> i) & 1]
                display_order = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
                selected = [d for d in display_order if d in selected_mon]

                # Build a minimal enriched dict — do not duplicate raw fields.
                enriched = {}
                enriched["days_list"] = selected
                enriched["start_time"] = _fmt_time(attrs.get("start"))
                enriched["end_time"] = _fmt_time(attrs.get("end"))

                # Interpret mode into a human-friendly type and a separate watt attribute.
                # NOTE: device uses signed mode where -1 == self consumption and
                # signed values represent magnitude. Empirically the device
                # uses negative -> charge and positive -> discharge (inverse
                # of earlier assumption), so map accordingly.
                mode_raw = attrs.get("mode")
                mode = None
                power = None
                try:
                    if mode_raw is None:
                        mode = None
                    else:
                        m = int(mode_raw)
                        if m == -1:
                            mode = "self consumption"
                        elif m < 0:
                            mode = "charge"
                            power = abs(m)
                        else:
                            mode = "discharge"
                            power = m
                except Exception:
                    mode = None
                    power = None

                enriched["mode"] = mode
                enriched["power"] = power
                enriched["enabled"] = bool(attrs.get("enabled"))
                return enriched

        return attrs or {}


class MarstekCalculatedSensor(CoordinatorEntity, SensorEntity):
    """
    Base class for calculated sensors that depend on multiple coordinator keys.

    Handles registration of dependency keys and provides update handling.
    """

    def __init__(self, coordinator: MarstekCoordinator, definition: dict):
        """Initialize the calculated sensor and register dependencies."""
        super().__init__(coordinator)

        # Store the key and definition
        self._key = definition["key"]
        self.definition = definition

        # Which dependencies were missing the last time this sensor was
        # calculated. Used to report a given gap once instead of on every
        # coordinator update - see _calculate().
        self._last_missing: tuple[str, ...] | None = None

        # Assign the entity type to the coordinator mapping
        self.coordinator._entity_types[self._key] = self.entity_type

        # Set entity attributes from definition
        self._attr_unique_id = f"{coordinator.config_entry.entry_id}_{self.definition['key']}"
        self._attr_has_entity_name = True
        # The name normally comes from the translations under the key. A
        # definition can name another translation entry: the key is the unique
        # id of existing entities and must not change, but one model may need a
        # different display name for it (the Venus A radiator temperatures).
        self._attr_translation_key = definition.get("translation_key") or definition["key"]

        # Set basic attributes from definition
        self._attr_native_unit_of_measurement = definition.get("unit")
        self._attr_device_class = definition.get("device_class")
        self._attr_state_class = definition.get("state_class")

        # Display precision. MarstekSensor exposes this through a property, but
        # the calculated sensors never read the key their definitions already
        # carry - so a cell voltage delta of 0.0 rendered as "0" instead of
        # "0.000", which reads like a missing value rather than a perfectly
        # balanced pack.
        precision = definition.get("precision")
        if precision is not None:
            self._attr_suggested_display_precision = precision

        # Optional: entity category and icon
        if "category" in definition:
            self._attr_entity_category = EntityCategory(definition["category"])
        if "icon" in definition:
            self._attr_icon = definition["icon"]
        if definition.get("enabled_by_default") is False:
            self._attr_entity_registry_enabled_default = False

        # Register dependency keys in coordinator and set scales
        for alias, dep_key in self.get_dependency_keys().items():
            if not dep_key:
                continue

            self.coordinator._entity_types[dep_key] = "sensor"

            # Combine all definitions for iteration using coordinator-provided lists
            if not hasattr(self, "_all_definitions"):
                self._all_definitions = (
                    self.coordinator.SENSOR_DEFINITIONS + self.coordinator.BINARY_SENSOR_DEFINITIONS
                )
            all_definitions = self._all_definitions

            # Get scale from all definitions or fallback to current sensor dependency_defs
            scale = next((d.get("scale", 1) for d in all_definitions if d.get("key") == dep_key), None)
            scale = scale or self.definition.get("dependency_defs", {}).get(alias, 1)

            self.coordinator._scales[dep_key] = scale

    def get_dependency_keys(self):
        """Return the keys this sensor depends on."""
        return self.definition.get("dependency_keys", {})

    @property
    def entity_type(self) -> str:
        """
        Return the type of this entity for logging purposes.
        This allows the coordinator to show more descriptive messages.
        """
        return "sensor"

    @property
    def device_info(self) -> dict:
        """Return device info so sensor is linked to the integration/device."""
        return {
            "identifiers": {(DOMAIN, self.coordinator.config_entry.entry_id)},
            "name": self.coordinator.config_entry.title,
            "manufacturer": MANUFACTURER,
            "model": MODEL,
            "entry_type": "service",
        }

    def _handle_coordinator_update(self) -> None:
        """
        Handle coordinator update by recalculating the sensor value.

        Calls the subclass's calculate_value method and updates state.
        """
        if not getattr(self.coordinator, "last_update_success", False):
            self._attr_native_value = None
            self.async_write_ha_state()
            return

        # Only part of the first poll cycle is in: wait for the rest instead of
        # calculating from half the inputs or reporting the other half missing.
        if getattr(self.coordinator, "partial_update", False):
            return

        data = self.coordinator.data if isinstance(self.coordinator.data, dict) else {}

        self._calculate(data)
        self.async_write_ha_state()

    def optional_dependencies(self) -> set:
        """Aliases whose absence must not stop the calculation.

        Pack registers on a stack with fewer packs are what this is for. A map
        describes every block its model can carry (seven on the Venus D, six on
        the Venus A), and a three-pack device answers for three. The map assumes an absent pack
        replies with zeros, which holds only while every block is polled: with
        `pack_count` pinned, the missing blocks are never asked for, so their
        value arrives as None rather than zero and a calculation that demands
        every block never runs at all. Measured on a three-pack Venus A, where
        `battery_cycle_count` and `battery_power_bms` each refused on every
        one of 99 cycles in eleven minutes.
        """
        return set()

    def _calculate(self, data: dict) -> None:
        """
        Centralized method to check dependencies, log missing values,
        calculate value, and update native_value attribute.
        """
        dependency_keys = self.get_dependency_keys()
        optional = self.optional_dependencies()
        dep_values = {}
        missing = []

        # dependency_keys is a dict alias -> actual key
        for alias, actual_key in dependency_keys.items():
            val = data.get(actual_key)
            scale = self.coordinator._scales.get(actual_key, 1)
            if val is None:
                if alias not in optional:
                    missing.append(alias)
            else:
                dep_values[alias] = float(val) * scale

        if missing:
            # A dependency that is permanently absent - a pack register on a
            # device with fewer packs, say - would otherwise log on every
            # coordinator update. On a 3-pack device that was ~11k lines a day
            # from battery_power_bms alone, which buries the log without saying
            # anything new after the first line. Report each distinct gap once
            # at warning level, then keep it at debug until it changes.
            missing_now = tuple(missing)
            log = _LOGGER.debug if self._last_missing == missing_now else _LOGGER.warning
            self._last_missing = missing_now
            log(
                "%s missing required value(s): %s. Current data: %s. Cannot calculate value.",
                self._key, ", ".join(missing), {k: data.get(v) for k, v in dependency_keys.items()},
            )
            self._attr_native_value = None
            return

        if self._last_missing is not None:
            _LOGGER.info("%s recovered, all required values present", self._key)
            self._last_missing = None

        try:
            value = self.calculate_value(dep_values)
            _LOGGER.debug(
                "Calculated value for %s: %s (input values: %s)",
                self._key,
                value,
                dep_values
            )
            self._attr_native_value = value
        except Exception as ex:
            _LOGGER.warning(
                "Error calculating value for sensor %s: %s", self._key, ex
            )
            self._attr_native_value = None

    def calculate_value(self, dep_values: dict):
        """
        Calculate the sensor value from scaled dependency values.

        Must be implemented by subclasses.
        """
        raise NotImplementedError


class MarstekSolarPowerSensor(MarstekCalculatedSensor):
    """Calculate total solar generation by summing all configured dependency values."""

    def calculate_value(self, dep_values: dict):
        aliases = list(self.get_dependency_keys().keys())
        values = [dep_values.get(alias) for alias in aliases]
        if any(value is None for value in values):
            return None

        total = round(sum(float(value) for value in values), 2)
        self._attr_native_value = total
        return total


class MarstekMirrorSensor(MarstekCalculatedSensor):
    """An old key kept alive, reporting the value of the one that replaced it.

    Renaming a register key changes the entity's unique id, and Home Assistant
    treats that as a different entity: the old one is dropped from every Energy
    dashboard, template and automation that named it, and its statistics stop.
    A mirror under the old key keeps the unique id, so none of that happens -
    the entity, its id and its history carry on, reporting the same register
    through its new name.
    """

    def calculate_value(self, dep_values: dict):
        value = dep_values.get("value")
        if value is None:
            return None
        self._attr_native_value = value
        return value


class MarstekDerivedSensor(MarstekCalculatedSensor):
    """A value the coordinator worked out and left beside the register readings.

    Normally a calculated sensor does its own arithmetic here. These cannot,
    because other sensors depend on them: a calculated sensor reads its inputs
    out of the coordinator's data, which holds register readings, so one
    calculated value cannot be built on another. `battery_power` has both
    runtimes hanging off it and `battery_cycle_count` has the two life
    estimates, so the coordinator works them out as the readings land and this
    only reports the result - one sum rather than two that could drift apart.

    What each one means is documented where it is computed, in
    `_derive_battery_power` and `_derive_pack_averages`.
    """

    def optional_dependencies(self) -> set:
        """All of them, because this sensor does not read any of them.

        The dependencies are declared so the coordinator polls the registers
        the derivation needs; the derivation then decides for itself what to do
        with a value that is absent - `_derive_pack_averages` averages the
        packs that answered, `_derive_battery_power` counts a missing string as
        zero. Checking them again here only turns a case both already handle
        into a blank sensor.
        """
        return set(self.get_dependency_keys())

    def calculate_value(self, dep_values: dict):
        value = self.coordinator.data.get(self._key)
        if value is None:
            return None
        self._attr_native_value = value
        return value


class MarstekCellVoltageDeltaSensor(MarstekCalculatedSensor):
    """
    Spread between the highest and lowest cell voltage of one battery pack.

    Both dependencies come from the pack's own registers (34005/34006 plus
    0x100 per pack), so the value is per pack and never mixes packs. A rising
    delta is the usual early sign of a weakening cell.
    """

    def calculate_value(self, dep_values: dict):
        """Return max - min in volts, or None if either side is missing."""
        max_voltage = dep_values.get("max")
        min_voltage = dep_values.get("min")
        if max_voltage is None or min_voltage is None:
            return None

        delta = round(float(max_voltage) - float(min_voltage), 3)
        if delta < 0:
            # The two registers are read in separate transactions, so a sample
            # taken across a BMS update can invert them. Report nothing rather
            # than a negative spread.
            _LOGGER.debug(
                "Negative cell voltage delta for %s (max=%s, min=%s), skipping",
                self._key, max_voltage, min_voltage,
            )
            return None

        self._attr_native_value = delta
        return delta


class MarstekBitfieldTextSensor(MarstekCalculatedSensor):
    """
    Plain-text companion to a numeric bitfield sensor.

    Reads the same word through a dependency key and renders the bits that are
    set, so the numeric sensor keeps reporting a number and automations that
    compare against it are unaffected.
    """

    def __init__(self, coordinator, definition):
        super().__init__(coordinator, definition)
        raw_bits = definition.get("bit_descriptions") or {}
        self._bit_descriptions = {int(bit): str(text) for bit, text in raw_bits.items()}

    @staticmethod
    def _active_bits(value) -> list[int]:
        """Return the indices of the bits set in value, lowest first."""
        try:
            raw = int(value)
        except (TypeError, ValueError):
            return []
        if raw <= 0:
            return []
        return [bit for bit in range(raw.bit_length()) if raw >> bit & 1]

    def calculate_value(self, dep_values: dict):
        """Render the source word as "<raw> - <text>, <text>"."""
        source = dep_values.get("source")
        if source is None:
            return None
        try:
            raw = int(source)
        except (TypeError, ValueError):
            return None

        bits = self._active_bits(raw)
        if not bits:
            value = f"{raw} - OK"
        else:
            value = f"{raw} - " + ", ".join(
                self._bit_descriptions.get(bit, f"unknown bit {bit}") for bit in bits
            )

        self._attr_native_value = value
        return value

    @property
    def extra_state_attributes(self) -> dict:
        """Expose the raw word and the decoded bits for automations."""
        data = self.coordinator.data or {}
        source_key = self.get_dependency_keys().get("source")
        raw = data.get(source_key)
        bits = self._active_bits(raw)
        return {
            "raw_value": raw,
            "active_bits": bits,
            "active_faults": [
                self._bit_descriptions.get(bit, f"unknown bit {bit}") for bit in bits
            ],
            "undecoded_bits": [bit for bit in bits if bit not in self._bit_descriptions],
        }


class MarstekGridPowerSensor(MarstekCalculatedSensor):
    """
    Power at the grid connection point, reproducing what the device itself computes.

    The firmware builds this value for its Bluetooth payload but exposes no register
    for it, so it is rebuilt here from the registers the formula reads. Positive means
    export to the grid, negative means import.

    Decompiled from the BLE payload builder (FUN_0800b024, offset 0x90):

        if grid_sample_power == 0:
            base = off_grid_power if inverter_state == 4 else 0
        else:
            base = grid_sample_power
        grid_power = base - off_grid_power

    The distinction matters in bypass, where the backup output is fed straight from the
    grid: the inverter's own grid sample reads zero there, so the backup load is what
    the grid is actually carrying.
    """

    #: Inverter state 4 = Backup Mode, the only state where a zero grid sample still
    #: means the grid is carrying the backup load.
    _BACKUP_MODE = 4

    def calculate_value(self, dep_values: dict):
        grid = dep_values.get("grid")
        offgrid = dep_values.get("offgrid")
        state = dep_values.get("state")
        if grid is None or offgrid is None or state is None:
            return None

        grid = int(grid)
        offgrid = int(offgrid)

        if grid == 0:
            base = offgrid if int(state) == self._BACKUP_MODE else 0
        else:
            base = grid

        value = base - offgrid
        self._attr_native_value = value
        return value


class MarstekBmsBatteryPowerSensor(MarstekCalculatedSensor):
    """
    Battery power as the BMS sees it: pack voltage times pack current.

    This is the second value the firmware computes for its Bluetooth payload
    (FUN_0800b024, offset 0x8C) without exposing a register for it. VenusControl
    shows it as "Battery Power".

    It is deliberately not the same as `battery_power` (30001), which is the
    inverter's own measurement. Under load the two agree closely; at idle they
    differ by the device's own consumption, which only one side sees. Having both
    makes that difference visible.

    The device discharges one pack at a time, so the current is the sum over all
    packs — the inactive ones contribute zero. Summing rather than following
    `bms_active_pack_index` also stays correct if a firmware ever drives several
    packs at once.

    The firmware reads the current from the BMS aggregate at `0x20014F90`, which
    Modbus exposes as 32101. That register is not usable: `Read_Serializer`
    sign-extends the i16 into an unsigned word before applying its divide-by-ten
    scale, so negative currents come back corrupted (-122 arrives as 39309). The
    per-pack current registers carry no scale code and are unaffected.
    """

    def optional_dependencies(self) -> set:
        """Every pack but not the voltage: a stack may be shorter than the map."""
        return {alias for alias in self.get_dependency_keys() if alias != "voltage"}

    def calculate_value(self, dep_values: dict):
        voltage = dep_values.get("voltage")
        if voltage is None:
            return None

        # Packs the device does not have contribute nothing, so they are left
        # out rather than blanking the sum - a three-pack stack reports the
        # current of its three. Refusing unless every pack of the map answered is
        # what kept this sensor empty on every device with fewer packs.
        currents = [
            float(dep_values[alias])
            for alias in self.get_dependency_keys()
            if alias != "voltage" and dep_values.get(alias) is not None
        ]
        if not currents:
            return None

        power = round(float(voltage) * sum(currents))
        self._attr_native_value = power
        return power


class MarstekStoredEnergySensor(MarstekCalculatedSensor):
    """
    Sensor calculating stored battery energy (kWh).

    Uses SOC (%) and battery total energy (kWh) from coordinator data.
    """
    def calculate_value(self, dep_values: dict):
        """Calculate stored energy based on SOC and capacity dynamically."""
        soc = dep_values.get("soc")
        capacity = dep_values.get("capacity")
        stored_energy = round((soc / 100) * capacity, 2)
        self._attr_native_value = stored_energy
        return stored_energy


class MarstekEfficiencySensor(MarstekCalculatedSensor):
    """
    Calculate either Round Trip Efficiency (RTE) or Actual Conversion Efficiency.

    Mode is determined by 'mode' in the sensor definition:
    - "round_trip": uses charge / discharge energy
    - "conversion": uses battery_power / ac_power
    """
    def calculate_value(self, dep_values: dict):
        mode = self.definition.get("mode", "round_trip")
        if mode == "round_trip":
            charge = dep_values.get("charge")
            discharge = dep_values.get("discharge")
            if charge in (None, 0):
                return None
            efficiency = (discharge / charge) * 100

        elif mode == "conversion":
            battery_power = dep_values.get("battery_power")
            ac_power = dep_values.get("ac_power")
            if battery_power is None or ac_power is None:
                return None
            if battery_power > 0:
                if ac_power == 0:
                    return None
                efficiency = abs(battery_power) / abs(ac_power) * 100
            else:
                if battery_power == 0:
                    return None
                efficiency = abs(ac_power) / abs(battery_power) * 100

        else:
            _LOGGER.warning("%s unknown efficiency mode '%s'", self._key, mode)
            return None

        efficiency_rounded = round(min(efficiency, 100.0), 1)
        self._attr_native_value = efficiency_rounded
        return efficiency_rounded


class MarstekBatteryCycleSensor(MarstekCalculatedSensor):
    """Calculate estimated battery cycles from discharge energy and capacity."""

    # Below this, the capacity register is not reporting a capacity. It holds
    # whole watt hours - 5120 for one pack - and the smallest Marstek pack is
    # well over a kilowatt hour, so a tenth of one can only be the register
    # before the BMS has filled it in. Guarding only against zero is not enough:
    # a capacity of a few watt hours turns a few hundred kilowatt hours of
    # discharge into a cycle count in the tens of thousands, and because this
    # sensor is total_increasing that reading would sit in the long-term
    # statistics as a high-water mark that nothing brings back down.
    MIN_PLAUSIBLE_CAPACITY = 0.1

    def calculate_value(self, dep_values: dict):
        discharge = dep_values.get("discharge")
        capacity = dep_values.get("capacity")
        if discharge is None or capacity is None:
            return None

        try:
            discharge = float(discharge)
            capacity = float(capacity)
        except (TypeError, ValueError):
            return None

        if capacity < self.MIN_PLAUSIBLE_CAPACITY:
            _LOGGER.debug(
                "Skipping %s: capacity is %s kWh, which is not a pack size",
                self._key,
                capacity,
            )
            return None

        cycles = round(discharge / capacity, 2)
        self._attr_native_value = cycles
        return cycles


class MarstekWindowSensor(MarstekCalculatedSensor):
    """
    Base for sensors that measure against the usable state of charge window.

    The floor is a configured percentage: Venus A, D and E v3 do not expose
    discharging_cutoff_capacity, so what the user set in the Marstek app cannot
    be read back over Modbus. The ceiling does have a register, charge_to_soc,
    but a device that is not using it reports a value outside its own range
    (13-100, 10-100 on the Venus E v1/v2) - a Venus D driven by an external controller reads a literal 0.
    """

    def _floor(self) -> float:
        """Lower end of the window, in percent."""
        return float(getattr(self.coordinator, "discharge_floor", 0.0))

    def _ceiling(self, soc: float) -> float:
        """Upper end of the window, in percent, falling back to a full pack.

        charge_to_soc is a command register, not a stored limit: the device
        reads back its minimum (13) or a stale target once a run is over. A
        reading below the current state of charge cannot be a target still to
        be reached, so it counts as none and the window ends at 100. Anything
        outside 10 to 100 (a literal 0 under external control) does too. The
        number entity charge_to_soc enforces 13 to 100 on the Venus D, A and
        E v3 and 10 to 100 on the E v1/v2; this reader does not tell the
        models apart.
        """
        data = self.coordinator.data if isinstance(self.coordinator.data, dict) else {}
        try:
            ceiling = float(data.get("charge_to_soc"))
        except (TypeError, ValueError):
            return 100.0
        return ceiling if max(10.0, soc) <= ceiling <= 100.0 else 100.0


class MarstekRuntimeSensor(MarstekWindowSensor):
    """
    Hours until the battery reaches the end of its usable window.

    Mode is determined by 'mode' in the sensor definition:
    - "to_empty": time down to the configured floor at the current power,
      counts while discharging
    - "to_full":  time up to the charge ceiling, counts while charging. Where
      the device reports its packs, this follows the BMS charge sequence and
      its taper above 90 % (charge_forecast.py); otherwise it is the missing
      energy over the current power.

    Idle, or flow in the other direction, yields 0 rather than None. The value
    is a countdown; an unknown state would read as a broken sensor on a
    dashboard instead of "not counting down right now".
    """

    # Below this many watts the battery counts as idle. A Venus D draws around
    # 18 W doing nothing, and dividing the pack by that yields several hundred
    # hours - arithmetically correct and completely useless.
    IDLE_POWER_W = 30

    # Past this point the number stops being a forecast. Report the ceiling
    # instead of a figure that invites false precision.
    MAX_HOURS = 48

    REQUIRED = ("soc", "capacity", "power")
    PACK_ALIASES = tuple(f"pack{i}" for i in range(1, 8))

    # force_mode 42010 = 1 is a forced charge, whose power is set_charge_power.
    FORCE_MODE_CHARGE = 1

    # Below this AC power the ratio of battery to AC power is mostly the
    # device's own consumption and says nothing about conversion losses.
    MIN_EFFICIENCY_SAMPLE_W = 300

    STORAGE_VERSION = 1

    def __init__(self, coordinator, definition):
        super().__init__(coordinator, definition)
        self._forecasting = definition.get("mode") == "to_full"
        self._learner = charge_forecast.BandLearner()
        self._tracker = charge_forecast.BandEnergyTracker()
        self._last_free_w: float | None = None
        self._efficiency = charge_forecast.DEFAULT_CHARGE_EFFICIENCY
        self._store: Store | None = None
        self._forecast_attrs: dict = {}

    async def async_added_to_hass(self) -> None:
        """Load what earlier runs learned about the band caps."""
        if self._forecasting:
            self._store = Store(
                self.hass,
                self.STORAGE_VERSION,
                f"{DOMAIN}.charge_forecast.{self.coordinator.config_entry.entry_id}",
            )
            self._learner = charge_forecast.BandLearner(await self._store.async_load())
        await super().async_added_to_hass()

    def optional_dependencies(self) -> set:
        """Everything the forecast adds on top of the linear estimate."""
        return {alias for alias in self.get_dependency_keys() if alias not in self.REQUIRED}

    @property
    def extra_state_attributes(self) -> dict:
        return self._forecast_attrs

    def calculate_value(self, dep_values: dict):
        soc = dep_values.get("soc")
        capacity = dep_values.get("capacity")
        power = dep_values.get("power")
        if soc is None or capacity is None or power is None:
            return None

        mode = self.definition.get("mode", "to_empty")
        if mode == "to_empty":
            if power >= -self.IDLE_POWER_W:
                return 0.0
            energy = capacity * max(soc - self._floor(), 0.0) / 100
        elif mode == "to_full":
            return self._time_to_full(dep_values, soc, capacity, power)
        else:
            _LOGGER.warning("%s unknown runtime mode '%s'", self._key, mode)
            return None

        hours = energy / (abs(power) / 1000)
        return round(min(hours, self.MAX_HOURS), 2)

    # --- to_full -----------------------------------------------------------

    def _raw(self, key: str) -> float | None:
        """A register the forecast reads without depending on it.

        Controls (force mode, setpoints, the RS485 switch) belong to other
        platforms; declaring them as dependencies would file them as sensors.
        They are polled anyway, and their raw words need no scaling.
        """
        data = self.coordinator.data if isinstance(self.coordinator.data, dict) else {}
        try:
            return float(data.get(key))
        except (TypeError, ValueError):
            return None

    def _version(self, key: str) -> str | None:
        value = self._raw(key)
        return None if value is None else str(int(value))

    def _pack_socs(self, dep_values: dict) -> list[float]:
        """State of charge of each fitted pack, in pack order.

        Empty when the packs cannot be told apart reliably. The active pack
        index counts from the first slot, so a gap in the middle would shift
        every pack after it.
        """
        socs = [dep_values.get(alias) for alias in self.PACK_ALIASES]
        count = dep_values.get("pack_count")
        if count and count > 0:
            socs = socs[: int(count)]
        else:
            # A slot without a pack is not polled (None) or answers zeros.
            fitted = []
            for soc in socs:
                if soc is None or soc <= 0:
                    break
                fitted.append(soc)
            socs = fitted
        if not socs or any(soc is None or soc <= 0 for soc in socs):
            return []
        return socs

    def _forced_setpoint_w(self) -> float | None:
        """Battery-side power a forced charge asks for, if one is running."""
        definition = self.coordinator._rs485_control_mode_definition()
        rs485 = self._raw(RS485_CONTROL_MODE_KEY)
        if definition is None or rs485 is None or rs485 != definition.get("command_on"):
            return None
        if self._raw("force_mode") != self.FORCE_MODE_CHARGE:
            return None
        setpoint = self._raw("set_charge_power")
        if not setpoint or setpoint <= 0:
            return None
        return setpoint * self._efficiency

    def _track_efficiency(self, power: float, ac_power: float | None) -> None:
        """Battery power over AC power while charging from the grid side."""
        if ac_power is None or -ac_power < self.MIN_EFFICIENCY_SAMPLE_W or power <= 0:
            return
        ratio = power / -ac_power
        if 0.7 <= ratio <= 1.0:
            self._efficiency += 0.05 * (ratio - self._efficiency)

    def _save_learned(self) -> None:
        if self._store is not None:
            self._store.async_delay_save(self._learner.to_dict, 60)

    def _time_to_full(self, dep_values: dict, soc: float, capacity: float, power: float):
        target = self._ceiling(soc)
        linear_hours = None
        if power > self.IDLE_POWER_W:
            linear_hours = capacity * max(target - soc, 0.0) / 100 / (power / 1000)

        if not self._forecasting:
            return self._finish(linear_hours, {"method": "linear"})

        changed = self._learner.sync_control_firmware(self._version("ems_version"))

        socs = self._pack_socs(dep_values)
        single = not socs
        if single:
            socs = [soc]
        active_raw = dep_values.get("active_pack")
        active = 0 if single else (int(active_raw) - 1 if active_raw else None)
        if active is not None and not 0 <= active < len(socs):
            active = None

        def bms_version(index: int) -> str | None:
            if single:
                return self._version("bms_version") or self._version("battery_1_bms_version")
            return self._version(f"battery_{index + 1}_bms_version")

        pack_wh_per_percent = capacity * 1000 / len(socs) / 100

        # The cap in force now: BMS voltage times the BMS charge current limit.
        voltage = dep_values.get("bms_voltage")
        current_limit = dep_values.get("bms_current_limit")
        live_cap = voltage * current_limit if voltage and current_limit else None

        self._track_efficiency(power, dep_values.get("ac_power"))
        max_charge = self._raw("max_charge_power") or 2500.0
        ac_limit = max_charge * self._efficiency
        forced = self._forced_setpoint_w()

        # Learn only from what the active pack is doing right now.
        if active is not None and power > self.IDLE_POWER_W:
            active_soc = socs[active]
            if live_cap:
                changed |= self._learner.observe_cap(bms_version(active), active_soc, live_cap)
            elif forced and forced > power + 50 and power < 0.95 * ac_limit:
                # No limit register: a forced charge the device does not follow
                # shows the cap in the power itself.
                changed |= self._learner.observe_cap(bms_version(active), active_soc, power)

        finished = self._tracker.update(dt_util.utcnow().timestamp(), active, socs, power)
        if finished is not None:
            pack, band, energy = finished
            changed |= self._learner.observe_band_energy(
                bms_version(pack), band, energy, pack_wh_per_percent
            )
        if changed:
            self._save_learned()

        if power <= self.IDLE_POWER_W:
            self._forecast_attrs = {}
            return 0.0

        # The cap clamps the inverter setpoint; the battery sees it after losses.
        limits = [x for x in (live_cap * self._efficiency if live_cap else None, ac_limit) if x]
        available, source, self._last_free_w = charge_forecast.available_power(
            power, min(limits) if limits else None, forced, self._last_free_w
        )

        models = [self._learner.model_for(bms_version(i)) for i in range(len(socs))]
        delivered = (
            self._tracker.delivered_wh(active, charge_forecast.band_of(socs[active]))
            if active is not None
            else 0.0
        )
        result = charge_forecast.simulate(
            socs, active, target, pack_wh_per_percent, models,
            available, ac_limit, live_cap, delivered, self._efficiency,
        )

        versions = sorted({v for v in (bms_version(i) for i in range(len(socs))) if v})
        attrs = {
            "method": "single_pack" if single else "pack_sequence",
            "target_soc": target,
            "available_power_w": round(available),
            "available_power_source": source,
            "charge_power_limit_w": round(live_cap) if live_cap else None,
            "control_firmware": self._learner.control_firmware,
            "bms_firmware": versions,
            "learned": self._learner.summary(),
        }
        if result is None or result.hours_to_target is None:
            attrs["method"] = "linear"
            return self._finish(linear_hours, attrs)

        attrs["hours_to_90"] = self._cap_hours(result.hours_to_90)
        attrs["hours_to_95"] = self._cap_hours(result.hours_to_95)
        return self._finish(result.hours_to_target, attrs)

    def _cap_hours(self, hours: float | None) -> float | None:
        return None if hours is None else round(min(hours, self.MAX_HOURS), 2)

    def _finish(self, hours: float | None, attrs: dict):
        self._forecast_attrs = attrs if hours is not None else {}
        return 0.0 if hours is None else self._cap_hours(hours)


class MarstekEnergyWindowSensor(MarstekWindowSensor):
    """
    Energy left to give, or energy still needed to fill up.

    Mode is determined by 'mode' in the sensor definition:
    - "usable":  what sits above the discharge floor
    - "to_full": what is missing before the charge ceiling is reached
    """

    def calculate_value(self, dep_values: dict):
        soc = dep_values.get("soc")
        capacity = dep_values.get("capacity")
        if soc is None or capacity is None:
            return None

        mode = self.definition.get("mode", "usable")
        if mode == "usable":
            span = max(soc - self._floor(), 0.0)
        elif mode == "to_full":
            span = max(self._ceiling(soc) - soc, 0.0)
        else:
            _LOGGER.warning("%s unknown energy window mode '%s'", self._key, mode)
            return None

        return round(capacity * span / 100, 2)


class MarstekBackupReserveSensor(MarstekWindowSensor):
    """
    Energy below the discharge floor that only the backup socket can reach.

    The device stops at the configured floor in normal operation, but keeps
    discharging to a lower limit while it is running the off-grid output. That
    band is invisible everywhere else: usable_energy counts down to the floor
    and stops.

    Reported whether or not the socket is armed. The question this answers is
    "how much is down there if the power goes out", and a figure that drops to
    zero exactly when someone is planning for an outage answers nothing.

    Once the state of charge is inside the band - during an outage - the span
    is measured from there, so the number counts down rather than claiming the
    band is still full.
    """

    def _backup_floor(self) -> float:
        return float(self.definition.get("backup_floor", 0.0))

    def calculate_value(self, dep_values: dict):
        soc = dep_values.get("soc")
        capacity = dep_values.get("capacity")
        if soc is None or capacity is None:
            return None

        top = min(soc, self._floor())
        span = max(top - self._backup_floor(), 0.0)
        return round(capacity * span / 100, 2)

    @property
    def extra_state_attributes(self) -> dict:
        """The two percentages, so a dashboard can draw them without
        rediscovering where they came from."""
        return {
            "backup_floor_percent": self._backup_floor(),
            "discharge_floor_percent": self._floor(),
        }


class MarstekBatteryLifeSensor(MarstekCalculatedSensor):
    """
    Remaining cycles or state of health, measured against 'rated_cycles'.

    How many cycles have been used comes from one of two places, and which one
    is decided by the dependencies the definition declares:

    - `cycles`, the BMS's own count. Preferred wherever the register exists.
    - `discharge` over `capacity`, the lifetime discharged energy divided by the
      pack size. Only sound where that counter really is battery throughput.

    The fallback is not interchangeable with the reading. On a device with PV
    the energy counter follows the grid connection rather than the packs, so the
    division answers a different question: a Venus A with 153 BMS cycles came
    out at 1211 by that route, and reported 79.8 % health where the BMS implies
    97.5 %. Models whose firmware exposes the count use it; the rest keep the
    estimate, which on a battery without PV is what it always was.

    The rating itself is a manufacturer figure the battery does not report, so
    both routes are estimates of what is left, not readings.

    Mode is determined by 'mode' in the sensor definition:
    - "remaining_cycles": rated cycles minus the cycles used
    - "health":           percentage of the rating still left
    """

    def calculate_value(self, dep_values: dict):
        rated = self.definition.get("rated_cycles")
        if not rated:
            _LOGGER.warning(
                "%s has no 'rated_cycles' in its definition, cannot estimate", self._key
            )
            return None

        if "cycles" in self.get_dependency_keys():
            used = dep_values.get("cycles")
            if used is None:
                return None
        else:
            discharge = dep_values.get("discharge")
            capacity = dep_values.get("capacity")
            if discharge is None or not capacity:
                return None
            used = discharge / capacity

        mode = self.definition.get("mode", "remaining_cycles")
        if mode == "remaining_cycles":
            return round(max(rated - used, 0))
        if mode == "health":
            return round(max(100 - (used / rated * 100), 0), 2)

        _LOGGER.warning("%s unknown battery life mode '%s'", self._key, mode)
        return None


def _format_version_part(raw) -> str:
    """Render one firmware version register the way Marstek numbers its releases.

    Four digits carry a tenth in the last position, three digits are a whole
    version: 1509 -> "150.9", 1193 -> "119.3", 1105 -> "110.5", 118 -> "118".
    The rule holds for every component, not just the EMS - the firmware archive
    shows it for controls (1487, 1508, 1509), inverters (1193, 1211) and BMS
    (1105, 1177) alike. Anything outside that range is passed through unchanged
    rather than guessed at.
    """
    value = int(raw)
    if 1000 <= value <= 9999:
        return f"{value // 10}.{value % 10}"
    return str(value)


class MarstekVersionSensor(MarstekCalculatedSensor):
    """Sensor that formats multiple version registers into a human-readable version string.

    Every part is rendered by _format_version_part, so a four-digit register
    shows its tenth.

    Supported modes:
                - "ems_bms": combines ems_version + bms_version
                    into a string like "V147.6.112"
                - "ems_vms_bms": combines ems_version + vms_version + bms_version
                    into a string like "V147.6.117.112"
                - "ems_vms_mppt_bms": combines ems_version + vms_version + mppt_version
                    + bms_version into a string like "V149.2.115.104.118" (for the
                    Venus D, the only model with an MPPT version register)

    The inverter part is the dependency alias `vns` or, in the maps that
    still use the old name, `vms`. The mode names keep "vms"; they are only
    option strings.
    """

    def _calculate(self, data: dict) -> None:
        """Build version string from raw register values without float-scaling."""
        dependency_keys = self.get_dependency_keys()
        raw_values = {}
        for alias, actual_key in dependency_keys.items():
            val = data.get(actual_key)
            if val is None:
                return
            raw_values[alias] = val

        try:
            self._attr_native_value = self.calculate_value(raw_values)
        except Exception as ex:
            _LOGGER.warning("Error building version string for %s: %s", self._key, ex)
            self._attr_native_value = None

    def calculate_value(self, raw_values: dict):
        mode = self.definition.get("mode")
        if mode in ("ems_bms", "ems_vms_bms", "ems_vms_mppt_bms"):
            ems_str = _format_version_part(raw_values["ems"])
            bms = _format_version_part(raw_values["bms"])
            vms_raw = raw_values.get("vns", raw_values.get("vms"))

            if mode == "ems_bms":
                return f"V{ems_str}.{bms}"

            # ems_vms_bms / ems_vms_mppt_bms expect a vms part.
            if vms_raw is None:
                _LOGGER.warning("%s missing vms for mode '%s'", self._key, mode)
                return None
            vms = _format_version_part(vms_raw)

            if mode == "ems_vms_bms":
                return f"V{ems_str}.{vms}.{bms}"

            # ems_vms_mppt_bms adds the MPPT firmware version (Venus D). The
            # part stays in even when it reads 0.
            mppt_raw = raw_values.get("mppt")
            if mppt_raw is None:
                _LOGGER.warning("%s missing mppt for mode '%s'", self._key, mode)
                return None
            mppt = _format_version_part(mppt_raw)
            return f"V{ems_str}.{vms}.{mppt}.{bms}"
        _LOGGER.warning("%s unknown version mode '%s'", self._key, mode)
        return None


class MarstekReadSourceSensor(CoordinatorEntity, SensorEntity):
    """Which registers the polled values are read from: mirror blocks or originals."""

    _attr_has_entity_name = True
    _attr_translation_key = "custom_fw_read_source"
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = ["mirror", "mirror_fallback", "stock"]
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_icon = "mdi:source-branch"

    def __init__(self, coordinator: MarstekCoordinator) -> None:
        super().__init__(coordinator)
        self._key = "custom_fw_read_source"
        self._attr_unique_id = f"{coordinator.config_entry.entry_id}_{self._key}"

    @property
    def device_info(self) -> dict:
        return {
            "identifiers": {(DOMAIN, self.coordinator.config_entry.entry_id)},
            "name": self.coordinator.config_entry.title,
            "manufacturer": MANUFACTURER,
            "model": MODEL,
            "entry_type": "service",
        }

    @property
    def available(self) -> bool:
        return bool(self.coordinator.readings_available)

    @property
    def native_value(self) -> str:
        return self.coordinator.read_source

    @property
    def extra_state_attributes(self) -> dict:
        mirror = getattr(self.coordinator, "_mirror", None)
        return {
            "custom_fw_version": self.coordinator.custom_fw_version,
            "mirrored_registers": len(mirror.entries) if mirror is not None else 0,
        }
