<div align="center">

<img src="assets/banner.svg" alt="Marstek Modbus Suite — Home Assistant integration for Marstek Venus battery storage over local Modbus TCP" width="100%">

# Marstek Modbus Suite

### Your Marstek Venus, read and driven over local Modbus TCP — with a dashboard of its own.

[![Release](https://img.shields.io/github/v/release/sphings79/marstek-modbus-suite?include_prereleases&style=for-the-badge&color=2ae6dc&labelColor=0b131d)](https://github.com/sphings79/marstek-modbus-suite/releases)
[![Marketplace](https://img.shields.io/badge/Marketplace-2ae6dc?style=for-the-badge&labelColor=0b131d)](https://my.home-assistant.io/redirect/marketplace_browse/)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2025.9%2B-2ae6dc?style=for-the-badge&labelColor=0b131d)](https://www.home-assistant.io/)
[![Licence](https://img.shields.io/github/license/sphings79/marstek-modbus-suite?style=for-the-badge&color=2ae6dc&labelColor=0b131d)](LICENSE)

[![Open your Home Assistant instance and open this repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=sphings79&repository=marstek-modbus-suite&category=integration)

**No Marstek account · No cloud · No MQTT broker · No YAML**

🇬🇧 English · 🇩🇪 Deutsch · 🇳🇱 Nederlands · 🇺🇦 Українська — [Deutsche Fassung dieser Seite](README.de.md)

</div>

<div align="center">

|  |  |  |
|:--|:--|:--|
| 🔌 **Local only** | one TCP socket, nothing leaves the house | |
| 📊 **Its own panel** | seven tabs, no custom cards to install | |
| 🎛️ **Control & readout** | power, limits, modes, six schedules | |
| 🔬 **Per pack, per cell** | 112 cell voltages on one shared axis | |
| 🎨 **Seven colour schemes** | light and dark, yours to pick | |
| 🌍 **Four languages** | and it follows Home Assistant | |

</div>

---

## The panel

The integration brings its own page. It appears in the sidebar as soon as a battery is set up, and
it needs no custom cards installed — every element in it ships with the integration.

Under **Options → Sidebar panel** you choose who sees the sidebar entry: everyone (default),
administrators only, or nobody. The choice applies to all batteries. It only affects the panel; the
entities stay usable for every user.

### Overview

<div align="center">
<img src="assets/ui-overview.svg" alt="Overview tab: state of charge as a double ring, electrical readings, reserve and lifetime figures, and six tiles for today's energy, cell delta, temperature, MPPT and efficiency" width="100%">
</div>

The outer ring is what the BMS reports, the inner one what is usable above the discharge floor —
so the gap between them **is** the reserve, shown rather than described.

Two of the four cells beneath it follow the direction of flow: charging shows what still fits and
how long until full, discharging what can still come out and how long until empty. Only one of the
two runtime figures is ever counting, and a fixed slot would show a stopped countdown half the time.

### Cells

<div align="center">
<img src="assets/ui-cells.svg" alt="Cells tab: every pack's cell voltage range drawn on one shared axis, with pack 3 visibly wider than the others" width="100%">
</div>

Every pack's cell range on **one shared axis**. A battery reports a delta per pack but never one
across the stack, so a pack drifting inside itself is a number among many — and obvious here. It is
the bar that has grown wide.

The spread *across* the stack is reported without a verdict on purpose: the device works one pack at
a time, so the packs sit at different levels and their cells follow. That says nothing about cell
health. The delta **within** a pack does.

### Packs

<div align="center">
<img src="assets/ui-packs.svg" alt="Packs tab: state of charge per pack as columns with energy in kWh, the discharge floor and the backup limit drawn across them, and the working pack marked" width="100%">
</div>

State of charge per pack on a common scale, with two lines drawn in: the discharge floor, and below
it the limit the **backup socket** reaches during an outage. The pack marked in accent is the one
carrying the current right now — the device works one at a time.

### Control

<div align="center">
<img src="assets/ui-control.svg" alt="Control tab: charge and discharge power, limits, work and forced mode, backup and RS485 switches, and the six schedules with times, power and days" width="100%">
</div>

Charge and discharge power, the limits, work and forced mode, the backup and RS485 switches, and
all six schedules — times, power, any set of weekdays, on and off.

Every control reads its own bounds from the entity rather than hard-coding them, so the same editor
is correct on a **1450 W** Venus A and a **2500 W** Venus D. Times are converted between the HHMM
the registers hold and a clock field.

How the device runs the schedules, from control firmware 150 on the A, D and E3:

- A schedule runs while start ≤ now < end on one of its days. The end minute is not part of it, and
  a window across midnight never runs — split it into two schedules.
- Positive power discharges, negative charges. **−1 W** is a special value: the battery regulates
  self-consumption for that window.
- Only the first matching schedule runs, so the integration refuses to enable schedules that overlap
  on a shared day, from the panel, a service call or an automation alike. Disabled schedules can be
  prepared freely.
- The device switches a schedule off whenever its days, start or end are written. The integration
  switches it back on afterwards, so editing an enabled schedule leaves it enabled.
- The firmware saves schedules to its EEPROM only when they come from the app, not over Modbus.
  Schedules set here may therefore be gone after the battery restarts. This is read from the
  firmware and not yet tested.

> [!NOTE]
> Anything that regulates the battery from outside — a zero-feed-in automation, an energy manager —
> writes the same registers and will win within seconds. When that happens right after you set a
> value, the tab says so instead of looking broken.

### System and maintenance

The System tab lists model, firmware, connection and the fault registers. Its banner names the
cause of a raised fault word in plain text, not just the register; the BMS fault lock (and the BMS
factory mode, if you enabled that entity) shows as a warning, and the Venus E v3 waiting for the
grid release shows as a hint, not as a fault.

At the bottom, collapsed by default, sits a **maintenance** section drawn as a danger zone. It lists
every command button of the battery you have enabled (factory reset, pack coding, LED test and the
service tests). A command with the integration's two-step confirmation shows the warning first, with
a countdown, and is only sent if you confirm within the window.

### Settings

<div align="center">
<img src="assets/ui-settings.svg" alt="Settings: seven colour schemes as swatches painted in their own colours, light and dark choice, decimal places, sliders for scale and content width, start tab and which tabs to show" width="100%">
</div>

Seven colour schemes, each with its own light and dark version — including one that takes its
colours from your Home Assistant theme. Plus a light/dark override, which tab the panel opens on,
which tabs to hide, an extra decimal place, and two sliders for how large the panel draws and how
wide it runs.

All of it except those two sliders is stored in Home Assistant under your own user, so the panel
looks the same on your phone as on your desk, and the person next to you keeps their own choices.
Scale and width stay in the browser you set them in — a phone and a 4K monitor want different
answers — which is also why the import/export box leaves them out.

Tabs your battery cannot fill are listed greyed out with the reason, so a tab you hid stays
distinguishable from one that was never there.

With **two or more batteries** the settings also let you pick the battery the panel opens on, and
choose up to four batteries for the tab **All batteries**: a compact, read-only overview with one
tile per battery (charge, power, state, PV, temperature, a fault dot). Two tiles sit side by side,
three put the third across the full width below, four make two by two, and a phone shows them one
under the other. A tile opens the full view of its battery.

---

## Languages

| | Config flow and options | Entity names | The panel |
|---|:---:|:---:|:---:|
| 🇬🇧 **English** | ✅ | ✅ | ✅ |
| 🇩🇪 **Deutsch** | ✅ | ✅ | ✅ |
| 🇳🇱 **Nederlands** | ✅ | ✅ | ✅ |
| 🇺🇦 **Українська** | ✅ | ✅ | ✅ |

All four follow whatever language Home Assistant is set to — nothing to configure. Entity names
come from Home Assistant's own translation system, which is also why the panel finds its values by
the **register** behind an entity rather than by its name: rename a device, move it to another area,
switch language, and the panel keeps working.

Another language is a pull request with one file. `custom_components/marstek_modbus_suite/translations/`
holds the entity names, `frontend/src/locales/` the panel's own text.

---

## What your model can do

Not every Venus has the same hardware. A Venus E has one built-in battery that cannot be extended,
and no solar inputs; A and D take up to six or seven packs and carry MPPT. The panel hides the tabs
a model has no data for, and the entity list follows the same lines.

### Readings

| | Venus A | Venus D | Venus E v1/v2 | Venus E v3 |
|---|:---:|:---:|:---:|:---:|
| State of charge, power, voltage, current | ✅ | ✅ | ✅ | ✅ |
| AC side: power, voltage, frequency | ✅ | ✅ | ✅ | ✅ |
| Off-grid output | ✅ | ✅ | ✅ | ✅ |
| Energy counters: day, month, lifetime | ✅ | ✅ | ✅ | ✅ |
| Round-trip and conversion efficiency | ✅ | ✅ | ✅ | ✅ |
| Usable energy, energy to full, runtime | ✅ | ✅ | ✅ | ✅ |
| **Backup reserve** — energy only the off-grid socket reaches | ✅ | ✅ | ❌ | ❌ |
| Remaining cycles and state of health | ✅ | ✅ | ✅ | ✅ |
| Internal and cell temperatures | ✅ | ✅ | ✅ | ✅ |
| Firmware versions, network diagnostics | ✅ | ✅ | ✅ | ✅ |
| Fault and alarm registers | ✅ | ✅ | ✅ | ✅ |
| **Solar inputs (MPPT)** | ✅ | ✅ | ❌ | ❌ |
| **Cell voltages per pack** | ✅ | ✅ | ❌ | ✅¹ |
| **State of charge per pack** | ✅ | ✅ | ❌ | ❌ |
| **Temperatures and cycles per pack** | ✅ | ✅ | ❌ | ✅¹ |
| **Protection flags per pack** | ✅ | ✅ | ❌ | ✅¹ |
| **Which pack is carrying the current** | ✅ | ✅ | ❌ | ❌ |
| Battery packs | up to 6 | up to 7 | 1, built in | 1, built in |

¹ The one built-in pack of the Venus E v3. These readings exist but are disabled by default there;
enable them in the entity list to see them.

### Control

| | Venus A | Venus D | Venus E v1/v2 | Venus E v3 |
|---|:---:|:---:|:---:|:---:|
| Charge and discharge power | ✅ | ✅ | ✅ | ✅ |
| Power limits | 1450 W | 2500 W | 2500 W | 2500 W |
| Charge target (SoC ceiling) | ✅ | ✅ | ✅ | ✅ |
| Operating mode, forced mode | ✅ | ✅ | ✅ | ✅ |
| Six schedules with day selection | ✅ | ✅ | ✅ | ✅ |
| Backup mode | ✅ | ✅ | ✅ | ✅ |
| RS485 control mode | ✅ | ✅ | ✅ | ✅ |
| Restart the device | ✅ | ✅ | ✅ | ✅ |
| Grid standard | ❌ | ❌ | ✅ | ❌ |

Everything in this table is editable from the **Control** tab as well as from the entity list.

### Maintenance and services

| | Venus A | Venus D | Venus E v1/v2 | Venus E v3 |
|---|:---:|:---:|:---:|:---:|
| Factory reset (with a confirmation step) | ✅ | ✅ | ✅ | ✅ |
| LED test, inverter EEPROM test | ✅ | ✅ | ❌ | ✅ |

The maintenance section in the **System** tab lists the commands your battery has.

### Panel tabs

| | Venus A | Venus D | Venus E v1/v2 | Venus E v3 |
|---|:---:|:---:|:---:|:---:|
| Overview | ✅ | ✅ | ✅ | ✅ |
| All batteries (two or more batteries set up) | ✅ | ✅ | ✅ | ✅ |
| Cells | ✅ | ✅ | ❌ | ✅¹ |
| Packs | ✅ | ✅ | ❌ | ✅¹ |
| Solar | ✅ | ✅ | ❌ | ❌ |
| Energy | ✅ | ✅ | ✅ | ✅ |
| **Control** | ✅ | ✅ | ✅ | ✅ |
| System | ✅ | ✅ | ✅ | ✅ |
| **Settings** (the gear) | ✅ | ✅ | ✅ | ✅ |

A tab appears only when the battery has something to put in it, and it can be hidden by hand in
the settings — where the ones your model cannot fill are listed greyed out with the reason.

¹ The one built-in pack. Its readings (cell voltages, pack temperatures, protection and warning
words, MOSFET status, battery profile) are disabled by default on the Venus E v3; the tabs say so
and fill in once you enable them.

> [!IMPORTANT]
> Venus **A**, **D** and **E v3** share one firmware base. Venus **E v1/v2** is built on a
> **completely different** one — a register finding from A/D/E3 firmware says nothing about
> E v1/v2, where a matching register number is coincidence until proven otherwise.

---

## Why Modbus

Bluetooth reaches the battery from one phone at a time. The cloud reaches it from anywhere, but
only as far as Marstek's app allows, and only while their service is up. Modbus is the interface
that is always there, answers in milliseconds, and is read by inverters, PLCs and energy managers
alike — so Home Assistant sees **the same numbers from the same source** as everything else in
your setup.

<div align="center">
<img src="assets/architecture.svg" alt="The integration opens one Modbus TCP connection to a gateway on the battery's RS485 port, or directly to the battery where it speaks Modbus TCP itself" width="100%">
</div>

---

## Requirements

- A **Modbus RTU-to-TCP bridge** on the battery's RS485 port
  - or an **Ethernet connection** straight to a battery that speaks Modbus TCP itself
- The **IP address**, **port** (usually 502) and **Unit ID** (also called Slave ID) of that bridge
- Home Assistant **2025.9** or newer
- The Marketplace (Home Assistant 2026.11 and newer) or HACS (2026.10 and older), for convenient installation

No Modbus proxy is needed. If you run one anyway because a second client shares the battery,
read [Modbus proxies stall on this firmware](#known-issues) first.

### Tested gateways

| Gateway | Notes |
|---|---|
| Elfin EW11 | WiFi to RS485 |
| PUSR DR134 | Modbus gateway |
| Waveshare RS485 to RJ45 | Ethernet converter |
| M5Stack RS485 + Atom S3 Lite | RS485 module with an Atom S3 Lite |
| Venus A / D / E v3 over Ethernet | No adapter needed |

---

## Installation

### Marketplace (Home Assistant 2026.11 and newer)

Home Assistant 2026.11 replaces HACS with the built-in **Marketplace**. If you installed Marstek Modbus Suite through HACS, the Marketplace takes it over on upgrade, and you don't need to do anything.

For a new install, open **Settings → Marketplace**, search for **Marstek Modbus Suite** and install it, or use this button:

[![Open your Home Assistant instance and open this repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=sphings79&repository=marstek-modbus-suite&category=integration)

Restart Home Assistant if a repair asks you to. Then continue with [Setup](#setup).

If **Marstek Modbus Suite** doesn't show up in the search, add it as a custom repository instead: in **Settings → Marketplace**, add `https://github.com/sphings79/marstek-modbus-suite` (category **Integration**), then install it from there. Custom repositories need the Marketplace to be connected to GitHub, and it asks you to connect the first time.

### HACS (Home Assistant 2026.10 and older)

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=sphings79&repository=marstek-modbus-suite&category=integration)

1. Open HACS, search for **Marstek Modbus Suite** and download it (or use the button above)
2. Restart Home Assistant
3. Add the integration via **Settings → Devices & Services**

### Setup

<div align="center">
<img src="assets/setup.svg" alt="Home Assistant config flow: IP address, port, unit ID and device version of the Marstek Venus battery" width="70%">
</div>

Enter the address of your Modbus TCP gateway, the port (default 502), the Unit ID (default 1, valid
range 1–255) and the device version — `A`, `D`, `E v1/v2` or `E v3`. The device version picks the
register map, so it has to match the actual hardware.

The second step asks for the **device name**, prefilled to match the device version you picked. The
name does more than label the device: it is the first half of every entity id
(`sensor.marstek_venus_e_battery_soc`). It is only applied once — renaming later changes the
displayed name, not the entity ids. Two batteries need two different names; the integration rejects
one that is already taken.

### Upgrading from 3.x

4.0.0 changed the integration domain to `marstek_modbus_suite`, so Home Assistant cannot update to
it in place. Install 3.2.0 first and follow [Moving to 4.0.0](docs/migration-4.0.md).

### Migrating from Marstek Venus Modbus

This integration is a fork of
[ViperRNMC/marstek_venus_modbus](https://github.com/ViperRNMC/marstek_venus_modbus). Since 4.0.0 it
has a domain of its own, so the config entry cannot be taken over. To keep the entity ids:

1. Create a backup.
2. Delete the old entry under *Devices & Services* and remove the old repository.
3. Install this integration and, when setting it up, enter the name the old entry carried - by
   default `Marstek Venus Modbus`.

Both integrations use the same entity names, so the default entity ids come out as before and their
history continues. Entity ids, names and areas you changed yourself have to be set again.

> [!NOTE]
> The images in this README are drawings, not photographs of a running instance. To see the real
> panel with the same readings, serve the repository and open
> [`assets/preview/`](assets/preview/) — `python3 -m http.server 8899`, then
> `http://127.0.0.1:8899/assets/preview/?tab=control`.

---

## Entities

<div align="center">
<img src="assets/entities.svg" alt="Device page in Home Assistant showing sensors created by the Marstek Modbus Suite integration" width="70%">
</div>

Everything lands on one device. **Every entity the panel reads is enabled by default**, so the
panel is complete the moment the integration is set up — nothing to switch on by hand. The
exceptions are opt-in on purpose: the command buttons of the maintenance section and the pack
readings of the Venus E v3. What stays
disabled is what no view asks for: registers whose meaning is unclear, values a sensor already
reports under another name, and diagnostics for cases that are not yours. Enable those in the
entity list if you want them.

Beyond the raw registers, the integration derives a few values the battery does not report itself:

| Entity | What it is |
|---|---|
| `usable_energy` | what sits above the discharge floor |
| `energy_to_full` | what is missing before the charge ceiling |
| `runtime_to_empty` | hours to the discharge floor at the current power, counting only while discharging |
| `runtime_to_full` | hours to the charge ceiling, counting only while charging. On the A and D it follows the order in which the BMS charges its packs and the two power steps above 90 %, which it learns per BMS firmware; attributes `hours_to_90` and `hours_to_95` give the intermediate marks |
| `bms_charge_power_limit` | the charge power the BMS accepts right now (A and D): BMS voltage times `bms_charge_current_limit` |
| `remaining_cycles`, `battery_health` | wear against the cell rating |
| `backup_reserve_energy` | what sits below the floor, reachable only through the off-grid socket (A and D) |
| `stored_energy`, `round_trip_efficiency_*` | energy in the pack, efficiency over three timescales |

---

## Configuration

### Connection

Under **Options → Connection settings**: IP address, port and Unit ID of the gateway, plus the
**wait between messages** (default 80 ms).

That wait applies to every request, so raising it lengthens every poll cycle in proportion: at
300 ms a cycle of 50 requests takes 15 seconds where 80 ms would take 4. Raise it only when a
gateway drops responses at the default, and lower it again once the connection is stable.

### Following a new IP address

For a router that cannot reserve an address. Tick **Follow IP address changes (DHCP)** during setup
or under **Options → Connection settings**. The **MAC address** is the one of the battery's LAN
socket, not the Bluetooth MAC; leave the field empty and it is taken from what Home Assistant has
seen for the IP address. It is off unless you switch it on.

When the router hands the battery another address, the entry is moved only if the battery no longer
answers at the old one, the new address is not used by another entry, and it answers over Modbus.
A notification tells you what changed.

This works only if Home Assistant sees the router's DHCP traffic (or a router integration reports
its clients), which normally means the same network. With another VLAN, a DHCP relay or a container
without host networking it does nothing.

### Energy window

Under **Options → Energy window**: the **discharge floor** in percent, default 12.

Venus A, D and E v3 do not expose the discharge limit over Modbus, so whatever you set in the
Marstek app cannot be read back — enter it here instead. It is set per battery, so two of them can
differ. The upper end is read from the device where it reports one.

This is what `usable_energy`, `energy_to_full` and both runtime sensors measure against, and what
the panel draws as a line across the pack columns.

### Polling

| Class | Default | Covers |
|---|---|---|
| **High priority** | 10 s | Fast-changing values — power, voltage, current, SoC, state entities |
| **Low priority** | 60 s | Slow-changing values — totals, diagnostics, firmware, device information |

Adjacent due registers are combined into a single block read where possible; if a block read fails,
the affected entities fall back to individual reads. Disabled entities are skipped — unless a
calculated sensor depends on them, in which case they are polled anyway.

### Pausing a battery

A battery switched off for the season answers nothing, and an integration that keeps asking fills
the log and holds a socket open at a device that would rather sleep. **Modbus device polling**, on
the device page and in the panel's Control tab, stops that:

| Option | What it does |
|---|---|
| **Active** | Normal operation. |
| **Paused, entities unavailable** | Stops polling, closes the connection, and takes the readings with it. Leaves a gap in the history and claims nothing while the battery is off. |
| **Paused, entities frozen** | Stops polling and closes the connection, but leaves every entity showing its last reading. Keeps statistics unbroken, at the price of a value from before the pause looking like a current one. |

There is one of these per battery, on every model, and the setting survives a restart — a battery
paused in October is still paused in January. A paused entry loads without connecting at all, so it
comes up cleanly even when the device has been off for months. While it is paused, the controls are
unavailable: writing would reopen the connection and wake the device.

Frozen readings do **not** survive a restart of Home Assistant, which keeps nothing to freeze. After
a restart, a frozen battery looks the same as an unavailable one until it is resumed.

Home Assistant's own **Enable polling for updates**, under the entry's system options, still works
and is independent of this. If both are set, Home Assistant's wins, because it stops the scheduler
before the integration is asked.

### Registers that are not offered

Some registers of the Venus D, A and E v3 are deliberately not turned into entities or buttons, because
writing them can stop the output, bypass the protections or disable Modbus for good.
[docs/not-offered-registers.md](docs/not-offered-registers.md) lists them with the reason for each.

---

### Custom FW registers (Venus D)

The integration adds entities for the registers of the custom Venus D control firmware by itself:
there is nothing to switch on. They are released by the identification block (registers 20900–20915): a project that is
part of the integration, built for your model. Without the block, as with every build up to 9027,
nothing is released. The register map describes the latest build. Registers from 9021 on are only read and written on a build that serves them; their
entities are unavailable otherwise. The table shows which build introduced what:

From control firmware 902 (beta 9012) the polled registers are also served as a mirror block at
20100, 20200 and 20600. The integration then reads each polling group in one request; writes and the
custom registers stay where they are. The layout is in `registers/custom_fw/shared/d_mirror.yaml`, generated by
`scripts/generate_mirror_map.py`. After a write that changes the power, `ac_power` and `battery_power` are followed for a few
seconds until they settle, instead of waiting for the next poll. The diagnostic sensor "Read source" shows whether the mirror or the
original registers are being read.

| From build | Registers | Entities |
|---|---|---|
| 900 | 48000-48007 | device clock (with a button that sets it), depth of discharge (with a reset button), surplus feed-in, LED, Bluetooth advertising, device power class, BMS charge flags |
| 9002 | 48003 = 2 | surplus feed-in mode "house, battery, grid" |
| 9003 | 20000-20009 | error and warning bit mask, meter data valid and fresh, meter source type, surplus feed-in active, PV inputs, MPPT operation mode |
| 9004 | 48008 | PV power limit, 100-2800 W (limit of the suite; the firmware takes up to 4000 W, untested above 2800 W) |
| 9005 | 20010-20042 | EPS reserve enabled, discharge lock active, CT power per phase, grid import, grid export and PV energy counters, MPPT error, warning and active channel, controller error codes, pack 1 error words |
| 9005 | 48009, 48010, 48012, 48013, 48015 | LED brightness (1 = dimmest, 7 = bright), self-consumption power offset, CT profile, control ratio, parallel operation |
| 9006 | 20043, 20044 | actual work mode and remote command mode |
| 9007 | 48002 | depth of discharge up to 95 % instead of 91 % |
| 9008 | 48016 | discharge lock release, 2-20 percentage points above the floor |
| 9009 | 48017, 48018 | calibration charge (switch and status) and its charge power, 800-2500 W; needs BMS 7003 on all packs |
| 9021 | 20045 | cell balancing: which packs balance right now (mask, plus one binary sensor per pack and one for the stack); needs BMS 7021 on all packs |
| 9023 (releases from 903) | 48019 | balancing hold of the calibration charge: power at the battery, 0 (off) or 50-200 W, and two more calibration states; needs BMS 7021 on all packs |
| 9024 (releases from 903) | 48020, 48021 | charge limit per pack, 50-100 % (100 = off), and how far below it a pack charges again, 2-20 points; needs BMS 7024 (release 703) on all packs |
| 9024 (releases from 903) | 20046-20059 | days and charge cycles since each pack was last full; only for the installed packs |
| 9025 (releases from 903) | 48022 | grid-independent charge source: nothing is fed into the grid plug while on; can only be switched on and off without a grid at the plug |
| 9026 (releases from 903) | 48023 | charge power of the grid-independent charge source, 0–2500 W, whatever the work mode; 0 after a restart. While the source is on, the forced charge power and a calibration start are refused |
| 9027 (releases from 903) | 48024 | packs of the next calibration charge as a bit mask (bit 0 = pack 1, 0 = all), lowest first; full packs are skipped; 0 again after the run or a restart |
| 9027 with BMS 7025 (releases 903 with 703) | 48025 | balancing of empty, resting packs, 0 off (default) / 1 on; kept in the EEPROM, written only when switched; refused during a calibration |
| 9028 (releases from 903) | 20900-20915 | identification block for the "Custom FW" tab; unassigned custom registers answer with exception 2 |
| 903 | 20908 | release of 9028; reports feature bit 24 (cloud free) itself |
| 9031 (beta 903.1) with BMS 703 | 48026 | switch "95 % intermediate stage", 0 off / 1 on: all packs to 95 % first, then to 100 % or the charge limit; RAM, off after a restart of the control; refused during a calibration |
| 9031 (beta 903.1) | 48010 | offset over the whole int16 range |
| 9031 (beta 903.1) | 48500-48502 | target at the meter (off, offset, peak shaving) with charge and discharge threshold; EEPROM |
| 9031 (beta 903.1) | 48503-48513 | fixed Shelly IP, meter IP, meter type, CT ID; EEPROM |
| 9031 (beta 903.1) | 48520-48593 | meter search in the own /24 with taking over a hit; the control gets no meter values meanwhile |

**Not supported:** the HTTP meters P1, EcoTracker and StormOne. They work in no version of the sphings79 custom firmware (900 to 9031), because their tasks were removed together with the cloud; 48507 refuses them with exception 3.

With control 9027 and inverter firmware 8022 the inverter accepts a 50 Hz grid up to 53 Hz (connecting up to 52.5 Hz) while the grid-independent charge source is on.

The calibration charge charges every pack to 100 %, one after the other. Max SoC must be 100 %.
From control firmware 9023 the device refuses every other Modbus write while the calibration runs
(Modbus exception 6), except the calibration's own settings and, from 9024, the backup socket. The
action then fails with a message saying so, automations included, and the panel greys out what is
locked. Before 9023, writing other values to 42000, 42010 or 42020 aborts the calibration. A reboot
ends it.

The charge limit and its offset are kept in the device's EEPROM, so they are only written when the
value changes. Do not set them from a repeating automation for any other reason either.

The charge limit is called "Maximum SoC". "Minimum SoC" (5-70 %) is a second number on register
48002, shown as 100 minus the depth of discharge: changing one changes the other. In the panel both
stand in the "SoC limits" card on Control.

From 9006 the user work mode select shows the mode the firmware really runs (register 20043). Passive
mode and RS485 control are shown while they are active, but cannot be selected. It still writes
register 43000.

In the sidebar panel these values stand on the tabs they belong to (Packs, Solar, Energy,
Control, System), in cards marked "Custom FW". Without custom entities the cards do not appear, and
a hidden or missing tab takes its cards with it.

The panel's "Custom FW" tab shows what a battery runs: project, build, features and whether control,
micro inverter, BMS and MPPT versions fit together. It reads the identification block of control
9028 or newer and can be hidden. Firmware of other projects can plug in through the
[custom firmware interface](docs/custom-fw-interface.md); see also the
[list of custom firmware](docs/custom-firmware.md).

When a released firmware is seen for the first time, the entry reloads once and the entities
appear. After a flash back to stock they stay and are unavailable; delete them in Home Assistant if
you no longer want them. On any other firmware no custom register is read or written; the only
request is the one for the identification block.

On a released firmware, the discharge floor of the energy window sensors (usable energy and the ones built on it)
is 100 minus the depth of discharge read from the device. The floor in the options is ignored then.
Bluetooth advertising and the power class are created disabled: Bluetooth is the only way to flash
over the air, and a change to 800 W limits every schedule slot permanently. Meter source type and
MPPT operation mode are raw values and created disabled too, as are the active MPPT channel and the
settings that change the control behaviour: power offset, CT profile, control ratio and parallel
operation. The firmware gives the CT profiles 0-2 no names.

## What stays local

The integration talks to your gateway and to nothing else. No Marstek account, no telemetry, no
outbound connection beyond the one TCP socket to the address you configured.

---

## Known issues

- **Modbus proxies stall on this firmware, and need a patched build**
  You do not need a proxy for this integration — it talks to the battery directly and corrects
  the firmware's malformed replies itself. You do need one if a second client shares the
  battery, because the device accepts a single Modbus TCP session and refuses every further
  connection while one is held.

  The catch: a Venus answers a read of an unimplemented register with a nine byte exception
  frame whose MBAP length field reads 4 where the protocol requires 3. A proxy is itself a
  parser, so it waits for a tenth byte that never comes, then closes the connection after its
  own timeout — measured here as no bytes at all reaching the client, with the real frames only
  visible once the proxy was stopped. Since this integration deliberately probes register gaps
  to learn which ones the device serves, that is not a rare event.

  Until the fix is upstream, use the patched add-on:
  [sphings79/ha-modbusproxy](https://github.com/sphings79/ha-modbusproxy). It builds
  `modbus-proxy` from
  [fix/exception-frame-mbap-length](https://github.com/sphings79/modbus-proxy/tree/fix/exception-frame-mbap-length),
  which frames exception replies by the protocol rather than by the header.
  Upstream review is open at
  [tiagocoutinho/modbus-proxy#62](https://github.com/tiagocoutinho/modbus-proxy/pull/62) and
  [Akulatraxas/ha-modbusproxy#43](https://github.com/Akulatraxas/ha-modbusproxy/pull/43).

- **RS485 control mode and User Work Mode cancel each other out**
  Switching `RS485 control mode` on makes `User Work Mode` report `anti_feed` a few seconds later,
  and picking anything in `User Work Mode` switches RS485 control back off. The two are one
  firmware byte seen from two sides: register 42000 writes `0x55AA` into it, register 43000 writes
  `0x00`/`0x01`/`0x05`. The `anti_feed` that appears is a wrong readback, not a real mode change —
  forced charge and discharge keep working while it is displayed, measured at 800 W on a Venus D.
  What it does break is any automation that reads `User Work Mode` as a state source: that value
  moves on its own. Confirmed on two Venus D on firmware V147 and in the v150 firmware analysis;
  not re-verified on the other models. Nothing on this side can prevent it — drive the battery
  through one of the two, not both.

- **User Work Mode (AI Optimized) not reflected correctly**
  Setting `User Work Mode` to `2 (Trade Mode)` may not show the updated state. The Marstek app
  shows the correct mode while Home Assistant keeps displaying the previous one, because of a
  discrepancy in the Modbus register response. This is a firmware-side issue.

- **`Force mode` reads standby after `Charge to SOC` is written**
  Writing `Charge to SOC` (register 42011) makes `Force mode` (42010) read back `0` (standby)
  until 42010 is written again, while the force charge keeps running — measured at about 2.3 kW.
  Observed on one Venus E v3 on firmware 150; not re-verified on other models. A controller that
  re-sends `charge` whenever it reads standby, and that rewrites `Charge to SOC` on every cycle
  (for example because a decimal target such as 89.4 never equals the stored integer 89), ends
  up in a loop of writes. Round the target to an integer before comparing it with the entity's
  state, and do not treat a standby readback right after a `Charge to SOC` write as a stopped
  charge.

- **The battery disappears from the network every 30 minutes**
  A few seconds with no Modbus and no ping, on a fixed rhythm. This is the device's own firmware
  resetting its network chip when it cannot reach Marstek's cloud — not this integration, and not
  your network. It cannot be prevented from here, only survived quickly, which is what 1.2.0
  onwards does. Mechanism, and how to stop it: **[FIRMWARE-DROPOUTS.md](FIRMWARE-DROPOUTS.md)**. Firmware v151 replaces the chip reset by a controller reboot after four hours without a successful upload — see the same document.

- **A read fails every few minutes while the battery uploads its telemetry**
  Firmware v150 sends telemetry over TLS, and the key exchange stops the device answering Modbus
  for about four and a half seconds. Any read shorter than that gives up, and the answer arrives
  afterwards with nobody waiting for it.

---

## Renamed entities on the Venus A and D

Seven sensors changed their key in 3.0.0-beta.3, because measurements showed
they did not report what their names claimed. **Several of them are the kind
that people put in the Energy dashboard**, so check that first: an entity whose
key changed is gone from the dashboard's configuration and has to be selected
again.

| Old key | New key | Why |
|---|---|---|
| `battery_power` | `dc_sample_power` | Register 30001 is one measurement point on the DC side. With nothing on the MPPT inputs it carries only the packs — it matched them to 0.4 % on a Venus D — but with PV it carries the strings as well. A Venus A read −1557 W here while its packs supplied 870 W and 723 W came off the roof. |
| *(new, calculated)* | `battery_power` | The key is back, as the sum of `dc_sample_power` and the four string powers, which leaves what the packs are doing. Checked against pack voltage times pack current on a Venus A: 39 W mean error, 85 W worst, charging and discharging alike. **Automations keep working** — the entity id is unchanged and the value is now correct. |
| `total_charging_energy` | `total_ac_input_energy` | Counted at the grid connection, not at the packs. On a Venus A the battery took in 0.483 kWh from PV over 52 minutes while this counter did not move at all. |
| `total_discharging_energy` | `total_ac_output_energy` | Same point, other direction: it rose 0.280 kWh while the integral of `ac_power` was 0.274 kWh — six watt hours apart — regardless of whether the energy came from the packs or straight off the roof. |
| `total_daily_charging_energy` | `total_daily_ac_input_energy` | As above, for the day counter. |
| `total_daily_discharging_energy` | `total_daily_ac_output_energy` | As above, for the day counter. |
| `total_monthly_charging_energy` | `total_monthly_ac_input_energy` | As above, for the month counter. |
| `total_monthly_discharging_energy` | `total_monthly_ac_output_energy` | As above, for the month counter. |

**Nothing breaks on upgrade.** The six old keys stay as pass-through mirrors of
the new ones: same unique id, so the entity, its id and its statistics carry on,
and the value is identical because it is the same register. They ship disabled,
which only applies to entities created for the first time — an installation that
already has them keeps them. Point new work at the new names; the mirrors exist
so that upgrading does not break what you already built.

Without PV connected the old names were accurate, which is why this went
unnoticed: the AC side and the battery are the same flow when nothing else
feeds the DC bus. The Venus E v3 and E v1/v2 have no PV input and keep the
original keys.

`battery_cycle_count_calc` is gone on these two models, and `battery_health`
and `remaining_cycles` now read the BMS's own cycle count instead of dividing
the energy counter by the pack size. On the Venus A that division returned 1211
cycles where the BMS reported 153, and a state of health of 79.8 % where the
BMS implies 97.5 %.

## FAQ

**Do I need a gateway, or can the battery do Modbus TCP itself?**
Venus A, D and E v3 can be wired straight to Ethernet and speak Modbus TCP without an adapter. For
everything else you need an RS485-to-TCP bridge on the battery's RS485 port.

**Can I run this alongside another Modbus client?**
Most gateways serve one TCP client at a time. If an inverter or energy manager already holds the
connection, either use a gateway that multiplexes, or read the battery through that other system.

**Why does my Venus E show fewer tabs?**
Because it has fewer sensors. A Venus E has one built-in battery and no MPPT inputs, so Cells,
Packs and Solar would open onto empty rooms. They are hidden rather than shown empty.

**Can I use more than one battery?**
Yes. Add each one as its own integration entry; the panel gets a picker and remembers which one you
were looking at. There is no combined view across several batteries yet.

**Can this work together with venuscontrol?**
Yes, and they complement each other:
[Marstek BLE Control](https://github.com/sphings79/marstek-ble-control) configures the battery over Bluetooth —
including switching on the interfaces this integration then reads over Modbus.

**Is my Venus E v1/v2 fully supported?**
It is defined, but that model runs a different firmware base, and the register research here comes
from A/D/E3 hardware. Treat E v1/v2 findings as unverified.

---

## Related projects

- 🖥️ **[Marstek BLE Control](https://github.com/sphings79/marstek-ble-control)** — cloud-free Web Bluetooth control
  panel for Venus A / D / E, including OTA firmware updates
- 📦 **[Marstek firmware archive](https://github.com/sphings79/marstek-firmware-archiv)**
- 🛰️ **[Marstek Offline Endpoint](https://github.com/sphings79/Marstek-offline-endpoint)** — answers the
  telemetry upload locally, which stops the 30-minute network dropouts and keeps your data at home
- 🔬 **[Venus firmware reverse engineering](https://github.com/sphings79/Marstek-Venus-Firmware-Reverse-Engineering)**
- 🌐 **[More projects and tools](https://sphings-dev.de/)**

## Credits

- Upstream integration: **[ViperRNMC/marstek_venus_modbus](https://github.com/ViperRNMC/marstek_venus_modbus)**
