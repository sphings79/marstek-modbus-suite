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
2. Add your project and build to `custom_components/marstek_modbus_suite/custom_fw_projects.yaml`,
   to [docs/custom-firmware.md](docs/custom-firmware.md) and to its
   [German page](docs/custom-firmware.de.md).
3. State in the pull request which versions of control, micro inverter, BMS and MPPT belong together,
   and confirm that exactly this set has been tested extensively on real hardware.
4. Attach a register dump with the identification block and the versions, without serial numbers,
   MAC or IP addresses or WiFi data. A MarsEmu log is optional.

## Changes to the integration

- Stock firmware must not suffer: custom controls appear only when custom firmware is detected, and
  no read request asks for more than 122 registers.
- Panel texts in English, German, Dutch and Ukrainian; documents in English and German.
- Run the tests (`python -m pytest tests`) and, after a panel change, `npm run typecheck` and
  `npm run build` in `frontend/`.
- Add your change to `CHANGELOG.md`, under "Stock firmware" or "Custom firmware".
