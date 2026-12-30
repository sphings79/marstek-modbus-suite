# Changelog

Entries before 3.0.0-beta.12 are in the
[GitHub releases](https://github.com/sphings79/marstek-modbus-suite/releases).

---

## 4.3.2

### Stock firmware

#### Fixed

- All models: Home Assistant 2026.8 and later no longer warn about `DeviceEntry.config_entries`,
  which stops working in 2027.10.

### Custom firmware

#### New

- Venus D, control 9031 (beta 903.1) with BMS 703, register 48026: switch "95 % intermediate stage"
  (feature bit 25). All packs are charged to 95 % first, then to 100 % or the charge limit. Kept in
  RAM, so off again after every restart of the control.
- Venus D, control 9031 (beta 903.1), each released by its own feature bit:
  - self-consumption offset over the whole int16 range (bit 26);
  - target at the meter with peak shaving and its two thresholds, 48500-48502 (bit 27);
  - fixed Shelly IP and meter IP, 48503-48506 (bit 28);
  - meter type with the UDP port it needs, 48507 (bit 29);
  - CT ID, 48508-48513 (bit 30);
  - meter search with taking over a hit, 48520-48593 (bit 31).
- New "text" entities for the Shelly IP and the CT ID.
- Not supported: the HTTP meters P1, EcoTracker and StormOne; the panel says so.

#### Changed

- Venus D: the meter source sensor shows the meter's name instead of a number.
- Venus D, control 903 and 9031: the grid-independent charge source (48022) can only be switched on
  and off without a grid at the plug. The panel says so, and a refused switch-on is explained like a
  refused switch-off.
- Venus D: the LED brightness (48009) can be set from 1 (dimmest) to 7. 0 is no longer offered: it
  is as bright as the top of the range, not dark.

## 4.3.1

### Custom firmware

#### Changed

- Venus D: the PV power limit (48008) can be set to at most 2800 W, down from 4000 W. The firmware
  still takes up to 4000 W, but operation above 2800 W is untested (about 75 A with surplus feed-in
  and 4000 W of PV, possible fire risk). A higher value already stored on the device is shown as it
  is and is not overwritten.

## 4.3.0

Everything since 4.1.0, including the 4.2.0 and 4.3.0 betas. The details are in their sections below.

**Custom firmware users:** the custom registers are released by the identification block only. Builds
up to 9027, 902 included, have no such block and lose their custom entities. Flash 903 (with Micro
803, BMS 703, MPPT 104) to get them back.

### Stock firmware

#### New

- All models: follow IP address changes (DHCP), off by default
  ([#14](https://github.com/sphings79/marstek-modbus-suite/issues/14)).
- All models: choose who sees the panel in the sidebar: everyone, administrators only or nobody
  ([#21](https://github.com/sphings79/marstek-modbus-suite/issues/21)).
- Panel tab "Custom FW": what a custom firmware is and where to find one; it can be hidden.
- Panel (Venus D): "EEPROM" and "RAM" badges show where a write ends up, where that is verified.
- Panel settings: a choice of typeface; Standard is the default now.
- Panel, Cells: the current limits of the BMS also in watts.
- Venus D: the set bits of "Protection 2" of every pack are named.

#### Changed

- "Charge to SoC" is now "Target SoC (charges/discharges)".
- Panel: fault and error fields that are zero read "None", a refused write is shown in a red box.
- Panel: larger small text, clearer card headings, lighter secondary text in the dark colour schemes.

#### Fixed

- Options → Connection settings: saving failed with "cannot connect" on a connected Venus E 3.0.
- Panel: the user work mode select named passive mode and RS485 control by their internal keys.

### Custom firmware

#### New

- Venus D builds 9021 to 903: balancing per pack, balancing hold and pack selection of the
  calibration charge, charge limit per pack, days and cycles since a full charge, "Minimum SoC",
  grid-independent charge source with its charge power, balancing of empty packs, named fault and
  BMS flags.
- The "Custom FW" tab shows project, build, matching versions and every known function, marked as
  contained or not. Cloud freedom is one of them.
- Other projects can plug in through the
  [interface](docs/custom-fw-interface.md), each with its own folder under `registers/custom_fw/`.

#### Changed

- Custom registers are released by the identification block (project, model, feature bits), no
  longer by the version in register 30200.
- The option "Custom FW registers" is gone: the entities appear by themselves.
- EEPROM/RAM marks and minimum versions follow the project and build number.
- The calibration charge card is on Control and starts with a button that asks first.
- The button to hide the "Custom FW" tab only shows without custom firmware.

---

## 4.3.0-beta.7

### Stock firmware

#### Changed

- Panel: the Custom FW tab is laid out in columns on wide screens.

### Custom firmware

#### New

- The Custom FW tab lists that the firmware is cloud free (feature bit 24): no Marstek cloud and no
  MQTT, Bluetooth stays.
- Control 903 is listed, to be flashed with Micro 803, BMS 703 and MPPT 104. Its download is not
  published yet.
- Other projects can plug in: each has its own folder under `registers/custom_fw/` with its project
  file, registers, translations and what differs per build (EEPROM or RAM, minimum versions).

#### Changed

- **Custom registers are released by the identification block only** (project, model and feature
  bits), no longer by the version in register 30200. Builds without the block, every Venus D build
  up to 9027 included, lose the custom entities.
- The option "Custom FW registers" is gone: the entities appear by themselves on a released
  firmware.
- EEPROM/RAM marks and minimum versions follow the project and build number of the identification
  block.

---

## 4.3.0-beta.6

### New

- Custom firmware 9025: "Grid-independent charge source" (register 48022), a button on Control.
  While on, nothing is fed into the grid plug; it can only be switched off while no grid is present.
- Panel: starting a calibration charge and switching the charge source on or off are confirmed first.
- Panel: a pack shows "Balancing active" on Packs and on Cells while its cells are balanced.
- Custom firmware: the bits of the error mask (20000) are named, and 20002, so far shown as
  "Warning bit mask", is named for what it holds: the cause of the last restart. The two fault
  words of pack 1 (20041, 20042) are named as well.
- Venus D: the set bits of "Protection 2" of every pack are named.
- Panel: fault and error fields that are zero read "None".
- Panel: a balancing hold power of 0 reads "Firmware default".
- Panel: a refused write is shown in a red box.
- Control 9026, register 48023: charge power of the grid-independent charge source. While the source is
  on, the forced charge power is locked.
- Control 9027, register 48024: choose the packs of a calibration charge when starting it, or with the
  number entity "Calibration pack selection" (bit mask, 0 = all). With inverter firmware 8022 the panel
  notes the wider grid frequency window of the grid-independent charge source.
- The pack selection of a calibration start shows each pack's smallest and largest cell voltage
  and the difference, coloured above 50 and 100 mV. Packs 30 days or more without a full charge, or
  with cells 100 mV or more apart, are framed, and the dialog starts the recommended, the ticked or all packs, one button each.
- Control 9027 with BMS 7025, register 48025: switch "Balancing of empty packs". Stored in the EEPROM,
  so it is written only when switched and only if the value differs.
- Panel, Cells: the current limits of the BMS also in watts, at the present battery voltage.
- Custom firmware: the BMS flags of register 48007 are named, in the panel and in the attribute
  `active_faults`: forced charge requested, pack data not ready yet, calibration charge. The entity
  is now called "BMS charge flags"; its state stays the number.
- Panel (Venus D): controls carry an "EEPROM" or "RAM" badge that says where a write ends up, as far
  as the firmware analysis shows it. Without a badge it has not been verified. 42000 shows EEPROM on
  custom firmware 9010 or newer, the schedules from 9025. The entities expose the same as the attribute `write_storage`.
- New tab "Custom FW": project, build, features and matching versions of a custom firmware, read from
  its identification block (control 9028), or a short note and links if none is installed. Can be
  hidden.
- Interface for custom firmware of other projects, version 1, with a list of firmware:
  `docs/custom-fw-interface.md`, `docs/custom-firmware.md`.
- A second number "Minimum SoC" (100 minus the depth of discharge, same register 48002). It sits next
  to the charge limit, now "Maximum SoC", in a "SoC limits" card on Control; the days and cycles since
  the last full charge stay on Packs.
- Self-consumption power offset: the range follows the configured maximum charge and discharge power.
- Panel settings: a choice of typeface (Technical, Standard, System, Rounded, Verdana). Standard is
  the default now; Technical is the monospace look used before.
- Panel: small text is 1.5 px larger.
- Panel: card headings on a band of their own, lighter secondary text in the dark colour schemes, and
  the EEPROM and RAM badges show their explanation on mouseover, click and tap.

### Changed

- Panel: the calibration charge card moved from Cells to Control, first of the firmware cards.
  A start button, which reads "Stop" while a calibration runs, replaces its switch.

---

## 4.3.0-beta.5

The custom firmware registers of 9023 and 9024 have been built against the firmware description and
not yet been tried on a device.

### New

- Venus D custom firmware, control 9024: charge limit per pack (48020) and its restart offset (48021),
  offered with BMS 7024 (release 703) on every pack and only written when the value changes.
- Venus D custom firmware, control 9024: days and charge cycles since each pack was last full
  (20046-20059), for the installed packs.
- Panel: a "Charge limit" card on Packs, and a notice while a calibration charge runs, with what the
  device refuses greyed out.

### Changed

- While a calibration charge runs, a refused write fails with a message saying why, once in the log,
  and is not retried.
- Calibration balancing power: 0 or 50-200 W, offered from control firmware 9023. Calibration charge
  power and balancing power are read with the ultra group.
- The balancing mask is only read from control firmware 9021.
- "Charge to SoC" is now "Target SoC (charges/discharges)". The panel shows "no target" while the
  register reads 0.
- Panel: the firmware cards of a tab fill two columns, without a gap under the shorter one.

---

## 4.3.0-beta.4

### Changed

- Panel: the Custom FW tab is gone. Its values stand on the tabs they belong to, in cards marked
  "Custom FW": calibration charge on Cells, cell balancing on Packs, PV and surplus on Solar, PV and
  grid energy on Energy, operation, battery limits and CT meter on Control, device, clock and error
  codes on System. Without custom firmware entities nothing of this appears; a hidden or missing tab
  takes its cards with it.
- Panel: the firmware's work mode is no longer listed a second time beside the user work mode
  select, which already shows it. The button that sets the device clock is where the other device
  buttons are, on System.

### Fixed

- Panel: the user work mode select named passive mode and RS485 control by their internal keys.

---

## 4.3.0-beta.3

### New

- All models: Options → Sidebar panel sets who sees the panel in the sidebar: everyone (default),
  administrators only, or nobody. One setting for all batteries, effective at once. It only affects
  the panel; the entities stay usable for every user.

---

## 4.3.0-beta.2

### New

- Venus D with the custom control firmware 9022 (releases from 903) and BMS 7021 on every pack:
  balancing hold of the calibration charge.
  - Number "Calibration charge balancing power" (`custom_fw_calibration_hold_power`, register
    48019): power at the battery during the hold, 0 = off (default) or 25-200 W. 1-24 W are
    refused; the slider of the panel snaps to 0 or 25. On older builds the entity is unavailable and
    the register is neither read nor written.
  - The calibration status has two more states: running in the balancing hold, and finished with a
    pack ended after 60 min.
  - The calibration switch stays on during the hold.
- Contains the fixes and the DHCP following of 4.2.0-beta.2.

---

## 4.3.0-beta.1

### New

- Venus D with the custom control firmware 9021 and BMS 7021 on every pack: register 20045 shows
  which packs balance their cells.
  - Sensor "Balancing mask" (`custom_fw_balancing_mask`, raw value, bit 0 = pack 1 ... bit 6 =
    pack 7): diagnostic, off by default.
  - One binary sensor "Pack n balancing" per pack of the stack and "Balancing active" for the whole
    stack. The mask flickers within seconds, so a pack counts as balancing for 10 s after its bit
    was last seen. The register is read at most every 2 s, whatever the high priority interval says.
  - The pack sensors follow the pack count (BMS or option) like the other per-pack entities. The
    panel shows them in the Custom FW tab under "Cell balancing".
  - "Off" is not proof of "not balancing": the register also reads 0 when no BMS frame came in for
    5 s, and always with an older BMS. With control firmware older than 9021 the register is
    refused (Modbus exception 2), and the entities stay unavailable.

---

## 4.2.0-beta.2

### Fixed

- Options → Connection settings: saving failed with "cannot connect" on a Venus E 3.0 that was
  connected. The test connection was opened a few milliseconds after the one of the integration was
  closed, and the device, which serves one connection, refused it. The test now waits a second and
  asks again up to twice. The same wait applies when following a new IP address.

## 4.2.0-beta.1

### New

- All models: **follow IP address changes (DHCP)**, off by default, set during setup or under
  Options → Connection settings with the MAC of the battery's LAN socket. When the router gives the
  battery another address and Home Assistant sees the lease, the entry moves to it - only if the
  battery no longer answers at the old address, no other entry uses the new one and it answers over
  Modbus there ([#14](https://github.com/sphings79/marstek-modbus-suite/issues/14)). It does not
  depend on the UDP broadcast, which a Venus E 3.0 does not appear to send.

---

## 4.1.0

> [!WARNING]
> **Breaking change.** The DEV registers, the DEV buttons and the Wi-Fi setup are gone: the option
> "Show DEV registers", every `DEV ...` entity, the service `marstek_modbus_suite.set_wifi` and the
> Wi-Fi form of the panel. Their entities are removed on the update. Automations that use them have
> to be changed.
>
> In German, Dutch and Ukrainian the state of mapped sensors (inverter state, Bluetooth status, BMS
> warnings, self-test result) is now text in that language instead of English. An automation that
> compares such a state against the English text has to be changed, or use the `raw_value` attribute,
> which keeps the number.

### New

- Ukrainian: the panel (contributed by @AlexzeyK), the entity names and the config flow.
- With the **Custom FW registers** on and control firmware 902 or newer (beta 9012 or newer), the
  polled registers are read from the mirror block of the firmware: one request per polling group
  instead of one per register block, three per cycle with the default entities and four with all
  enabled. Writes still go to the original registers. Older builds, and any failed read, use the
  original registers. The diagnostic sensor "Read source" (`custom_fw_read_source`) shows where the
  values come from: `mirror`, `mirror_fallback` (the firmware offers the block but a read failed or
  was refused) or `stock`; its attributes carry the firmware version and the number of mirrored
  registers.
- The panel has a **Custom FW** tab with the status, settings, grid and PV counters, fault codes
  and the device clock of the custom firmware, grouped by topic.
- Venus D and A, pack count option on automatic: after the first poll cycle of every start or reload,
  the entities of the packs above the count the BMS reports (register 32109) are disabled, and the
  ones this integration disabled before are enabled again when more packs show up (Home Assistant
  reloads the entry a few seconds later). Entities you disabled yourself are never touched. A
  reading of 0 or above 7 changes nothing. With a fixed pack count the option decides as before.

### Changed

- All models: the texts of mapped states and of decoded fault bits follow the language Home
  Assistant is set to: German, Dutch and Ukrainian, English otherwise. Sensors without a
  translation stay English.
- After writing a charge or discharge power, a power limit, force mode, work mode or RS485 control,
  `ac_power` and `battery_power` are followed: first read after 0.75 s, then every 0.5 s, until one
  has moved and both hold steady for 2 s, at most 12 s. Writing the value a register already got
  triggers nothing. With the mirror block active the readings come from there.
- With the custom firmware confirmed (register 30200), the high priority interval can be set down to
  1 s (stock firmware: 3 s).
- Venus D with the custom registers: the six grid energy counters are now marked "(CT)" instead of
  "(meter)", as they only come from the CT / smart meter data on the device and stay at 0 without
  it. "EPS reserve active" is now named "Discharge lock active": the binary sensor (register 20011)
  is on while discharging is blocked after the discharge floor was reached, also with the backup
  function off. Only the display names change; existing entity IDs stay.
- Panel, cells tab: on a phone held upright the voltage axis and the bars are shown under the pack
  name, the range is written below the bar.

### Fixed

- No read asks for more than 122 registers. The control firmware of the Venus D stops answering
  after a request for 123 or more, and the mirror block was read in requests of up to 125.
- The day and month counters of the custom firmware (PV energy, grid import and export) take their
  reset to zero again. It was rejected as a suspicious regression, so they kept the old value and
  wrote a warning on every poll.
- All models: after setting a charge or discharge power, the re-read of `ac_power` never happened -
  the lookup only searched writable entities, so the new value appeared with the next poll.
- All models: switching or setting a value before the first poll had delivered anything failed
  with a `TypeError`.
- All models: the EMS version sensor lost the last digit of a four-digit version - 9013 showed as
  "901" instead of "901.3".
- Venus D with the custom registers: the LED brightness was labelled the wrong way round - a
  higher value is brighter.
- Schedule sensors no longer write a warning to the log every time their attributes are read.
- The unused and broken re-authentication step of the config flow is removed.
- Panel: a long second label in the heading of a card (the cell voltage range in Ukrainian) no longer
  squeezes the first one into a single word per line, and a long text state in the device card of the
  system tab breaks over lines instead of running out of the card.

### Removed

- The DEV registers and DEV buttons on all models, among them the sleep request, the BMS reboot,
  factory reset and master role commands.
- The Wi-Fi setup. The Wi-Fi name stays readable as a sensor.

---

## 4.0.1

### Fixed

- The panel shows and takes times in the time format of the Home Assistant profile (12 or 24
  hours). The schedule fields used to follow the browser or operating system instead (#18).

## 4.0.0

> [!WARNING]
> **Breaking change: you cannot update to this release in place.** Install 3.2.0 first and follow
> [Moving to 4.0.0](docs/migration-4.0.md). Nothing may be deleted before that.

### New

- Option **Custom FW registers** (Venus D, off by default, independent of the DEV registers) for
  the custom control firmware, builds 9xx and 9xxx (register 30200). It adds the clock, depth of
  discharge (up to 95 %), surplus feed-in modes, LED, Bluetooth, power class, BMS forced charge
  flags, PV power limit, status and diagnostic registers, the discharge lock offset and, from
  build 9009, the calibration charge. The option can only be switched on while a custom build is
  detected. Registers a build does not have answer with a Modbus error and stay unavailable.
- With the Custom FW registers on, the energy window sensors (usable energy and the ones built
  on it) take the discharge floor from the depth of discharge of the device (100 - DoD) instead
  of the value in the options.

### Changes

- The integration domain is now `marstek_modbus_suite`. The old one belongs to the integration this
  one was forked from, and two cannot share a folder
  ([#15](https://github.com/sphings79/marstek-modbus-suite/issues/15)).
- The setup dialog restores each battery from the snapshot of 3.2.0, with its entity ids, names,
  areas, labels, enabled entities, options, panel settings and what the charge forecast learned.
- The service is now `marstek_modbus_suite.set_wifi`. Automations that call it have to be changed.
- Surplus feed-in is a select instead of a switch (Custom FW registers only).
- From firmware 9006 the user work mode select shows "passive" and "RS485 control" instead of
  unknown. Both are only listed while active and cannot be selected.

---

## 3.2.0

This release prepares the move to 4.0.0, which renames the integration domain to
`marstek_modbus_suite` ([#15](https://github.com/sphings79/marstek-modbus-suite/issues/15)).
**Install it before 4.0.0** and read [Moving to 4.0.0](docs/migration-4.0.md).

### Changes

- A snapshot of every battery is saved automatically: connection settings, options, entity ids,
  names, areas, labels and which entities are enabled or hidden. 4.0.0 restores batteries from it.
- A notice under Settings > System > Repairs explains the steps. Nothing has to be done until
  4.0.0 is offered.
- Includes the fix of 3.1.5-beta.1.

---

## 3.1.5-beta.1

### Fixes

- **Energy to full** and **Time to full** no longer sit at 0 while the battery charges. The
  `Charge to SOC` register is a command, and some firmware versions (seen on a Venus E v3 with
  V151.119.115) read back its minimum of 13 % when no forced charge is running. That was taken as
  the charge target, and with the battery above 13 % nothing was left to fill. A reading below the
  current state of charge now counts as no target, and the window ends at 100 %.
  ([#11](https://github.com/sphings79/marstek-modbus-suite/issues/11))

---

## 3.1.4

### Fixes

- The integration installs and validates again on Home Assistant 2026.11 and newer. Home Assistant
  core now ships tmodbus 1.1.0, which conflicted with the pinned `tmodbus>=0.6.2,<0.7`
  (hassfest: "incompatible with tmodbus==1.1.0"). The requirement is now `tmodbus>=1.1.0,<1.2`.
- The exception-frame transport now clears the connection's closed flag when it opens, as tmodbus
  1.1.0 does.

---

## 3.1.3

### Changes

- **Max charge power** and **Max discharge power** accept 0 W again on the Venus A, D and E v3
  (the minimum was 50 W since 3.1.0-beta.3). A price planner can now hold stored energy by setting
  the discharge limit to 0 W while the battery keeps charging from surplus in its own
  self-consumption mode. The inverter keeps the value across a restart, so a 0 stays until it is
  written again. ([#8](https://github.com/sphings79/marstek-modbus-suite/issues/8))
- On the Venus A the two limits go up to 1500 W now (was 1450 W). On some firmware versions the
  inverter micro may silently ignore a value above 1450 W.

### Developer options

- New switch **No single-read fallback** in the options step "DEV registers". When a block read
  fails, its registers are no longer read one by one afterwards; they stay unavailable until the
  next cycle. It applies immediately, without a reload. The debug log shows
  `no_single_fallback=ON (developer option)` in every polling summary, and a line for each failed
  block, so an issue report with debug logs shows whether it was on.

---

## 3.1.2

### Security and stability

- The `marstek_modbus.set_wifi` service is now an admin service: only administrators can call it,
  like the websocket command the panel uses. Before, any user who could edit an automation or script
  could push new Wi-Fi credentials to a battery.
- The host check in the config flow no longer resolves the name on the event loop. A slow or failing
  DNS lookup does not stall Home Assistant any more.

---

## 3.1.1

### Panel

- The **Marstek Modbus** sidebar item now disappears as soon as the last battery is disabled or
  unloaded, not only when it is deleted. It is registered again when a battery is set up. With
  several batteries the item stays until the last one is gone. A reload removes it for a moment.

---

## 3.1.0

The first stable release since [3.0.1](https://github.com/sphings79/marstek-modbus-suite/releases/tag/3.0.1).
It sums up 3.1.0-beta.1 to beta.4; each pre-release has its own notes with the details and the
measurements behind them.

### Time to full follows the packs (beta.1)

`runtime_to_full` plays the BMS charging sequence through: one pack at a time, the emptiest first,
and two power steps above 90 %. The caps and the energy of the top steps are learned per BMS firmware
version, so the forecast gets more accurate after a few charges to 100 %. New: `bms_charge_current_limit`,
`bms_charge_power_limit` and the attributes `hours_to_90` and `hours_to_95`. Measured on a seven-pack
Venus D; the Venus A is expected to behave the same way, but this has not been verified on an A.

### Register maps checked against the firmware (beta.3)

The maps of the **Venus D**, **Venus A** and **Venus E v3** were checked against the firmware; where
map and firmware disagreed, the firmware won.

- **Renamed entities** (for example `device_name` to `device_model`, `vms_version` to `vns_version`,
  `schedule_N_mode` to `schedule_N_power`) are migrated automatically: entity id, history and
  customisation stay. The `user_work_mode` option `trade_mode` of the Venus D is now `ai`; automations
  that select it need the new name.
- **Removed entities** that never carried a value (`alarm_status`, `alarm_status_low`,
  `fault_status_2`, pack 7 and `mppt_version` of the Venus A, duplicate readings of the Venus E v3, the
  `factory_reset` button that wrote to a register the firmware does not implement). Existing
  installations keep them as "no longer provided"; they can be deleted.
- **New** entities, buttons and the optional service `marstek_modbus.set_wifi` (behind "Show DEV
  registers"); MPPT codes of the Venus A as text.
- **Start-up** no longer waits for the first poll cycle, a refused address no longer costs retries.
- **Panel**: Dutch, a maintenance section with the command buttons and the Wi-Fi form (administrator
  accounts), Cells and Packs tabs for the Venus E v3, plain fault codes, a fixed voltage axis.

The full list is in the [3.1.0-beta.3 notes](https://github.com/sphings79/marstek-modbus-suite/releases/tag/3.1.0-beta.3).

### Recovery after an unreachable battery (beta.2, same fix as 3.0.1)

A failed or cancelled setup, for example while the battery reboots for a firmware update, is cleaned up
completely. The entry no longer stays loaded but never polled.

### Panel: several batteries (beta.4)

With two or more batteries set up:

- **Battery shown on opening**: a fixed battery, or "Last used". Stored in Home Assistant under your own
  user.
- **Tab All batteries**: a compact read-only view for two to four batteries, one tile per battery with
  charge level, battery power, state, AC power, PV total, highest temperature and a status dot. A tile
  opens the full view of that battery. Two tiles sit side by side, three and four make a two by two grid
  (with three, the fourth cell stays empty), and a narrow screen stacks them.
- **Which batteries, and where**: Settings, Compact overview, positions 1 to 4.

---

## 3.0.1

Bug-fix release on top of [3.0.0](https://github.com/sphings79/marstek-modbus-suite/releases/tag/3.0.0).

### The integration no longer stays dead after the battery was unreachable during startup

When the Venus was unreachable while Home Assistant (re)loaded the integration,
for example during a control firmware update with its reboot, the setup could
be cancelled half-way by Home Assistant's own setup timeout. The platforms that
had already registered were not unloaded in that case. Every later retry then
failed with `... has already been setup!` on all platforms, and the entry
stayed **loaded but never polled**: the connection sensor stayed off with zero
read attempts and all entities were `unknown`, although the battery was
reachable again. Only a manual reload helped.

Failed setups are now cleaned up completely, including cancellations, so the
next retry starts from a clean state and the integration recovers on its own
once the device answers again.

---

## 3.0.0

The first stable release since [2.2.0](https://github.com/sphings79/marstek-modbus-suite/releases/tag/2.2.0).
The register maps were checked against the control firmware of the Venus D and
Venus A, and wherever map and firmware disagreed, the firmware won. Several
sensors turned out to measure something other than their name said. That is
where the breaking changes come from.

What follows sums up 2.3.0-beta.1, 3.0.0-beta.1 to beta.13 and rc.1 to rc.3.
Each pre-release has its own notes with the measurements behind it.

### Breaking changes — read before updating

#### Venus A and D: three entities removed

`battery_voltage`, `battery_current` and `bms_version` read the same firmware
words as `battery_1_voltage`, `battery_1_current` and `battery_1_bms_version`.
They were pack 1's values under a name for the whole battery. In one recorded
discharge, `battery_current` read 0.0 A while pack 2 delivered −45.9 A.

**What to do:** switch to the `battery_1_` names, which give identical values.
For a current across all packs, use `bms_power`. The Venus E v3 and E v1/v2
keep all three, because there they describe the whole battery.

#### Venus A and D: energy counters renamed, `battery_power` corrected

| Old key | New key |
|---|---|
| `battery_power` | `dc_sample_power` (register 30001, one DC measurement point) |
| *(calculated)* | `battery_power`, now the DC point plus the four strings, i.e. the packs |
| `total_charging_energy` | `total_ac_input_energy` |
| `total_discharging_energy` | `total_ac_output_energy` |
| `total_daily_charging_energy` | `total_daily_ac_input_energy` |
| `total_daily_discharging_energy` | `total_daily_ac_output_energy` |
| `total_monthly_charging_energy` | `total_monthly_ac_input_energy` |
| `total_monthly_discharging_energy` | `total_monthly_ac_output_energy` |

Register 30001 also carries the PV strings. A Venus A read −1557 W there while
its packs supplied 870 W. The energy counters are measured at the grid
connection, not at the packs.

- **`battery_power` keeps its key.** Automations keep working, and the value is
  now correct.
- **The six old energy keys stay** as pass-throughs with the same unique id. An
  existing installation keeps the entity, its id and its history. A new
  installation gets only the new names. New automations should use the new names.
- `battery_health` and `remaining_cycles` read the BMS cycle count. Before, they
  divided the energy counter by the capacity, which gave 1211 cycles against the
  BMS's 153. `battery_cycle_count_calc` is gone on these two models.

#### Venus A and D: `battery_cycle_count` is the mean over the packs

It read pack 1 only. On a seven-pack Venus D it showed 6, while the packs
counted between 6 and 73. It now reports the mean over the fitted packs, 37 on
that device. Expect a step in the history. Pack 1's own count stays available as
`battery_1_cycle_count`.

#### All models: values that read differently

- **`inverter_state`:** state 6 is **Backup Passthrough**, not Bypass. That is
  what the register means: the backup socket carries a load from the grid.
- **`software_version`, `bms_version`, `ems_version`** are version strings now,
  for example `117.7` instead of `1177`.
- **`schedule_N_days`:** a schedule with several days reads `custom`, and the
  days are in the attributes. Single days keep their names.
- **Cycle counts are signed**, as the firmware types them. A BMS sentinel shows
  as a negative number instead of one near 65535.
- **`wifi_signal_strength` is off by default** on new installations. The value
  can never be current while Modbus runs over the cable.
- **Register 30212** was `dev_30212` and read as a pack count. It is the
  power-on self-test result and is now called `selftest_status`, off by default.

#### New Modbus library, and what that means for proxies

The integration talks to the battery through **tmodbus** now instead of
pymodbus. Home Assistant installs it on the restart after the update. The
integration corrects the firmware's malformed exception replies itself, so no
proxy is needed any more.

**If you use a Modbus proxy anyway**, for example because a second client shares
the battery, use [the patched add-on](https://github.com/sphings79/ha-modbusproxy).
An unpatched proxy trips over the same malformed replies and drops the
connection.

#### After updating

- **Restart Home Assistant**, not just reload the integration.
- **Reload every open panel tab.** An open tab keeps running the old panel.
  From this version on it notices a newer one and offers the reload itself.

### New

- **Setup finds the battery.** A Venus announces itself on the network.
  *Add integration* listens for four seconds and fills in model, address and
  register map. The MAC serves as the unique id, so the same battery cannot be
  set up twice.
- **Modbus device polling**, per battery: *Active*, *Paused, entities
  unavailable* or *Paused, entities frozen*. This is meant for a battery
  switched off for the season. The setting survives restarts, a paused entry
  loads without connecting, and controls are locked while paused.
- **A battery that is off looks off.** The status light shows green, amber, red
  (with the time of the last answer) or grey (paused). The log reports one line
  going off and one coming back, instead of a burst every minute. After it is
  switched back on, the readings are back within a minute.
- **Pack count detection.** The panel counts the packs that answer. On the
  Venus A and D, *Options → Battery packs* can also pin the count, so the unused
  blocks are not polled at all.
- **Polling based on measurements at the device:** 65 ms per request and 5.5 s
  for a full round. A new ultra-low group (default five minutes) holds the 55
  values that only change when somebody changes them. The MPPT values are back
  at the fast rate. [Which value is in which group](https://github.com/sphings79/marstek-modbus-suite/blob/main/docs/polling-groups.md).
- **Schedules:**
  - Any combination of weekdays, edited as chips in the panel.
  - Editing an enabled schedule no longer switches it off. The firmware does
    that on every write, and the integration switches it back on.
  - Schedules the firmware would never run are refused: overlapping enabled
    slots, empty windows, windows across midnight.
- **RS485 control mode:** the repair entry "Restore the control mode" appears
  only when this integration switched the mode on itself. A second client such as
  evcc no longer triggers it ([#6](https://github.com/sphings79/marstek-modbus-suite/issues/6)).
  The dialog also warns that submitting ends the configured work mode.
- **Venus A:** pack 7 with 13 cells, and the DEV register groups.
- **Fault texts** for the Venus A and E v3, taken from their own firmware.
- **`alarm_status_low`**: the second half of the 32-bit alarm word. Until now it
  was read and discarded.
- **Panel:**
  - Runtimes in hours and minutes.
  - One threshold for pack spread across the tile, table and columns.
  - Temperatures with their unit.
  - A layout that works on a phone.
  - Restarting the device asks for confirmation in a dialog.

### Fixed

- Time to full and time to empty went blank when a single PV string was missing.
- The calculated cycle count could run into the tens of thousands on an unread
  capacity register. Because the sensor is `total_increasing`, such a spike stays
  in the statistics.
- `battery_cycle_count` and `battery_power_bms` stayed blank on any stack
  smaller than seven packs.
- *PV passthrough* in the panel requires producing strings now, so it no longer
  appears on a Venus E.
- Pausing during a running poll could leave the connection open.
- A register was fetched twice in every cycle.
- A device that refuses the connection gets a message naming the likely causes:
  wrong interface, or its single Modbus connection already taken.

### Worth knowing

- **Modbus TCP only runs over the LAN port.** Port 502 is refused on the WiFi
  address, even when the battery has no cable at all. Discovery finds a battery
  without a cable, but setup cannot connect to it.
- **Venus A power limits:** `max_charge_power` and `max_discharge_power` are
  capped at 1500 W. That has been tested on one system. How the device handles
  writes above 1500 W comes from the firmware and has not been measured.
- **Schedules set over Modbus** may be lost after the battery restarts. The
  firmware writes them to EEPROM only when they come from the app. This comes
  from the firmware and has not been tested.

## 3.0.0-rc.3

rc.2 plus three schedule and panel fixes that were finished before rc.2 but
missed it.

### A schedule can hold any set of weekdays

The day register is a bit mask, but the day select only knew single days. A
Monday-to-Friday schedule set in the Marstek app showed as unknown, and editing
it in the panel overwrote it with one day. The select now reports none, a
single day or custom, and exposes the mask and the list of days as attributes.
The panel edits the days as chips and writes the whole mask at once.

**Upgrading:** an automation that compares `schedule_N_days` against a day name
still works for a single day. A schedule with several days reads `custom`; the
days are in the attributes.

### Editing a schedule no longer switches it off

The control firmware sets a slot's enabled register to 0 whenever its days,
start or end are written. Editing an enabled schedule from the panel, the number
entities or the day select therefore switched it off without a word. Every
schedule write now goes through one path that writes the enabled flag last and
restores it when the slot was on.

### Schedules that cannot run are refused

The firmware runs only the first matching slot, while start <= now < end. An
enabled slot whose window is empty or crosses midnight never runs, and of two
enabled slots that overlap on a shared day, the later one never runs either.
Both are now refused before anything is written, with a translated error, from
the panel, a service call or an automation alike. Disabled slots can be prepared
freely. The panel shows the refusal and puts the field back to the device value.

The README describes how the device runs the schedules, including that the
firmware saves schedules to its EEPROM only when they come from the app - read
from the firmware, not yet tested.

### The panel survives an update while it is open

Home Assistant loads the panel bundle with the version in its URL. After an
update the page often stays open - the iOS app just reconnects - and the bundle
was loaded a second time and failed on the first element it registered. Elements
already registered are now skipped, and a panel still running the old code
offers a reload.

## 3.0.0-rc.2

rc.1 with one correction, from
[#6](https://github.com/sphings79/marstek-modbus-suite/issues/6).

### The control mode repair only fires when the mode was switched on from here

The repair entry "Restore the control mode" reported every drop of register
42000 from on to off that this integration had not written itself. Who had
switched the mode on was never asked. A second Modbus client that controls the
battery - evcc holds it during a charging session, then writes the work mode
back - produces exactly that transition, so the entry came back after every
session, claiming the device had reset itself. Submitting it would have taken
the battery out of its self-consumption mode outside any session.

The register cannot tell a reset from another client's write; both leave the
same byte. What can tell them apart is who switched the mode on. The
integration now remembers whether it did - through the switch or the repair
flow - and stores that on the config entry, so a restart does not forget it.
The entry is raised only while that is the case. Switching the mode off here,
or writing the work mode through the select, gives it up, as does any "off"
read from the device.

Writing the work mode through the select no longer raises the entry either.
It ends the control mode on purpose, since 42000 and 43000 are the same byte,
and was reported as a reset all the same.

An entry from an earlier version has nothing stored and is treated the old
way until the device first reports the mode off. At most one more false report
per installation, and a genuine reset right after the update is still caught.

The repair text now says, in bold, that submitting takes the battery out of
its configured work mode, and to ignore the entry when another system ended
the mode on purpose.

## 3.0.0-rc.1

[beta.13](https://github.com/sphings79/marstek-modbus-suite/releases/tag/3.0.0-beta.13)
with one correction on top of it.

### PV passthrough now needs the strings to be producing

beta.13 renamed the derived state to PV passthrough and reserved the word
Bypass for what the register actually means. The condition behind the derived
one was still only "charging and delivering at once", which is a claim about
where the energy comes from that nothing checked.

On a Venus A or D it makes no difference: `battery_power` is the DC measurement
point plus the strings, and delivering to the house drives that point negative,
so the two forms agree - 72 firings either way across eleven minutes of real
readings, not one of them different.

It matters on the two Venus E generations. They have no PV input and no
`solar_power_total` at all, so the old condition would have labelled any
overlap of charging and delivering as PV passthrough on a device whose DC bus
carries nothing but its packs. The label now needs a reading only a model with
strings has, and an E falls through to whatever the register says.

## 3.0.0-beta.13

Mostly the panel, plus two sensors that were never going to work on a stack
smaller than the register map.

### Two aggregates were dead on anything but a full stack

`battery_cycle_count` and `battery_power_bms` both name all seven packs as
dependencies, and a calculated sensor stays blank unless every one of them has a
value. The register map assumes an absent pack answers its block with zeros,
which only holds while all seven blocks are polled — with the pack count pinned
they are never asked for, so the value arrives as nothing at all.

Measured on a three-pack Venus A: each of the two refused **99 times in eleven
minutes**, once per polling cycle, for as long as the device had been running.

A calculated sensor can now name the dependencies it can do without.
`battery_power_bms` adds up the packs that answered. On that same Venus A the
two read 395 W and 133 cycles, against pack currents totalling 8.7 A and counts
of 156, 123 and 120.

### Bypass was the wrong word

Register state 6 is **Backup Passthrough**, not Bypass. It appears when the
backup socket is switched on with a load on it and the grid is carrying that
load — not, as the panel assumed, when solar feeds the house while the packs
charge. The panel's own name for that second case is now **PV Passthrough**, and
it goes through the translation catalogues instead of being English in every
language.

### Panel

**The pack columns and the table disagreed** — the same split
[beta.12](https://github.com/sphings79/marstek-modbus-suite/releases/tag/3.0.0-beta.12)
closed between the table and the spread tile, one layer further out. The columns
kept a rule of their own: five points from the median, with no regard for
whether the stack spread meant anything yet. A pack ten points low was outlined
in warning while the tile above it read green and its own row stayed plain. All
three ask the same question now.

**Temperatures say what they are.** The pack table printed three columns of bare
figures — 35,2 beside 38,9 beside four NTC readings, with nothing to say what
they were. The unit now sits in the heading, once, rather than beside every
number. It is read from the entity, so an installation on Fahrenheit gets °F
over Fahrenheit numbers; two tiles and a pack note had °C written into the
layout.

**A choice too wide for a phone wraps** instead of widening the page. The
polling choice spells out what pausing does to the entities, which is three
sentences laid side by side: on a phone that bar ran out past its own panel and
took the width of the whole page with it, leaving everything else off-screen to
the left. Options that fit still sit beside each other.

**Restarting the device asks in a dialog.** The confirmation used to replace the
button that opened it, at the same spot and — in English — at the same width, so
a double click went straight through to the restart. Escape, a click beside the
dialog and the cancel button all dismiss it, the cancel button holds the focus
when it opens, and the dialog has room to say what a restart actually costs.

### Repository

The tool that produced the polling numbers in beta.12 now sits in `scripts/`,
next to the constants that rest on them. Without `--host` it touches nothing and
only counts what each tick would ask for; with one it times those requests
against a real device — and refuses its own output when the session keeps being
taken away, which is what pointing it at a proxy during a Home Assistant poll
produced: 94 reconnects and a page of 3 ms timings that looked like results.

---

## 3.0.0-beta.12

The largest step since [beta.11](https://github.com/sphings79/marstek-modbus-suite/releases/tag/3.0.0-beta.11):
the integration now finds your battery by itself, and what it asks the battery
for has been measured rather than estimated.

### Setup finds the battery for you

A Venus announces itself on the local network about twice a second, unprompted —
a UDP broadcast carrying its model, its address and a MAC that stays the same
when the address does not. **Add integration** now listens for four seconds and
offers what answered:

```
Venus D · 192.168.1.50 · aa:bb:cc:dd:ee:ff
```

Picking one fills the form in and leaves every field editable, which is what
anyone reaching their battery through a Modbus proxy needs — the beacon names
the battery's own address, not the proxy's. The model code selects the register
map, so the right one is already chosen.

Nothing talks to the device while listening. A Venus accepts a single Modbus
connection at a time, so probing one that is already in use would report it as
unreachable, or take the connection away from whoever had it.

An entry created this way carries the MAC as its unique id, so the same battery
cannot be set up twice even after its address changes. Entries made before this
existed keep no unique id and are left alone.

**This does not put devices under Settings → Discovered.** A custom integration
is only loaded once it has a config entry, so for a first device there is
nothing running to listen. That needs a manifest-declared discovery type and is
a separate decision.

### Modbus TCP only works over the LAN socket

Measured across four network states on a Venus D: both interfaces up, the cable
pulled during operation, a **cold start with no cable at all**, and the cable
coming back.

Port 502 answers on the wired address and is refused on the wireless one, every
time, including after the cold start. The Modbus server lives on the device's
Ethernet chip and never appears on the radio side.

The discovery beacon does move. It follows whichever interface is up, prefers
the wired one, and hands over cleanly — 538 packets from the LAN address against
15 from the wireless one over five minutes, never both at once, with the switch
taking about 26 seconds. So a battery **without** a cable is still discovered,
gets its address prefilled, and then cannot be set up at all.

That case now says so instead of showing a bare "cannot connect". When a
connection fails, one more question is asked: did the device refuse, or was
there nothing there? A refusal means it is reachable but not serving Modbus at
that address, which is either the wrong interface or its single connection
already held by a proxy or a second integration. The message names both.

### Polling, measured at the device

The numbers this integration reasoned from were taken through a Modbus proxy and
were more than twice too pessimistic. Read directly at a Venus D on EMS v150:
**65 ms per request**, not 150, and a full round takes **5.5 s**, not the 10.3
the comments claimed.

Three things follow.

**Block reads span three unused registers instead of two.** Four was tried and
buys nothing: it merges one block the device refuses, and a refusal blacklists
every gap in that block — taking a bridge that works down with the one that does
not. Everything wider is dead ground on this firmware.

**A new ultra-low group, five minutes by default.** It holds the 55 readings
that do not move unless somebody moves them: firmware versions, the six
schedules, IP, gateway and BLE MAC, the per-pack cycle counters, capacity and
the power limits. A schedule changed in the Marstek app takes up to five minutes
to appear, which is the whole cost.

**The MPPT readings go back to the fast rate**, all eight of them.

```
fast tick     24 -> 23 requests     3.55 -> 3.47 s
fast + slow   40 -> 33 requests     6.02 -> 4.95 s
full round              37 requests         5.53 s   (every 5 minutes)
```

The floor for the slow rate comes down from twelve seconds to ten. It has to
stay above what a full round takes: a tick where several groups fall due reads
the whole round before the fast readings from that same tick arrive.

Each group has its own box in the options, and
[the page listing what is in which group](https://github.com/sphings79/marstek-modbus-suite/blob/main/docs/polling-groups.md)
is generated from the register maps, so it cannot drift.

### Panel

**The pack table and the spread tile disagreed.** The tile used the shared
threshold of 19 points; the table flagged any pack more than 5 points from the
median — a hardcoded number left behind when those thresholds were centralised.
The legend under the table already quoted 19. A green tile routinely sat over
red rows.

The table now marks packs only once the spread itself is at warning level, and
then the ones more than half that from the median. A stack at `[0, 18, 18, 18]`
reads 18 points of spread and marks nothing, where the old rule flagged the
outlier. Both thresholds are adjustable in the panel settings, since how far
packs drift depends on how many are stacked.

**Runtimes are hours and minutes.** "8,8 h" asked the reader to convert in their
head; it now says `8 h 50 min`. The "until full" row is gone from the reserve
list — the tile beside it already shows whichever countdown is running.

**"WIFI 0 dBm" is gone from the status bar.** Register 30303 reads 0 on a device
that reaches the network by cable, and a stale value from an earlier wireless
session otherwise: reading it at all needs the LAN link, and with the LAN link
up the radio is not the uplink, so the number can never be current when it is
visible. The green dot beside it was the Modbus link's, shown twice. The
register is off by default on all four models now.

Smaller: the stored energy tile names the capacity it is a part of rather than a
second figure that looked like arithmetic that did not add up; the cycles tile
says what it averaged over under the number instead of in its heading.

### Models

Fault bit texts for the **Venus A** and **Venus E v3**, read out of their own
inverter firmware rather than borrowed from the Venus D — the bits are not the
same and the old texts named the wrong faults. The Venus A also gets the DEV
register groups the D already had.

The setup dialog names the models properly: **Venus A**, **Venus D**,
**Venus E v3**, **Venus E v1 & v2**, instead of the internal codes.

Firmware versions display consistently across every model and every version
field: four digits get a dot before the last one, so `1177` reads as `117.7`.

### If you use a Modbus proxy

You do not need one — the integration talks to the battery directly and corrects
the firmware's malformed replies itself. You do need one if a second client
shares the battery.

A Venus answers a read of an unimplemented register with an exception frame
whose length field is one too high. A proxy is itself a parser, so it waits for
a byte that never comes and closes the connection after its own timeout. Since
this release probes register gaps on purpose, that is no longer a rare event.
Until the fix is upstream, use
[the patched add-on](https://github.com/sphings79/ha-modbusproxy); the README
links both reviews.

### Scope

The Modbus-over-LAN finding and the polling measurements were taken on a Venus D
on Control/EMS v150. The Venus A and E v3 share that firmware base and are
expected to behave the same, but this has not been verified on them.
