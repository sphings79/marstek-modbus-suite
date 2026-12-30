# Modbus-Schnittstelle für Custom-Firmware (Version 1)

[English](custom-fw-interface.md) · [Liste der Custom-Firmware](custom-firmware.de.md)

Stand 28.12.2026. Erste Umsetzung: Venus-D-Control 9028.

Ziel: Die Marstek Modbus Suite soll Custom-Firmware verschiedener Projekte für verschiedene
Venus-Modelle erkennen und nur das anzeigen und schreiben, was die jeweilige Firmware wirklich kann.

**Muss** = Pflicht, damit die Suite die Firmware unterstützt. **Soll** = empfohlen.

## 1. Grundsätze

1. Die Firmware meldet, was sie kann. Die Suite leitet keine Funktionen aus Versionsnummern fremder
   Projekte ab.
2. Gleiche Funktion, gleiches Register, gleiche Bedeutung auf allen Modellen.
3. Ohne Eingriff des Nutzers verhält sich der Speicher wie mit Stock-Firmware.
4. Stock-Register behalten ihre Bedeutung. Jede Abweichung wird dokumentiert. Ein eigenes
   Merkmals-Bit bekommt sie nur, wenn die Suite sie anzeigen oder beachten muss.

## 2. Adressbereiche

| Bereich | Zugriff | Verwendung |
|---|---|---|
| 20000–20099 | lesen | Diagnose und Status, gemeinsam (belegt bis 20059) |
| 20100–20671 | lesen | Spiegelblock (schnelles Sammel-Lesen) |
| 20672–20699 | – | Reserve |
| 20700–20899 | lesen | frei je Projekt |
| 20900–20915 | lesen | **Erkennungsblock** |
| 20916–21123 | – | Reserve |
| 48000–48099 | lesen/schreiben | gemeinsame Funktionen (belegt bis 48026) |
| 48100–48499 | lesen/schreiben | Werkzeug-Builds (Flash auslesen), nicht für Releases |
| 48500–48599 | lesen/schreiben | gemeinsam: Zähler und Peak Shaving (Bits 27–31) |
| 48600–48999 | lesen/schreiben | frei je Projekt |

Das Spiegelfenster der Venus-D-Firmware reicht von 20100 bis **21123** (1024 Register), obwohl Daten
nur bis 20671 liegen. Reserve, projekteigener Bereich und Erkennungsblock liegen damit innerhalb des
Fensters und müssen vor bzw. neben dem Spiegel-Code bedient werden.

Gemeinsame Register werden nur über das Repository der Suite vergeben (Issue oder Pull Request).
In den projekteigenen Bereichen darf jedes Projekt frei belegen; dieselbe Adresse kann dort bei zwei
Projekten Verschiedenes bedeuten.

## 3. Erkennungsblock (Muss)

16 Register ab 20900, in einer Anfrage lesbar (FC03). Schreiben liefert Exception 2. Alle Werte
stehen beim Bau fest.

| Register | Inhalt | Werte |
|---|---|---|
| 20900 | Kennwert | fest `0x4D43` |
| 20901 | Version dieser Vorgabe | 1 |
| 20902 | Projekt-ID | siehe Abschnitt 4 |
| 20903 | Build-Nummer | vergibt der Anbieter der Firmware, je Projekt und Modell eindeutig und aufsteigend (verglichen wie die Versionen: dreistellig mal 10); bei sphings79 die Control-Version wie in 30200. Aus ihr liest die Suite ab, was für den Build gilt (Abschnitt 9) |
| 20904 | Modell, für das gebaut wurde | 1 = Venus D, 2 = Venus A, 3 = Venus E v3, 4 = Venus E v1/v2 |
| 20905 | Stock-Version, auf der der Build beruht | z. B. 149 |
| 20906–20909 | Merkmals-Bits, 64 Bit, höchstes Wort zuerst | siehe Abschnitt 6 |
| 20910–20915 | Reserve | 0 |

Passt das Modell in 20904 nicht zum eingerichteten Gerät, schreibt die Suite nichts.

Liefert 20900 eine 0, eine Exception oder einen anderen Wert als den Kennwert, gilt das als „kein
Block“. Venus-D-Builds bis 9027 liefern dort 0.

Register 30200 meldet weiterhin eine Version ab 900, damit ein Custom-Build auch ohne diesen Block
als solcher erkennbar ist. Eine Firmware eines anderen Projekts **muss** den Block mitbringen.

## 4. Projekt-ID

Eine Liste im Repository der Suite ordnet jeder ID Name und Link zu. Eintrag per Pull Request.

| ID | Projekt |
|---|---|
| 0 | ungültig |
| 1 | sphings79 |
| 65535 | privat/Test |

Die ID ist keine Sicherheitsprüfung: Jede Firmware kann jede ID melden.

## 5. Zusammengehörige Versionen (Muss)

Wer eine Firmware bereitstellt, legt je Build fest, welche Versionen **zusammen geflasht** werden
müssen. Die Angabe steht in der Projektbeschreibung im Repository der Suite.

| Teil | Version lesbar in |
|---|---|
| Control | 30200 |
| Micro (Wechselrichter) | 30202 |
| BMS | 34010, je weiterem Pack +100 |
| MPPT (nur Modelle mit PV) | 30205 |

- Je Teil wird eine Mindestversion angegeben oder „Stock beliebig“.
- **Versionsnummern wie bei Stock (Muss):** Jede Komponente meldet eine ganze Zahl. Ein Release ist
  dreistellig, eine Beta vierstellig; die vierte Stelle zählt die Betas nach dem Release und wird mit
  Punkt angezeigt.

  | Stand | Register liefert | Anzeige |
  |---|---|---|
  | Release | 902 | 902 |
  | erste Beta danach | 9021 | 902.1 |
  | achte Beta danach | 9028 | 902.8 |
  | nächstes Release | 903 | 903 |

  Nach der neunten Beta wird einfach weitergezählt (9029, 9030 = 903.0). Verglichen wird, nachdem
  dreistellige Werte mit 10 multipliziert sind: 902 < 902.1 < 902.8 < 903.
- Braucht ein einzelnes Merkmal mehr als die Grundkombination, steht das beim Merkmal.
- Die Suite vergleicht mit den gelesenen Versionen und warnt bei Abweichung. Beim BMS zählt jedes
  vorhandene Pack.
- Fehlt der Eintrag zu einem Build, weist die Suite nur darauf hin und sperrt nichts.

**Einreichen:** Wer einen Build in das Repository einträgt, bestätigt im Pull Request, dass genau
diese Zusammenstellung ausgiebig auf echter Hardware des angegebenen Modells getestet wurde. Ohne
die Bestätigung wird der Eintrag nicht angenommen.

Mit dem Eintrag kommt außerdem:

- **Pflicht:** ein Register-Auszug vom echten Gerät mit dem Erkennungsblock (20900–20915) und den
  Versionen aus der Tabelle oben. Er darf keine Seriennummern, MAC- oder IP-Adressen und keine
  WLAN-Daten enthalten.
- **Freiwillig:** ein Log aus MarsEmu.

## 6. Merkmals-Bits

Ein gesetztes Bit heißt: **Das Control kann es** und alle Register der Zeile sind vorhanden. Ob die
übrigen Teile dazu passen, prüft die Suite nach Abschnitt 5. Die Bits stehen beim Bau fest.
Bit 0 ist das niederwertigste Bit in Register 20909.

| Bit | Merkmal | Register | Zusätzlich nötig (sphings79) |
|---|---|---|---|
| 0 | Uhr lesen und stellen (Ortszeit) | 48000/48001 | |
| 1 | Entladetiefe | 48002 | |
| 2 | Freigabe-Abstand der Entladesperre | 48016 | |
| 3 | Überschusseinspeisung | 48003 | |
| 4 | Leistungsklasse | 48004 | |
| 5 | LED an/aus und Helligkeit | 48005, 48009 | |
| 6 | Bluetooth-Sichtbarkeit | 48006 | |
| 7 | BMS-Zwangsladeflag (nur lesen) | 48007 | |
| 8 | Maximale PV-Leistung | 48008 | |
| 9 | Eigenverbrauch-Offset | 48010 | |
| 10 | CT-Profil | 48012 | |
| 11 | Kapazitätsfaktor | 48013 | |
| 12 | Parallelbetrieb | 48015 | |
| 13 | Kalibrierungsladung | 48017, 48018 | Custom-BMS |
| 14 | Haltephase der Kalibrierung | 48019 | Custom-BMS |
| 15 | Packauswahl für die Kalibrierung | 48024 | Custom-BMS |
| 16 | Ladegrenze je Pack, Zeit seit letzter Vollladung | 48020, 48021, 20046–20059 | |
| 17 | Netzunabhängige Ladequelle samt Ladeleistung | 48022, 48023 | |
| 18 | Balancing bei leerem Pack | 48025 | BMS ab 702.5 |
| 19 | Diagnoseblock | 20000–20044 | |
| 20 | Balancing-Maske je Pack | 20045 | BMS ab 702.1 |
| 21 | Zeitpläne bleiben nach Neustart erhalten | 43100–43129 | |
| 22 | Spiegelblock | 20100–20167, 20200–20418, 20600–20671 | |
| 23 | RS485-Modus bleibt nach Neustart erhalten | 42000 | |
| 24 | Cloud-frei: keine Verbindung zur Hersteller-Cloud, kein MQTT; Bluetooth bleibt | – | |
| 25 | Zwischenstufe 95 % beim Laden | 48026 | BMS ab 703 |
| 26 | Eigenverbrauch-Offset im ganzen int16-Bereich | 48010 | zusammen mit Bit 9 |
| 27 | Zielvorgabe am Zähler, Peak Shaving | 48500–48502 | |
| 28 | Feste Shelly-IP, IP des Zählers | 48503–48506 | |
| 29 | Zählertyp | 48507 | |
| 30 | CT-Kennung | 48508–48513 | |
| 31 | Zählersuche | 48520–48593 | |
| 32–63 | frei, Vergabe über das Repository | | |

Venus-D-Control 9028 setzt die Bits 0–23: 20906–20909 = `0x0000 0x0000 0x00FF 0xFFFF`.

Venus-D-Control 9028 ist cloudfrei, meldet Bit 24 aber noch nicht selbst; die Suite ergänzt es aus der
Projektliste (`extra_features`). Spätere Builds müssen es selbst setzen.

Datentypen, Wertebereiche und Bedeutung je Register gelten wie in
[modbus-registers.md](modbus-registers.md) bzw. der Registerkarte der Venus-D-Firmware.

### Zähler und Peak Shaving (48500–48599)

| Register | Inhalt | Speicher |
|---|---|---|
| 48500 | Zielvorgabe: 0 = Aus (0 W), 1 = Offset (48010, Standard), 2 = Peak Shaving | EEPROM |
| 48501, 48502 | Lade- und Entladeschwelle, int16 W am Zähler (+ Bezug, - Einspeisung) | EEPROM |
| 48503, 48504 | feste IP des Shelly (192.168.1.20 = `0xC0A8 0x0114`), 0.0.0.0 = suchen; erst 48504, dann 48503 schreiben | EEPROM |
| 48505, 48506 | IP des Zählers, der zuletzt geantwortet hat (nur lesen, 0 = keiner) | – |
| 48507 | Zählertyp wie in 20006; 2, 7 und 12 werden mit Exception 3 abgelehnt | EEPROM |
| 48508–48513 | CT-Kennung, 12 Zeichen, 2 je Register (erstes im High-Byte); übernommen beim Schreiben von 48513, sechs Nullen = löschen | EEPROM |
| 48520 | Zählersuche: 1 starten, 0 abbrechen; lesen 0 aus, 1 läuft, 2 fertig | RAM |
| 48521, 48522 | abgefragte Adressen (0–254), Treffer (0–8), nur lesen | – |
| 48523 | Treffer n übernehmen | |
| 48530 + 8·k | Treffer k (0–7): 2 Register IP, 6 Register Kennung | – |

Während einer Kalibrierung sind die Register nur lesbar (Exception 6). Während einer Zählersuche
wird 48523 mit Exception 6 abgelehnt. Liegt 48501 über 48502, gilt für beide Richtungen 48502.

## 7. Verhalten (Muss)

- **Jedes nicht belegte Register** in 20000–21123 und 48000–48999 antwortet mit Exception 2, nie mit
  0 oder Zufallswerten, auch in den Lücken des Spiegelblocks. Wie Stock auf andere Adressen antwortet,
  bleibt unverändert.
- **Exception 2:** Register gibt es nicht oder ist nur lesbar.
- **Exception 3:** Wert außerhalb des Bereichs. Die Firmware prüft selbst; die Prüfung in der Suite
  ist nur Komfort.
- **Exception 6:** Gerätezustand verbietet das Schreiben gerade (z. B. während der Kalibrierung).
- **Ausschalten sicherheitsrelevanter Funktionen** sperrt die Firmware selbst, nicht nur die
  Oberfläche.
- **32-Bit-Werte:** höchstes Wort zuerst.
- **Länge in Fehlerantworten (Modbus TCP):** Das MBAP-Längenfeld jeder Exception-Antwort stimmt
  (3). Stock meldet 4.
- **Lange Leseanfragen:** FC03 beantwortet bis zu 125 Register je Anfrage, darüber Exception 3.
  Venus-D-Stock hängt bei 123–125 Registern über Modbus TCP. Die Suite liest unabhängig davon
  höchstens 122 Register, weil sie auch mit Stock-Firmware läuft.

## 8. EEPROM (Muss)

- Nur schreiben, wenn sich der Wert ändert.
- Eigene Zellen mit Prüfwert ablegen; ungültiger Inhalt ergibt den Stock-Standard.
- Belegte Adressen je Projekt und Modell dokumentieren.
- Je Register angeben, ob der Wert im EEPROM oder im RAM liegt, bei Bedarf ab welchem Build, in
  `<modell>_builds.yaml` im Projektordner (Abschnitt 9). Die Suite kennzeichnet nur, was dort steht.
- Zyklisch beschriebene Sollwerte gehören ins RAM.

## 9. Stand in der Suite

**Freigabe.** Register der Custom-Firmware werden nur gelesen und geschrieben, wenn alles zutrifft:

- Der Erkennungsblock ist vorhanden, seine Version der Vorgabe ist bekannt.
- Das Projekt aus 20902 hat einen Ordner in der Integration.
- Das Modell in 20904 entspricht dem eingerichteten Gerät und steht in der `project.yaml`.

Ohne Block, auch bei Version 9xx in 30200, bleibt alles gesperrt. Eine ausbleibende Antwort gilt
nicht als „kein Block“; die Suite fragt später erneut. Vor jedem Schreiben wird neu geprüft.
Freigegeben ist außerdem nur, wessen Merkmals-Bit gesetzt ist. 30200 wird nur angezeigt.

**Erkennung.** Eine Einstellung dafür gibt es nicht: Bei Modellen, für die ein Projekt Dateien hat,
liest die Suite den Block selbst. Beim ersten freigegebenen Projekt lädt sie den Eintrag neu und
legt die Entitäten an.

**Ablage** unter `custom_components/marstek_modbus_suite/registers/custom_fw/`:

| Ordner | Inhalt |
|---|---|
| `shared/` | gemeinsame Register (`d.yaml`, je mit `feature:`), Spiegelblock (`d_mirror.yaml`), `translations/` |
| `<id>_<name>/` | `project.yaml`; `<modell>_builds.yaml`; eigene Register (`d.yaml`, `a.yaml`, `e_v3.yaml`) und `translations/`, falls vorhanden |

- **`<modell>_builds.yaml`** (`d_builds.yaml`, `a_builds.yaml`, `e_v3_builds.yaml`) sagt je
  Entität, was für die Builds dieses Projekts gilt, auch für Stock-Entitäten:

  ```yaml
  custom_fw_led: {storage: ram}
  schedule_1_days: {storage: ram, eeprom_from_build: 9025}
  custom_fw_charge_limit: {storage: eeprom, min_build: 9024, min_bms: 7024, min_bms_release: 703}
  ```

  `storage` ist das Speicherziel, ab `eeprom_from_build` gilt EEPROM, `min_build` ist der erste
  Build mit dem Register. Verglichen wird die Build-Nummer aus 20903, dreistellig mal 10.
  `min_bms` wird weiter gegen die BMS-Versionsregister geprüft. **Was nicht dort steht, wird nicht
  gekennzeichnet**, auch nicht bei Stock-Registern. Eigene Register tragen dieselben Angaben direkt
  in ihrer Definition.
- **Spiegelblock:** Wer Bit 22 setzt, muss genau den Aufbau aus `shared/d_mirror.yaml` liefern.
- **Eigene Register** stehen in den Abschnitten `CUSTOM_FW_*_DEFINITIONS`, `feature:` ist freiwillig.
- **Namen:** gemeinsame Funktionen `custom_fw_<name>`, eigene `custom_fw_<projekt-id>_<name>`. Die
  Namen von Projekt 1 bleiben wie sie sind.
- **Übersetzungen** (`de`, `en`, `nl`, `uk`) pflegt jeder Ordner selbst;
  `python3 scripts/build_translations.py` übernimmt sie in die Kataloge.
- Liefert ein Projekt ein weiteres Modell, kommt es zusätzlich in `CUSTOM_FW_DEVICE_VERSIONS`
  (`const.py`).

Eigene Register erscheinen als Entitäten; im Panel haben sie noch keinen Platz.

## 10. Abweichungen der Venus-D-Firmware 9028

- 48000 per FC06 liefert Exception 3 statt 2.
- Eine Anfrage, die eine nicht belegte Adresse enthält, scheitert als Ganzes mit Exception 2.
- Ohne eigenes Bit, nur dokumentiert: Entladestopp nach höchstem Pack-SoC, Schreibsperre während der
  Kalibrierung (gehört zu Bit 13), Korrektur der Register 32101–32103.

## 11. Offen

1. Die Bereiche sind in den Registerkarten der Suite für D, A, E v3 und E v1/v2 unbelegt. An der
   Firmware von A und E ist das nicht geprüft.
2. Wertebereiche unterscheiden sich je Modell (z. B. 1500 W beim Venus A). Vorschlag: Die Suite führt
   sie je Modell; alternativ meldet die Firmware sie in einem weiteren Block.
