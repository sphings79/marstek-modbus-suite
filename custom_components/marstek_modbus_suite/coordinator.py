"""
Handles all sensor polling via Home Assistant DataUpdateCoordinator,
with per-sensor intervals and optional skipping if not due.
"""

import asyncio
import logging
from contextlib import contextmanager
from datetime import datetime, timedelta
from time import monotonic, perf_counter

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util

from .const import (CALIBRATION_RUNNING_STATES, CALIBRATION_STATUS_KEY,
                    CALIBRATION_STATUS_REGISTER, CALIBRATION_SWITCH_KEY,
                    MAX_READ_WORDS, DEFAULT_SCAN_INTERVALS, SUPPORTED_VERSIONS, DEFAULT_UNIT_ID,
                    LEGACY_DEVICE_VERSIONS,
                    DEFAULT_TIMEOUT, DEFAULT_MESSAGE_WAIT_MS, CONF_MESSAGE_WAIT_MS,
                    CONF_NO_SINGLE_FALLBACK,
                    CUSTOM_FW_VERSION_REGISTER, is_custom_fw_version,
                    CONF_CUSTOM_FW_PROJECT, REGISTER_FILES,
                    CUSTOM_FW_DEVICE_VERSIONS, CUSTOM_FW_RECHECK_SECONDS,
                    CUSTOM_FW_SELECT_STATE_SOURCES,
                    CUSTOM_FW_RECHECK_NEGATIVE_SECONDS,
                    CONF_DISCHARGE_FLOOR, DEFAULT_DISCHARGE_FLOOR,
                    DOMAIN,
                    min_scan_intervals,
                    CONF_PACK_COUNT, PACK_COUNT_AUTO, MAX_PACK_COUNT, PACK_COUNT_VERSIONS,
                    PACK_REGISTER_BASE, PACK_REGISTER_STRIDE,
                    RS485_CONTROL_MODE_KEY, ISSUE_RS485_CONTROL_MODE_RESET,
                    USER_WORK_MODE_KEY, CONF_RS485_CONTROL_OWNED,
                    CONF_POLLING_MODE, DEFAULT_POLLING_MODE, POLLING_MODES,
                    POLLING_MODE_ACTIVE, POLLING_MODE_PAUSED_UNAVAILABLE,
                    DEFAULT_MAX_READ_GAP, CONF_BAD_GAPS, CONF_BAD_GAPS_FIRMWARE,
                    GAP_MEMORY_FIRMWARE_KEY, BALANCING_MASK_KEY, BALANCING_ACTIVE_KEY)

from .helpers.custom_fw_info import (
    BLOCK_START,
    BLOCK_WORDS,
    build_features,
    decode_block,
    locked_reason,
    normalize_version,
)
from .helpers.custom_fw_registers import (
    load_build_rules,
    load_custom_definitions,
    load_projects,
)
from .helpers.firmware import bms_serves, serves_definition, write_storage
from .helpers.mirror import MirrorMap, is_mirror_version
from .helpers.packs import pack_index_by_key, plan_pack_visibility
from .helpers.settle import (
    FIRST_READ_DELAY,
    FOLLOWED_KEYS,
    READ_INTERVAL,
    TIMEOUT as SETTLE_TIMEOUT,
    SettleTracker,
)
from .helpers.meter import (
    HITS_REGISTER,
    MAX_HITS,
    RESULT_WORDS,
    RESULTS_REGISTER,
    TAKE_REGISTER,
    decode_hits,
)
from .helpers.modbus_client import DeviceBusyError, MarstekModbusClient
from pathlib import Path

_LOGGER = logging.getLogger(__name__)


def get_entity_type(entity) -> str:
    """Determine entity type based on its class inheritance."""
    for base in entity.__class__.__mro__:
        if issubclass(base, Entity) and base.__name__.endswith("Entity"):
            return base.__name__.replace("Entity", "").lower()
    return "entity"


class MarstekCoordinator(DataUpdateCoordinator):
    """Coordinator managing all Marstek Modbus Suite sensors."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry):
        """Initialize the coordinator with connection parameters and update interval."""        
        self.hass = hass
        entry_data = entry.data or {}

        self.host = entry_data.get("host")
        self.port = entry_data.get("port")
        if self.host is None or self.port is None:
            raise ValueError(
                "Config entry is missing required connection data (host/port). "
                "Please reconfigure the Marstek integration."
            )

        self.message_wait_ms = entry_data.get(
            CONF_MESSAGE_WAIT_MS, DEFAULT_MESSAGE_WAIT_MS
        )
        # The config flow has no timeout field, so this is None for UI-created
        # entries; fall back explicitly instead of handing None down the line.
        self.timeout = entry_data.get("timeout") or DEFAULT_TIMEOUT
        self.unit_id = entry_data.get("unit_id", DEFAULT_UNIT_ID)

        # DEV registers: one switch, off by default. It lives in the options (not
        # in data) so that toggling it needs no reconfiguration of the connection.
        _opts = entry.options or {}
        # Clamped rather than validated: an out-of-range value must not make the
        # usable-energy sensors disappear, and 0-100 is the only meaningful range.
        self._configured_discharge_floor = min(
            max(float(_opts.get(CONF_DISCHARGE_FLOOR, DEFAULT_DISCHARGE_FLOOR)), 0.0),
            100.0,
        )
        # 0 keeps every pack block in the poll and lets the panel work out from
        # the readings which packs are there. A number stops the blocks above it
        # being asked for at all. Clamped rather than validated, for the same
        # reason as the floor above: a bad value must not hide real packs.
        try:
            self.pack_count = int(_opts.get(CONF_PACK_COUNT, PACK_COUNT_AUTO))
        except (TypeError, ValueError):
            self.pack_count = PACK_COUNT_AUTO
        if not 0 <= self.pack_count <= MAX_PACK_COUNT:
            self.pack_count = PACK_COUNT_AUTO

        # Also honours the obsolete keys of an entry that has not been migrated yet.

        # Custom firmware registers: used only while the identification block
        # releases them (async_verify_custom_fw).
        self.custom_fw_verified = False
        # From the identification block, while verified.
        self.custom_fw_project: int | None = None
        self.custom_fw_features: frozenset[int] = frozenset()
        self.custom_fw_build: int | None = None
        # A block answered, released or not: stock badges no longer apply.
        self._custom_fw_block_seen = False
        # Project ID -> what differs per build (<model>_builds.yaml).
        self._build_rules: dict[int, dict] = {}
        self._custom_fw_wanted = False
        self._custom_fw_locked: str | None = None
        self._loaded_project: int | None = None
        # Whether the running calibration has been reported as locking writes.
        self._calibration_lock_logged = False
        # Register 30200 as last read (shown only), and the mirror block of the custom
        # firmware: its map, and the connection on which the device refused it.
        self.custom_fw_version: int | None = None
        self._mirror: MirrorMap | None = None
        self._mirror_refused_generation: int | None = None
        self._mirror_failing = False
        # (connection generation, monotonic time) of the last answered check
        self._custom_fw_checked: tuple[int, float] | None = None
        self._custom_fw_keys: set[str] = set()

        # Mapping from sensor key to entity type for logging and processing
        self._entity_types: dict[str, str] = {}


        # Store the config entry for potential future use
        self.config_entry = entry

        # Scaling factors for sensors, if applicable
        self._scales: dict[str, float] = {} 

        # Load register/entity definitions for the device version selected in the config entry
        # If device_version is missing (older installs), schedule a reauth flow so the user
        # can pick the correct device version via a popup in the UI. Use a safe default
        # to initialize the coordinator so the integration does not crash while waiting
        # for the user to respond.
        # Placeholder definitions — actual register definitions are loaded
        # asynchronously to avoid blocking the event loop during __init__.
        self.SENSOR_DEFINITIONS = []
        self.BINARY_SENSOR_DEFINITIONS = []
        self.BALANCING_BINARY_SENSOR_DEFINITIONS = []
        self.SELECT_DEFINITIONS = []
        self.SWITCH_DEFINITIONS = []
        self.NUMBER_DEFINITIONS = []
        self.BUTTON_DEFINITIONS = []
        self.TEXT_DEFINITIONS = []
        self.EFFICIENCY_SENSOR_DEFINITIONS = []
        self.SOLAR_POWER_SENSOR_DEFINITIONS = []
        self.VERSION_SENSOR_DEFINITIONS = []
        self.STORED_ENERGY_SENSOR_DEFINITIONS = []
        self.CYCLE_SENSOR_DEFINITIONS = []
        self.RUNTIME_SENSOR_DEFINITIONS = []
        self.BATTERY_LIFE_SENSOR_DEFINITIONS = []
        self.ENERGY_WINDOW_SENSOR_DEFINITIONS = []
        self.BACKUP_RESERVE_SENSOR_DEFINITIONS = []
        self.CELL_VOLTAGE_DELTA_SENSOR_DEFINITIONS = []
        self.BITFIELD_TEXT_SENSOR_DEFINITIONS = []
        self.GRID_POWER_SENSOR_DEFINITIONS = []
        self.BMS_POWER_SENSOR_DEFINITIONS = []
        self.BATTERY_POWER_SENSOR_DEFINITIONS = []
        self.MIRROR_SENSOR_DEFINITIONS = []
        self.PACK_AGGREGATE_SENSOR_DEFINITIONS = []

        # Combine all sensor definitions for polling
        self._all_definitions = []

        # Initialize Modbus client for communication
        self.client = MarstekModbusClient(
            self.host,
            self.port,
            message_wait_ms=self.message_wait_ms,
            timeout=self.timeout,
            unit_id=self.unit_id,
        )

        # Timestamps of last updates
        self._last_update_times: dict = {}
        # Timestamps of last successful writes per key (for post-write read suppression)
        self._last_write_times: dict = {}
        # Last value successfully written per key, to tell our own change apart
        # from one the device made on its own.
        self._last_write_values: dict = {}
        # Timestamps when a read was last started per key (for stale-read detection)
        self._read_start_times: dict = {}
        # Pending post-write refresh task to avoid overlapping refresh loops
        self._post_write_refresh_task = None
        self._power_follow_task = None
        
        # Connection throttling to prevent endless retry attempts after repeated failures
        self._consecutive_failures = 0
        self._max_consecutive_failures = 5
        self._connection_suspended = False
        self._suspension_reset_time = None

        # What the user asked this entry to do: poll, or stand down until they
        # say otherwise. Read before the first connection attempt, because a
        # battery that is switched off for the season must still load.
        self.polling_mode = self._read_polling_mode(entry.options)

        # True once the device counts as gone rather than glitching. A full
        # cycle at a switched-off battery costs one timeout per register and
        # says nothing a single read would not, so while this is set the cycle
        # is replaced by one probe register - and the log stays quiet until the
        # state changes, instead of repeating itself for as long as the battery
        # is off.
        self._link_offline = False
        self._last_probe_at = None
        # Fixed, not derived from the poll interval: one request a minute is
        # nothing, and it keeps the battery back within a minute of being
        # switched on.
        self._offline_probe_interval = 60

        # Start-up. The setup does not wait for the first poll cycle: it runs
        # as a background task (async_start_first_refresh), makes the
        # connection, and reads the fastest group first, so the state of charge
        # and the power show up before the firmware strings. Both flags are
        # cleared by the first cycle that gets an answer.
        self._initial_connect_pending = True
        self._first_cycle_staged = True
        self._first_refresh_task: asyncio.Task | None = None
        # True only while the listeners are told about a first cycle that is
        # not complete yet; calculated sensors wait for the complete cycle.
        self.partial_update = False

        self._consecutive_timeout_cycles = 0
        self._max_consecutive_timeout_cycles = 3
        self._timeout_ratio_reconnect_threshold = 0.5
        
        # Connection health tracking for diagnostics
        self._last_successful_read = None
        self._last_failed_read = None
        self._connection_established_at = None
        self._last_reconnect_time = None
        self._reconnect_attempts = 0
        # Half-open recovery: a transaction cancelled by the outer guard leaves
        # the socket unusable, so it is rebuilt right there instead of waiting
        # for the cycle-level check. Throttled, so a stalled cycle cannot turn
        # into one reconnect per register.
        self._half_open_reconnects = 0
        self._last_half_open_reconnect_at = None
        # Gap bridging. A block read may span a few registers nobody asked for
        # rather than pay for a second request, because a request costs the
        # same whatever it carries - measured at a median of 126 ms on a Venus
        # D whether it fetched one register or forty.
        #
        # Which gaps a device tolerates is a property of that device, so it is
        # learned rather than assumed. A gap the device refuses is remembered;
        # a gap that has worked once is protected from ever being blamed, so
        # that a passing stall cannot cost a saving permanently. The two are
        # told apart by what came back: a Modbus exception is the device
        # refusing these registers, a timeout is the device being busy.
        self._max_read_gap = DEFAULT_MAX_READ_GAP
        # Register ranges a block read must never touch, from the register map
        # (NO_BLOCK_READ_RANGES). Some registers do something when they are
        # read - on a Venus D a read in 38000-39014 starts a CAN broadcast that
        # runs until the next reboot - so they are never bridged into, whether
        # or not a definition for them is loaded.
        self._no_block_ranges: list[tuple[int, int]] = []
        self._bad_gaps: set[tuple[int, int]] = set()
        self._good_gaps: set[tuple[int, int]] = set()
        self._gap_memory_firmware = (self.config_entry.options or {}).get(CONF_BAD_GAPS_FIRMWARE)
        for pair in (self.config_entry.options or {}).get(CONF_BAD_GAPS) or []:
            try:
                left, right = pair
                self._bad_gaps.add((int(left), int(right)))
            except (TypeError, ValueError):
                _LOGGER.debug("Ignoring malformed remembered gap %r", pair)

        # Last value seen in register 42000, to spot the device dropping out of
        # RS485 control mode on its own. None until the register is first read.
        self._last_rs485_control_mode = None
        # Unknown on an entry from before this was stored: taken as ours, the way
        # every drop used to be. At worst that is one report too many, after
        # which the first "off" read settles it for good.
        self._rs485_control_owned = bool(
            (self.config_entry.options or {}).get(CONF_RS485_CONTROL_OWNED, True)
        )
        self._last_block_timeout_time = None
        self._last_block_timeout_registers = None
        self._last_block_timeout_count = None
        self._last_block_timeout_keys = None
        self._last_block_read_duration = None
        self._last_cycle_stats = {
            "attempted_reads": 0,
            "successful_reads": 0,
            "timeout_reads": 0,
            "degraded": False,
            "last_cycle_at": None,
        }

        # Per-register failure tracking for exponential backoff.
        # Counts consecutive failed reads per key; resets to 0 on first success.
        # Effective poll interval = base_interval * 2^min(failures, 6), capped at 3600s.
        self._register_failures: dict[str, int] = {}
        # Tracks last *attempt* time (success or failure) for backoff interval calculation.
        self._last_attempt_times: dict = {}
        # Keys already warned about for an unknown scan_interval. The condition is a
        # static definition error, so one warning per key and reload is enough.
        self._unknown_interval_warned: set[str] = set()

        # Prepare scan intervals (from config_entry.options or default)
        options = entry.options or {}
        self._update_scan_intervals(options)

        # Initialize the base DataUpdateCoordinator with the calculated interval
        super().__init__(
            hass,
            _LOGGER,
            name="MarstekCoordinator",
            update_interval=self.update_interval,
        )
        # Sensor values. Set after the base class, which resets data to None;
        # entities write into it, also before the first poll.
        self.data = {}

        _LOGGER.debug("Coordinator initialized with update_interval: %s", self.update_interval)

    def _update_scan_intervals(self, options: dict):
        """Update scan intervals from config options and compute update_interval (lowest interval always used)."""
        # Kept so the floors can be applied again once the firmware is known.
        self._scan_options = dict(options)
        old_intervals = getattr(self, "scan_intervals", {}).copy() if hasattr(self, "scan_intervals") else {}
        self.scan_intervals = DEFAULT_SCAN_INTERVALS.copy()

        normalized_options = dict(options)
        if "high" not in normalized_options and "medium" in normalized_options:
            normalized_options["high"] = normalized_options["medium"]
        if "low" not in normalized_options and "very_low" in normalized_options:
            normalized_options["low"] = normalized_options["very_low"]

        for key in DEFAULT_SCAN_INTERVALS:
            if key in normalized_options:
                try:
                    wanted = int(normalized_options[key])
                except Exception:
                    _LOGGER.warning("Invalid scan interval for %s: %s", key, normalized_options[key])
                    continue
                # The dialog keeps new settings above the floor, but an entry
                # configured before the floor existed still carries its old
                # value. Lifting it here rather than rewriting the stored option
                # leaves the user's setting alone if the floor ever changes.
                version = (self.config_entry.data or {}).get("device_version")
                floor = min_scan_intervals(version, self.custom_fw_verified).get(key, 1)
                if wanted < floor:
                    _LOGGER.info(
                        "Scan interval for %s is %ds, below what a poll cycle takes; using %ds",
                        key, wanted, floor,
                    )
                    wanted = floor
                self.scan_intervals[key] = wanted

        # Compute minimum interval for coordinator
        min_interval = min(self.scan_intervals.values()) if self.scan_intervals else 30
        self.update_interval = timedelta(seconds=min_interval)

        # Update DataUpdateCoordinator's update_interval if coordinator is already initialized
        if hasattr(self, "_listeners") and self._listeners is not None:
            # update_interval is a property in DataUpdateCoordinator
            try:
                super(MarstekCoordinator, self.__class__).update_interval.fset(self, self.update_interval)
                _LOGGER.debug(
                    "Coordinator update_interval changed dynamically to %s due to options change",
                    self.update_interval,
                )
            except Exception as e:
                _LOGGER.warning("Failed to update coordinator update_interval: %s", e)

        _LOGGER.debug(
            "Scan intervals updated. Old: %s, New: %s, Coordinator update_interval: %s",
            old_intervals,
            self.scan_intervals,
            self.update_interval,
        )

    def _is_entity_disabled(self, entity_registry, key: str, entity_type: str) -> bool:
        """
        Return True only when the entity is known to the registry and disabled.

        An entity the registry does not know yet — during the first refresh, before
        the platforms have added their entities — counts as enabled. Withholding a
        calculated sensor's inputs on the first poll would leave it without a value
        until the next cycle.
        """
        unique_id = f"{self.config_entry.entry_id}_{key}"
        entity_id = entity_registry.async_get_entity_id(
            entity_type, self.config_entry.domain, unique_id
        )
        entry = entity_registry.entities.get(entity_id) if entity_id else None
        if entry is None:
            return False
        return entry.disabled or entry.disabled_by is not None

    @staticmethod
    def _definition_register_count(definition: dict) -> int:
        """Return the register span needed for a definition."""
        if definition.get("count") is not None:
            return int(definition["count"])
        data_type = definition.get("data_type", "uint16")
        if data_type in {"int32", "uint32", "ipv4"}:
            return 2
        if data_type == "schedule":
            return 5
        return 1

    def _client_timeout(self) -> float:
        """Return the client's own request timeout, guarded against None."""
        return float(getattr(self.client, "timeout", DEFAULT_TIMEOUT) or DEFAULT_TIMEOUT)

    def _call_guard_timeout(self, max_retries: int = 3, retry_delay: float = 0.0) -> float:
        """Return the outer guard for a single client call.

        The guard is a backstop against a wedged coroutine, never the timeout
        that is supposed to fire: it has to outlast the client's own retry
        budget, otherwise it cancels a transaction mid-flight and leaves the
        socket half-open — the failure this fork keeps chasing. On top of the
        budget it allows one connect, which `_ensure_connected` may need before
        the first attempt.
        """
        base = self._client_timeout()
        try:
            budget = float(self.client.request_budget(max_retries, retry_delay))
        except (AttributeError, TypeError, ValueError):
            # Older client without the helper: fall back to the same shape.
            attempts = max(1, int(max_retries or 1))
            budget = attempts * base + (attempts - 1) * (base + max(0.0, retry_delay))
        return budget + max(1.0, base)

    @property
    def _no_single_fallback(self) -> bool:
        """Developer option: no single reads after a failed block read.

        Read from the live options on every call, so a change in the dialog
        applies without a reload.
        """
        return bool((self.config_entry.options or {}).get(CONF_NO_SINGLE_FALLBACK, False))

    def _block_read_timeout(self, block_count: int) -> float:
        """Return a dynamic timeout for block reads based on request size.

        Anchored to the client timeout instead of a fixed 10-22s: a block read
        runs a single attempt, so waiting several times longer than the client
        itself only stalls the poll cycle — and on the first refresh that means
        stalling the config entry setup.
        """
        # Longer blocks need a bit more time; the guard itself already covers
        # the single attempt plus one connect.
        return self._call_guard_timeout(max_retries=1) + 0.02 * block_count

    async def _async_recover_half_open(
        self, context: str, cause: str = "a timeout"
    ) -> bool:
        """Rebuild the connection after a call was cancelled by the outer guard.

        A cancelled transaction never reads its response, so every later request
        on that socket meets a stale frame or nothing at all. The cycle-level
        check further down only reacts once a whole cycle is through, which in a
        real outage means minutes: one observed Venus E v3 log spent 356 seconds
        in a single cycle before anything reconnected. This reacts where the
        damage happens.

        Throttled to one reconnect per cooldown so a stalled cycle with dozens of
        timing-out registers cannot turn into a reconnect storm.

        `cause` only words the log lines: a block that failed without a timeout
        (a lost socket, an unexpected error) gets the same rebuild as one that
        timed out, and should not be reported as a timeout. A block the device
        refused with a Modbus exception reply gets no rebuild at all.
        """
        from homeassistant.util.dt import utcnow

        now = perf_counter()
        cooldown = max(5.0, 2.0 * self._client_timeout())
        last = self._last_half_open_reconnect_at
        if last is not None and (now - last) < cooldown:
            _LOGGER.debug(
                "Half-open recovery for %s skipped - last reconnect was %.1fs ago (cooldown %.1fs)",
                context,
                now - last,
                cooldown,
            )
            return False

        self._last_half_open_reconnect_at = now
        self._reconnect_attempts += 1
        self._half_open_reconnects += 1
        _LOGGER.info("Rebuilding the connection after %s on %s", cause, context)
        try:
            connected = await self.client.async_reconnect()
        except Exception as exc:
            _LOGGER.error("Reconnect after %s on %s raised: %s", cause, context, exc)
            return False

        if connected:
            self._last_reconnect_time = utcnow()
            _LOGGER.info("Connection rebuilt after %s on %s", cause, context)
            return True

        _LOGGER.warning("Reconnect after %s on %s did not succeed", cause, context)
        return False

    @staticmethod
    def _read_polling_mode(options) -> str:
        """Return the stored polling mode, falling back to polling."""
        mode = (options or {}).get(CONF_POLLING_MODE, DEFAULT_POLLING_MODE)
        return mode if mode in POLLING_MODES else DEFAULT_POLLING_MODE

    @property
    def polling_paused(self) -> bool:
        """True while the user has this entry standing down."""
        return self.polling_mode != POLLING_MODE_ACTIVE

    @property
    def readings_available(self) -> bool:
        """False when a pause is meant to take the readings away with it."""
        return self.polling_mode != POLLING_MODE_PAUSED_UNAVAILABLE

    @property
    def controls_available(self) -> bool:
        """False while paused, in either mode.

        A write would reconnect and wake the device, which is the one thing a
        pause is for. The readings can stand still and stay readable; a control
        that looks usable but must not be used cannot.
        """
        return not self.polling_paused

    async def async_set_polling_mode(self, mode: str) -> None:
        """Switch between polling and standing down, and remember which.

        Stored on the config entry rather than held in memory, so a battery
        switched off in October is still switched off after a restart in
        January.
        """
        if mode not in POLLING_MODES:
            _LOGGER.warning("Ignoring unknown polling mode %r", mode)
            return

        was_paused = self.polling_paused
        self.polling_mode = mode

        options = dict(self.config_entry.options or {})
        options[CONF_POLLING_MODE] = mode
        # No reload: nothing here changes what the entities are, only what the
        # coordinator does with them, and a reload would drop every reading the
        # frozen mode exists to keep.
        self.hass.config_entries.async_update_entry(self.config_entry, options=options)

        if self.polling_paused:
            if not was_paused:
                _LOGGER.info(
                    "Polling paused for %s:%d - closing the connection until it is resumed",
                    self.host,
                    self.port,
                )
            # Before the close, not after: a cycle still in flight would
            # otherwise find the socket gone and rebuild it, and nothing would
            # close it again until the mode is next touched.
            self.client.hold_closed = True
            await self.client.async_close_idle()
            # Tell the entities, so availability follows the mode immediately
            # instead of at the next tick that will not come.
            self.async_update_listeners()
            return

        _LOGGER.info("Polling resumed for %s:%d", self.host, self.port)
        # Start from a clean slate: the failure counts and the offline state all
        # describe a device nobody was talking to.
        self._link_offline = False
        self._connection_suspended = False
        self._suspension_reset_time = None
        self._consecutive_failures = 0
        self._consecutive_timeout_cycles = 0
        self._register_failures.clear()
        self._last_probe_at = None
        self.client.hold_closed = False
        try:
            await self.client.async_connect()
        except Exception as exc:  # noqa: BLE001 - the refresh reports it again
            _LOGGER.debug("Connect on resume failed, the refresh will retry: %s", exc)
        await self.async_request_refresh()

    def _probe_definition(self) -> dict | None:
        """The single register used to test whether a dead link is back.

        Any cheap register the firmware always answers will do; the state of
        charge is in every map. Nothing is done with the value - the point is
        whether an answer arrives at all.
        """
        for key in ("battery_soc", "inverter_state"):
            for definition in self._all_definitions:
                if (
                    definition.get("key") == key
                    and self._definition_register_count(definition) == 1
                ):
                    return definition

        # A map naming neither: the first single-register read serves as well.
        for definition in self._all_definitions:
            if self._definition_register_count(definition) == 1:
                return definition
        return None

    async def _async_probe_link(self, now) -> bool:
        """Read the probe register and report whether the device answered."""
        definition = self._probe_definition()
        if definition is None:
            return False

        self._last_probe_at = now
        self._suspension_reset_time = now + timedelta(
            seconds=self._offline_probe_interval
        )
        # Neither counted nor reported: a probe that fails while the battery is
        # off is the expected outcome, and saying so once a minute for as long
        # as it stays off is the noise this whole state exists to avoid.
        value = await self.async_read_value(
            definition, definition["key"], track_failure=False, quiet=True
        )
        return value is not None

    def _link_recovered(self) -> None:
        """Leave the offline state and let the next cycle read everything.

        Clearing the per-register failure counts is the point of this. They
        stretch a register's effective interval to as much as an hour, and they
        only reset on a successful read of that same register - so a battery
        switched back on would otherwise trickle its sensors in over the rest of
        that hour rather than filling the panel at once.
        """
        self._link_offline = False
        self._connection_suspended = False
        self._suspension_reset_time = None
        self._consecutive_failures = 0
        self._consecutive_timeout_cycles = 0
        self._register_failures.clear()
        _LOGGER.info("Modbus link to %s:%d is back", self.host, self.port)

    def _link_lost(self, now) -> None:
        """Enter the offline state, once, with one message to show for it."""
        self._link_offline = True
        self._connection_suspended = True
        self._last_probe_at = now
        self._suspension_reset_time = now + timedelta(
            seconds=self._offline_probe_interval
        )
        _LOGGER.warning(
            "No answer from %s:%d after %d cycles - treating the device as offline "
            "and probing one register every %ds until it answers again",
            self.host,
            self.port,
            self._consecutive_failures,
            self._offline_probe_interval,
        )

    def _is_absent_pack(self, definition: dict) -> bool:
        """Return True for a register belonging to a pack that is not installed.

        Only when the pack count was configured. On `PACK_COUNT_AUTO` every
        block is read, because an absent pack is recognised by the zeros it
        answers with and a block that is never asked for answers nothing.
        """
        if self.pack_count == PACK_COUNT_AUTO:
            return False
        register = definition.get("register")
        if register is None:
            return False
        try:
            index = (int(register) - PACK_REGISTER_BASE) // PACK_REGISTER_STRIDE + 1
        except (TypeError, ValueError):
            return False
        if not 1 <= index <= MAX_PACK_COUNT:
            return False
        return index > self.pack_count

    def _rs485_control_mode_definition(self) -> dict | None:
        """Return the switch definition for register 42000, if this model has it."""
        return next(
            (d for d in self.SWITCH_DEFINITIONS if d.get("key") == RS485_CONTROL_MODE_KEY),
            None,
        )

    def _check_rs485_control_mode(self, updated_data: dict) -> None:
        """Raise a repair issue when the device leaves RS485 control mode by itself.

        On firmware 150 the device resets register 42000 on its own — observed
        three times across three logs from one Venus E v3, each time in the same
        moment as a communication glitch and never after a write of ours. Reads
        keep working afterwards, so nothing looks broken; only control commands
        stop having an effect. A log line would not reach the person who needs
        to know, hence a repair issue with a button that switches it back on.

        Only a transition from on to off counts. A mode that is already off when
        Home Assistant starts is somebody's deliberate setting, not a fault.

        And only while this integration owns the mode - it switched it on and
        has not switched it off since. A second Modbus client that controls the
        battery (evcc holds it during a charging session, then writes the work
        mode back) produces exactly the same on-to-off transition. The register
        cannot tell the two apart; who switched it on can.
        """
        value = updated_data.get(RS485_CONTROL_MODE_KEY)
        if value is None:
            return

        definition = self._rs485_control_mode_definition()
        if not definition:
            return

        previous = self._last_rs485_control_mode
        self._last_rs485_control_mode = value

        if value == definition.get("command_on"):
            self._async_clear_rs485_control_mode_issue()
            return

        # Off, whatever the cause: the ownership ends here. Kept for the check
        # below, which still needs to know whether it was ours.
        owned = self._rs485_control_owned
        self._set_rs485_control_owned(False)

        if previous != definition.get("command_on"):
            return

        # Not ours to report: switched off from here (the switch, or a work mode
        # written through the select), or never switched on from here. Ownership
        # rather than a timestamp also covers the case that matters most: after
        # the repair flow has written "on", an "off" coming back is the device
        # refusing it — and that has to raise the issue again.
        if not owned:
            _LOGGER.info(
                "The control mode ended (register %s is %s, was %s) - not reported as a reset, "
                "since this integration did not hold it: switched off from here, or switched "
                "on and off by another Modbus client",
                definition.get("register"),
                value,
                previous,
            )
            return

        _LOGGER.warning(
            "The device dropped out of the control mode on its own (register %s is %s, was %s) - "
            "forced charge/discharge commands are still acknowledged but no longer acted on",
            definition.get("register"),
            value,
            previous,
        )
        self._async_create_rs485_control_mode_issue()

    async def async_restore_rs485_control_mode(self) -> bool:
        """Switch RS485 control mode back on. Entry point for the repair flow."""
        definition = self._rs485_control_mode_definition()
        if not definition:
            _LOGGER.error("This device has no RS485 control mode register")
            return False

        register = definition.get("register")
        value = definition.get("command_on")
        if register is None or value is None:
            _LOGGER.error("The RS485 control mode definition is incomplete")
            return False

        try:
            written = await self.async_write_value(
                register=register,
                value=value,
                key=RS485_CONTROL_MODE_KEY,
                scale=definition.get("scale", 1),
                unit=definition.get("unit"),
                entity_type="switch",
            )
        except HomeAssistantError:
            return False
        if not written:
            return False

        # Show the new state right away, the way the switch does. The next poll
        # confirms it — and raises the issue again if the device did not take it.
        self.data[RS485_CONTROL_MODE_KEY] = value
        self._last_rs485_control_mode = value
        self._async_clear_rs485_control_mode_issue()
        return True

    def _note_rs485_control_write(self, key: str, value: int) -> None:
        """Track whether a successful write of ours took or gave up the mode."""
        if key == RS485_CONTROL_MODE_KEY:
            definition = self._rs485_control_mode_definition() or {}
            self._set_rs485_control_owned(value == definition.get("command_on"))
        elif key == USER_WORK_MODE_KEY:
            # Same firmware byte: a work mode written from here ends the control
            # mode on purpose, and the drop that follows is not a reset.
            self._set_rs485_control_owned(False)

    def _set_rs485_control_owned(self, owned: bool) -> None:
        """Remember the ownership on the config entry, writing only on change."""
        if owned == self._rs485_control_owned:
            return
        self._rs485_control_owned = owned
        options = dict(self.config_entry.options or {})
        options[CONF_RS485_CONTROL_OWNED] = owned
        # No reload: this only decides whether a drop gets reported.
        self.hass.config_entries.async_update_entry(self.config_entry, options=options)

    def _async_create_rs485_control_mode_issue(self) -> None:
        """Surface the reset in Settings > System > Repairs."""
        try:
            from homeassistant.helpers import issue_registry as ir

            ir.async_create_issue(
                self.hass,
                DOMAIN,
                self._rs485_control_mode_issue_id,
                is_fixable=True,
                severity=ir.IssueSeverity.WARNING,
                translation_key=ISSUE_RS485_CONTROL_MODE_RESET,
                translation_placeholders={"device": self.config_entry.title},
                data={"entry_id": self.config_entry.entry_id},
            )
        except Exception as exc:
            _LOGGER.debug("Could not raise the RS485 control mode issue: %s", exc)

    def _async_clear_rs485_control_mode_issue(self) -> None:
        """Withdraw the repair issue once the mode is back on."""
        try:
            from homeassistant.helpers import issue_registry as ir

            ir.async_delete_issue(self.hass, DOMAIN, self._rs485_control_mode_issue_id)
        except Exception as exc:
            _LOGGER.debug("Could not clear the RS485 control mode issue: %s", exc)

    @property
    def _rs485_control_mode_issue_id(self) -> str:
        """One issue per config entry, so two devices do not share one."""
        return f"{ISSUE_RS485_CONTROL_MODE_RESET}_{self.config_entry.entry_id}"

    def _build_contiguous_read_groups(self, sensors: list[dict]) -> list[list[dict]]:
        """Group sensor definitions into register blocks.

        A definition joins the current block when it starts no further along
        than one register past the block's end. Two definitions may therefore
        share a register: register 34003 on the Venus A and D carries both
        `battery_cycle_count`, which every model has, and
        `battery_1_cycle_count`, which completes the per-pack family the panel
        reads. Requiring a strict step of one used to break the block between
        them and buy the same word a second time - one extra request per poll
        cycle, for a register already in the response.

        Values are decoded per definition from its own offset into the block,
        so an overlap costs nothing at decode time.

        A definition may also join across a small gap. A request costs about
        the same whatever it carries, so reading a handful of registers nobody
        asked for is cheaper than a second round trip - but only where the
        device tolerates it, which `_bad_gaps` records and `_max_read_gap`
        bounds. Both are per device, never assumed.

        Some definitions are never part of a block. One marked `isolated`, or
        one inside a range of `NO_BLOCK_READ_RANGES`, is read in a request of
        its own, and no block is allowed to span one of those ranges either,
        so a register that does something when it is read is only ever read
        because its own entity was enabled.
        """
        if not sensors:
            return []

        ordered = sorted(sensors, key=lambda definition: definition["register"])
        groups: list[list[dict]] = []
        current_group: list[dict] = []
        current_end: int | None = None

        for sensor in ordered:
            register = sensor["register"]
            span = self._definition_register_count(sensor)
            sensor_end = register + span - 1

            if self._is_isolated(sensor):
                # Close the running block first, so nothing after this
                # definition can bridge back across it.
                if current_group:
                    groups.append(current_group)
                current_group = []
                current_end = None
                groups.append([sensor])
                continue

            if not current_group:
                current_group = [sensor]
                current_end = sensor_end
                continue

            # `ordered` is sorted by register, so the block can only grow to the
            # right - but an overlapping definition may end short of one already
            # in the block, which must not pull the block's end back.
            gap = register - current_end - 1 if current_end is not None else 0
            bridgeable = gap <= 0 or (
                gap <= self._max_read_gap and not self._gap_is_refused(current_end, register)
            )
            if (
                current_end is not None
                and bridgeable
                and sensor_end - current_group[0]["register"] < MAX_READ_WORDS
                and not self._touches_no_block_range(current_group[0]["register"], sensor_end)
            ):
                current_group.append(sensor)
                current_end = max(current_end, sensor_end)
                continue

            groups.append(current_group)
            current_group = [sensor]
            current_end = sensor_end

        if current_group:
            groups.append(current_group)

        return groups

    def _touches_no_block_range(self, first: int, last: int) -> bool:
        """Does the register span first..last overlap a no-block range?"""
        return any(first <= high and low <= last for low, high in self._no_block_ranges)

    def _is_isolated(self, definition: dict) -> bool:
        """Must this definition be read in a request of its own?"""
        if definition.get("isolated") is True:
            return True
        register = definition["register"]
        last = register + self._definition_register_count(definition) - 1
        return self._touches_no_block_range(register, last)

    @staticmethod
    def _parse_no_block_ranges(raw) -> list[tuple[int, int]]:
        """Read NO_BLOCK_READ_RANGES: a list of [first, last] register pairs.

        A malformed entry is skipped with a warning rather than failing the
        whole map; a single number stands for a range of one register.
        """
        ranges: list[tuple[int, int]] = []
        for item in raw or []:
            try:
                if isinstance(item, (list, tuple)) and len(item) == 2:
                    low, high = int(item[0]), int(item[1])
                else:
                    low = high = int(item)
            except (TypeError, ValueError):
                _LOGGER.warning("Ignoring malformed NO_BLOCK_READ_RANGES entry %r", item)
                continue
            if low > high:
                low, high = high, low
            ranges.append((low, high))
        return ranges

    def _gap_is_refused(self, left: int, right: int) -> bool:
        """Has the device refused a block that spanned this gap?

        Containment rather than equality, because a refusal is recorded for the
        registers that were actually asked for in that cycle, and a later cycle
        may ask for a different subset and so describe the same dead ground
        with a narrower pair. A recorded refusal therefore rules out every gap
        inside it. That errs towards splitting a block that might have worked -
        the cost is one request - while a gap already served is protected by
        `_good_gaps` and never recorded in the first place.
        """
        return any(bad_left <= left and right <= bad_right for bad_left, bad_right in self._bad_gaps)

    @staticmethod
    def _bridged_gaps(group: list[dict]) -> list[tuple[int, int]]:
        """Return the gaps a block spans, as (last needed, next needed) pairs.

        Recomputed from the group rather than carried alongside it, so there is
        one description of a block and not two that can drift apart.
        """
        gaps: list[tuple[int, int]] = []
        end: int | None = None
        for sensor in sorted(group, key=lambda definition: definition["register"]):
            register = sensor["register"]
            if end is not None and register > end + 1:
                gaps.append((end, register))
            span = register + MarstekCoordinator._definition_register_count(sensor) - 1
            end = span if end is None else max(end, span)
        return gaps

    def _note_gaps_survived(self, group: list[dict]) -> None:
        """Record that this block's gaps are ones the device serves."""
        for gap in self._bridged_gaps(group):
            if gap not in self._good_gaps:
                self._good_gaps.add(gap)
                _LOGGER.debug("Gap %d -> %d is served by the device", *gap)

    def _note_gaps_refused(self, group: list[dict]) -> None:
        """Record that the device refused a block, and stop bridging its gaps.

        Only ever called for a refusal, never for a timeout. A gap that has
        been served before is left alone: a device can decline a request it
        served a minute ago for reasons that have nothing to do with which
        registers it covers, and losing a saving permanently over one of those
        is the failure mode this guards against.
        """
        learned = False
        for gap in self._bridged_gaps(group):
            if gap in self._good_gaps or gap in self._bad_gaps:
                continue
            self._bad_gaps.add(gap)
            learned = True
            _LOGGER.info(
                "Device refused a block spanning %d -> %d; reading those separately from now on",
                *gap,
            )
        if learned:
            self._persist_gap_memory()

    def _persist_gap_memory(self) -> None:
        """Store the refused gaps on the config entry, keyed by firmware."""
        options = dict(self.config_entry.options or {})
        options[CONF_BAD_GAPS] = sorted([left, right] for left, right in self._bad_gaps)
        if self._gap_memory_firmware is not None:
            options[CONF_BAD_GAPS_FIRMWARE] = self._gap_memory_firmware
        # No reload: this changes how the registers are fetched, not which
        # entities exist, and a reload here would throw away every reading.
        self.hass.config_entries.async_update_entry(self.config_entry, options=options)

    def _sync_gap_memory_with_firmware(self) -> None:
        """Drop what was learned under a different firmware.

        Which registers a device serves can change with its firmware, so a
        memory learned under one build says nothing about the next. Cheap to
        re-learn - a refusal costs one request - and wrong to carry forward.
        """
        firmware = None
        if isinstance(self.data, dict):
            firmware = self.data.get(GAP_MEMORY_FIRMWARE_KEY)
        if firmware is None:
            return
        firmware = str(firmware)
        if firmware == self._gap_memory_firmware:
            return
        if self._gap_memory_firmware is not None and (self._bad_gaps or self._good_gaps):
            _LOGGER.info(
                "Firmware changed from %s to %s, forgetting %d learned gap(s)",
                self._gap_memory_firmware,
                firmware,
                len(self._bad_gaps),
            )
            self._bad_gaps.clear()
            self._good_gaps.clear()
        self._gap_memory_firmware = firmware
        self._persist_gap_memory()

    @staticmethod
    def _definitions_by_key(definitions: list[dict]) -> dict[str, dict]:
        """Return definitions indexed by key."""
        return {definition["key"]: definition for definition in definitions}

    def _get_definition_for_key(self, key: str) -> dict | None:
        """Return the first matching definition for a key across writable entity sections."""
        for definitions in (
            self.NUMBER_DEFINITIONS,
            self.SELECT_DEFINITIONS,
            self.SWITCH_DEFINITIONS,
            self.BUTTON_DEFINITIONS,
            self.TEXT_DEFINITIONS,
            # The clock button refreshes the clock sensor.
            [d for d in self.SENSOR_DEFINITIONS if d.get("custom_fw")],
        ):
            for definition in definitions:
                if definition.get("key") == key:
                    return definition
        return None

    def _get_post_write_refresh_targets(self, key: str) -> list[str]:
        """Return sensor keys that should be refreshed shortly after a successful write."""
        if not key:
            return []

        definition = self._get_definition_for_key(key)
        if not definition:
            return []

        affects = definition.get("affects", [])
        if isinstance(affects, str):
            return [affects] if affects else []
        if isinstance(affects, (list, tuple, set)):
            return [str(item) for item in affects if str(item).strip()]
        return []

    def _cancel_pending_post_write_refresh(self) -> None:
        """Cancel any pending post-write refresh loop so a new write can restart it."""
        task = getattr(self, "_post_write_refresh_task", None)
        if task is not None and not task.done():
            task.cancel()
        self._post_write_refresh_task = None

    def _cancel_power_follow(self) -> None:
        """Stop following the power readings."""
        task = getattr(self, "_power_follow_task", None)
        if task is not None and not task.done():
            task.cancel()
        self._power_follow_task = None

    def _schedule_post_write_refresh(self, key: str, changed: bool = True) -> None:
        """Re-read what a successful write affects.

        The power readings are followed until they settle, unless the written
        value is the one the register already got: then nothing will move.
        Everything else is re-read once. The two do not cancel each other.
        """
        targets = self._get_post_write_refresh_targets(key)

        followed = [target for target in targets if target in FOLLOWED_KEYS]
        if followed and changed:
            self._cancel_power_follow()
            self._power_follow_task = self.hass.async_create_task(
                self._async_follow_power_after_write(key, followed)
            )

        others = [target for target in targets if target not in FOLLOWED_KEYS]
        if others:
            self._cancel_pending_post_write_refresh()
            self._post_write_refresh_task = self.hass.async_create_task(
                self._async_refresh_affected_keys_after_write(key, others)
            )

    def _power_follow_plan(self, targets: list[str]) -> tuple[list[str], list[dict]]:
        """Return the values to watch and the registers to read for them.

        Only values the poll has already delivered are followed. A calculated
        battery power is read through the registers it is made of.
        """
        sensors = {d["key"]: d for d in self.SENSOR_DEFINITIONS if d.get("register") is not None}
        derived = {d["key"]: d for d in self.BATTERY_POWER_SENSOR_DEFINITIONS}
        watched: list[str] = []
        reads: dict[str, dict] = {}
        for target in targets:
            if target not in self.data:
                continue
            if target in derived:
                sources = derived[target].get("dependency_keys", {}).values()
                found = [sensors[s] for s in sources if s in sensors and s in self.data]
            else:
                found = [sensors[target]] if target in sensors else []
            if not found:
                _LOGGER.warning("No register found to re-read '%s' after a write", target)
                continue
            watched.append(target)
            reads.update({sensor["key"]: sensor for sensor in found})
        return watched, list(reads.values())

    async def _async_read_now(self, sensors: list[dict]) -> dict[str, object] | None:
        """Read the given registers now, from the mirror block where possible.

        Returns None unless every one of them answered.
        """
        values: dict[str, object] = {}
        mirrored: list[tuple[dict, int, int]] = []
        direct: list[dict] = []
        for sensor in sensors:
            mirror_key = self._mirror_key(sensor) if self.mirror_active else None
            if mirror_key is None:
                direct.append(sensor)
            else:
                mirrored.append((sensor, *mirror_key))

        if mirrored:
            for start, count, items in self._mirror.plan(mirrored):
                found, _ = await self._async_read_mirror_request(start, count, items)
                values.update(found)
        for sensor in direct:
            value = await self.async_read_value(sensor, sensor["key"], track_failure=False)
            if value is None:
                return None
            values[sensor["key"]] = value

        if any(sensor["key"] not in values for sensor in sensors):
            return None
        return values

    async def _async_follow_power_after_write(self, key: str, targets: list[str]) -> None:
        """Publish the power readings while the battery ramps to a new value."""
        if not isinstance(self.data, dict):
            return
        watched, sensors = self._power_follow_plan(targets)
        if not watched:
            return

        def current() -> dict[str, float]:
            # Calculated values are stored scaled already and have no scale.
            return {k: float(self.data[k]) for k in watched}

        try:
            tracker = SettleTracker(current())
        except (TypeError, ValueError):
            return

        started = monotonic()
        await asyncio.sleep(FIRST_READ_DELAY)
        while True:
            values = await self._async_read_now(sensors)
            if values is None:
                _LOGGER.debug("Stopped following after '%s': read failed", key)
                return
            self.data.update(values)
            self._derive_battery_power()
            # Not async_set_updated_data: that would push the next poll back
            # with every reading.
            self.async_update_listeners()

            now = monotonic()
            tracker.add(now, current())
            if tracker.settled(now):
                _LOGGER.debug("Power settled %.1fs after writing '%s'", now - started, key)
                return
            if now - started >= SETTLE_TIMEOUT:
                _LOGGER.debug("Power not settled %.0fs after writing '%s'", SETTLE_TIMEOUT, key)
                return
            await asyncio.sleep(READ_INTERVAL)

    async def _async_refresh_affected_keys_after_write(self, key: str, targets: list[str]) -> None:
        """Re-read affected keys shortly after a write, retrying until values settle."""
        if not targets:
            return

        for attempt in range(5):
            if attempt == 0:
                await asyncio.sleep(3.5)
            else:
                await asyncio.sleep(0.5)

            for target in targets:
                definition = self._get_definition_for_key(target)
                if not definition:
                    continue

                value = await self.async_read_value(definition, target, track_failure=False)
                if value is not None:
                    if not isinstance(self.data, dict):
                        self.data = {}
                    previous_value = self.data.get(target)
                    self.data[target] = value
                    self.async_set_updated_data(self.data)
                    if previous_value != value:
                        _LOGGER.debug(
                            "Post-write refresh updated '%s' after write to '%s' to %s",
                            target,
                            key,
                            value,
                        )
                        return

    def register_entity_type(self, key: str, entity_type: str):
        """Register the entity type for a given sensor key.
        For calculated sensors with dependencies, ensure all dependency keys are registered.
        """
        self._entity_types[key] = entity_type

        # Register all dependency keys with entity type and scale
        definition = next((d for d in self.SENSOR_DEFINITIONS if d.get("key") == key), None)
        if definition and "dependency_keys" in definition:
            for dep_alias, dep_key in definition["dependency_keys"].items():
                if dep_key not in self._entity_types:
                    # Use the same entity type as the parent sensor
                    self._entity_types[dep_key] = entity_type

                # Retrieve scale from the dependency sensor definition
                dep_def = next((d for d in self.SENSOR_DEFINITIONS if d.get("key") == dep_key), None)
                if dep_def:
                    scale = dep_def.get("scale")
                    if scale is not None:
                        self._scales[dep_key] = scale

    def get_connection_diagnostics(self) -> dict:
        """Return diagnostic information about the connection."""
        from homeassistant.util.dt import utcnow
        now = utcnow()
        
        diagnostics = {
            "host": self.host,
            "port": self.port,
            "consecutive_failures": self._consecutive_failures,
            "connection_suspended": self._connection_suspended,
            "last_successful_read": self._last_successful_read.isoformat() if self._last_successful_read else None,
            "connection_established_at": self._connection_established_at.isoformat() if self._connection_established_at else None,
        }
        
        if self._connection_suspended and self._suspension_reset_time:
            diagnostics["suspension_expires_in_seconds"] = (self._suspension_reset_time - now).total_seconds()
        
        return diagnostics

    def get_connection_health_threshold_seconds(self) -> int:
        """Return the stale threshold used for the connection health entity."""
        min_interval = min(self.scan_intervals.values()) if self.scan_intervals else 30
        return max(int(min_interval) * 3, 60)

    def is_connection_healthy(self) -> bool:
        """Return True when Modbus communication is considered healthy."""
        from homeassistant.util.dt import utcnow

        if self.polling_paused or self._connection_suspended or self._last_successful_read is None:
            return False

        age_seconds = (utcnow() - self._last_successful_read).total_seconds()
        return age_seconds <= self.get_connection_health_threshold_seconds()

    def is_connection_degraded(self) -> bool:
        """Return True when communication still works but recent polling was partial."""
        stats = self._last_cycle_stats or {}
        attempted_reads = int(stats.get("attempted_reads", 0) or 0)
        successful_reads = int(stats.get("successful_reads", 0) or 0)
        timeout_reads = int(stats.get("timeout_reads", 0) or 0)

        return successful_reads > 0 and (
            successful_reads < attempted_reads
            or timeout_reads > 0
            or self._consecutive_timeout_cycles > 0
        )

    def get_connection_health_attributes(self) -> dict:
        """Return diagnostic state attributes for the Modbus connection entity."""
        stats = self._last_cycle_stats or {}
        # Paused outranks offline: the device may well be answering, nobody is
        # asking. Saying "offline" there would send people looking for a fault.
        health = "paused" if self.polling_paused else "offline"
        if self.is_connection_healthy():
            health = "degraded" if self.is_connection_degraded() else "ok"

        return {
            "health": health,
            "degraded": self.is_connection_degraded(),
            "last_successful_read": self._last_successful_read.isoformat() if self._last_successful_read else None,
            "last_failed_read": self._last_failed_read.isoformat() if self._last_failed_read else None,
            "last_reconnect_time": self._last_reconnect_time.isoformat() if self._last_reconnect_time else None,
            "reconnect_attempts": self._reconnect_attempts,
            "half_open_reconnects": self._half_open_reconnects,
            "last_block_timeout_time": self._last_block_timeout_time.isoformat() if self._last_block_timeout_time else None,
            "last_block_timeout_registers": self._last_block_timeout_registers,
            "last_block_timeout_count": self._last_block_timeout_count,
            "last_block_timeout_keys": self._last_block_timeout_keys,
            "last_block_read_duration": self._last_block_read_duration,
            "attempted_reads": int(stats.get("attempted_reads", 0) or 0),
            "successful_reads": int(stats.get("successful_reads", 0) or 0),
            "timeout_reads": int(stats.get("timeout_reads", 0) or 0),
            "consecutive_failures": self._consecutive_failures,
            "consecutive_timeout_cycles": self._consecutive_timeout_cycles,
            "connection_suspended": self._connection_suspended,
            "polling_mode": self.polling_mode,
            "stale_after_seconds": self.get_connection_health_threshold_seconds(),
        }

    async def async_init(self):
        """Asynchronously initialize the Modbus connection."""
        from homeassistant.util.dt import utcnow
        connected = await self.client.async_connect()
        if not connected:
            _LOGGER.error("Failed to connect to Modbus device at %s:%d", self.host, self.port)
        else:
            self._connection_established_at = utcnow()
            _LOGGER.info("Successfully connected to Modbus device at %s:%d", self.host, self.port)
        return connected

    def async_start_first_refresh(self) -> None:
        """Run the first poll cycle as a background task of the config entry.

        The setup used to await it, which held up Home Assistant's whole start
        for as long as the cycle took: every enabled value, one request after
        the other, tens of seconds on a slow link. A background task of the
        entry blocks neither the start nor an unload.

        It is the regular refresh, under the coordinator's own lock, so it never
        overlaps a scheduled cycle. Started eagerly, it takes that lock and
        cancels the interval timer before setup returns; the regular schedule
        starts when this cycle ends.
        """
        self._first_refresh_task = self.config_entry.async_create_background_task(
            self.hass,
            self._async_first_refresh_and_packs(),
            name=f"marstek_modbus_suite first refresh {self.host}:{self.port}",
        )

    async def _async_first_refresh_and_packs(self) -> None:
        """First poll cycle, then the pack entities follow the pack count."""
        await self.async_refresh()
        try:
            await self._async_sync_pack_entities()
        except Exception as err:  # noqa: BLE001 - visibility is a convenience
            _LOGGER.warning("Could not adjust the pack entities: %s", err)

    async def _async_sync_pack_entities(self) -> None:
        """Disable the entities of absent packs, enable those of present ones.

        Once per setup, from the pack count the BMS reports (32109). Only with
        the pack count option on automatic, and only for a plausible reading.
        """
        version = str((self.config_entry.data or {}).get("device_version") or "").strip().lower()
        if self.pack_count != PACK_COUNT_AUTO or version not in PACK_COUNT_VERSIONS:
            return
        count = self.data.get("bms_pack_count") if isinstance(self.data, dict) else None
        if not isinstance(count, (int, float)) or not 1 <= int(count) <= MAX_PACK_COUNT:
            _LOGGER.debug("Pack entities left as they are: pack count reads %s", count)
            return
        count = int(count)

        store = Store(self.hass, 1, f"{DOMAIN}.pack_hidden.{self.config_entry.entry_id}")
        hidden = set((await store.async_load()) or [])
        definitions = [
            definition
            for name in dir(self)
            if name.endswith("_DEFINITIONS")
            for definition in (getattr(self, name, None) or [])
            if isinstance(definition, dict)
        ]
        pack_keys = pack_index_by_key(definitions)
        registry = er.async_get(self.hass)
        prefix = f"{self.config_entry.entry_id}_"
        entries = {
            entry.unique_id[len(prefix):]: entry
            for entry in er.async_entries_for_config_entry(registry, self.config_entry.entry_id)
            if entry.unique_id.startswith(prefix)
        }
        to_disable, to_enable = plan_pack_visibility(
            pack_keys,
            count,
            {key: entry.disabled_by for key, entry in entries.items()},
            hidden,
        )
        for key in to_disable:
            registry.async_update_entity(
                entries[key].entity_id, disabled_by=er.RegistryEntryDisabler.INTEGRATION
            )
        # Home Assistant reloads the entry on its own, some seconds after an
        # entity got enabled.
        for key in to_enable:
            registry.async_update_entity(entries[key].entity_id, disabled_by=None)
        new_hidden = (hidden | to_disable) - to_enable
        if new_hidden != hidden:
            await store.async_save(sorted(new_hidden))
        if to_disable or to_enable:
            _LOGGER.info(
                "Pack count %d: disabled %d, enabled %d pack entities",
                count,
                len(to_disable),
                len(to_enable),
            )

    async def async_cancel_first_refresh(self) -> None:
        """Stop a first cycle that is still running.

        Must happen before the connection is closed: a cycle left running would
        otherwise reconnect on its next read and leave a socket behind.
        """
        task = self._first_refresh_task
        self._first_refresh_task = None
        if task is None or task.done():
            return
        task.cancel()
        # asyncio.wait rather than await: it does not raise the task's
        # cancellation into the caller.
        await asyncio.wait({task})

    def _publish_first_cycle_values(self, updated_data: dict) -> None:
        """Hand what the first cycle has read so far to the entities.

        Called between the stages of the first cycle, so the fast values do not
        wait for the slow ones. Register values only: derived and calculated
        values wait for the complete cycle, so nothing shows a figure built on
        half the inputs. Uses no `async_set_updated_data`, which would restart
        the interval timer under the running cycle.
        """
        self._commit_cycle_values(updated_data, derive=False)
        self.partial_update = True
        try:
            self.async_update_listeners()
        finally:
            self.partial_update = False


    async def async_load_registers(self, version: str | None = None):
        """Load register definitions from YAML (off the event loop) and populate coordinator attributes.

        This method must be called from async context (and will run the blocking
        YAML load in the executor) to avoid performing file I/O inside __init__.
        """
        # Determine used version and handle legacy/missing tokens the same way
        raw_device_version = (version or "") or ""
        if not str(raw_device_version).strip():
            # No device_version configured; use default first supported version
            used_version = SUPPORTED_VERSIONS[0]
        else:
            used_version = raw_device_version

        try:
            self._loaded_project = (self.config_entry.data or {}).get(CONF_CUSTOM_FW_PROJECT)
            data = await self.hass.async_add_executor_job(
                get_registers, used_version, self._loaded_project
            )
            self.SENSOR_DEFINITIONS = data.get("SENSOR_DEFINITIONS", [])
            self.BINARY_SENSOR_DEFINITIONS = data.get("BINARY_SENSOR_DEFINITIONS", [])
            self.SELECT_DEFINITIONS = data.get("SELECT_DEFINITIONS", [])
            self.SWITCH_DEFINITIONS = data.get("SWITCH_DEFINITIONS", [])
            self.NUMBER_DEFINITIONS = data.get("NUMBER_DEFINITIONS", [])
            self.BUTTON_DEFINITIONS = data.get("BUTTON_DEFINITIONS", [])
            self.TEXT_DEFINITIONS = data.get("TEXT_DEFINITIONS", [])
            self.EFFICIENCY_SENSOR_DEFINITIONS = data.get("EFFICIENCY_SENSOR_DEFINITIONS", [])
            self.SOLAR_POWER_SENSOR_DEFINITIONS = data.get("SOLAR_POWER_SENSOR_DEFINITIONS", [])
            self.VERSION_SENSOR_DEFINITIONS = data.get("VERSION_SENSOR_DEFINITIONS", [])
            self.STORED_ENERGY_SENSOR_DEFINITIONS = data.get("STORED_ENERGY_SENSOR_DEFINITIONS", [])
            self.CYCLE_SENSOR_DEFINITIONS = data.get("CYCLE_SENSOR_DEFINITIONS", [])
            self.RUNTIME_SENSOR_DEFINITIONS = data.get("RUNTIME_SENSOR_DEFINITIONS", [])
            self.BATTERY_LIFE_SENSOR_DEFINITIONS = data.get(
                "BATTERY_LIFE_SENSOR_DEFINITIONS", []
            )
            self.ENERGY_WINDOW_SENSOR_DEFINITIONS = data.get(
                "ENERGY_WINDOW_SENSOR_DEFINITIONS", []
            )
            self.BACKUP_RESERVE_SENSOR_DEFINITIONS = data.get(
                "BACKUP_RESERVE_SENSOR_DEFINITIONS", []
            )
            self.CELL_VOLTAGE_DELTA_SENSOR_DEFINITIONS = data.get(
                "CELL_VOLTAGE_DELTA_SENSOR_DEFINITIONS", []
            )
            self.BITFIELD_TEXT_SENSOR_DEFINITIONS = data.get(
                "BITFIELD_TEXT_SENSOR_DEFINITIONS", []
            )
            self.GRID_POWER_SENSOR_DEFINITIONS = data.get(
                "GRID_POWER_SENSOR_DEFINITIONS", []
            )
            self.BMS_POWER_SENSOR_DEFINITIONS = data.get(
                "BMS_POWER_SENSOR_DEFINITIONS", []
            )
            self.BATTERY_POWER_SENSOR_DEFINITIONS = data.get(
                "BATTERY_POWER_SENSOR_DEFINITIONS", []
            )
            self.MIRROR_SENSOR_DEFINITIONS = data.get("MIRROR_SENSOR_DEFINITIONS", [])
            self.PACK_AGGREGATE_SENSOR_DEFINITIONS = data.get(
                "PACK_AGGREGATE_SENSOR_DEFINITIONS", []
            )
            self._custom_fw_keys = set()
            self.BALANCING_BINARY_SENSOR_DEFINITIONS = []
            self._mirror = None
            model = str(used_version).strip().lower()
            self._custom_fw_wanted = model in CUSTOM_FW_DEVICE_VERSIONS
            if self._custom_fw_wanted:
                self._build_rules = await self.hass.async_add_executor_job(
                    load_build_rules, REGISTER_FILES[model]
                )
            # Entities exist once a released project has been seen; they stay
            # for later starts and after a flash back to stock.
            if self._custom_fw_wanted and self._loaded_project is not None:
                self._append_custom_fw_definitions(data)
                try:
                    self._mirror = await self.hass.async_add_executor_job(MirrorMap.load)
                except Exception as err:  # noqa: BLE001 - the originals still work
                    _LOGGER.warning("Mirror block map not loaded: %s", err)
            self._no_block_ranges = self._parse_no_block_ranges(
                data.get("NO_BLOCK_READ_RANGES")
            )
            # Combine into a single list for polling
            self._all_definitions = (
                self.SENSOR_DEFINITIONS
                + self.BINARY_SENSOR_DEFINITIONS
                + self.SELECT_DEFINITIONS
                + self.NUMBER_DEFINITIONS
                + self.SWITCH_DEFINITIONS
                + self.TEXT_DEFINITIONS
            )
            _LOGGER.debug("Loaded register definitions for version '%s' (%d entries)", used_version, len(self._all_definitions))
        except Exception as e:
            _LOGGER.warning("Failed to load register definitions for version '%s': %s", used_version, e)
            # Keep empty definitions as fallback; platforms will see no entities
            self._all_definitions = []

    def _append_custom_fw_definitions(self, data: dict) -> None:
        """Add the custom firmware definitions to the regular sections.

        Each one is marked, so polling, writing and availability can hold it
        back while the device does not report the custom firmware.
        """
        for section in (
            "SENSOR_DEFINITIONS",
            "BINARY_SENSOR_DEFINITIONS",
            "NUMBER_DEFINITIONS",
            "SWITCH_DEFINITIONS",
            "SELECT_DEFINITIONS",
            "BUTTON_DEFINITIONS",
            "TEXT_DEFINITIONS",
        ):
            extra = [
                {**definition, "custom_fw": True}
                for definition in data.get(f"CUSTOM_FW_{section}", [])
            ]
            self._custom_fw_keys.update(definition["key"] for definition in extra)
            setattr(self, section, list(getattr(self, section)) + extra)
        # `affects` makes a write re-read the source sensor right away.
        self.SELECT_DEFINITIONS = [
            {
                **definition,
                "state_source": CUSTOM_FW_SELECT_STATE_SOURCES[definition["key"]],
                "affects": [
                    *definition.get("affects", []),
                    CUSTOM_FW_SELECT_STATE_SOURCES[definition["key"]]["key"],
                ],
            }
            if definition["key"] in CUSTOM_FW_SELECT_STATE_SOURCES
            else definition
            for definition in self.SELECT_DEFINITIONS
        ]
        self._append_balancing_definitions()
        _LOGGER.info("Custom FW registers on: %d definitions", len(self._custom_fw_keys))

    def _append_balancing_definitions(self) -> None:
        """Add the binary sensors that are read off the balancing mask (20045).

        One per pack slot plus one for the whole stack. They have no register of
        their own: they depend on `custom_fw_balancing_mask`, which is how it
        keeps being polled while its own (diagnostic) sensor is switched off.
        The pack slots the stack does not have are disabled by the pack sync.
        """
        if BALANCING_MASK_KEY not in self._custom_fw_keys:
            return
        dependency = {"mask": BALANCING_MASK_KEY}
        definitions = [
            {
                "key": f"custom_fw_balancing_pack_{index}",
                "pack_index": index,
                "dependency_keys": dependency,
                "custom_fw": True,
                "feature": 20,
                "category": "diagnostic",
                "icon": "mdi:battery-sync",
            }
            for index in range(1, MAX_PACK_COUNT + 1)
        ]
        definitions.append(
            {
                "key": BALANCING_ACTIVE_KEY,
                "dependency_keys": dependency,
                "custom_fw": True,
                "feature": 20,
                "category": "diagnostic",
                "icon": "mdi:battery-sync",
            }
        )
        self._custom_fw_keys.update(definition["key"] for definition in definitions)
        self.BALANCING_BINARY_SENSOR_DEFINITIONS = definitions

    @property
    def active_pack_count(self) -> int:
        """How many packs the stack has: the option if pinned, else the BMS's own count.

        MAX_PACK_COUNT while neither is known, so nothing is hidden on a guess.
        """
        if self.pack_count != PACK_COUNT_AUTO:
            return self.pack_count
        count = self.data.get("bms_pack_count") if isinstance(self.data, dict) else None
        if isinstance(count, (int, float)) and 1 <= int(count) <= MAX_PACK_COUNT:
            return int(count)
        return MAX_PACK_COUNT

    @property
    def discharge_floor(self) -> float:
        """Lower end of the usable window, in percent.

        Custom firmware exposes the depth of discharge in 48002, so the floor
        follows what the device really uses (100 - DoD). Everything else keeps
        the configured value, as stock firmware cannot be read back.
        """
        if self.custom_fw_verified and isinstance(self.data, dict):
            dod = self.data.get("custom_fw_depth_of_discharge")
            if isinstance(dod, (int, float)) and 30 <= dod <= 95:
                return 100.0 - float(dod)
        return self._configured_discharge_floor

    def definition_available(self, definition: dict) -> bool:
        """False for a custom firmware definition on a device without it."""
        if not definition.get("custom_fw"):
            return True
        if not self.custom_fw_verified:
            return False
        own = definition.get("project")
        if own is not None and own != self.custom_fw_project:
            return False
        feature = definition.get("feature")
        if feature is not None and feature not in self.custom_fw_features:
            return False
        rules = self._rules_of(definition)
        if not serves_definition(self.custom_fw_build, rules):
            return False
        pack = definition.get("pack_index")
        if pack is not None and pack > self.active_pack_count:
            return False
        if "min_bms" not in rules:
            return True
        data = self.data if isinstance(self.data, dict) else {}
        return bms_serves(rules, data, self.active_pack_count)

    def _rules_of(self, definition: dict) -> dict:
        """What differs per build for one definition, as its project states it.

        A project's own definition carries it itself, everything else is looked
        up in the project's <model>_builds.yaml.
        """
        if definition.get("project") is not None:
            return definition
        table = self._build_rules.get(self.custom_fw_project, {})
        return table.get(definition.get("key"), {})

    def storage_attributes(self, definition: dict) -> dict:
        """The `write_storage` attribute the panel marks its controls with."""
        storage = self._storage_of(definition)
        return {"write_storage": storage} if storage else {}

    def _storage_of(self, definition: dict) -> str | None:
        """EEPROM, RAM or unknown. Nothing is guessed for a custom firmware."""
        if self.custom_fw_verified:
            return write_storage(self._rules_of(definition), self.custom_fw_build)
        if definition.get("custom_fw") or self._custom_fw_block_seen:
            return None
        # Builds from before the block still answer with 9xx in 30200. What
        # some build stores differently from stock is left unmarked there.
        data = self.data if isinstance(self.data, dict) else {}
        key = definition.get("key")
        if is_custom_fw_version(data.get("ems_version")) and any(
            "eeprom_from_build" in table.get(key, {})
            for table in self._build_rules.values()
        ):
            return None
        return definition.get("storage")

    @property
    def unlocked_while_calibrating(self) -> list[str]:
        """Entities a running calibration charge does not lock, beyond its own."""
        if not self.custom_fw_verified or self.custom_fw_build is None:
            return []
        build = normalize_version(self.custom_fw_build)
        return [
            key
            for key, rules in self._build_rules.get(self.custom_fw_project, {}).items()
            if build >= rules.get("writable_while_calibrating_from_build", build + 1)
        ]

    @property
    def calibration_running(self) -> bool:
        """Whether the last reading says a calibration charge is running."""
        data = self.data if isinstance(self.data, dict) else {}
        return any(
            data.get(key) in CALIBRATION_RUNNING_STATES
            for key in (CALIBRATION_STATUS_KEY, CALIBRATION_SWITCH_KEY)
        )

    @contextmanager
    def undo_on_refusal(self, *keys: str):
        """Take back optimistic values when the write inside is refused."""
        data = self.data if isinstance(self.data, dict) else {}
        before = {key: data[key] for key in keys if key in data}
        try:
            yield
        except HomeAssistantError:
            if isinstance(self.data, dict):
                for key in keys:
                    if key in before:
                        self.data[key] = before[key]
                    else:
                        self.data.pop(key, None)
            self.async_update_listeners()
            raise

    @property
    def _can_calibrate(self) -> bool:
        """Whether this model can run the calibration that locks writes.

        Asked of the model, not of the custom firmware option: the lock holds
        whoever started the calibration and whatever is configured here.
        """
        version = (self.config_entry.data or {}).get("device_version")
        return str(version or "").strip().lower() in CUSTOM_FW_DEVICE_VERSIONS

    async def _async_refuse_if_calibrating(self) -> None:
        """Raise a readable error when a "busy" answer is the calibration lock.

        Reads the status, so the switch and the panel show the lock at once.
        """
        # 48017 is a custom register: not to be read from any other firmware.
        if not await self.async_verify_custom_fw():
            return
        if 13 not in self.custom_fw_features:
            return
        status = await self.async_read_value(
            {"register": CALIBRATION_STATUS_REGISTER, "data_type": "uint16"},
            CALIBRATION_STATUS_KEY,
            track_failure=False,
        )
        if status not in CALIBRATION_RUNNING_STATES:
            return
        if not isinstance(self.data, dict):
            self.data = {}
        self.data[CALIBRATION_STATUS_KEY] = status
        self.data[CALIBRATION_SWITCH_KEY] = status
        self.async_update_listeners()
        if not self._calibration_lock_logged:
            self._calibration_lock_logged = True
            _LOGGER.info(
                "%s:%s: a calibration charge is running, the device refuses other "
                "writes until it ends",
                self.host,
                self.port,
            )
        raise ServiceValidationError(
            translation_domain=DOMAIN, translation_key="calibration_locked"
        )

    def source_option(self, definition: dict) -> tuple[bool, str | None]:
        """Return (applies, option) for a select with a `state_source`.

        Does not apply while the source sensor is unavailable or not polled, so
        the select then shows its own register.
        """
        source = definition.get("state_source")
        if not source:
            return False, None
        sensor = self._get_definition_for_key(source["key"])
        if sensor is None or not self.definition_available(sensor):
            return False, None
        raw = (self.data or {}).get(source["key"])
        if raw is None:
            return False, None
        return True, source["options"].get(raw)

    async def async_verify_custom_fw(self, force: bool = False) -> bool:
        """Whether the custom registers are released on this device.

        Decided by the identification block (20900-20915): a project that is
        part of the integration, built for the model this entry is set up as.
        Register 30200 is only kept for display. The result is cached for
        the current connection; `force` asks again, as every write and the
        options dialog do. No answer counts as not verified and is asked again
        next time.
        """
        if self.polling_paused:
            return False
        generation = self.client._connect_generation
        if not force and self._custom_fw_checked is not None:
            checked_generation, checked_at = self._custom_fw_checked
            lifetime = (
                CUSTOM_FW_RECHECK_SECONDS
                if self.custom_fw_verified
                else CUSTOM_FW_RECHECK_NEGATIVE_SECONDS
            )
            if checked_generation == generation and monotonic() - checked_at < lifetime:
                return self.custom_fw_verified

        answered, block, version = await self._async_identify_custom_fw()
        reason = None
        projects: dict = {}
        if answered:
            projects = await self.hass.async_add_executor_job(load_projects)
            model = str((self.config_entry.data or {}).get("device_version") or "")
            model = model.strip().lower()
            reason = locked_reason(projects, block, LEGACY_DEVICE_VERSIONS.get(model, model))
        verified = answered and reason is None

        self.custom_fw_version = version
        if answered:
            self._custom_fw_block_seen = block is not None
        self.custom_fw_build = block["build"] if verified else None
        self.custom_fw_project = block["project"] if verified else None
        self.custom_fw_features = (
            build_features(projects, block) if verified else frozenset()
        )
        if not answered:
            self._custom_fw_checked = None
        else:
            if reason is not None and reason != self._custom_fw_locked:
                # No block is the normal case on stock firmware.
                _LOGGER.log(
                    logging.DEBUG if block is None else logging.WARNING,
                    "Custom FW registers: %s:%s stays locked, %s. They are "
                    "neither read nor written",
                    self.host,
                    self.port,
                    reason,
                )
            self._custom_fw_locked = reason
            self._custom_fw_checked = (self.client._connect_generation, monotonic())
        changed = verified != self.custom_fw_verified
        self.custom_fw_verified = verified
        # No answer says nothing about the firmware, so the pace stays.
        if changed and answered:
            self._update_scan_intervals(self._scan_options)
        if verified:
            await self._async_remember_project(block["project"])
        return verified

    async def _async_identify_custom_fw(self) -> tuple[bool, dict | None, int | None]:
        """(answered, identification block, register 30200 for display).

        A refusal is an answer: the firmware has no block. A timeout is not.
        """
        timeout = self._call_guard_timeout(retry_delay=0.2)
        try:
            self.client.last_read_refused = False
            words = await asyncio.wait_for(
                self.client.async_read_holding_registers(
                    BLOCK_START, BLOCK_WORDS, sensor_key="custom_fw_check", max_retries=1
                ),
                timeout=timeout,
            )
            if words is None and not self.client.last_read_refused:
                return False, None, None
            block = decode_block(words)
        except asyncio.TimeoutError:
            await self._async_recover_half_open("custom firmware check")
            return False, None, None
        except Exception as err:  # noqa: BLE001 - an unanswered check is a "no"
            _LOGGER.debug("Custom firmware check failed: %s", err)
            return False, None, None
        if block is None:
            return True, None, None
        # Shown in the tab and on the "Read source" sensor, decides nothing.
        try:
            version = await asyncio.wait_for(
                self.client.async_read_register(
                    register=CUSTOM_FW_VERSION_REGISTER,
                    data_type="uint16",
                    count=1,
                    sensor_key="custom_fw_check",
                ),
                timeout=timeout,
            )
        except asyncio.TimeoutError:
            await self._async_recover_half_open("custom firmware version")
            version = None
        except Exception as err:  # noqa: BLE001 - only information
            _LOGGER.debug("Custom firmware version: %s", err)
            version = None
        return True, block, version

    async def _async_remember_project(self, project: int) -> None:
        """Keep the project in the entry and load its entities.

        The registers are set up with the entry, so a project seen for the first
        time (or another one) reloads it.
        """
        entry = self.config_entry
        if (entry.data or {}).get(CONF_CUSTOM_FW_PROJECT) == project:
            return
        self.hass.config_entries.async_update_entry(
            entry, data={**entry.data, CONF_CUSTOM_FW_PROJECT: project}
        )
        if self._custom_fw_wanted and project != self._loaded_project:
            self.hass.async_create_task(
                self.hass.config_entries.async_reload(entry.entry_id)
            )

    async def async_set_device_clock(self, key: str) -> bool:
        """Set the device clock (48000/48001) to the local time of Home Assistant.

        The firmware keeps local time and accepts it only as one block write
        that starts at 48000.
        """
        if not await self.async_verify_custom_fw(force=True) or 0 not in self.custom_fw_features:
            _LOGGER.warning("Device clock not set: custom firmware not confirmed")
            return False
        local_now = dt_util.now().replace(tzinfo=None)
        seconds = int((local_now - datetime(1970, 1, 1)).total_seconds())
        words = [(seconds >> 16) & 0xFFFF, seconds & 0xFFFF]
        try:
            success = await asyncio.wait_for(
                self.client.async_write_registers(
                    register=48000, values=words, raise_busy=self._can_calibrate
                ),
                timeout=self._call_guard_timeout(retry_delay=0.2),
            )
        except DeviceBusyError:
            await self._async_refuse_if_calibrating()
            _LOGGER.warning("Device busy, the clock was not set")
            return False
        except asyncio.TimeoutError:
            _LOGGER.error("Timeout setting the device clock - connection may be half-open")
            await self._async_recover_half_open("write of the device clock")
            return False
        if success:
            self._schedule_post_write_refresh(key)
        return bool(success)

    async def async_read_value(
        self, sensor: dict, key: str, track_failure: bool = True, quiet: bool = False
    ):
        """Helper to read a single sensor value from Modbus with logging and type checking.

        Args:
            sensor: sensor definition dict
            key: the sensor key
            track_failure: if False, timeouts will not count towards timeout metrics
            quiet: the caller already knows the device is not answering, so a
                failed read is the expected outcome rather than news. Everything
                this read would report, here and inside the client, goes to
                debug instead. Every other caller keeps its levels.
        """
        entity_type = self._entity_types.get(key, get_entity_type(sensor))

         # Determine scale and unit
        scale = self._scales.get(key, sensor.get("scale", 1))
        unit = sensor.get("unit", "N/A")

        def report(level: int, message: str, *args) -> None:
            _LOGGER.log(logging.DEBUG if quiet else level, message, *args)

        # Guard: ensure client exists
        if not hasattr(self, "client") or self.client is None:
            report(logging.ERROR, "Modbus client is not available when reading %s '%s'", entity_type, key)
            return None

        self.client.quiet = quiet
        try:
            # Backstop against a wedged coroutine. The client is expected to give
            # up first, on its own timeout, and to retry on a fresh socket.
            value = await asyncio.wait_for(
                self.client.async_read_register(
                    register=sensor["register"],
                    data_type=sensor.get("data_type", "uint16"),
                    count=sensor.get("count"),
                    sensor_key=key,
                ),
                timeout=self._call_guard_timeout(retry_delay=0.1),
            )

            # Accept primitive values and structured types (dict/list) returned
            # by specialized data_type handlers (e.g., `schedule` returning a dict).
            if isinstance(value, (int, float, bool, str, dict, list)):
                _LOGGER.debug(
                     "Updated %s '%s' from single read: register=%d, value=%s, scale=%s, unit=%s",
                    entity_type,
                    key,
                    sensor["register"],
                    value,
                    scale,
                    unit,
                )
                return value
            report(
                logging.WARNING,
                "Invalid value for %s '%s': %r (type %s)",
                entity_type,
                key,
                value,
                type(value).__name__,
            )
            return None

        except asyncio.TimeoutError:
            if track_failure:
                self._timeouts_in_cycle = getattr(self, "_timeouts_in_cycle", 0) + 1
            from homeassistant.util.dt import utcnow
            self._last_failed_read = utcnow()
            report(
                logging.WARNING,
                "Timeout reading %s '%s' at register %d from %s:%d - connection may be slow or incorrect",
                entity_type, key, sensor["register"], self.client.host, self.client.port
            )
            # Nothing to recover at a device that is known to be away: the socket
            # is not half open, the other end is gone.
            if not quiet:
                await self._async_recover_half_open(
                    f"{entity_type} '{key}' at register {sensor['register']}"
                )
            return None
        except Exception as e:
            report(
                logging.ERROR,
                "Error reading %s '%s' at register %d: %s",
                entity_type, key, sensor["register"], e,
            )
            return None
        finally:
            self.client.quiet = False

    async def _async_read_contiguous_group(
        self,
        block_sensors: list[dict],
        due_sensors: list[dict],
    ) -> tuple[dict[str, object], dict[str, int]]:
        """Read a contiguous block and decode due sensors, with per-sensor fallback on failure."""
        if not block_sensors or not due_sensors:
            return {}, {"requests": 0, "block_requests": 0, "single_requests": 0, "failover_single_requests": 0}

        if len(block_sensors) == 1 and len(due_sensors) == 1:
            sensor = due_sensors[0]
            key = sensor["key"]
            value = await self.async_read_value(sensor, key)
            values = {key: value} if value is not None else {}
            return values, {"requests": 1, "block_requests": 0, "single_requests": 1, "failover_single_requests": 0}

        block_start = min(sensor["register"] for sensor in due_sensors)
        block_end = max(sensor["register"] + self._definition_register_count(sensor) - 1 for sensor in due_sensors)
        block_count = block_end - block_start + 1
        sensor_keys = ",".join(sensor["key"] for sensor in due_sensors)

        # Try block read with timeout to prevent indefinite hangs
        block_registers = None
        block_timeout_occurred = False
        block_start_time = perf_counter()
        try:
            block_registers = await asyncio.wait_for(
                self.client.async_read_holding_registers(
                    register=block_start,
                    count=block_count,
                    sensor_key=f"block[{sensor_keys}]",
                    max_retries=1,
                ),
                timeout=self._block_read_timeout(block_count),
            )
            self._last_block_read_duration = perf_counter() - block_start_time
        except asyncio.TimeoutError:
            block_timeout_occurred = True
            from homeassistant.util.dt import utcnow
            self._last_block_timeout_time = utcnow()
            self._last_block_timeout_registers = (block_start, block_end)
            self._last_block_timeout_count = block_count
            self._last_block_timeout_keys = sensor_keys
            self._last_block_read_duration = perf_counter() - block_start_time
            self._timeouts_in_cycle = getattr(self, "_timeouts_in_cycle", 0) + 1
            _LOGGER.warning(
                "Block read timeout for registers %d-%d (block[%s]), falling back to individual reads",
                block_start,
                block_end,
                sensor_keys,
            )
        except Exception as exc:
            from homeassistant.util.dt import utcnow
            self._last_failed_read = utcnow()
            _LOGGER.error(
                "Unexpected error during block read for registers %d-%d: %s",
                block_start,
                block_end,
                exc,

            )

        if block_registers is None:
            # Only a refusal says anything about which registers the device
            # serves. A timeout says the device was busy, and blaming the gaps
            # for that would cost a saving permanently over a passing stall.
            if not block_timeout_occurred and getattr(self.client, "last_read_rejected", False):
                self._note_gaps_refused(due_sensors)
            _LOGGER.debug(
                "Contiguous block read failed for %d-%d; falling back to individual reads",
                block_start,
                block_end,
            )
            # A block runs with max_retries=1, so the client never reconnects on
            # its own here. After a timeout or a lost socket every fallback read
            # below would start on the same suspect socket, so it is rebuilt.
            # A clean refusal (a Modbus exception reply) is different: the
            # reply was framed and matched, the socket is in step, and a
            # rebuild would only cost about half a second.
            refused_cleanly = not block_timeout_occurred and getattr(
                self.client, "last_read_refused", False
            )
            if not refused_cleanly:
                await self._async_recover_half_open(
                    f"block {block_start}-{block_end}",
                    "a timeout" if block_timeout_occurred else "a failed read",
                )
            if self._no_single_fallback:
                # Developer option: leave the block failed instead of hiding it
                # behind single reads. The values stay unavailable this cycle.
                _LOGGER.debug(
                    "Block %d-%d failed; developer option 'No single-read fallback' is ON, "
                    "so its registers are not retried one by one",
                    block_start,
                    block_end,
                )
                return {}, {
                    "requests": 1,
                    "block_requests": 1,
                    "single_requests": 0,
                    "failover_single_requests": 0,
                }
            values: dict[str, object] = {}
            for sensor in due_sensors:
                key = sensor["key"]
                value = await self.async_read_value(sensor, key)
                if value is not None:
                    values[key] = value
            return values, {
                "requests": 1 + len(due_sensors),
                "block_requests": 1,
                "single_requests": len(due_sensors),
                "failover_single_requests": len(due_sensors),
            }

        self._note_gaps_survived(due_sensors)

        values: dict[str, object] = {}
        for sensor in due_sensors:
            key = sensor["key"]
            register = sensor["register"]
            offset = register - block_start
            span = self._definition_register_count(sensor)
            raw_regs = block_registers[offset:offset + span]
            entity_type = self._entity_types.get(key, get_entity_type(sensor))
            scale = self._scales.get(key, sensor.get("scale", 1))
            unit = sensor.get("unit", "N/A")

            try:
                value = self.client._decode_registers(
                    register=register,
                    regs=raw_regs,
                    data_type=sensor.get("data_type", "uint16"),
                    bit_index=sensor.get("bit_index"),
                )
            except Exception as exc:
                _LOGGER.debug(
                    "Failed to decode block value for %s from registers %d-%d: %s",
                    key,
                    register,
                    register + span - 1,
                    exc,
                )
                value = None

            if value is not None:
                values[key] = value
                _LOGGER.debug(
                    "Updated %s '%s' from block read: register=%d, value=%s, scale=%s, unit=%s",
                    entity_type,
                    key,
                    register,
                    value,
                    scale,
                    unit,
                )

        return values, {"requests": 1, "block_requests": 1, "single_requests": 0, "failover_single_requests": 0}

    @property
    def _mirror_served(self) -> bool:
        """Whether the verified firmware offers the mirror block (feature bit 22)."""
        if not self.custom_fw_verified or 22 not in self.custom_fw_features:
            return False
        return self.custom_fw_project != 1 or is_mirror_version(self.custom_fw_build)

    @property
    def mirror_active(self) -> bool:
        """Whether polled registers are read from the mirror block."""
        return (
            self._mirror is not None
            and self._mirror_served
            and self._mirror_refused_generation != self.client._connect_generation
        )

    @property
    def read_source(self) -> str:
        """Where the polled values come from right now.

        "mirror": the mirror blocks of the custom firmware. "mirror_fallback":
        the firmware offers them but a read failed or was refused, so the
        original registers are read. "stock": no mirror in use (stock firmware,
        a custom build older than 902, or the custom registers switched off).
        """
        if self._mirror is None or not self._mirror_served:
            return "stock"
        if self._mirror_failing or not self.mirror_active:
            return "mirror_fallback"
        return "mirror"

    def _mirror_key(self, definition: dict) -> tuple[int, int] | None:
        """The mirror map key of a definition, or None if it is not mirrored."""
        if definition.get("custom_fw"):
            return None
        key = (definition.get("register"), self._definition_register_count(definition))
        return key if key in self._mirror.entries else None

    async def _async_read_mirror_request(
        self, start: int, count: int, items: list[tuple[dict, int, int]]
    ) -> tuple[dict[str, object], dict[str, int]]:
        """Read one request of the mirror block and decode the due values.

        `items` are (definition, offset in the request, words). A failed read
        falls back to the original registers in the same cycle.
        """
        sensors = [sensor for sensor, _, _ in items]
        registers = None
        timed_out = False
        # Once the device has refused the block, the rest of this cycle goes
        # straight to the originals.
        attempted = self.mirror_active
        if attempted:
            try:
                registers = await asyncio.wait_for(
                    self.client.async_read_holding_registers(
                        register=start,
                        count=count,
                        sensor_key=f"mirror[{start}]",
                        max_retries=1,
                    ),
                    timeout=self._block_read_timeout(count),
                )
            except asyncio.TimeoutError:
                timed_out = True
                self._timeouts_in_cycle = getattr(self, "_timeouts_in_cycle", 0) + 1
            except Exception as exc:  # noqa: BLE001 - handled by the fallback
                _LOGGER.debug("Mirror read %d+%d raised: %s", start, count, exc)

        if registers is not None and len(registers) >= count:
            self._mirror_failing = False
            values: dict[str, object] = {}
            for sensor, offset, words in items:
                try:
                    value = self.client._decode_registers(
                        register=sensor["register"],
                        regs=registers[offset:offset + words],
                        data_type=sensor.get("data_type", "uint16"),
                        bit_index=sensor.get("bit_index"),
                    )
                except Exception as exc:  # noqa: BLE001
                    _LOGGER.debug("Failed to decode mirrored %s: %s", sensor["key"], exc)
                    continue
                if value is not None:
                    values[sensor["key"]] = value
            return values, {"requests": 1, "block_requests": 1, "single_requests": 0, "failover_single_requests": 0}

        stats = {"requests": 0, "block_requests": 0, "single_requests": 0, "failover_single_requests": 0}
        if attempted:
            stats["requests"] = stats["block_requests"] = 1
            refused = not timed_out and getattr(self.client, "last_read_refused", False)
            if refused:
                # This build does not serve the block: not asked again until
                # the connection is new, as after flashing.
                self._mirror_refused_generation = self.client._connect_generation
            if not self._mirror_failing:
                self._mirror_failing = True
                _LOGGER.warning(
                    "Mirror block read %d+%d %s, reading the original registers",
                    start,
                    count,
                    "was refused" if refused else "failed",
                )
            if not refused:
                await self._async_recover_half_open(
                    f"mirror block {start}+{count}",
                    "a timeout" if timed_out else "a failed read",
                )

        values = {}
        for group in self._build_contiguous_read_groups(sensors):
            group_values, group_stats = await self._async_read_contiguous_group(group, group)
            values.update(group_values)
            for name, number in group_stats.items():
                stats[name] += number
        return values, stats

    async def async_write_value(
        self,
        register: int,
        value: int,
        key: str,
        scale=None,
        unit=None,
        entity_type="unknown",
    ):
        """Write a value to a Modbus register asynchronously and log the operation."""
        # Guard: ensure client exists before attempting write
        if not hasattr(self, "client") or self.client is None:
            _LOGGER.error("Modbus client is not available when writing %s '%s'", entity_type, key)
            return False

        if key in self._custom_fw_keys:
            if not await self.async_verify_custom_fw(force=True):
                _LOGGER.warning(
                    "Not writing %s '%s': custom firmware not confirmed", entity_type, key
                )
                return False
            definition = next(
                (
                    d
                    for d in (
                        *self.NUMBER_DEFINITIONS,
                        *self.SWITCH_DEFINITIONS,
                        *self.SELECT_DEFINITIONS,
                        *self.BUTTON_DEFINITIONS,
                    )
                    if d.get("key") == key
                ),
                None,
            )
            if definition is None or not self.definition_available(definition):
                _LOGGER.warning(
                    "Not writing %s '%s': control firmware %s or a pack's BMS does not serve it",
                    entity_type, key, self.custom_fw_version,
                )
                return False
            # Kept in the device's EEPROM: only a real change is written.
            if definition.get("write_on_change"):
                current = await self.async_read_value(definition, key, track_failure=False)
                if current is None and definition.get("read_before_write"):
                    _LOGGER.warning(
                        "Not writing %s '%s': its present value cannot be read", entity_type, key
                    )
                    return False
                if current == value:
                    if isinstance(self.data, dict):
                        self.data[key] = current
                    return True

        _LOGGER.debug(
            "Writing to %s '%s': register=%d (0x%04X), value=%s",
            entity_type,
            key,
            register,
            register,
            value,
        )

        # Determine data_type for this key (numbers typically in NUMBER_DEFINITIONS)
        data_type = None
        try:
            defn = next((d for d in self.NUMBER_DEFINITIONS if d.get("key") == key), None)
            if not defn:
                # fallback to switches/selects if user configured writes elsewhere
                defn = next((d for d in self.SWITCH_DEFINITIONS if d.get("key") == key), None)
            if defn:
                data_type = defn.get("data_type")
        except Exception:
            data_type = None

        # Default to uint16 when unknown
        if not data_type:
            data_type = "uint16"

        # Convert/validate value according to data_type
        value_to_send = None
        if data_type == "int16":
            if not isinstance(value, int):
                _LOGGER.error("Value for %s '%s' must be int for data_type int16", entity_type, key)
                return False
            value_to_send = value & 0xFFFF
        elif data_type == "uint16":
            if not isinstance(value, int) or not (0 <= value <= 0xFFFF):
                _LOGGER.error("Value for %s '%s' must be 0..65535 for data_type uint16", entity_type, key)
                return False
            value_to_send = value
        else:
            # Not implemented conversion for 32-bit types here
            _LOGGER.error("Unsupported data_type '%s' for key '%s' on write", data_type, key)
            return False

        try:
            import asyncio as _asyncio
            try:
                success = await _asyncio.wait_for(
                    self.client.async_write_register(
                        register=register,
                        value=value_to_send,
                        raise_busy=self._can_calibrate,
                    ),
                    timeout=self._call_guard_timeout(retry_delay=0.2),
                )
            except DeviceBusyError:
                await self._async_refuse_if_calibrating()
                if key == "custom_fw_meter_search_start":
                    raise ServiceValidationError(
                        translation_domain=DOMAIN, translation_key="meter_search_refused"
                    )
                if key == "custom_fw_external_charge" and not value_to_send:
                    raise ServiceValidationError(
                        translation_domain=DOMAIN, translation_key="grid_present"
                    )
                # From firmware 9026 the charge source has a power of its own.
                if (
                    (key == "set_charge_power" or (key == "custom_fw_calibration" and value_to_send))
                    and isinstance(self.data, dict)
                    and self.data.get("custom_fw_external_charge")
                ):
                    raise ServiceValidationError(
                        translation_domain=DOMAIN,
                        translation_key="external_source_active",
                    )
                _LOGGER.warning(
                    "Device busy, %s '%s' was not written", entity_type, key
                )
                return False
            except _asyncio.TimeoutError:
                _LOGGER.error(
                    "Timeout writing to register 0x%X for %s '%s' - connection may be half-open",
                    register,
                    entity_type,
                    key,
                )
                # Saying "half-open" and then doing nothing about it is how a
                # dead socket survives into the next poll cycle.
                await self._async_recover_half_open(
                    f"write to {entity_type} '{key}' at register {register}"
                )
                return False

            if success:
                _LOGGER.debug(
                    "Successfully wrote to %s '%s': register=%d (0x%04X), value=%s, scale=%s, unit=%s",
                    entity_type,
                    key,
                    register,
                    register,
                    value_to_send,
                    scale if scale is not None else 1,
                    unit if unit is not None else "N/A",
                )
                from homeassistant.util.dt import utcnow as _utcnow
                self._last_write_times[key] = _utcnow()
                changed = self._last_write_values.get(key) != value_to_send
                self._last_write_values[key] = value_to_send
                self._note_rs485_control_write(key, value_to_send)
                self._schedule_post_write_refresh(key, changed)
                return True
            else:
                # From firmware 9027 a calibration start names its packs, and
                # one that is not there is answered with exception 3.
                if (
                    key == "custom_fw_calibration"
                    and value_to_send
                    and self.client.value_refused
                    and isinstance(self.data, dict)
                    and self.data.get("custom_fw_calibration_packs")
                ):
                    raise ServiceValidationError(
                        translation_domain=DOMAIN,
                        translation_key="calibration_pack_missing",
                    )
                _LOGGER.warning(
                    "Write operation failed for %s '%s': register=%d (0x%04X), value=%s",
                    entity_type,
                    key,
                    register,
                    register,
                    value,
                )
                return False
                
        except HomeAssistantError:
            raise
        except Exception as e:
            _LOGGER.error(
                "Failed to write value %s to register 0x%X for %s '%s': %s",
                value,
                register,
                entity_type,
                key,
                e
            )
            return False

    async def _async_send_word(self, register: int, value: int) -> None:
        """One register of a meter setting; raises what to tell the user."""
        try:
            success = await asyncio.wait_for(
                self.client.async_write_register(
                    register=register, value=value, raise_busy=self._can_calibrate
                ),
                timeout=self._call_guard_timeout(retry_delay=0.2),
            )
        except DeviceBusyError as err:
            await self._async_refuse_if_calibrating()
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="meter_write_failed"
            ) from err
        except asyncio.TimeoutError:
            await self._async_recover_half_open(f"write at register {register}")
            success = False
        if not success:
            raise HomeAssistantError(
                translation_domain=DOMAIN, translation_key="meter_write_failed"
            )

    async def _async_meter_definition(self, key: str) -> dict:
        """The definition behind a meter write, if the firmware confirms it."""
        definition = self._get_definition_for_key(key)
        if (
            not await self.async_verify_custom_fw(force=True)
            or definition is None
            or not self.definition_available(definition)
        ):
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="meter_write_failed"
            )
        return definition

    async def async_write_words(
        self, key: str, words: list[int], order: tuple[int, ...], value: str
    ) -> None:
        """Write a value that spans registers, one by one in the order given.

        Kept in the EEPROM, so nothing is written when the device already holds it.
        """
        register = (await self._async_meter_definition(key))["register"]
        current = await self.client.async_read_holding_registers(
            register, len(words), sensor_key=key, max_retries=1
        )
        if current is None:
            raise HomeAssistantError(
                translation_domain=DOMAIN, translation_key="meter_write_failed"
            )
        if list(current) != words:
            for offset in order:
                await self._async_send_word(register + offset, words[offset])
        if isinstance(self.data, dict):
            self.data[key] = value
        self.async_update_listeners()

    async def async_meter_hits(self) -> list[dict] | None:
        """What the meter search has found, None if it cannot be read."""
        await self._async_meter_definition("custom_fw_meter_search_start")
        count = await self.client.async_read_holding_registers(
            HITS_REGISTER, 1, sensor_key="meter_search", max_retries=1
        )
        if not count:
            return None
        if not count[0]:
            return []
        words = await self.client.async_read_holding_registers(
            RESULTS_REGISTER,
            min(count[0], MAX_HITS) * RESULT_WORDS,
            sensor_key="meter_search",
            max_retries=1,
        )
        return None if words is None else decode_hits(list(words), count[0])

    async def async_take_meter_hit(self, number: int) -> None:
        """Take a hit over: the Shelly's address or the CT's ID."""
        await self._async_meter_definition("custom_fw_meter_search_start")
        await self._async_send_word(TAKE_REGISTER, number)
        for key in ("custom_fw_shelly_ip", "custom_fw_ct_id"):
            self._schedule_post_write_refresh(key, True)

    async def _async_update_data(self):
        """Update all sensors asynchronously with per-sensor interval skipping.

        Buttons are excluded as they are not polled.
        Sensors disabled in Home Assistant are skipped, except dependencies which are always fetched.
        """
        from homeassistant.util.dt import utcnow
        from homeassistant.helpers import entity_registry as er

        now = utcnow()
        updated_data = {}
        
        # Track if we actually attempted any reads (not just skipped due to intervals)
        attempted_reads = 0
        successful_reads = 0
        self._timeouts_in_cycle = 0

        # Standing down on request: no reads, no probe, nothing on the wire. The
        # socket was closed when the mode was set, and the entities keep or drop
        # their readings according to the mode.
        if self.polling_paused:
            _LOGGER.debug("Polling paused for %s:%d - nothing to do", self.host, self.port)
            return self.data or {}

        # The first cycle makes the connection the setup used to make, so the
        # setup itself does no network I/O. A device that cannot be reached
        # leaves the entry loaded with its entities unavailable; the offline
        # probe below takes over, tries again at the next tick and then once a
        # minute, and this used to be Home Assistant's setup retry.
        if self._initial_connect_pending:
            self._initial_connect_pending = False
            if not self.client.is_connected and not await self.async_init():
                _LOGGER.info(
                    "%s:%d is not reachable yet - its entities stay unavailable "
                    "and the connection is retried every %ds",
                    self.host,
                    self.port,
                    self._offline_probe_interval,
                )
                self._link_offline = True
                self._connection_suspended = True
                self._last_probe_at = None
                return self.data or {}

        # While the device counts as offline the cycle is a single probe register
        # on its own interval, not every due read waiting out its own timeout at
        # a battery that is switched off. A probe that gets an answer means the
        # battery is back, and this same cycle goes on to read everything.
        if self._link_offline:
            elapsed = (
                (now - self._last_probe_at).total_seconds()
                if self._last_probe_at
                else None
            )
            if elapsed is not None and elapsed < self._offline_probe_interval:
                return self.data or {}

            if not await self._async_probe_link(now):
                _LOGGER.debug(
                    "Probe of %s:%d went unanswered - link still offline",
                    self.host,
                    self.port,
                )
                return self.data or {}

            self._link_recovered()

        _LOGGER.debug("Coordinator poll tick at %s", now.isoformat())

        # Get the entity registry to check for disabled entities
        entity_registry = er.async_get(self.hass)

        # Collect all dependency keys from all definitions.
        # Every section whose definitions can carry `dependency_keys` must be
        # listed here, otherwise a calculated sensor silently loses its inputs
        # as soon as the source entities are disabled.
        all_definitions_for_deps = (
            self.EFFICIENCY_SENSOR_DEFINITIONS
            + self.VERSION_SENSOR_DEFINITIONS
            + self.STORED_ENERGY_SENSOR_DEFINITIONS
            + self.CYCLE_SENSOR_DEFINITIONS
            + self.RUNTIME_SENSOR_DEFINITIONS
            + self.SOLAR_POWER_SENSOR_DEFINITIONS
            + self.CELL_VOLTAGE_DELTA_SENSOR_DEFINITIONS
            + self.BITFIELD_TEXT_SENSOR_DEFINITIONS
            + self.GRID_POWER_SENSOR_DEFINITIONS
            + self.BMS_POWER_SENSOR_DEFINITIONS
            + self.BATTERY_POWER_SENSOR_DEFINITIONS
            + self.MIRROR_SENSOR_DEFINITIONS
            + self.PACK_AGGREGATE_SENSOR_DEFINITIONS
            + self.BALANCING_BINARY_SENSOR_DEFINITIONS
            # The charge limit depends on the BMS version of every pack.
            + self.NUMBER_DEFINITIONS
        )
        # Only a calculated sensor that is actually enabled needs its inputs. Without
        # this check the source registers are polled even when nothing consumes them,
        # which for the per-pack sensors means touching the pack register regions on
        # every cycle for no reason.
        dependency_keys_set = set()
        for defn in all_definitions_for_deps:
            dep_keys = [key for key in defn.get("dependency_keys", {}).values() if key]
            if not dep_keys:
                continue
            consumer = defn["key"]
            if self._is_entity_disabled(
                entity_registry, consumer, self._entity_types.get(consumer, "sensor")
            ):
                _LOGGER.debug(
                    "Calculated sensor '%s' is disabled, not fetching its inputs: %s",
                    consumer,
                    ", ".join(dep_keys),
                )
                continue
            dependency_keys_set.update(dep_keys)

        # A complement number reads the register of its source definition.
        for defn in self.NUMBER_DEFINITIONS:
            if "complement" in defn and not self._is_entity_disabled(
                entity_registry, defn["complement"], "number"
            ):
                dependency_keys_set.add(defn["key"])

        # A number bounded by other registers needs them read.
        for defn in self.NUMBER_DEFINITIONS:
            if "limit_keys" in defn and not self._is_entity_disabled(
                entity_registry, defn["key"], "number"
            ):
                dependency_keys_set.update(defn["limit_keys"].values())

        # Debug logging
        for dep_key in dependency_keys_set:
            _LOGGER.debug("Dependency key '%s'", dep_key)

        due_sensors: list[dict] = []
        readable_sensors: list[dict] = []
        grouped_blocks = 0
        top_level_requests = 0
        block_requests = 0
        single_requests = 0
        failover_single_requests = 0

        custom_fw_ok = self._custom_fw_wanted and await self.async_verify_custom_fw()
        if not self.calibration_running:
            self._calibration_lock_logged = False
        # What the device no longer serves loses its last value.
        if self._custom_fw_keys and self.data:
            for definition in self._all_definitions:
                if not self.definition_available(definition):
                    self.data.pop(definition["key"], None)

        # Iterate over each sensor definition to determine if it should be polled now
        for sensor in self._all_definitions:
            if sensor.get("custom_fw") and not (
                custom_fw_ok and self.definition_available(sensor)
            ):
                continue
            key = sensor["key"]
            entity_type = self._entity_types.get(key, get_entity_type(sensor))
            is_disabled = self._is_entity_disabled(entity_registry, key, entity_type)

            # Check if this key is a dependency key for any sensor
            is_dependency = key in dependency_keys_set

            # Skip polling if entity is disabled unless it is a dependency key
            if is_disabled:
                if is_dependency:
                    _LOGGER.debug("Fetching disabled dependency key '%s'", key)
                else:
                    _LOGGER.debug("Skipping disabled entity '%s'", sensor.get("name", key))
                    continue

            if self._is_absent_pack(sensor):
                continue

            readable_sensors.append(sensor)

            # Determine polling interval for this sensor, using self.scan_intervals
            interval_name = sensor.get("scan_interval")
            interval = None
            if interval_name:
                interval = self.scan_intervals.get(interval_name)

            if interval is not None and sensor.get("min_interval"):
                # A register that flickers faster than it is worth reading.
                interval = max(interval, sensor["min_interval"])

            if interval is None:
                if key not in self._unknown_interval_warned:
                    self._unknown_interval_warned.add(key)
                    _LOGGER.warning(
                        "%s '%s' has no usable scan_interval (got %r, known: %s), "
                        "it will not be polled",
                        entity_type,
                        key,
                        interval_name,
                        ", ".join(sorted(self.scan_intervals)),
                    )
                continue

            # Skip read for 3s after a write to avoid reading back stale device state
            last_write = self._last_write_times.get(key)
            if last_write is not None and (now - last_write).total_seconds() < 3:
                _LOGGER.debug("Suppressing read of '%s' after recent write", key)
                continue

            # Apply per-register exponential backoff based on consecutive failures.
            # This prevents hammering dead/removed registers at full poll rate.
            failures = self._register_failures.get(key, 0)
            backoff = min(2 ** failures, 64)  # max 64x base interval
            effective_interval = min(interval * backoff, 3600)

            last_attempt = self._last_attempt_times.get(key)
            elapsed = (now - last_attempt).total_seconds() if last_attempt else None

            # The tick is scheduled with some jitter; without the margin a
            # 1 s group would be skipped on every other tick.
            if elapsed is not None and elapsed < effective_interval - 0.2:
                _LOGGER.debug(
                    "Skipping %s '%s', last attempt %.1fs ago (effective interval %ds, failures=%d)",
                    entity_type,
                    key,
                    elapsed,
                    effective_interval,
                    failures,
                )
                continue

            due_sensors.append(sensor)

        due_by_key = self._definitions_by_key(due_sensors)
        # (definitions of the request, request) - request is None for a block
        # of original registers.
        mirrored: list[tuple[list[dict], tuple | None]] = []
        if self.mirror_active:
            wanted = []
            for sensor in due_sensors:
                mirror_key = self._mirror_key(sensor)
                if mirror_key is not None:
                    wanted.append((sensor, *mirror_key))
            mirrored = [
                ([item[0] for item in request[2]], request)
                for request in self._mirror.plan(wanted)
            ]
            readable_sensors = [
                sensor for sensor in readable_sensors if self._mirror_key(sensor) is None
            ]
        block_groups = mirrored + [
            (group, None)
            for group in self._build_contiguous_read_groups(readable_sensors)
        ]

        # The first cycle reads everything at once. Staged, it reads the blocks
        # of the fastest poll group first (high, then low, then ultra; a block
        # counts with its fastest due value) and hands each finished stage to
        # the entities. The blocks themselves are built as always, by address,
        # so nothing is read twice; only their order changes.
        staged = self._first_cycle_staged

        def block_stage(job: tuple[list[dict], tuple | None]) -> float:
            group = job[0]
            intervals = [
                self.scan_intervals.get(sensor.get("scan_interval"))
                for sensor in group
                if sensor["key"] in due_by_key
            ]
            return min((i for i in intervals if i is not None), default=float("inf"))

        if staged:
            block_groups.sort(key=block_stage)  # stable: address order within a stage
        current_stage = None
        cycle_started = perf_counter()
        fast_values_after = None

        for job in block_groups:
            block_group, mirror_request = job
            # The mode can change under a running cycle: the select that sets it
            # runs in a task of its own. Carrying on would mean a timeout per
            # remaining register at a device somebody just said to leave alone.
            if self.polling_paused:
                _LOGGER.debug("Polling paused mid-cycle - abandoning the rest of it")
                break

            group_due_sensors = [sensor for sensor in block_group if sensor["key"] in due_by_key]
            if not group_due_sensors:
                continue

            if staged:
                stage = block_stage(job)
                if current_stage is not None and stage != current_stage and updated_data:
                    _LOGGER.debug(
                        "First cycle: publishing %d value(s) of the %ss group after %.1fs",
                        len(updated_data),
                        current_stage,
                        perf_counter() - cycle_started,
                    )
                    if fast_values_after is None:
                        fast_values_after = perf_counter() - cycle_started
                    self._publish_first_cycle_values(updated_data)
                    updated_data = {}
                current_stage = stage

            grouped_blocks += 1
            if mirror_request is not None:
                group_values, group_stats = await self._async_read_mirror_request(*mirror_request)
            else:
                group_values, group_stats = await self._async_read_contiguous_group(block_group, group_due_sensors)
            top_level_requests += group_stats["requests"]
            block_requests += group_stats["block_requests"]
            single_requests += group_stats["single_requests"]
            failover_single_requests += group_stats["failover_single_requests"]

            for sensor in group_due_sensors:
                key = sensor["key"]
                entity_type = self._entity_types.get(key, get_entity_type(sensor))
                interval_name = sensor.get("scan_interval")
                interval = self.scan_intervals.get(interval_name) if interval_name else None

                attempted_reads += 1
                self._read_start_times[key] = now
                value = group_values.get(key)

                if value is not None:
                    # For total_increasing sensors, ignore suspicious drops/10x glitches,
                    # but do not fail the whole coordinator cycle.
                    # Daily/monthly counters may legitimately reset and are excluded.
                    if sensor.get("state_class") == "total_increasing" and isinstance(value, (int, float)):
                        allow_reset = (
                            "_daily_" in key
                            or "_monthly_" in key
                            # The custom firmware counters end in the period.
                            or key.endswith(("_day", "_month"))
                        )
                        if not allow_reset:
                            previous_value = self.data.get(key) if isinstance(self.data, dict) else None
                            if isinstance(previous_value, (int, float)):
                                regression = value < previous_value
                                scale_glitch = (
                                    previous_value > 0
                                    and 0.08 <= (value / previous_value) <= 0.12
                                )
                                if regression or scale_glitch:
                                    reason = "regression" if regression else "possible 10x scaling glitch"
                                    _LOGGER.warning(
                                        "Ignoring suspicious %s for total_increasing sensor '%s' (new=%s, previous=%s)",
                                        reason,
                                        key,
                                        value,
                                        previous_value,
                                    )
                                    self._last_attempt_times[key] = now
                                    continue

                    # Special-case: for packed schedule sensors, store both the
                    # raw 5-register list as the main `data[key]` and the decoded
                    # dict under `data["<key>_attrs"]` so sensors can expose
                    # attributes while the state remains the raw registers.
                    if sensor.get("data_type") == "schedule" and isinstance(value, dict):
                        try:
                            days = int(value.get("days") or 0)
                        except Exception:
                            days = value.get("days")
                        try:
                            start = int(value.get("start") or 0)
                        except Exception:
                            start = value.get("start")
                        try:
                            end = int(value.get("end") or 0)
                        except Exception:
                            end = value.get("end")
                        try:
                            enabled = int(value.get("enabled") or 0)
                        except Exception:
                            enabled = value.get("enabled")

                        try:
                            mode_signed = int(value.get("mode") or 0)
                            mode_raw = mode_signed & 0xFFFF
                        except Exception:
                            mode_raw = value.get("mode")

                        raw_regs = [days, start, end, mode_raw, enabled]

                        updated_data[key] = raw_regs
                        try:
                            updated_data[f"{key}_attrs"] = value
                        except Exception:
                            _LOGGER.exception("Failed to populate %s_attrs", key)

                        _LOGGER.debug(
                            "Stored raw schedule for %s: %s and attrs: %s",
                            key,
                            raw_regs,
                            value,
                        )
                    else:
                        updated_data[key] = value

                    self._last_update_times[key] = now
                    self._last_attempt_times[key] = now
                    prev_failures = self._register_failures.get(key, 0)
                    if prev_failures > 0:
                        _LOGGER.info(
                            "%s '%s' recovered after %d consecutive failure(s)",
                            entity_type, key, prev_failures,
                        )
                    self._register_failures[key] = 0
                    successful_reads += 1
                else:
                    self._last_attempt_times[key] = now
                    new_failures = self._register_failures.get(key, 0) + 1
                    self._register_failures[key] = new_failures
                    next_backoff = min(2 ** new_failures, 64)
                    next_interval = min((interval or 30) * next_backoff, 3600)
                    if new_failures <= 3 or new_failures % 10 == 0:
                        _LOGGER.warning(
                            "Failed to read %s '%s' - value is None "
                            "(consecutive failures: %d, next poll in %ds)",
                            entity_type, key, new_failures, next_interval,
                        )
                    else:
                        _LOGGER.debug(
                            "Failed to read %s '%s' - value is None (failure #%d)",
                            entity_type, key, new_failures,
                        )

        degraded = successful_reads > 0 and (
            successful_reads < attempted_reads or self._timeouts_in_cycle > 0
        )

        # Connection retry logic: only track failures if we actually attempted reads
        if attempted_reads > 0:
            timeout_reads = int(getattr(self, "_timeouts_in_cycle", 0) or 0)
            if successful_reads > 0:
                # At least some data successfully retrieved - reset failure counter
                if self._consecutive_failures > 0:
                    _LOGGER.info("Connection recovered after %d failures (successful reads: %d/%d)", 
                               self._consecutive_failures, successful_reads, attempted_reads)
                self._consecutive_failures = 0
                self._connection_suspended = False
                self._last_successful_read = now

                # Once there is data, check the firmware the gap memory was
                # learned under. Cheap, and it costs nothing when unchanged.
                self._sync_gap_memory_with_firmware()
                
                if timeout_reads and (timeout_reads / attempted_reads) >= self._timeout_ratio_reconnect_threshold:
                    self._consecutive_timeout_cycles += 1
                    _LOGGER.warning(
                        "High timeout rate detected (%d/%d) - consecutive timeout cycles: %d/%d",
                        timeout_reads,
                        attempted_reads,
                        self._consecutive_timeout_cycles,
                        self._max_consecutive_timeout_cycles,
                    )
                else:
                    self._consecutive_timeout_cycles = 0
                
                if self._consecutive_timeout_cycles >= self._max_consecutive_timeout_cycles:
                    try:
                        _LOGGER.info(
                            "Attempting reconnect due to repeated timeouts (%d/%d cycles)",
                            self._consecutive_timeout_cycles,
                            self._max_consecutive_timeout_cycles,
                        )
                        self._reconnect_attempts += 1
                        connected = await self.client.async_reconnect()
                        if connected:
                            from homeassistant.util.dt import utcnow
                            self._last_reconnect_time = utcnow()
                            _LOGGER.info("Successfully reconnected after repeated timeouts")
                            self._consecutive_timeout_cycles = 0
                            self._connection_established_at = now
                        else:
                            _LOGGER.warning("Reconnect attempt after repeated timeouts failed")
                    except Exception as exc:
                        _LOGGER.error("Exception during reconnect after repeated timeouts: %s", exc)
            elif successful_reads == 0:
                # We attempted reads but ALL failed - connection issue
                self._consecutive_failures += 1
                _LOGGER.warning("All read attempts failed (%d/%d) - consecutive failures: %d/%d",
                              successful_reads, attempted_reads, 
                              self._consecutive_failures, self._max_consecutive_failures)
                
                # Try to reconnect immediately on failure (use reconnect helper)
                try:
                    _LOGGER.info("Attempting immediate reconnection after read failures")
                    self._reconnect_attempts += 1
                    connected = await self.client.async_reconnect()
                    if connected:
                        from homeassistant.util.dt import utcnow
                        self._last_reconnect_time = utcnow()
                        _LOGGER.info("Successfully reconnected")
                        self._consecutive_failures = 0
                        self._connection_established_at = now
                        # The per-register backoff was counting a dead socket,
                        # not dead registers. Leaving it in place would hold
                        # readings back for up to an hour after the link is
                        # already working again.
                        self._register_failures.clear()
                    else:
                        _LOGGER.warning("Immediate reconnection failed")
                except Exception as exc:
                    _LOGGER.error("Exception during immediate reconnect: %s", exc)
                
                if self._consecutive_failures >= self._max_consecutive_failures:
                    self._link_lost(now)
                self._consecutive_timeout_cycles = 0
        else:
            _LOGGER.debug("No sensors due for update in this cycle")

        _LOGGER.debug(
            "Polling summary: due=%d, groups=%d, requests=%d, block_requests=%d, single_requests=%d, failover_single_requests=%d, successful_reads=%d, no_single_fallback=%s",
            len(due_sensors),
            grouped_blocks,
            top_level_requests,
            block_requests,
            single_requests,
            failover_single_requests,
            successful_reads,
            "ON (developer option)" if self._no_single_fallback else "off",
        )
        self._last_cycle_stats = {
            "attempted_reads": attempted_reads,
            "successful_reads": successful_reads,
            "timeout_reads": int(getattr(self, "_timeouts_in_cycle", 0) or 0),
            "degraded": degraded,
            "last_cycle_at": now,
        }

        self._commit_cycle_values(updated_data)

        # The first cycle that got an answer ends the start-up staging.
        if staged and successful_reads > 0:
            self._first_cycle_staged = False
            _LOGGER.info(
                "First poll cycle of %s:%d done in %.1fs (%d requests; fast values after %.1fs)",
                self.host,
                self.port,
                perf_counter() - cycle_started,
                top_level_requests,
                fast_values_after if fast_values_after is not None else perf_counter() - cycle_started,
            )
        return self.data

    def _commit_cycle_values(self, updated_data: dict, derive: bool = True) -> None:
        """Merge the values of a cycle (or of a first-cycle stage) into `data`.

        `derive=False` for a first-cycle stage: the derived values (battery
        power, pack averages) count missing inputs as zero or leave them out,
        which is right for an absent string or pack but wrong for one that is
        simply not read yet. They wait for the complete cycle.
        """
        # Defensive check
        if self.data is None:
            self.data = {}

        # Discard any read result that was overtaken by a write during this cycle.
        # If a write completed after the read for a key was started, the read
        # observed a pre-write device state and must not overwrite the fresh write.
        for _k in list(updated_data.keys()):
            _read_start = self._read_start_times.get(_k)
            _last_write = self._last_write_times.get(_k)
            if _read_start and _last_write and _last_write > _read_start:
                _LOGGER.debug(
                    "Discarding stale read of '%s' — write completed after read started", _k
                )
                del updated_data[_k]

        self._check_rs485_control_mode(updated_data)

        # Update the coordinator's data
        self.data.update(updated_data)
        if derive:
            self._derive_battery_power()
            self._derive_pack_averages()

    def _derive_pack_averages(self) -> None:
        """Average a per-pack reading over the packs that are actually fitted.

        The 34000 block is pack 1, so a register from it is pack 1's answer and
        not the stack's. `battery_cycle_count` read 34003 and therefore reported
        one pack: on a seven-pack Venus D measuring 6, 27, 26, 31, 29, 73 and 67
        cycles it showed the 6, and `battery_health` and `remaining_cycles`
        inherited that when they moved onto it.

        A pack that is not installed answers its whole block with zeros, so the
        voltages decide who counts - averaging absent packs in as zero would
        drag the figure down by however many slots are empty. Like the battery
        power, the result goes into `data` so the sensors built on it can find
        it there.
        """
        for definition in self.PACK_AGGREGATE_SENSOR_DEFINITIONS:
            key = definition.get("key")
            dependencies = definition.get("dependency_keys") or {}
            if key is None:
                continue

            values = []
            for alias, source in dependencies.items():
                if not alias.startswith("cycles"):
                    continue
                index = alias[len("cycles"):]
                present = self.data.get(dependencies.get(f"present{index}"))
                value = self.data.get(source)
                if value is None or present is None:
                    continue
                try:
                    if float(present) <= 0:
                        continue
                    values.append(float(value) * float(self._scales.get(source, 1)))
                except (TypeError, ValueError):
                    continue

            if values:
                self.data[key] = round(sum(values) / len(values), 2)

    def _derive_battery_power(self) -> None:
        """Work out the battery power and put it in `data` with the registers.

        A calculated sensor reads its dependencies out of `self.data`, which
        holds register readings only - so one calculated value cannot be built
        on another. `battery_power` has to be, because it is a sum of the DC
        measurement point and the string powers, and `runtime_to_empty`,
        `runtime_to_full` and anything a user writes against it need it in turn.

        Doing it here instead puts the result next to the registers, where every
        consumer already looks. The definition still lives in the register map;
        this only evaluates it.

        Missing strings count as zero, the same rule the sensor applies: one
        unavailable MPPT register must not blank the battery power and both
        runtimes with it.

        `data` holds raw register words, with each definition's scale applied by
        whoever reads them, so the scales have to be applied here before the sum
        - the DC point counts whole watts and the strings tenths. The result is
        stored already scaled, which is what a consumer of a key that has no
        scale of its own will assume.
        """
        for definition in self.BATTERY_POWER_SENSOR_DEFINITIONS:
            key = definition.get("key")
            dependencies = definition.get("dependency_keys") or {}
            base_key = dependencies.get("dc")
            base = self.data.get(base_key)
            if key is None or base is None:
                continue

            try:
                total = float(base) * float(self._scales.get(base_key, 1))
                for alias, source in dependencies.items():
                    if alias == "dc":
                        continue
                    value = self.data.get(source)
                    if value is not None:
                        total += float(value) * float(self._scales.get(source, 1))
            except (TypeError, ValueError):
                continue

            self.data[key] = round(total, 2)
    

    async def async_close(self):
        """Close the Modbus client connection cleanly."""
        self._cancel_power_follow()
        self._cancel_pending_post_write_refresh()
        try:
            await self.client.async_close()
            _LOGGER.debug("Closed Modbus connection to %s:%d", self.host, self.port)
        except Exception as e:
            _LOGGER.warning("Error closing Modbus client: %s", e)


def get_registers(version: str, project: int | None = None):
    """
    Return a dict with entity/register definitions for the given device version.

    The returned dict contains the keys:
      - SENSOR_DEFINITIONS
      - BINARY_SENSOR_DEFINITIONS
      - SELECT_DEFINITIONS
      - SWITCH_DEFINITIONS
      - NUMBER_DEFINITIONS
      - BUTTON_DEFINITIONS
      - EFFICIENCY_SENSOR_DEFINITIONS
      - SOLAR_POWER_SENSOR_DEFINITIONS
      - STORED_ENERGY_SENSOR_DEFINITIONS
    - CYCLE_SENSOR_DEFINITIONS
    - RUNTIME_SENSOR_DEFINITIONS
    - BATTERY_LIFE_SENSOR_DEFINITIONS
    - ENERGY_WINDOW_SENSOR_DEFINITIONS
    - BACKUP_RESERVE_SENSOR_DEFINITIONS
    - CELL_VOLTAGE_DELTA_SENSOR_DEFINITIONS
    - BITFIELD_TEXT_SENSOR_DEFINITIONS
    - GRID_POWER_SENSOR_DEFINITIONS
    - BMS_POWER_SENSOR_DEFINITIONS
    - BATTERY_POWER_SENSOR_DEFINITIONS
    - MIRROR_SENSOR_DEFINITIONS
    - PACK_AGGREGATE_SENSOR_DEFINITIONS
    - CUSTOM_FW_{SENSOR,BINARY_SENSOR,NUMBER,SWITCH,SELECT,BUTTON}_DEFINITIONS
    - NO_BLOCK_READ_RANGES (register ranges, not definitions)

    An unknown or missing version raises ValueError; there is no fallback to
    the v1/v2 map. The legacy tokens "v1/v2" and "v3" are mapped to "e v1/v2"
    and "e v3" first. If the YAML file cannot be loaded the function logs a
    warning and returns None, and the caller then keeps empty definitions.
    """
    # Normalize incoming version value and accept legacy tokens.
    version_raw = (version or "").strip()
    version = version_raw.lower()
    _LOGGER.info(
        "Version '%s' mapped to '%s'" ,
        version_raw,
        version,
    )
    # Accept legacy tokens 'v1/v2' and 'v3' and automatically map them
    # to the new tokens used by the integration ('e v1/v2', 'e v3').
    if version in LEGACY_DEVICE_VERSIONS:
        mapped = LEGACY_DEVICE_VERSIONS[version]
        _LOGGER.info(
            "Mapping legacy device version '%s' to '%s' for backwards compatibility",
            version_raw,
            mapped,
        )
        version = mapped

    # Validate against supported versions (case-insensitive)
    allowed = {str(item).lower() for item in SUPPORTED_VERSIONS}
    if version not in allowed:
        raise ValueError(
            "Unsupported or missing device version %r. Supported versions: %s"
            % (version_raw, ", ".join(sorted(allowed)))
        )

    def _normalize_section(section):
        """Convert mapping-based sections into the legacy list-of-dicts format."""
        if isinstance(section, dict):
            normalized = []
            for key, value in section.items():
                entry = dict(value or {})
                entry.setdefault("key", key)
                normalized.append(entry)
            return normalized
        if isinstance(section, list):
            return section
        return []

    # Prefer YAML-based register definitions placed in the `registers/` folder.
    # Map version tokens to YAML filenames.
    yaml_filename = REGISTER_FILES.get(version)
    if yaml_filename:
        yaml_path = Path(__file__).parent / "registers" / yaml_filename
        if yaml_path.exists():
            try:
                import yaml

                with open(yaml_path, "r", encoding="utf-8") as fh:
                    data = yaml.safe_load(fh) or {}
                data.update(load_custom_definitions(yaml_filename, project))

                return {
                    "SENSOR_DEFINITIONS": _normalize_section(data.get("SENSOR_DEFINITIONS")),
                    "BINARY_SENSOR_DEFINITIONS": _normalize_section(data.get("BINARY_SENSOR_DEFINITIONS")),
                    "SELECT_DEFINITIONS": _normalize_section(data.get("SELECT_DEFINITIONS")),
                    "SWITCH_DEFINITIONS": _normalize_section(data.get("SWITCH_DEFINITIONS")),
                    "NUMBER_DEFINITIONS": _normalize_section(data.get("NUMBER_DEFINITIONS")),
                    "BUTTON_DEFINITIONS": _normalize_section(data.get("BUTTON_DEFINITIONS")),
                    "EFFICIENCY_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("EFFICIENCY_SENSOR_DEFINITIONS")
                    ),
                    "SOLAR_POWER_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("SOLAR_POWER_SENSOR_DEFINITIONS")
                    ),
                    "VERSION_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("VERSION_SENSOR_DEFINITIONS")
                    ),
                    "STORED_ENERGY_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("STORED_ENERGY_SENSOR_DEFINITIONS")
                    ),
                    "CYCLE_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("CYCLE_SENSOR_DEFINITIONS")
                    ),
                    "RUNTIME_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("RUNTIME_SENSOR_DEFINITIONS")
                    ),
                    "BATTERY_LIFE_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("BATTERY_LIFE_SENSOR_DEFINITIONS")
                    ),
                    "ENERGY_WINDOW_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("ENERGY_WINDOW_SENSOR_DEFINITIONS")
                    ),
                    "BACKUP_RESERVE_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("BACKUP_RESERVE_SENSOR_DEFINITIONS")
                    ),
                    "CELL_VOLTAGE_DELTA_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("CELL_VOLTAGE_DELTA_SENSOR_DEFINITIONS")
                    ),
                    "BITFIELD_TEXT_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("BITFIELD_TEXT_SENSOR_DEFINITIONS")
                    ),
                    "GRID_POWER_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("GRID_POWER_SENSOR_DEFINITIONS")
                    ),
                    "BMS_POWER_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("BMS_POWER_SENSOR_DEFINITIONS")
                    ),
                    "BATTERY_POWER_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("BATTERY_POWER_SENSOR_DEFINITIONS")
                    ),
                    "MIRROR_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("MIRROR_SENSOR_DEFINITIONS")
                    ),
                    "PACK_AGGREGATE_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("PACK_AGGREGATE_SENSOR_DEFINITIONS")
                    ),
                    "CUSTOM_FW_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("CUSTOM_FW_SENSOR_DEFINITIONS")
                    ),
                    "CUSTOM_FW_BINARY_SENSOR_DEFINITIONS": _normalize_section(
                        data.get("CUSTOM_FW_BINARY_SENSOR_DEFINITIONS")
                    ),
                    "CUSTOM_FW_NUMBER_DEFINITIONS": _normalize_section(
                        data.get("CUSTOM_FW_NUMBER_DEFINITIONS")
                    ),
                    "CUSTOM_FW_SWITCH_DEFINITIONS": _normalize_section(
                        data.get("CUSTOM_FW_SWITCH_DEFINITIONS")
                    ),
                    "CUSTOM_FW_SELECT_DEFINITIONS": _normalize_section(
                        data.get("CUSTOM_FW_SELECT_DEFINITIONS")
                    ),
                    "CUSTOM_FW_BUTTON_DEFINITIONS": _normalize_section(
                        data.get("CUSTOM_FW_BUTTON_DEFINITIONS")
                    ),
                    # Not a section of definitions: [first, last] register
                    # pairs that no block read may touch. Parsed by the
                    # coordinator, passed through unchanged here.
                    "NO_BLOCK_READ_RANGES": data.get("NO_BLOCK_READ_RANGES") or [],
                }
            except Exception as e:
                _LOGGER.warning("Failed to load YAML registers %s: %s", yaml_path, e)

