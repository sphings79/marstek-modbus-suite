"""Deciding whether a DHCP lease may move a battery to a new address.

A battery is reached by the address stored in its config entry, and that
address is handed out by the user's router. When the router gives it another
one, the stored address goes stale and the battery looks offline while being
perfectly healthy. Home Assistant sees every lease on its network and tells an
integration about those of devices it has registered by MAC; what it cannot
tell is whether acting on a lease is safe. That decision lives here.

Everything in this module is pure: it takes plain values and returns a verdict,
so each guard can be tested without a running Home Assistant. A wrong move is
worse than none - pointing one battery at another one's address would send its
power commands to the wrong device - so every verdict except OK means "do
nothing", and each carries the reason for the log line.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Iterable

OK = "ok"
INVALID_MAC = "invalid_mac"
NO_MATCH = "no_match"
AMBIGUOUS_MAC = "ambiguous_mac"
POLLING_PAUSED = "polling_paused"
UNCHANGED = "unchanged"
ENDPOINT_CONFLICT = "endpoint_conflict"
STILL_REACHABLE = "still_reachable"
# Decided by the caller: answering it means talking to the candidate address.
CANDIDATE_SILENT = "candidate_silent"


def normalise_mac(raw: Any) -> str | None:
    """Return ``aa:bb:cc:dd:ee:ff`` for anything that looks like a MAC, else None.

    Accepts what people and routers produce: colon, dash or dot separated, or
    bare hex. Home Assistant delivers a lease's MAC as bare lowercase hex while
    one typed in tends to carry colons, so both must end up as the same string
    or the comparison silently never matches.
    """
    if not isinstance(raw, str):
        return None
    digits = raw.strip().lower().replace(":", "").replace("-", "").replace(".", "")
    if len(digits) != 12:
        return None
    try:
        int(digits, 16)
    except ValueError:
        return None
    return ":".join(digits[i : i + 2] for i in range(0, 12, 2))


def detect_mac(leases: Iterable[Any], host: str) -> str | None:
    """The MAC of ``host`` among the leases Home Assistant has seen.

    Fed by ``homeassistant.components.dhcp.async_discovered_service_info``,
    whose entries carry ``ip`` and ``macaddress``. None when Home Assistant has
    never seen the device, which is normal when it does not share the
    battery's network - the MAC is then typed in.
    """
    target = (host or "").strip()
    if not target:
        return None
    for lease in leases:
        if getattr(lease, "ip", None) == target:
            return normalise_mac(getattr(lease, "macaddress", None))
    return None


@dataclass(frozen=True)
class Candidate:
    """What the decision needs to know about one config entry."""

    entry_id: str
    host: str
    port: int
    unit_id: int
    track: bool
    mac: str | None
    healthy: bool
    paused: bool


@dataclass(frozen=True)
class Verdict:
    """Outcome of weighing one lease."""

    reason: str
    entry_id: str | None = None

    @property
    def should_move(self) -> bool:
        """True only when exactly one entry was identified and may be moved."""
        return self.reason == OK and self.entry_id is not None


def evaluate_lease(candidates: Iterable[Candidate], mac: Any, new_host: str) -> Verdict:
    """Decide whether the lease of ``mac`` at ``new_host`` moves an entry.

    The guards, in the order they are checked:

    - the MAC is valid and belongs to exactly one tracked entry; two entries
      with one MAC cannot be told apart, so neither moves;
    - polling is not paused: a paused entry is left alone on purpose, and
      checking the new address would wake the device;
    - the address really changed, and no other entry already uses it;
    - the battery is not answering where it is: a device can hold two
      addresses, and one that still works is not abandoned for a new one.

    Whether the new address answers as a battery is the caller's last check.
    """
    wanted = normalise_mac(mac)
    if wanted is None:
        return Verdict(INVALID_MAC)

    entries = list(candidates)
    matches = [c for c in entries if c.track and c.mac == wanted]
    if not matches:
        return Verdict(NO_MATCH)
    if len(matches) > 1:
        return Verdict(AMBIGUOUS_MAC)

    entry = matches[0]
    if entry.paused:
        return Verdict(POLLING_PAUSED, entry.entry_id)
    if entry.host == new_host:
        return Verdict(UNCHANGED, entry.entry_id)
    if any(
        other.entry_id != entry.entry_id
        and other.host == new_host
        and other.port == entry.port
        and other.unit_id == entry.unit_id
        for other in entries
    ):
        return Verdict(ENDPOINT_CONFLICT, entry.entry_id)
    if entry.healthy:
        return Verdict(STILL_REACHABLE, entry.entry_id)
    return Verdict(OK, entry.entry_id)
