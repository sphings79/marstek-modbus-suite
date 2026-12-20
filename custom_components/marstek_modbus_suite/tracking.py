"""Following a battery to the address its router gave it.

The decisions are in `helpers/mac_tracking.py`; this is the part that needs
Home Assistant: reading the entries and the coordinators, registering the MAC
on the device so Home Assistant reports its leases, and moving the entry.
"""
import asyncio
import logging
from collections.abc import Awaitable, Callable

from homeassistant.components import persistent_notification
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST, CONF_PORT
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr

from .const import (
    CONF_MAC,
    CONF_TRACK_MAC,
    DEFAULT_PORT,
    DEFAULT_UNIT_ID,
    DOMAIN,
    MANUFACTURER,
    MODEL,
)
from .helpers.mac_tracking import (
    CANDIDATE_SILENT,
    Candidate,
    detect_mac,
    evaluate_lease,
    normalise_mac,
)

_LOGGER = logging.getLogger(__name__)

_UNIT_ID = "unit_id"

# The device keeps one Modbus connection and needs a moment to free it before
# it takes the next one (a Venus E 3.0 refused a connection 7 ms after ours was
# closed).
_SETTLE_SECONDS = 1.0

_NOTIFICATION = {
    "en": ("{name}: new IP address", "The router gave {name} a new address. It is now reached at {new} instead of {old}."),
    "de": ("{name}: neue IP-Adresse", "Der Router hat {name} eine neue Adresse gegeben. Sie wird jetzt unter {new} statt {old} erreicht."),
    "nl": ("{name}: nieuw IP-adres", "De router heeft {name} een nieuw adres gegeven. Het wordt nu bereikt op {new} in plaats van {old}."),
    "uk": ("{name}: нова IP-адреса", "Роутер видав {name} нову адресу. Тепер пристрій доступний за {new} замість {old}."),
}


def tracked_mac(entry: ConfigEntry) -> str | None:
    """The MAC an entry is followed by, or None when it is not followed."""
    if not entry.data.get(CONF_TRACK_MAC):
        return None
    return normalise_mac(entry.data.get(CONF_MAC))


def async_detect_mac(hass: HomeAssistant, host: str) -> str | None:
    """The MAC Home Assistant knows for ``host`` from its DHCP leases, if any.

    The helper is not there on every Home Assistant, and the dhcp component may
    not be loaded; either way the MAC is typed in instead.
    """
    try:
        from homeassistant.components import dhcp

        leases = dhcp.async_discovered_service_info(hass)
    except Exception as err:  # noqa: BLE001 - no cache is not an error
        _LOGGER.debug("No DHCP cache to read the MAC from: %s", err)
        return None
    return detect_mac(leases or [], host)


def async_sync_mac_connection(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Make the device carry exactly the tracked MAC, or none.

    Home Assistant only reports the leases of devices registered by MAC, so the
    MAC has to be on the device. The entities attach to the same device by its
    identifier, so this adds to the one device instead of creating a second.
    """
    mac = tracked_mac(entry)
    wanted = {(dr.CONNECTION_NETWORK_MAC, mac)} if mac else set()
    registry = dr.async_get(hass)
    device = next(
        (
            found
            for found in dr.async_entries_for_config_entry(registry, entry.entry_id)
            if (DOMAIN, entry.entry_id) in found.identifiers
        ),
        None,
    )

    if device is None:
        if not wanted:
            return
        registry.async_get_or_create(
            config_entry_id=entry.entry_id,
            identifiers={(DOMAIN, entry.entry_id)},
            connections=wanted,
            name=entry.title,
            manufacturer=MANUFACTURER,
            model=MODEL,
        )
        return

    current = {c for c in device.connections if c[0] == dr.CONNECTION_NETWORK_MAC}
    if current != wanted:
        registry.async_update_device(
            device.id, new_connections=(device.connections - current) | wanted
        )


def _candidates(hass: HomeAssistant) -> list[Candidate]:
    found = []
    for entry in hass.config_entries.async_entries(DOMAIN):
        coordinator = hass.data.get(DOMAIN, {}).get(entry.entry_id)
        found.append(
            Candidate(
                entry_id=entry.entry_id,
                host=str(entry.data.get(CONF_HOST) or ""),
                port=int(entry.data.get(CONF_PORT) or DEFAULT_PORT),
                unit_id=int(
                    entry.options.get(_UNIT_ID, entry.data.get(_UNIT_ID, DEFAULT_UNIT_ID))
                ),
                track=bool(entry.data.get(CONF_TRACK_MAC)),
                mac=normalise_mac(entry.data.get(CONF_MAC)),
                healthy=bool(coordinator and coordinator.is_connection_healthy()),
                paused=bool(coordinator and coordinator.polling_paused),
            )
        )
    return found


async def async_apply_dhcp_lease(
    hass: HomeAssistant,
    mac: str,
    host: str,
    probe: Callable[[str, int, int], Awaitable[str | None]],
) -> str:
    """Move the entry that belongs to ``mac`` onto ``host`` when that is safe.

    ``probe`` is the connection test of the config flow: it returns None when
    the address answered as a battery, else an error key. Returns the reason,
    which is also what the log says: every refusal names the one guard that
    fired.
    """
    verdict = evaluate_lease(_candidates(hass), mac, host)
    if not verdict.should_move:
        if verdict.reason not in ("no_match", "invalid_mac"):
            _LOGGER.debug("DHCP lease %s -> %s not applied: %s", mac, host, verdict.reason)
        return verdict.reason

    entry = hass.config_entries.async_get_entry(verdict.entry_id)
    coordinator = hass.data.get(DOMAIN, {}).get(verdict.entry_id)
    if entry is None or coordinator is None:
        return "no_match"

    port = int(entry.data.get(CONF_PORT) or DEFAULT_PORT)
    unit_id = int(entry.options.get(_UNIT_ID, entry.data.get(_UNIT_ID, DEFAULT_UNIT_ID)))
    old_host = str(entry.data.get(CONF_HOST) or "")

    # Something at that address carrying the battery's MAC is not proof that it
    # is the battery: a Wi-Fi bridge or powerline adapter answers for what sits
    # behind it. Asking it is. The battery takes one connection at a time, so
    # ours is closed first, and put back if the candidate stays silent.
    await coordinator.async_close()
    await asyncio.sleep(_SETTLE_SECONDS)
    error = await probe(host, port, unit_id)
    if error is not None:
        _LOGGER.debug("Lease %s -> %s: the address did not answer (%s)", mac, host, error)
        try:
            await coordinator.client.async_connect()
        except Exception as err:  # noqa: BLE001 - polling reconnects by itself
            _LOGGER.debug("Could not restore the connection to %s: %s", old_host, err)
        return CANDIDATE_SILENT

    _LOGGER.info("%s moved from %s to %s (DHCP lease of %s)", entry.title, old_host, host, mac)
    hass.config_entries.async_update_entry(entry, data={**entry.data, CONF_HOST: host})
    title, message = _NOTIFICATION.get(
        (hass.config.language or "en").split("-")[0], _NOTIFICATION["en"]
    )
    persistent_notification.async_create(
        hass,
        message.format(name=entry.title, old=old_host, new=host),
        title=title.format(name=entry.title),
        notification_id=f"{DOMAIN}_ip_{entry.entry_id}",
    )
    # The entry is rebuilt on the new address; the closed client stays closed.
    hass.config_entries.async_schedule_reload(entry.entry_id)
    return "ok"
