# Custom-Firmware

[English](custom-firmware.md) · [Eigene Firmware einbinden](custom-fw-interface.de.md)

Custom-Firmware stammt nicht von Marstek. Du flashst sie auf eigenes Risiko.

| ID | Projekt | Modell | Build | Zusammen flashen |
|---|---|---|---|---|
| 1 | [sphings79](https://github.com/sphings79/marstek-venus-d-custom-firmware) | Venus D | 902.8 | Control 902.8, Micro ab 802.2, BMS ab 702.5, MPPT Stock beliebig |
| 1 | [sphings79](https://github.com/sphings79/marstek-venus-d-custom-firmware) | Venus D | 903 | Control 903, Micro ab 803, BMS ab 703, MPPT ab 104 |

**Nicht unterstützt:** die HTTP-Zähler P1, EcoTracker und StormOne. Sie funktionieren in keiner Version der Custom-Firmware von sphings79 (900 bis 9031), weil ihre Tasks zusammen mit der Cloud entfernt wurden; 48507 lehnt sie mit Exception 3 ab.

## Eigene Firmware eintragen

1. Die [Schnittstelle](custom-fw-interface.de.md) umsetzen, mindestens den Erkennungsblock.
2. Einen Pull Request gegen dieses Repository öffnen, der Projekt und Build in
   `custom_components/marstek_modbus_suite/registers/custom_fw/<id>_<name>/project.yaml` und in dieser Tabelle ergänzt.
3. Im Pull Request bestätigen, dass genau diese Zusammenstellung ausgiebig auf echter Hardware
   getestet wurde.
4. Einen Register-Auszug mit Erkennungsblock und Versionen beifügen, ohne Seriennummern, MAC- oder
   IP-Adressen und WLAN-Daten. Ein MarsEmu-Log ist freiwillig.
