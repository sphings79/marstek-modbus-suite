# Contributing

Pull requests are welcome. This page holds the rules for custom firmware support; the details are in
the [custom firmware interface](docs/custom-fw-interface.md)
([German](docs/custom-fw-interface.de.md)).

## Custom firmware

- **The interface is binding.** Shared registers and feature bits are assigned only in the interface
  document, in both languages together. An incompatible change raises the version of the
  specification (register 20901).
- **No guessing from version numbers.** Firmware of other projects is told apart by its
  identification block and feature bits.
- **Version numbers as in stock:** releases have three digits (903), betas four (9028, shown as
  902.8).

## Adding your firmware

1. Implement the interface, at least the identification block.
2. Add a folder `custom_components/marstek_modbus_suite/registers/custom_fw/<id>_<name>/` with a
   `project.yaml`, and add your build to [docs/custom-firmware.md](docs/custom-firmware.md) and to its
   [German page](docs/custom-firmware.de.md).
3. State in the pull request which versions of control, micro inverter, BMS and MPPT belong together,
   and confirm that exactly this set has been tested extensively on real hardware.
4. Attach a register dump with the identification block and the versions, without serial numbers,
   MAC or IP addresses or WiFi data. A MarsEmu log is optional.

## Registers of your own

- Use a function that already exists in `registers/custom_fw/shared/` where you can: set its feature
  bit and nothing has to be added.
- Registers only your firmware has go into `d.yaml`, `a.yaml` or `e_v3.yaml` in your folder.
- Entity names: `custom_fw_<project id>_<name>`.
- `d_builds.yaml` (or `a_builds.yaml`, `e_v3_builds.yaml`) in your folder says per entity where a
  write is stored (`storage`, `eeprom_from_build`) and from which build a register exists
  (`min_build`), stock entities included. What you leave out is not marked in the panel. See
  `1_sphings79/d_builds.yaml` and section 9 of the interface.
- Their texts go into `translations/{en,de,nl,uk}.json` in your folder. Run
  `python3 scripts/build_translations.py` afterwards.
- Without the identification block nothing is read or written.

## Changes to the integration

- Stock firmware must not suffer: custom controls appear only when custom firmware is detected, and
  no read request asks for more than 122 registers.
- Panel texts in English, German, Dutch and Ukrainian; documents in English and German.
- Run the tests (`python -m pytest tests`) and, after a panel change, `npm run typecheck` and
  `npm run build` in `frontend/`.
- Add your change to `CHANGELOG.md`, under "Stock firmware" or "Custom firmware".
