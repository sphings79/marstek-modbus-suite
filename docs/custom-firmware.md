# Custom firmware

[Deutsch](custom-firmware.de.md) · [How to add your own firmware](custom-fw-interface.md)

Custom firmware is not from Marstek. You flash it at your own risk.

| ID | Project | Model | Build | Flash together |
|---|---|---|---|---|
| 1 | [sphings79](https://github.com/sphings79/marstek-venus-d-custom-firmware) | Venus D | 9028 | Control 9028, Micro 8022 or later, BMS 7025 or later, MPPT any stock |

## Adding your firmware

1. Implement the [interface](custom-fw-interface.md), at least the identification block.
2. Open a pull request against this repository that adds your project and build to
   `custom_components/marstek_modbus_suite/custom_fw_projects.yaml` and to this table.
3. Confirm in the pull request that exactly this set of versions has been tested extensively on real
   hardware.
4. Attach a register dump with the identification block and the versions, without serial numbers,
   MAC or IP addresses or WiFi data. A MarsEmu log is optional.
