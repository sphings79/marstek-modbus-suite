# Modbus interface for custom firmware (version 1)

[Deutsch](custom-fw-interface.de.md) · [List of custom firmware](custom-firmware.md)

As of 28.12.2026. First implementation: Venus D control 9028.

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

Data types, value ranges and meaning of each register are as in
[modbus-registers.md](modbus-registers.md) and the register map of the Venus D firmware.

### Meter and peak shaving (48500–48599)

| Register | Content | Storage |
|---|---|---|
| 48500 | target: 0 = off (0 W), 1 = offset (48010, default), 2 = peak shaving | EEPROM |
| 48501, 48502 | charge and discharge threshold, int16 W at the meter (+ import, - feed-in) | EEPROM |
| 48503, 48504 | fixed Shelly IP (192.168.1.20 = `0xC0A8 0x0114`), 0.0.0.0 = search; write 48504 first, then 48503 | EEPROM |
| 48505, 48506 | IP of the meter that answered last (read only, 0 = none) | – |
| 48507 | meter type as in 20006; 2, 7 and 12 are refused with exception 3 | EEPROM |
| 48508–48513 | CT ID, 12 characters, 2 per register (first in the high byte); taken over on writing 48513, six zeros = delete | EEPROM |
| 48520 | meter search: 1 start, 0 cancel; reads 0 off, 1 running, 2 done | RAM |
| 48521, 48522 | addresses asked (0–254), hits (0–8), read only | – |
| 48523 | take over hit n | |
| 48530 + 8·k | hit k (0–7): 2 registers IP, 6 registers ID | – |

During a calibration these registers are read only (exception 6). During a meter search 48523 is
refused with exception 6. With 48501 above 48502, 48502 applies to both directions.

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
