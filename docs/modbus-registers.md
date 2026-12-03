# Modbus register reference

Every register the integration knows about, per model. Kept out of the README because it is a
lookup table, not something anyone reads front to back. The authoritative source is the YAML in
`custom_components/marstek_modbus_suite/registers/`; this page is generated from the same findings and
may lag behind it.

> Venus **A**, **D** and **E v3** share one firmware base. Venus **E v1/v2** is built on a
> completely different one — a matching register number there is coincidence until proven on
> E v1/v2 firmware itself.

Register definitions live in `custom_components/marstek_modbus_suite/registers/`.

Below is a per-key table showing descriptive fields and the register defined in each YAML file. Columns `Type`, `Bytes`, `Scale` and `Unit` are taken from the YAML definitions when present.

| Key / Name                        | Description                                | Type    | Bytes | Scale  | Unit | a     | d     | e_v12 | e_v3 |
|:----------------------------------|:-------------------------------------------|:--------|:-----:|:------:|:----:|:-----:|:-----:|:------:|:-----:|
| device_name                       | Device name (string)                       | char    | 20   | -      | -    |       |       | 31000 |       |
| device_model                      | Model string (fixed `VNSD-0` / `VNSA-0` / `VNSE3-0`) | char    | 20   | -      | -    | 31000 | 31000 |       | 31000 |
| sn_code                           | Device serial / SN code                    | char    | 20   | -      | -    |       |       | 31200 |       |
| software_version                  | Device software version                    | uint16  | 2    | 0.01   | -    |       |       | 31100 |       |
| bms_version                       | BMS firmware version                       | uint16  | 2    | -      | -    |       |       | 31102 | 30204 |
| vns_version                       | Inverter (VNS) firmware version | uint16  | 2    | -      | -    | 30202 | 30202 |       | 30202 |
| ems_version                       | EMS firmware version (special formatting)  | uint16  | 2    | 1      | -    | 30200 | 30200 | 31101 | 30200 |
| firmware_version                  | Combined firmware version string           | calculated | - | - | - |  |  |  |  |
| ble_mac_address                   | BLE MAC address                            | mac     | 12   | -      | -    | 30304 | 30304 | 30402 | 30304 |
| comm_module_firmware              | Communication module firmware              | char    | 12   | -      | -    | 30350 | 30350 | 30800 | 30350 |
| wifi_signal_strength              | WiFi RSSI                                  | uint16  | 2    | -1     | dBm  | 30303 | 30303 | 30303 | 30303 |
| bluetooth_status                  | Bluetooth connectivity/status              | uint16  | 2    | -      | -    | 30301 | 30301 | 30301 | 30301 |
| wifi_status (binary)              | WiFi connected (0/1)                       | uint16  | 2    | 1      | -    | 30300 | 30300 | 30300 | 30300 |
| cloud_status (binary)             | Cloud connected (0/1)                      | uint16  | 2    | 1      | -    | 30302 | 30302 | 30302 | 30302 |
| battery_soc                       | State of charge                            | uint16  | 2    | 0.1/1  | %    | 32104 | 32104 | 32104 | 34002 |
| battery_total_energy              | Total stored energy                        | uint16  | 2    | 0.001  | kWh  |       |       | 32105 |       |
| battery_rated_capacity            | Nominal capacity (packs × 2560 Wh on D, × 2080 Wh on A) | uint16  | 2    | 0.001  | kWh  | 32105 | 32105 |       | 32105 |
| battery_voltage                   | Battery voltage                            | uint16  | 2    | 0.01   | V    |       |       | 32100 | 30100 |
| battery_current                   | Battery current                            | int16   | 2    | 0.1/0.01| A   |       |       | 32101 | 30101 |
| battery_power                     | Battery power                              | int16/32| 2/4  | 1      | W    |       |       | 32102 | 30001 |
| total_charging_energy             | Total charging energy                      | uint32  | 4    | 0.01   | kWh  |       |       | 33000 | 33000 |
| total_discharging_energy          | Total discharging energy                   | int32   | 4    | 0.01   | kWh  |       |       | 33002 | 33002 |
| total_daily_charging_energy       | Total daily charging energy                | uint32  | 4    | 0.01   | kWh  |       |       | 33004 | 33004 |
| total_daily_discharging_energy    | Total daily discharging energy             | int32   | 4    | 0.01   | kWh  |       |       | 33006 | 33006 |
| total_monthly_charging_energy     | Total monthly charging energy              | uint32  | 4    | 0.01   | kWh  |       |       | 33008 | 33008 |
| total_monthly_discharging_energy  | Total monthly discharging energy           | int32   | 4    | 0.01   | kWh  |       |       | 33010 | 33010 |
| battery_cycle_count               | Native cycle counter                       | uint16  | 2    | 1      | -    |       |       |       | 34003 |
| ac_voltage                        | AC voltage                                 | uint16  | 2    | 0.1    | V    | 32200 | 32200 | 32200 | 32200 |
| ac_current                        | AC current                                 | int16   | 2    | 0.004/0.01| A  |       |       | 32201 |       |
| ac_power                          | AC power                                   | int16/32| 2/4  | 1      | W    | 30006 | 30006 | 32202 | 30006 |
| ac_frequency                      | AC frequency                               | int16   | 2    | 0.1/0.01| Hz  | 32204 | 32204 | 32204 | 32204 |
| ac_offgrid_voltage                | AC offgrid voltage                         | uint16  | 2    | 0.1    | V    | 32300 | 32300 | 32300 | 32300 |
| ac_offgrid_current                | AC offgrid current                         | uint16  | 2    | 0.01   | A    |       |       | 32301 |       |
| ac_offgrid_power                  | AC offgrid power                           | int32   | 4    | 1      | W    | 32302 | 32302 | 32302 | 32302 |
| internal_temperature              | Internal device temperature                | int16   | 2    | 0.1    | °C   | 35000 | 35000 | 35000 | 35000 |
| internal_mos1_temperature         | MOS1 internal temperature                  | int16   | 2    | 0.1    | °C   | 35001 | 35001 | 35001 | 35001 |
| internal_mos2_temperature         | MOS2 internal temperature                  | int16   | 2    | 0.1    | °C   |       |       | 35002 |       |
| max_cell_temperature              | Max cell temperature                       | int16   | 2    | 0.1/1  | °C   | 35010 | 35010 | 35010 | 35010 |
| max_cell_voltage                  | Max cell voltage                           | uint16  | 2    | 0.001  | V    |       | —     | 37007 | 37007 |
| min_cell_voltage                  | Min cell voltage                           | uint16  | 2    | 0.001  | V    |       | —     | 37008 | 37008 |
| battery_1_cell_1_voltage            | Battery pack 1 cell 1 voltage               | int16   | 2    | 0.001  | V    | 34018 | 34018 |       | 34018 |
| battery_1_cell_2_voltage            | Battery pack 1 cell 2 voltage               | int16   | 2    | 0.001  | V    | 34019 | 34019 |       | 34019 |
| battery_1_cell_3_voltage            | Battery pack 1 cell 3 voltage               | int16   | 2    | 0.001  | V    | 34020 | 34020 |       | 34020 |
| battery_1_cell_4_voltage            | Battery pack 1 cell 4 voltage               | int16   | 2    | 0.001  | V    | 34021 | 34021 |       | 34021 |
| battery_1_cell_5_voltage            | Battery pack 1 cell 5 voltage               | int16   | 2    | 0.001  | V    | 34022 | 34022 |       | 34022 |
| battery_1_cell_6_voltage            | Battery pack 1 cell 6 voltage               | int16   | 2    | 0.001  | V    | 34023 | 34023 |       | 34023 |
| battery_1_cell_7_voltage            | Battery pack 1 cell 7 voltage               | int16   | 2    | 0.001  | V    | 34024 | 34024 |       | 34024 |
| battery_1_cell_8_voltage            | Battery pack 1 cell 8 voltage               | int16   | 2    | 0.001  | V    | 34025 | 34025 |       | 34025 |
| battery_1_cell_9_voltage            | Battery pack 1 cell 9 voltage               | int16   | 2    | 0.001  | V    | 34026 | 34026 |       | 34026 |
| battery_1_cell_10_voltage           | Battery pack 1 cell 10 voltage              | int16   | 2    | 0.001  | V    | 34027 | 34027 |       | 34027 |
| battery_1_cell_11_voltage           | Battery pack 1 cell 11 voltage              | int16   | 2    | 0.001  | V    | 34028 | 34028 |       | 34028 |
| battery_1_cell_12_voltage           | Battery pack 1 cell 12 voltage              | int16   | 2    | 0.001  | V    | 34029 | 34029 |       | 34029 |
| battery_1_cell_13_voltage           | Battery pack 1 cell 13 voltage              | int16   | 2    | 0.001  | V    | 34030 | 34030 |       | 34030 |
| battery_1_cell_14_voltage           | Battery pack 1 cell 14 voltage              | int16   | 2    | 0.001  | V    |       | 34031 |       | 34031 |
| battery_1_cell_15_voltage           | Battery pack 1 cell 15 voltage              | int16   | 2    | 0.001  | V    |       | 34032 |       | 34032 |
| battery_1_cell_16_voltage           | Battery pack 1 cell 16 voltage              | int16   | 2    | 0.001  | V    |       | 34033 |       | 34033 |
| battery_2_cell_1_voltage            | Battery pack 2 cell 1 voltage               | int16   | 2    | 0.001  | V    | 34118 | 34118 |       |       |
| battery_2_cell_2_voltage            | Battery pack 2 cell 2 voltage               | int16   | 2    | 0.001  | V    | 34119 | 34119 |       |       |
| battery_2_cell_3_voltage            | Battery pack 2 cell 3 voltage               | int16   | 2    | 0.001  | V    | 34120 | 34120 |       |       |
| battery_2_cell_4_voltage            | Battery pack 2 cell 4 voltage               | int16   | 2    | 0.001  | V    | 34121 | 34121 |       |       |
| battery_2_cell_5_voltage            | Battery pack 2 cell 5 voltage               | int16   | 2    | 0.001  | V    | 34122 | 34122 |       |       |
| battery_2_cell_6_voltage            | Battery pack 2 cell 6 voltage               | int16   | 2    | 0.001  | V    | 34123 | 34123 |       |       |
| battery_2_cell_7_voltage            | Battery pack 2 cell 7 voltage               | int16   | 2    | 0.001  | V    | 34124 | 34124 |       |       |
| battery_2_cell_8_voltage            | Battery pack 2 cell 8 voltage               | int16   | 2    | 0.001  | V    | 34125 | 34125 |       |       |
| battery_2_cell_9_voltage            | Battery pack 2 cell 9 voltage               | int16   | 2    | 0.001  | V    | 34126 | 34126 |       |       |
| battery_2_cell_10_voltage           | Battery pack 2 cell 10 voltage              | int16   | 2    | 0.001  | V    | 34127 | 34127 |       |       |
| battery_2_cell_11_voltage           | Battery pack 2 cell 11 voltage              | int16   | 2    | 0.001  | V    | 34128 | 34128 |       |       |
| battery_2_cell_12_voltage           | Battery pack 2 cell 12 voltage              | int16   | 2    | 0.001  | V    | 34129 | 34129 |       |       |
| battery_2_cell_13_voltage           | Battery pack 2 cell 13 voltage              | int16   | 2    | 0.001  | V    | 34130 | 34130 |       |       |
| battery_2_cell_14_voltage           | Battery pack 2 cell 14 voltage              | int16   | 2    | 0.001  | V    |       | 34131 |       |       |
| battery_2_cell_15_voltage           | Battery pack 2 cell 15 voltage              | int16   | 2    | 0.001  | V    |       | 34132 |       |       |
| battery_2_cell_16_voltage           | Battery pack 2 cell 16 voltage              | int16   | 2    | 0.001  | V    |       | 34133 |       |       |
| battery_3_cell_1_voltage            | Battery pack 3 cell 1 voltage               | int16   | 2    | 0.001  | V    | 34218 | 34218 |       |       |
| battery_3_cell_2_voltage            | Battery pack 3 cell 2 voltage               | int16   | 2    | 0.001  | V    | 34219 | 34219 |       |       |
| battery_3_cell_3_voltage            | Battery pack 3 cell 3 voltage               | int16   | 2    | 0.001  | V    | 34220 | 34220 |       |       |
| battery_3_cell_4_voltage            | Battery pack 3 cell 4 voltage               | int16   | 2    | 0.001  | V    | 34221 | 34221 |       |       |
| battery_3_cell_5_voltage            | Battery pack 3 cell 5 voltage               | int16   | 2    | 0.001  | V    | 34222 | 34222 |       |       |
| battery_3_cell_6_voltage            | Battery pack 3 cell 6 voltage               | int16   | 2    | 0.001  | V    | 34223 | 34223 |       |       |
| battery_3_cell_7_voltage            | Battery pack 3 cell 7 voltage               | int16   | 2    | 0.001  | V    | 34224 | 34224 |       |       |
| battery_3_cell_8_voltage            | Battery pack 3 cell 8 voltage               | int16   | 2    | 0.001  | V    | 34225 | 34225 |       |       |
| battery_3_cell_9_voltage            | Battery pack 3 cell 9 voltage               | int16   | 2    | 0.001  | V    | 34226 | 34226 |       |       |
| battery_3_cell_10_voltage           | Battery pack 3 cell 10 voltage              | int16   | 2    | 0.001  | V    | 34227 | 34227 |       |       |
| battery_3_cell_11_voltage           | Battery pack 3 cell 11 voltage              | int16   | 2    | 0.001  | V    | 34228 | 34228 |       |       |
| battery_3_cell_12_voltage           | Battery pack 3 cell 12 voltage              | int16   | 2    | 0.001  | V    | 34229 | 34229 |       |       |
| battery_3_cell_13_voltage           | Battery pack 3 cell 13 voltage              | int16   | 2    | 0.001  | V    | 34230 | 34230 |       |       |
| battery_3_cell_14_voltage           | Battery pack 3 cell 14 voltage              | int16   | 2    | 0.001  | V    |       | 34231 |       |       |
| battery_3_cell_15_voltage           | Battery pack 3 cell 15 voltage              | int16   | 2    | 0.001  | V    |       | 34232 |       |       |
| battery_3_cell_16_voltage           | Battery pack 3 cell 16 voltage              | int16   | 2    | 0.001  | V    |       | 34233 |       |       |
| battery_4_cell_1_voltage            | Battery pack 4 cell 1 voltage               | int16   | 2    | 0.001  | V    | 34318 | 34318 |       |       |
| battery_4_cell_2_voltage            | Battery pack 4 cell 2 voltage               | int16   | 2    | 0.001  | V    | 34319 | 34319 |       |       |
| battery_4_cell_3_voltage            | Battery pack 4 cell 3 voltage               | int16   | 2    | 0.001  | V    | 34320 | 34320 |       |       |
| battery_4_cell_4_voltage            | Battery pack 4 cell 4 voltage               | int16   | 2    | 0.001  | V    | 34321 | 34321 |       |       |
| battery_4_cell_5_voltage            | Battery pack 4 cell 5 voltage               | int16   | 2    | 0.001  | V    | 34322 | 34322 |       |       |
| battery_4_cell_6_voltage            | Battery pack 4 cell 6 voltage               | int16   | 2    | 0.001  | V    | 34323 | 34323 |       |       |
| battery_4_cell_7_voltage            | Battery pack 4 cell 7 voltage               | int16   | 2    | 0.001  | V    | 34324 | 34324 |       |       |
| battery_4_cell_8_voltage            | Battery pack 4 cell 8 voltage               | int16   | 2    | 0.001  | V    | 34325 | 34325 |       |       |
| battery_4_cell_9_voltage            | Battery pack 4 cell 9 voltage               | int16   | 2    | 0.001  | V    | 34326 | 34326 |       |       |
| battery_4_cell_10_voltage           | Battery pack 4 cell 10 voltage              | int16   | 2    | 0.001  | V    | 34327 | 34327 |       |       |
| battery_4_cell_11_voltage           | Battery pack 4 cell 11 voltage              | int16   | 2    | 0.001  | V    | 34328 | 34328 |       |       |
| battery_4_cell_12_voltage           | Battery pack 4 cell 12 voltage              | int16   | 2    | 0.001  | V    | 34329 | 34329 |       |       |
| battery_4_cell_13_voltage           | Battery pack 4 cell 13 voltage              | int16   | 2    | 0.001  | V    | 34330 | 34330 |       |       |
| battery_4_cell_14_voltage           | Battery pack 4 cell 14 voltage              | int16   | 2    | 0.001  | V    |       | 34331 |       |       |
| battery_4_cell_15_voltage           | Battery pack 4 cell 15 voltage              | int16   | 2    | 0.001  | V    |       | 34332 |       |       |
| battery_4_cell_16_voltage           | Battery pack 4 cell 16 voltage              | int16   | 2    | 0.001  | V    |       | 34333 |       |       |
| battery_5_cell_1_voltage            | Battery pack 5 cell 1 voltage               | int16   | 2    | 0.001  | V    | 34418 | 34418 |       |       |
| battery_5_cell_2_voltage            | Battery pack 5 cell 2 voltage               | int16   | 2    | 0.001  | V    | 34419 | 34419 |       |       |
| battery_5_cell_3_voltage            | Battery pack 5 cell 3 voltage               | int16   | 2    | 0.001  | V    | 34420 | 34420 |       |       |
| battery_5_cell_4_voltage            | Battery pack 5 cell 4 voltage               | int16   | 2    | 0.001  | V    | 34421 | 34421 |       |       |
| battery_5_cell_5_voltage            | Battery pack 5 cell 5 voltage               | int16   | 2    | 0.001  | V    | 34422 | 34422 |       |       |
| battery_5_cell_6_voltage            | Battery pack 5 cell 6 voltage               | int16   | 2    | 0.001  | V    | 34423 | 34423 |       |       |
| battery_5_cell_7_voltage            | Battery pack 5 cell 7 voltage               | int16   | 2    | 0.001  | V    | 34424 | 34424 |       |       |
| battery_5_cell_8_voltage            | Battery pack 5 cell 8 voltage               | int16   | 2    | 0.001  | V    | 34425 | 34425 |       |       |
| battery_5_cell_9_voltage            | Battery pack 5 cell 9 voltage               | int16   | 2    | 0.001  | V    | 34426 | 34426 |       |       |
| battery_5_cell_10_voltage           | Battery pack 5 cell 10 voltage              | int16   | 2    | 0.001  | V    | 34427 | 34427 |       |       |
| battery_5_cell_11_voltage           | Battery pack 5 cell 11 voltage              | int16   | 2    | 0.001  | V    | 34428 | 34428 |       |       |
| battery_5_cell_12_voltage           | Battery pack 5 cell 12 voltage              | int16   | 2    | 0.001  | V    | 34429 | 34429 |       |       |
| battery_5_cell_13_voltage           | Battery pack 5 cell 13 voltage              | int16   | 2    | 0.001  | V    | 34430 | 34430 |       |       |
| battery_5_cell_14_voltage           | Battery pack 5 cell 14 voltage              | int16   | 2    | 0.001  | V    |       | 34431 |       |       |
| battery_5_cell_15_voltage           | Battery pack 5 cell 15 voltage              | int16   | 2    | 0.001  | V    |       | 34432 |       |       |
| battery_5_cell_16_voltage           | Battery pack 5 cell 16 voltage              | int16   | 2    | 0.001  | V    |       | 34433 |       |       |
| battery_6_cell_1_voltage            | Battery pack 6 cell 1 voltage               | int16   | 2    | 0.001  | V    | 34518 | 34518 |       |       |
| battery_6_cell_2_voltage            | Battery pack 6 cell 2 voltage               | int16   | 2    | 0.001  | V    | 34519 | 34519 |       |       |
| battery_6_cell_3_voltage            | Battery pack 6 cell 3 voltage               | int16   | 2    | 0.001  | V    | 34520 | 34520 |       |       |
| battery_6_cell_4_voltage            | Battery pack 6 cell 4 voltage               | int16   | 2    | 0.001  | V    | 34521 | 34521 |       |       |
| battery_6_cell_5_voltage            | Battery pack 6 cell 5 voltage               | int16   | 2    | 0.001  | V    | 34522 | 34522 |       |       |
| battery_6_cell_6_voltage            | Battery pack 6 cell 6 voltage               | int16   | 2    | 0.001  | V    | 34523 | 34523 |       |       |
| battery_6_cell_7_voltage            | Battery pack 6 cell 7 voltage               | int16   | 2    | 0.001  | V    | 34524 | 34524 |       |       |
| battery_6_cell_8_voltage            | Battery pack 6 cell 8 voltage               | int16   | 2    | 0.001  | V    | 34525 | 34525 |       |       |
| battery_6_cell_9_voltage            | Battery pack 6 cell 9 voltage               | int16   | 2    | 0.001  | V    | 34526 | 34526 |       |       |
| battery_6_cell_10_voltage           | Battery pack 6 cell 10 voltage              | int16   | 2    | 0.001  | V    | 34527 | 34527 |       |       |
| battery_6_cell_11_voltage           | Battery pack 6 cell 11 voltage              | int16   | 2    | 0.001  | V    | 34528 | 34528 |       |       |
| battery_6_cell_12_voltage           | Battery pack 6 cell 12 voltage              | int16   | 2    | 0.001  | V    | 34529 | 34529 |       |       |
| battery_6_cell_13_voltage           | Battery pack 6 cell 13 voltage              | int16   | 2    | 0.001  | V    | 34530 | 34530 |       |       |
| battery_6_cell_14_voltage           | Battery pack 6 cell 14 voltage              | int16   | 2    | 0.001  | V    |       | 34531 |       |       |
| battery_6_cell_15_voltage           | Battery pack 6 cell 15 voltage              | int16   | 2    | 0.001  | V    |       | 34532 |       |       |
| battery_6_cell_16_voltage           | Battery pack 6 cell 16 voltage              | int16   | 2    | 0.001  | V    |       | 34533 |       |       |
| battery_7_cell_1_voltage            | Battery pack 7 cell 1 voltage               | int16   | 2    | 0.001  | V    |       | 34618 |       |       |
| battery_7_cell_2_voltage            | Battery pack 7 cell 2 voltage               | int16   | 2    | 0.001  | V    |       | 34619 |       |       |
| battery_7_cell_3_voltage            | Battery pack 7 cell 3 voltage               | int16   | 2    | 0.001  | V    |       | 34620 |       |       |
| battery_7_cell_4_voltage            | Battery pack 7 cell 4 voltage               | int16   | 2    | 0.001  | V    |       | 34621 |       |       |
| battery_7_cell_5_voltage            | Battery pack 7 cell 5 voltage               | int16   | 2    | 0.001  | V    |       | 34622 |       |       |
| battery_7_cell_6_voltage            | Battery pack 7 cell 6 voltage               | int16   | 2    | 0.001  | V    |       | 34623 |       |       |
| battery_7_cell_7_voltage            | Battery pack 7 cell 7 voltage               | int16   | 2    | 0.001  | V    |       | 34624 |       |       |
| battery_7_cell_8_voltage            | Battery pack 7 cell 8 voltage               | int16   | 2    | 0.001  | V    |       | 34625 |       |       |
| battery_7_cell_9_voltage            | Battery pack 7 cell 9 voltage               | int16   | 2    | 0.001  | V    |       | 34626 |       |       |
| battery_7_cell_10_voltage           | Battery pack 7 cell 10 voltage              | int16   | 2    | 0.001  | V    |       | 34627 |       |       |
| battery_7_cell_11_voltage           | Battery pack 7 cell 11 voltage              | int16   | 2    | 0.001  | V    |       | 34628 |       |       |
| battery_7_cell_12_voltage           | Battery pack 7 cell 12 voltage              | int16   | 2    | 0.001  | V    |       | 34629 |       |       |
| battery_7_cell_13_voltage           | Battery pack 7 cell 13 voltage              | int16   | 2    | 0.001  | V    |       | 34630 |       |       |
| battery_7_cell_14_voltage           | Battery pack 7 cell 14 voltage              | int16   | 2    | 0.001  | V    |       | 34631 |       |       |
| battery_7_cell_15_voltage           | Battery pack 7 cell 15 voltage              | int16   | 2    | 0.001  | V    |       | 34632 |       |       |
| battery_7_cell_16_voltage           | Battery pack 7 cell 16 voltage              | int16   | 2    | 0.001  | V    |       | 34633 |       |       |
| mppt1_voltage                     | MPPT1 array voltage                        | uint16  | 2    | 0.1    | V    | 30020 | 30020 |       |       |
| mppt1_current                     | MPPT1 array current                        | uint16  | 2    | 0.1    | A    | 30024 | 30024 |       |       |
| mppt1_power                       | MPPT1 array power                          | uint16  | 2    | 0.1    | W    | 30037 | 30037 |       |       |
| mppt2_voltage                     | MPPT2 array voltage                        | uint16  | 2    | 0.1    | V    | 30021 | 30021 |       |       |
| mppt2_current                     | MPPT2 array current                        | uint16  | 2    | 0.1    | A    | 30025 | 30025 |       |       |
| mppt2_power                       | MPPT2 array power                          | uint16  | 2    | 0.1    | W    | 30038 | 30038 |       |       |
| mppt3_voltage                     | MPPT3 array voltage                        | uint16  | 2    | 0.1    | V    | 30022 | 30022 |       |       |
| mppt3_current                     | MPPT3 array current                        | uint16  | 2    | 0.1    | A    | 30026 | 30026 |       |       |
| mppt3_power                       | MPPT3 array power                          | uint16  | 2    | 0.1    | W    | 30039 | 30039 |       |       |
| mppt4_voltage                     | MPPT4 array voltage                        | uint16  | 2    | 0.1    | V    | 30023 | 30023 |       |       |
| mppt4_current                     | MPPT4 array current                        | uint16  | 2    | 0.1    | A    | 30027 | 30027 |       |       |
| mppt4_power                       | MPPT4 array power                          | uint16  | 2    | 0.1    | W    | 30040 | 30040 |       |       |
| inverter_state                    | Inverter / device state                    | uint16  | 2    | 1      | -    | 35100 | 35100 | 35100 | 35100 |
| fault_status                      | Fault status bits                          | uint64  | 8    | -      | -    | 36100 | 36100 | 36100 | 36100 |
| alarm_status                      | Alarm status bits                          | uint32  | 4    | -      | -    |       |       | 36000 | 36000 |
| modbus_address                    | Modbus slave/unit id                       | uint16  | 2    | -      | -    | 41100 | 41100 | 41100 | 41100 |
| rs485_control_mode (switch)       | RS485 control mode (write commands)        | uint16  | 2    | -      | -    | 42000 | 42000 | 42000 | 42000 |
| backup_function (switch)          | Backup function control                    | uint16  | 2    | -      | -    | 41200 | 41200 | 41200 | 41200 |
| force_mode (select)               | Force mode (None/Charge/Discharge)         | uint16  | 2    | -      | -    | 42010 | 42010 | 42010 | 42010 |
| user_work_mode (select)           | User Work Mode (manual/anti_feed/trade; D, A and E v3: manual/anti_feed/ai) | uint16  | 2    | -      | -    | 43000 | 43000 | 43000 | 43000 |
| discharge_limit_mode (binary)     | Discharge limit mode (diagnostic)          | uint16  | 2    | -      | -    |       |       | 41010 |       |
| modbus_connection (binary)        | Modbus connection health                   | derived | -    | -      | -    |  |  |  |  |
| grid_standard (select)            | Grid standard / region selection           | uint16  | 2    | -      | -    |       |       | 44100 |       |
| charge_to_soc (number)            | Charge/discharge to SOC (0-100%)           | uint16  | 2    | 1      | %    | 42011 | 42011 | 42011 | 42011 |
| set_charge_power (number)         | Forcible charge power setpoint             | uint16  | 2    | -      | W    | 42020 | 42020 | 42020 | 42020 |
| set_discharge_power (number)      | Forcible discharge power setpoint          | uint16  | 2    | -      | W    | 42021 | 42021 | 42021 | 42021 |
| max_charge_power (number)         | Max allowed charge power                   | uint16  | 2    | -      | W    | 44002 | 44002 | 44002 | 44002 |
| max_discharge_power (number)      | Max allowed discharge power                | uint16  | 2    | -      | W    | 44003 | 44003 | 44003 | 44003 |
| charging_cutoff_capacity (number) | Charging cutoff (percentage)               | uint16  | 2    | 0.1    | %    |       |       | 44000 |       |
| discharging_cutoff_capacity       | Discharging cutoff (percentage)            | uint16  | 2    | 0.1    | %    |       |       | 44001 |       |
| reset_device (button)             | Reset device command                       | uint16  | 2    | -      | -    | 41000 | 41000 | 41000 | 41000 |
| factory_reset (button)            | Factory reset command (D, A and E v3: 41000 = 0xAA11, confirm) | uint16  | 2    | -      | -    | 41000 | 41000 | 41001 | 41000 |
| led_test (button)                 | Front panel LED test (3000 ms) | uint16  | 2    | -      | ms   | 45012 | 45012 |       | 45012 |
| read_inverter_input_pb1 (button)  | Query inverter input PB1 (D and E v3; result: DEV 30211) | uint16  | 2    | -      | -    |       | 45006 |       | 45006 |
| inverter_eeprom_test (button)     | Inverter EEPROM self-test (D: no readable result; A and E v3: DEV 30213) | uint16  | 2    | -      | -    | 45001 | 45001 |       | 45001 |
| pack_coding (button)              | BMS pack address coding (confirm; status: DEV 32114) | uint16  | 2    | -      | -    |       | 45029 |       |       |
| schedule_1_days                  | Schedule 1 days (bitmask)                   | bit      | 2    | -      | -    | 43100 | 43100 | 43100 | 43100 |
| schedule_1_start                 | Schedule 1 start (HHMM)                     | uint     | 2    | -      | min  | 43101 | 43101 | 43101 | 43101 |
| schedule_1_end                   | Schedule 1 end (HHMM)                       | uint     | 2    | -      | min  | 43102 | 43102 | 43102 | 43102 |
| schedule_1_mode                  | Schedule 1 mode (numeric)                   | int16    | 2    | -      | W    |       |       | 43103 |       |
| schedule_1_power                  | Schedule 1 power (+ discharge, − charge, −1 CT) | int16   | 2    | -      | W    | 43103 | 43103 |       | 43103 |
| schedule_1_enabled               | Schedule 1 enabled (0/1)                    | uint     | 2    | -      | -    | 43104 | 43104 | 43104 | 43104 |
| schedule_2_days                  | Schedule 2 days (bitmask)                   | bit      | 2    | -      | -    | 43105 | 43105 | 43105 | 43105 |
| schedule_2_start                 | Schedule 2 start (HHMM)                     | uint     | 2    | -      | min  | 43106 | 43106 | 43106 | 43106 |
| schedule_2_end                   | Schedule 2 end (HHMM)                       | uint     | 2    | -      | min  | 43107 | 43107 | 43107 | 43107 |
| schedule_2_mode                  | Schedule 2 mode (numeric)                   | int16    | 2    | -      | W    |       |       | 43108 |       |
| schedule_2_power                  | Schedule 2 power (+ discharge, − charge, −1 CT) | int16   | 2    | -      | W    | 43108 | 43108 |       | 43108 |
| schedule_2_enabled               | Schedule 2 enabled (0/1)                    | uint     | 2    | -      | -    | 43109 | 43109 | 43109 | 43109 |
| schedule_3_days                  | Schedule 3 days (bitmask)                   | bit      | 2    | -      | -    | 43110 | 43110 | 43110 | 43110 |
| schedule_3_start                 | Schedule 3 start (HHMM)                     | uint     | 2    | -      | min  | 43111 | 43111 | 43111 | 43111 |
| schedule_3_end                   | Schedule 3 end (HHMM)                       | uint     | 2    | -      | min  | 43112 | 43112 | 43112 | 43112 |
| schedule_3_mode                  | Schedule 3 mode (numeric)                   | int16    | 2    | -      | W    |       |       | 43113 |       |
| schedule_3_power                  | Schedule 3 power (+ discharge, − charge, −1 CT) | int16   | 2    | -      | W    | 43113 | 43113 |       | 43113 |
| schedule_3_enabled               | Schedule 3 enabled (0/1)                    | uint     | 2    | -      | -    | 43114 | 43114 | 43114 | 43114 |
| schedule_4_days                  | Schedule 4 days (bitmask)                   | bit      | 2    | -      | -    | 43115 | 43115 | 43115 | 43115 |
| schedule_4_start                 | Schedule 4 start (HHMM)                     | uint     | 2    | -      | min  | 43116 | 43116 | 43116 | 43116 |
| schedule_4_end                   | Schedule 4 end (HHMM)                       | uint     | 2    | -      | min  | 43117 | 43117 | 43117 | 43117 |
| schedule_4_mode                  | Schedule 4 mode (numeric)                   | int16    | 2    | -      | W    |       |       | 43118 |       |
| schedule_4_power                  | Schedule 4 power (+ discharge, − charge, −1 CT) | int16   | 2    | -      | W    | 43118 | 43118 |       | 43118 |
| schedule_4_enabled               | Schedule 4 enabled (0/1)                    | uint     | 2    | -      | -    | 43119 | 43119 | 43119 | 43119 |
| schedule_5_days                  | Schedule 5 days (bitmask)                   | bit      | 2    | -      | -    | 43120 | 43120 | 43120 | 43120 |
| schedule_5_start                 | Schedule 5 start (HHMM)                     | uint     | 2    | -      | min  | 43121 | 43121 | 43121 | 43121 |
| schedule_5_end                   | Schedule 5 end (HHMM)                       | uint     | 2    | -      | min  | 43122 | 43122 | 43122 | 43122 |
| schedule_5_mode                  | Schedule 5 mode (numeric)                   | int16    | 2    | -      | W    |       |       | 43123 |       |
| schedule_5_power                  | Schedule 5 power (+ discharge, − charge, −1 CT) | int16   | 2    | -      | W    | 43123 | 43123 |       | 43123 |
| schedule_5_enabled               | Schedule 5 enabled (0/1)                    | uint     | 2    | -      | -    | 43124 | 43124 | 43124 | 43124 |
| schedule_6_days                  | Schedule 6 days (bitmask)                   | bit      | 2    | -      | -    | 43125 | 43125 | 43125 | 43125 |
| schedule_6_start                 | Schedule 6 start (HHMM)                     | uint     | 2    | -      | min  | 43126 | 43126 | 43126 | 43126 |
| schedule_6_end                   | Schedule 6 end (HHMM)                       | uint     | 2    | -      | min  | 43127 | 43127 | 43127 | 43127 |
| schedule_6_mode                  | Schedule 6 mode (numeric)                   | int16    | 2    | -      | W    |       |       | 43128 |       |
| schedule_6_power                  | Schedule 6 power (+ discharge, − charge, −1 CT) | int16   | 2    | -      | W    | 43128 | 43128 |       | 43128 |
| schedule_6_enabled               | Schedule 6 enabled (0/1)                    | uint     | 2    | -      | -    | 43129 | 43129 | 43129 | 43129 |
| round_trip_efficiency_total       | Round-trip efficiency (total charge/discharge energies) | calculated | - | - | % |  |  |  |  |
| round_trip_efficiency_monthly     | Round-trip efficiency (monthly charge/discharge) | calculated | - | - | % |  |  |  |  |
| conversion_efficiency             | Conversion efficiency (battery ↔ AC)       | calculated | - | - | % |  |  |  |  |
| stored_energy                     | Stored battery energy (SOC × capacity)     | calculated | - | - | kWh |  |  |  |  |
| battery_cycle_count_calc          | Cycle count calculated from total discharge and capacity | calculated | - | - | - |  |  |  |  |

_Notes:_
- **Venus D and Venus A, 3.1.0-beta.3:** five keys were renamed on both models and are migrated automatically, entity id and history included: `device_name` → `device_model`, `vms_version` → `vns_version`, `battery_total_energy` → `battery_rated_capacity`, `min_cell_temperature` → `battery_1_min_cell_temperature` (pack 1 only; 35010 stays the stack maximum) and `schedule_N_mode` → `schedule_N_power`. The `user_work_mode` option `trade_mode` is called `ai` there. `alarm_status`, `alarm_status_low` and `fault_status_2` were removed (the firmware never writes them on the Venus D or the Venus A, so they always read 0), the old `factory_reset` on 41001 (not implemented on either model) was replaced by the real factory reset.
- **Venus A only, 3.1.0-beta.3:** `mppt_version` (30205, always 0: the MPPT stage sits inside the inverter micro), pack 7 (BMS 1105 sends packs 1–6 only) and the MPPT/CAN registers 30214 and 38000–38014 (no sender) are not mapped any more; `pv_lifetime_energy` (37021, u32, 0.01 kWh) is new. `max_charge_power` / `max_discharge_power` run from 50 to 1450 W and `set_charge_power` / `set_discharge_power` up to 1450 W: the inverter micro silently drops a value of 1451 W or more. `internal_temperature` / `internal_mos1_temperature` keep their keys and are shown as radiator 1 / 2 temperature.
- **Venus E v3, 3.1.0-beta.3:** four keys were renamed and are migrated automatically, entity id and history included: `device_name` → `device_model` (fixed `VNSE3-0`), `vms_version` → `vns_version`, `battery_total_energy` → `battery_rated_capacity` (nominal capacity of the one fixed pack, 5.12 kWh) and `schedule_N_mode` → `schedule_N_power`; `min_cell_temperature` keeps its name. The `user_work_mode` option `trade_mode` is called `ai`. Removed: `alarm_status_low` and the 16-bit `alarm_status` (one uint32 `alarm_status` over 36000 + 36001 replaces them), `fault_status_2`, the old `factory_reset` on 41001 and the aliases `ac_offgrid_current` (32301 = 32300), `ac_current` (37004 = 30006, the grid power) and `internal_mos2_temperature` (35002 = 35001). `internal_temperature` / `internal_mos1_temperature` keep their keys and are shown as the inverter temperatures of NTC CH12 / CH5. `max_charge_power` / `max_discharge_power` run from 50 to 2500 W; on the Venus E v3 they can be read back (the control unit asks the micro), up to 3000 W after a factory reset, and the entity shows that value unclamped. One fixed pack: there are no entities for packs 2 to 7, no pack counter and no online mask. New (disabled by default): `bms_charge_current_limit`, `bms_discharge_current_limit`, `battery_1_mos_status`, `battery_1_protection_1` / `_2`, `battery_1_bms_warnings`, `battery_1_env_temperature`, `battery_1_mos_temperature`, `battery_1_cell_temperature_1..4`, `battery_1_profile` (low byte of 34017), `selftest_status`, `ems_boot_version`, `vns_boot_version`, `inverter_dc_voltage`, `bms_charge_voltage_limit`, `ethernet_chip_version`.
- **Buttons with `confirm: true`** (Venus D: `factory_reset`, `pack_coding` and the two DEV BMS buttons; Venus A: `factory_reset` and the DEV buttons for inverter off, BMS master reboot, BMS factory reset and the BMS master role; Venus E v3: `factory_reset` with its own warning, and the DEV buttons for the inverter sleep request and the BMS factory reset) need two presses: the first only shows the warning, a second within 15 s sends the command.
- **Isolated reads (Venus A):** 30030–30035, 38000–39014, 45000–45031, 45603–45605 and 46000 are never part of a block read (`NO_BLOCK_READ_RANGES` in `a.yaml`). Nothing is mapped in 38000–39014 on the Venus A, but a read there still starts the CAN broadcast.
- **Isolated reads (Venus D):** 30030–30035, 30214, 37021–37022, 38000–39014, 45000–45031, 45603–45605 and 46000 are never part of a block read (`NO_BLOCK_READ_RANGES` in `d.yaml`). A read anywhere in 38000–39014 makes the control unit broadcast four CAN frames per second until the next reboot; a read of 45603–45605 blocks the Modbus task for up to 200 ticks.
- **Isolated reads (Venus E v3):** 38000–39014, 41500–41631, 45000–45031, 45603–45605 and 46000 are never part of a block read (`NO_BLOCK_READ_RANGES` in `e_v3.yaml`). 36001, 36101 and 36103 are never read on their own either: a lone read of 36001 returns 36101, of 36101 returns 36103 and of 36103 the grid voltage, so the alarm word is one uint32 and the fault words are read together in one block.
- `charge_to_soc` (42011, "Maximaler SoC") is a command, not a passive setting: writing it makes the device drive the battery to that state of charge straight away — verified on hardware, writing 70 started a discharge that stopped at 70 %. It is **not** the backup reserve shown in the Marstek app; that is a separate, persistent parameter with no Modbus register at all.
- `max_discharge_power` (44003) is a free limit, not a three-step selector: setting 1350 W and then commanding a 2500 W discharge produced 1355 W on hardware. It shares its EEPROM word with the app's 800 / 2200 / 2500 W device power class, so writing it restores the power after the cloud has reset the class to 800 — which shows up in practice as a discharge that refuses to exceed 800 W. The cloud command additionally sets a tier flag and, at 800 W, clamps every schedule slot; writing the register does neither. The register is write-only, so the active value cannot be read back.
- `max_cell_voltage` / `min_cell_voltage` are **not** device-wide on Venus D: 37007/37008 read the same firmware source as `battery_1_max_cell_voltage` / `battery_1_min_cell_voltage` (34005/34006), i.e. pack 1 only. They were removed from `d.yaml`; use the per-pack sensors instead.
- Columns `a`, `d`, `e_v12` and `e_v3` correspond to the YAML files under `custom_components/marstek_modbus_suite/registers/`.
- `Bytes` shows the typical byte size for the key (each Modbus register = 2 bytes).
- Blank cells mean that YAML does not define that key (or the value is calculated and has no direct Modbus register). On the Venus A and D the single-pack keys `battery_voltage`, `battery_current` and `bms_version` are blank: the per-pack keys (`battery_1_voltage`, `battery_1_current`, `battery_1_bms_version`) take their place. `battery_power`, `battery_cycle_count` and the `total_*_charging/discharging_energy` counters are calculated or pass-through sensors there and blank too; their sources are `dc_sample_power`, `battery_N_cycle_count` and `total_ac_input_energy` / `total_ac_output_energy` (33000 …). The table does not list every key of the YAML files.
- `firmware_version` is assembled from the raw version registers. `E v1/v2` uses `ems + bms`; `A` and `E v3` use `ems + vns + bms`; `D` uses `ems + vns + mppt + bms`.
- `ble_mac_address` is decoded and formatted as a normal MAC address string such as `00:9B:08:05:D9:0A`.
- `modbus_connection` is a diagnostic binary sensor derived from recent successful Modbus reads, not from a separate device register.
- The `rs485_control_mode` switch (register 42000) uses write commands (command_on=21930, command_off=21947) to trigger RS485 control operations; use with caution.
- For access to registers in the 42000–42999 range, the battery must be set to RS485 control mode.
- Schedule Time format: `start` and `end` are entered as HHMM 24-hour integers (for example `0830` = 08:30). Use values within the valid range shown in the YAML for each device; ensure `start` is earlier than `end` for a single active period.
- Schedule Day selection: the underlying `schedule_*_days` register uses a bitmask to represent multiple days, but the integration currently exposes it as a single-select option in Home Assistant. Due to this limitation you cannot select multiple days from the integration UI.
- Energy Dashboard caveat (Venus A / Venus D with PV input): reported battery charge/discharge energy registers may include energy that flows to household loads via the inverter path, not only net battery-in/out energy. This can lead to misleading Home Assistant Energy Dashboard battery statistics. For accurate dashboard usage, prefer custom derived sensors (for example from power integration) and validate behavior on your firmware/device.
- Schedule power values: `schedule_*_power` (Venus A, D and E v3) / `schedule_*_mode` (Venus E v1/v2) accepts the following ranges:
  - `-1` = Self consumption mode
  - Charge/discharge range is model-dependent.
  - Venus A (fw v148+): `-100` to `-1500` (charge), `100` to `1500` (discharge) in the control firmware; the inverter micro silently drops values of 1451 W or more, so the integration stops at ±1450 W
  - Venus D / Venus E: `-100` to `-2500` (charge), `100` to `2500` (discharge)

---

## Sponsor this project

These tools are built and maintained in my free time, and they stay free, open and cloud-free.
If one of them saved you an afternoon, you can [buy me a coffee](https://buymeacoffee.com/sphings).

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-sphings-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=000000)](https://buymeacoffee.com/sphings)
