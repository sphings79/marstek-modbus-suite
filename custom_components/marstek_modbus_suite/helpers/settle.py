"""When do the power readings after a write count as settled?

The battery starts to move about a second after a write and ramps for a few
seconds. A reading taken during the ramp is a partial value, so the readings
are followed until they hold still. No Home Assistant imports: this is the
part worth testing on its own.
"""

# Seconds after the write until the first read, and between the following ones.
FIRST_READ_DELAY = 0.75
READ_INTERVAL = 0.5
# Measured from the write. Has to outlast a wake from standby.
TIMEOUT = 12.0
# A reading is steady once it stayed inside the band for this long.
STABLE_SECONDS = 2.0
BAND_FRACTION = 0.03
# Smallest band in the reading's own unit, so that 0 W can hold still.
BAND_MINIMUM = 2.0

# The measurements that are followed. Every other `affects` target is re-read once.
FOLLOWED_KEYS = frozenset({"ac_power", "battery_power"})


def _band(value: float) -> float:
    return max(BAND_MINIMUM, abs(value) * BAND_FRACTION)


class SettleTracker:
    """Follow a set of readings until one has moved and all of them are steady.

    A reading that never moves is not waited for on its own, but as long as
    nothing has moved at all the battery may still be waking up.
    """

    def __init__(self, initial: dict[str, float]) -> None:
        self._initial = dict(initial)
        self._samples: dict[str, list[tuple[float, float]]] = {key: [] for key in initial}
        self.moved = False

    def add(self, now: float, values: dict[str, float]) -> None:
        for key, samples in self._samples.items():
            value = values[key]
            samples.append((now, value))
            # Keep one sample from before the window, so the window is covered.
            while len(samples) > 1 and now - samples[1][0] >= STABLE_SECONDS:
                samples.pop(0)
            if abs(value - self._initial[key]) > _band(value):
                self.moved = True

    def settled(self, now: float) -> bool:
        if not self.moved:
            return False
        for samples in self._samples.values():
            if not samples or now - samples[0][0] < STABLE_SECONDS:
                return False
            values = [value for _, value in samples]
            if max(values) - min(values) > _band(values[-1]):
                return False
        return True
