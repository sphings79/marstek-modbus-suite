# Modbus interface for custom firmware (version 1)

[Deutsch](custom-fw-interface.de.md) · [List of custom firmware](custom-firmware.md)

As of 30.12.2026. First implementation: Venus D control 9028.

Goal: the Marstek Modbus Suite recognises custom firmware of different projects for different Venus
models and shows and writes only what that firmware can actually do.

**Must** = required for the Suite to support a firmware. **Should** = recommended.

## 1. Principles

1. The firmware reports what it can do. The Suite does not derive functions from the version numbers
   of other projects.
2. Same function, same register, same meaning on every model.
3. Without action by the user the battery behaves as with stock firmware.
4. Stock registers keep their meaning. Every deviation is documented. It gets a feature bit of its
   own only if the Suite has to show or respect it.

## 2. Address ranges

| Range | Access | Use |
|---|---|---|
| 20000–20099 | read | diagnostics and status, shared (used up to 20059) |
| 20100–20671 | read | mirror block (fast bulk read) |
| 20672–20699 | – | reserve |
| 20700–20899 | read | free per project |
| 20900–20915 | read | **identification block** |
| 20916–21123 | – | reserve |
| 48000–48099 | read/write | shared functions (used up to 48026) |
| 48100–48499 | read/write | tool builds (flash dump), not for releases |
| 48500–48599 | read/write | shared: meter and peak shaving (bits 27–31) |
| 48600–48999 | read/write | free per project |

The mirror window of the Venus D firmware spans 20100 to **21123** (1024 registers), although data
only reaches 20671. Reserve, project range and identification block therefore lie inside that window
and have to be served before or beside the mirror code.

Shared registers are assigned only through the Suite's repository (issue or pull request). Inside the
project ranges every project is free; the same address may mean different things in two projects.

## 3. Identification block (must)

16 registers from 20900, readable in one request (FC03). Writing answers exception 2. All values are
fixed at build time.

| Register | Content | Values |
|---|---|---|
| 20900 | magic | fixed `0x4D43` |
| 20901 | version of this specification | 1 |
| 20902 | project ID | see section 4 |
| 20903 | build number | assigned by whoever provides the firmware, unique and ascending per project and model; for sphings79 the control version as in 30200. The Suite reads from it what holds for the build (section 9) |
| 20904 | model it was built for | 1 = Venus D, 2 = Venus A, 3 = Venus E v3, 4 = Venus E v1/v2 |
| 20905 | stock version the build is based on | e.g. 149 |
| 20906–20909 | feature bits, 64 bit, high word first | see section 6 |
| 20910–20915 | reserve | 0 |

If the model in 20904 does not match the configured device, the Suite writes nothing based on the
block.

A 0, an exception or any value other than the magic in 20900 means "no block". Venus D builds up to
9027 answer 0 there.

Register 30200 keeps reporting a version of 900 or higher, so a custom build can be told apart even
without this block. A firmware of another project **must** bring the block.

## 4. Project ID

A list in the Suite's repository maps every ID to a name and a link. Entries come by pull request.

| ID | Project |
|---|---|
| 0 | invalid |
| 1 | sphings79 |
| 65535 | private/test |

The ID is no security check: any firmware can report any ID.

## 5. Versions that belong together (must)

Whoever provides a firmware defines per build which versions have to be **flashed together**. The
entry lives in `registers/custom_fw/<id>_<name>/project.yaml`.

| Part | Version readable in |
|---|---|
| Control | 30200 |
| Micro (inverter) | 30202 |
| BMS | 34010, +100 per further pack |
| MPPT (models with PV only) | 30205 |

- A minimum version is given per part, or "any stock".
- **Version numbers as in stock (must):** every component reports one integer. A release has three
  digits, a beta four; the fourth digit counts the betas after the release and is shown after a
  point.

  | State | Register reads | Shown as |
  |---|---|---|
  | release | 902 | 902 |
  | first beta after it | 9021 | 902.1 |
  | eighth beta after it | 9028 | 902.8 |
  | next release | 903 | 903 |

  After the ninth beta the count simply goes on (9029, 9030 = 903.0). Three digit values are
  multiplied by 10 before comparing: 902 < 902.1 < 902.8 < 903.
- If a single feature needs more than the base set, that is stated with the feature.
- The Suite compares with the versions it reads and warns on a mismatch. For the BMS every installed
  pack counts.
- If a build has no entry, the Suite only says so and blocks nothing.

**Submitting:** whoever adds a build confirms in the pull request that exactly this set has been
tested extensively on real hardware of the stated model. Without that confirmation the entry is not
accepted.

The entry also comes with:

- **Required:** a register dump from the real device with the identification block (20900–20915) and
  the versions from the table above. It must not contain serial numbers, MAC or IP addresses or any
  WiFi data.
- **Optional:** a log from MarsEmu.

## 6. Feature bits

A set bit means: **the control firmware can do it** and every register of the row exists. Whether the
other parts fit is checked by the Suite according to section 5. The bits are fixed at build time. Bit
0 is the least significant bit of register 20909.

| Bit | Feature | Registers | Additionally needed (sphings79) |
|---|---|---|---|
| 0 | read and set the clock (local time) | 48000/48001 | |
| 1 | depth of discharge | 48002 | |
| 2 | release margin of the discharge lock | 48016 | |
| 3 | surplus feed-in | 48003 | |
| 4 | power class | 48004 | |
| 5 | LED on/off and brightness | 48005, 48009 | |
| 6 | Bluetooth visibility | 48006 | |
| 7 | BMS forced charge flag (read only) | 48007 | |
| 8 | maximum PV power | 48008 | |
| 9 | self-consumption offset | 48010 | |
| 10 | CT profile | 48012 | |
| 11 | capacity factor | 48013 | |
| 12 | parallel operation | 48015 | |
| 13 | calibration charge | 48017, 48018 | custom BMS |
| 14 | hold phase of the calibration | 48019 | custom BMS |
| 15 | pack selection for the calibration | 48024 | custom BMS |
| 16 | charge limit per pack, time since last full charge | 48020, 48021, 20046–20059 | |
| 17 | off-grid charge source including its power | 48022, 48023 | |
| 18 | balancing with an empty pack | 48025 | BMS 702.5 or later |
| 19 | diagnostics block | 20000–20044 | |
| 20 | balancing mask per pack | 20045 | BMS 702.1 or later |
| 21 | schedules survive a restart | 43100–43129 | |
| 22 | mirror block | 20100–20167, 20200–20418, 20600–20671 | |
| 23 | RS485 mode survives a restart | 42000 | |
| 24 | cloud free: no connection to the vendor cloud, no MQTT; Bluetooth stays | – | |
| 25 | 95 % intermediate stage when charging | 48026 | BMS 703 or later |
| 26 | self-consumption offset over the whole int16 range | 48010 | together with bit 9 |
| 27 | target at the meter, peak shaving | 48500–48502 | |
| 28 | fixed Shelly IP, meter IP | 48503–48506 | |
| 29 | meter type | 48507 | |
| 30 | CT ID | 48508–48513 | |
| 31 | meter search | 48520–48593 | |
| 32–63 | free, assigned through the repository | | |

Venus D control 9028 sets bits 0–23: 20906–20909 = `0x0000 0x0000 0x00FF 0xFFFF`.

Venus D control 9028 is cloud free but does not report bit 24 itself yet; the Suite adds it from the
project list (`extra_features`). Later builds have to set it themselves.

### Requirements per bit

A firmware that sets a bit has to serve the registers below like this. **Restart** says what holds after a restart: *kept* = the value is stored for good, *default* = it is gone. Anything marked “Venus D” describes the values of that model; for power ranges of other models see section 11. Section 7 applies in addition.

#### Bit 0: Clock

| Register | Content | Type | Restart |
|---|---|---|---|
| 48000–48001 | seconds since 1970-01-01 in **local time**, high word first | uint32 | – |

- Set with both registers in one request (FC16).

#### Bit 1: Depth of discharge

| Register | Content | Type | Restart |
|---|---|---|---|
| 48002 | 30–95 %; writing 0 = firmware default | uint16 | kept |

- Discharging ends at 100 minus this value. The Suite bases the usable energy on it and also shows it as “Minimum SoC”.

#### Bit 2: Release offset of the discharge lock

| Register | Content | Type | Restart |
|---|---|---|---|
| 48016 | 2–20 points above the discharge floor; 5 = stock | uint16 | kept |

#### Bit 3: Surplus feed-in

| Register | Content | Type | Restart |
|---|---|---|---|
| 48003 | 0 = off, 1 = as stock, 2 = house → battery → grid | uint16 | kept |

- With 2, PV covers the house first, then charges the battery, the rest goes to the grid.

#### Bit 4: Device class

| Register | Content | Type | Restart |
|---|---|---|---|
| 48004 | 800, 2200 or 2500 (W) | uint16 | kept |

- Side effect as in stock: switching to 800 clamps every schedule slot for good. The maximum discharge power changes with it.

#### Bit 5: LED

| Register | Content | Type | Restart |
|---|---|---|---|
| 48005 | 0 = off, 1 = on | uint16 | default |
| 48009 | brightness 0–7: 1 = dimmest, 7 = bright, 0 = fully bright too (the Suite offers 1–7 only) | uint16 | kept |

#### Bit 6: Bluetooth advertising

| Register | Content | Type | Restart |
|---|---|---|---|
| 48006 | 0 = off, 1 = on | uint16 | kept |

- Off stays off. Where Bluetooth is the only way to flash over the air, the firmware has to say so in its description.

#### Bit 7: BMS force charge flags

| Register | Content | Type | Restart |
|---|---|---|---|
| 48007 | bit 0 forced charge requested, bit 1 pack data not ready, bit 2 calibration charge | uint16 | – |

#### Bit 8: Maximum PV power

| Register | Content | Type | Restart |
|---|---|---|---|
| 48008 | limit of all PV inputs together in W; the Suite writes 100–2800 | uint16 | kept |

- 2800 W is the Suite's limit: operation above it is untested (possible fire risk).

#### Bit 9, 26: Self-consumption offset

| Register | Content | Type | Restart |
|---|---|---|---|
| 48010 | offset in W | int16 | kept |

- Bit 9 only: allowed is the range between the configured discharge (negative) and charge power (positive), exception 3 outside.
- With bit 26 in addition: the whole int16 range is accepted.

#### Bit 10: CT profile

| Register | Content | Type | Restart |
|---|---|---|---|
| 48012 | 0–2 (no names) | uint16 | kept |

#### Bit 11: Capacity factor

| Register | Content | Type | Restart |
|---|---|---|---|
| 48013 | 30–100 % | uint16 | kept |

#### Bit 12: Parallel operation

| Register | Content | Type | Restart |
|---|---|---|---|
| 48015 | 0 = off, 1 = ready, 2 = on | uint16 | kept |

- The Marstek app only switches off or on from “ready”; a firmware without that check accepts any of the three values.

#### Bit 13: Calibration charge

| Register | Content | Type | Restart |
|---|---|---|---|
| 48017 | write 1 = start, 0 = stop; reads the status: 0 idle, 1 running, 2 finished, 3 stopped, 4 pack timeout, 5 no current, 6 never full, 7 packs changed, 8 mode changed, 9 device error, 10 grid lost | uint16 | default |
| 48018 | charge power 800–2500 W | uint16 | kept |

- Every pack is charged to 100 %, one after the other. A restart ends the run.
- While the status is 1 (or 11) the firmware **should** refuse other writes with exception 6; 48017–48019 stay writable then.

#### Bit 14: Balancing hold of the calibration

| Register | Content | Type | Restart |
|---|---|---|---|
| 48019 | power at the battery: 0 = off (default) or 50–200 W; 1–49 gives exception 3 | uint16 | kept |

- 48017 also reports 11 = balance hold and 12 = finished, a pack ended after 60 min of hold.

#### Bit 15: Pack selection

| Register | Content | Type | Restart |
|---|---|---|---|
| 48024 | packs of the next run as a mask (bit 0 = pack 1), 0 = all | uint16 | default |

- Back to 0 after the run and after a restart. Refused while a run is active.
- A mask naming a missing pack makes the start fail with exception 3.

#### Bit 16: Charge limit per pack

| Register | Content | Type | Restart |
|---|---|---|---|
| 48020 | 50–100 %, 100 = off | uint16 | kept |
| 48021 | 2–20 points below the limit where charging resumes | uint16 | kept |
| 20046–20052 | days since the last full charge, packs 1–7 | uint16 | – |
| 20053–20059 | BMS charge cycles since the last full charge, packs 1–7 | uint16 | – |

- 65535 = unknown (days also while the clock is not set).

#### Bit 17: Grid-independent charge source

| Register | Content | Type | Restart |
|---|---|---|---|
| 48022 | 0 = off, 1 = on | uint16 | kept |
| 48023 | charge power 0–2500 W | uint16 | default |

- While 48022 is on, nothing goes into the grid plug; charging and the backup socket stay as they are.
- **The firmware refuses switching it on and off with exception 6 as long as it measures a grid.** It always accepts the value already set.
- Venus D: a change needs less than 50 V and less than 10 Hz at the plug, a link to the inverter and at least 30 s since the start.
- With 48023 above 0 the battery charges with this power whatever the work mode asks for; 0 = discharge lock only.
- While 48022 is on: 42020 and a calibration start give exception 6.

#### Bit 18: Balancing of an empty pack

| Register | Content | Type | Restart |
|---|---|---|---|
| 48025 | 0 = off (default), 1 = on | uint16 | kept |

- A pack that rests empty brings its higher cells down. Refused during a calibration.

#### Bit 19: Diagnostics block (read only)

| Register | Content | Type | Restart |
|---|---|---|---|
| 20000 | error bits: 0 no link to BMS, 1 MPPT, 2 Micro, 3 BMS versions differ, 8 EEPROM, 9 flash, 10 external RAM, 11 network chip | uint32 | – |
| 20002 | cause of the last restart: 0 watchdog, 1 window watchdog, 2 software, 3 power on, 4 reset pin, 5 wake-up, 6 unknown | uint32 | – |
| 20004, 20005 | meter data valid / fresh (0/1) | uint16 | – |
| 20006 | meter type: 0 none, 1 Shelly 3EM, 2 P1, 3 CT HME-4, 4 CT HME-3, 5 Shelly EM1 2222, 6 Shelly EM1 2223, 7 EcoTracker, 8 SMR-0, 9 SMR-1, 10 SMR-2, 11 TPM-2, 12 StormOne | uint16 | – |
| 20007 | surplus feed-in active (0/1) | uint16 | – |
| 20008 | PV inputs as a mask, bit 0 = PV1 | uint16 | – |
| 20009 | MPPT mode (raw value) | uint16 | – |
| 20010, 20011 | EPS reserve enabled / discharge lock active (0/1) | uint16 | – |
| 20012, 20014, 20016 | CT power of phases 1–3 in W | int32 | – |
| 20018, 20020, 20022 | grid import day, month, total, 0.001 kWh | uint32 | – |
| 20024, 20026, 20028 | grid export day, month, total, 0.001 kWh | uint32 | – |
| 20030, 20032 | PV yield day, month, 0.01 kWh | uint32 | – |
| 20034–20036 | MPPT error, warning, active channel | uint16 | – |
| 20037, 20039 | controller error codes 1 and 2 | uint32 | – |
| 20041 | pack 1, level 2: 0 cell under-, 1 cell over-voltage, 2 charge, 3 discharge over-current, 4 charge under-, 5 charge over-, 6 discharge under-, 7 discharge over-temperature, 8 MOSFET over-temperature, 9 relay/driver/pre-charge | uint16 | – |
| 20042 | pack 1: 9 temperature sensor, 11 cell voltage measurement, 12 MOSFET over-temperature, 14 BMS versions differ, 15 pack offline | uint16 | – |
| 20043 | work mode in effect: 0 self-consumption, 1 manual, 3 passive, 5 AI, 10 RS485 | uint16 | – |
| 20044 | remote mode (RS485 only): 0 standby, 1 charge, 2 discharge, 3 target SoC | uint16 | – |

#### Bit 20: Balancing mask

| Register | Content | Type | Restart |
|---|---|---|---|
| 20045 | bit 0 = pack 1 … bit 6 = pack 7 is balancing now | uint16 | – |

- A write gives exception 2. Also 0 without a BMS frame for 5 s.

#### Bit 21: Schedules survive a restart

| Register | Content | Type | Restart |
|---|---|---|---|
| 43100–43129 | stock registers, meaning as in stock | – | kept |

- Schedules written over Modbus are still there after a restart (stock: only those from the app).

#### Bit 22: Mirror block

| Register | Content | Type | Restart |
|---|---|---|---|
| 20100–20671 | copies of the registers read | – | – |

- Layout exactly as in `registers/custom_fw/shared/d_mirror.yaml`; writes stay with the original registers.

#### Bit 23: RS485 mode survives a restart

| Register | Content | Type | Restart |
|---|---|---|---|
| 42000 | stock register, values as in stock | uint16 | kept |

#### Bit 24: Cloud free

- No connection to the vendor cloud, no MQTT; Bluetooth stays.
- Consequence in the Venus D firmware: the HTTP meters P1, EcoTracker and StormOne do not work.

#### Bit 25: 95 % intermediate stage

| Register | Content | Type | Restart |
|---|---|---|---|
| 48026 | 0 = off, 1 = on | uint16 | default |

- All packs charge to 95 % first, then to 100 % or the charge limit. Refused during a calibration.

#### Bit 27: Target at the meter, peak shaving

| Register | Content | Type | Restart |
|---|---|---|---|
| 48500 | 0 = off (0 W), 1 = offset (48010, default), 2 = peak shaving | uint16 | kept |
| 48501, 48502 | charge and discharge threshold in W at the meter (+ import, - feed-in) | int16 | kept |

- With 48501 above 48502, 48502 applies to both directions. Power and discharge limits stay in force.
- Read only during a calibration (applies to 48500–48523).

#### Bit 28: Shelly IP and meter IP

| Register | Content | Type | Restart |
|---|---|---|---|
| 48503, 48504 | fixed Shelly IP (192.168.1.20 = `0xC0A8 0x0114`), 0.0.0.0 = search | 2 × uint16 | kept |
| 48505, 48506 | IP of the meter that answered last, 0 = none | 2 × uint16 | – |

- The Suite writes with FC06, 48504 first, then 48503.

#### Bit 29: Meter type

| Register | Content | Type | Restart |
|---|---|---|---|
| 48507 | values as 20006 | uint16 | kept |

- A type the firmware cannot serve gives exception 3 (Venus D: 2, 7, 12).
- SMR-2 (10) has a control of its own: offset and peak shaving have no effect.

#### Bit 30: CT ID

| Register | Content | Type | Restart |
|---|---|---|---|
| 48508–48513 | 12 characters (0–9, a–z, A–Z), 2 per register, first in the high byte | 6 × uint16 | kept |

- Six FC06 in order, taken over on writing 48513. Six zeros = delete. Reads return the ID or zeros only.

#### Bit 31: Meter search

| Register | Content | Type | Restart |
|---|---|---|---|
| 48520 | write 1 = start, 0 = cancel; reads 0 off, 1 running, 2 done | uint16 | default |
| 48521, 48522 | addresses asked 0–254, hits 0–8 | uint16 | – |
| 48523 | take over hit n | uint16 | – |
| 48530 + 8·k | hit k (0–7): 2 registers IP, 6 registers ID; up to 64 registers in one request | 8 × uint16 | – |

- Only the configured type is searched in the own /24. The control may be without meter values meanwhile.
- Starting without a searchable meter type gives exception 6; so does 48523 during a search.

## 7. Behaviour (must)

- **Every unassigned register** in 20000–21123 and 48000–48999 answers exception 2, never 0 or random
  values, including the gaps of the mirror block. How stock answers other addresses stays unchanged.
- **Exception 2:** the register does not exist or is read only.
- **Exception 3:** value out of range. The firmware checks itself; the check in the Suite is only a
  convenience.
- **Exception 6:** the state of the device currently forbids the write (e.g. during calibration).
- **Switching off safety relevant functions** is blocked by the firmware itself, not only by the user
  interface.
- **32-bit values:** high word first.
- **Length of error replies (Modbus TCP):** the MBAP length field of every exception reply is correct
  (3). Stock reports 4.
- **Long read requests:** FC03 answers up to 125 registers per request, beyond that exception 3.
  Venus D stock hangs on 123–125 registers over Modbus TCP. The Suite reads at most 122 registers
  regardless, because it also runs with stock firmware.

## 8. EEPROM (must)

- Write only when the value changes.
- Store own cells with a check value; invalid content yields the stock default.
- Document the addresses used per project and model.
- State per register whether the value is kept in EEPROM or RAM, and from which build if that
  changed, in `<model>_builds.yaml` in the project folder (section 9). The Suite marks only what is
  stated there.
- Setpoints written cyclically belong in RAM.

## 9. State in the Suite

**Release.** Custom registers are read and written only if all of this holds:

- The identification block is there and its version of the specification is known.
- The project in 20902 has a folder in the integration.
- The model in 20904 matches the configured device and is listed in `project.yaml`.

Without a block, even with a version 9xx in 30200, everything stays locked. A missing answer does
not count as "no block"; the Suite asks again later. Every write checks anew. A register is released
only if its feature bit is set. 30200 is shown only.

**Detection.** There is no setting for it: on models some project has files for, the Suite reads the
block by itself. On the first released project it reloads the entry and creates the entities.

**Layout** under `custom_components/marstek_modbus_suite/registers/custom_fw/`:

| Folder | Contents |
|---|---|
| `shared/` | shared registers (`d.yaml`, each with `feature:`), mirror block (`d_mirror.yaml`), `translations/` |
| `<id>_<name>/` | `project.yaml`; `<model>_builds.yaml`; own registers (`d.yaml`, `a.yaml`, `e_v3.yaml`) and `translations/`, if any |

- **`<model>_builds.yaml`** (`d_builds.yaml`, `a_builds.yaml`, `e_v3_builds.yaml`) says per entity
  what holds for this project's builds, stock entities included:

  ```yaml
  custom_fw_led: {storage: ram}
  schedule_1_days: {storage: ram, eeprom_from_build: 9025}
  custom_fw_charge_limit: {storage: eeprom, min_build: 9024, min_bms: 7024, min_bms_release: 703}
  ```

  `storage` is where a write ends up, from `eeprom_from_build` on it is the EEPROM, `min_build` is the
  first build with the register. The build number from 20903 is compared, three digits times ten.
  `min_bms` is still checked against the BMS version registers. **What is not stated there is not
  marked**, stock registers included. Own registers carry the same keys in their definition.
- **Mirror block:** whoever sets bit 22 has to serve exactly the layout of `shared/d_mirror.yaml`.
- **Own registers** go into the `CUSTOM_FW_*_DEFINITIONS` sections; `feature:` is optional.
- **Names:** shared functions `custom_fw_<name>`, own ones `custom_fw_<project id>_<name>`. The names
  of project 1 stay as they are.
- **Translations** (`de`, `en`, `nl`, `uk`) live in each folder;
  `python3 scripts/build_translations.py` copies them into the catalogues.
- A project that brings another model also adds it to `CUSTOM_FW_DEVICE_VERSIONS` (`const.py`).

Own registers show up as entities; the panel has no place for them yet.

## 10. Deviations of the Venus D firmware 9028

- 48000 written with FC06 answers exception 3 instead of 2.
- A request containing an unassigned address fails as a whole with exception 2.
- Documented only, without a bit of their own: discharge stop by the highest pack SoC, write lock
  during calibration (part of bit 13), correction of registers 32101–32103.

## 11. Open points

1. The ranges are unused in the Suite's register maps for D, A, E v3 and E v1/v2. This has not been
   checked against the A and E firmware.
2. Value ranges differ per model (e.g. 1500 W on the Venus A). Proposal: the Suite keeps them per
   model; alternatively the firmware reports them in a further block.
