# Custom firmware

[Deutsch](custom-firmware.de.md) · [How to add your own firmware](custom-fw-interface.md)

Custom firmware is not from Marstek. You flash it at your own risk.

| ID | Project | Model | Build | Flash together |
|---|---|---|---|---|
| 1 | [sphings79](https://github.com/sphings79/marstek-venus-d-custom-firmware) | Venus D | 902.8 | Control 902.8, Micro 802.2 or later, BMS 702.5 or later, MPPT any stock |
| 1 | [sphings79](https://github.com/sphings79/marstek-venus-d-custom-firmware) | Venus D | 903 | Control 903, Micro 803 or later, BMS 703 or later, MPPT 104 or later |

**Not supported:** the HTTP meters P1, EcoTracker and StormOne. They work in no version of the sphings79 custom firmware (900 to 9031), because their tasks were removed together with the cloud; 48507 refuses them with exception 3.

## Adding your firmware

1. Implement the [interface](custom-fw-interface.md), at least the identification block.
2. Open a pull request against this repository that adds your project and build to
   `custom_components/marstek_modbus_suite/registers/custom_fw/<id>_<name>/project.yaml` and to this table.
3. Confirm in the pull request that exactly this set of versions has been tested extensively on real
   hardware.
4. Attach a register dump with the identification block and the versions, without serial numbers,
   MAC or IP addresses or WiFi data. A MarsEmu log is optional.
