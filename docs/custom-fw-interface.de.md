# Modbus-Schnittstelle für Custom-Firmware (Version 1)

[English](custom-fw-interface.md) · [Liste der Custom-Firmware](custom-firmware.de.md)

Stand 30.12.2026. Erste Umsetzung: Venus-D-Control 9028.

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

### Anforderungen je Bit

Wer ein Bit setzt, muss die Register darunter so bedienen. **Neustart** sagt, was nach einem Neustart gilt: *bleibt* = der Wert wird dauerhaft gespeichert, *Standard* = er ist weg. Alles mit „Venus D“ beschreibt die Werte dieses Modells; Leistungsbereiche anderer Modelle siehe Abschnitt 11. Abschnitt 7 gilt zusätzlich.

#### Bit 0: Uhr

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48000–48001 | Sekunden seit 1970-01-01 in **Ortszeit**, höchstes Wort zuerst | uint32 | – |

- Stellen mit beiden Registern in einer Anfrage (FC16).

#### Bit 1: Entladetiefe

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48002 | 30–95 %; 0 schreiben = Standard der Firmware | uint16 | bleibt |

- Die Entladung endet bei 100 minus diesem Wert. Die Suite rechnet damit die nutzbare Energie und zeigt ihn auch als „Minimaler SoC“.

#### Bit 2: Freigabe-Abstand der Entladesperre

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48016 | 2–20 Prozentpunkte über der Entladegrenze; 5 = Stock | uint16 | bleibt |

#### Bit 3: Überschusseinspeisung

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48003 | 0 = aus, 1 = wie Stock, 2 = Haus → Akku → Netz | uint16 | bleibt |

- Bei 2 versorgt PV zuerst das Haus, lädt dann den Akku, der Rest geht ins Netz.

#### Bit 4: Leistungsklasse

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48004 | 800, 2200 oder 2500 (W) | uint16 | bleibt |

- Nebenwirkung wie bei Stock: Ein Wechsel auf 800 begrenzt alle Zeitplan-Slots dauerhaft. Die maximale Entladeleistung ändert sich mit.

#### Bit 5: LED

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48005 | 0 = aus, 1 = an | uint16 | Standard |
| 48009 | Helligkeit 0–7: 1 = am dunkelsten, 7 = hell, 0 = ebenfalls ganz hell (die Suite bietet nur 1–7 an) | uint16 | bleibt |

#### Bit 6: Bluetooth-Sichtbarkeit

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48006 | 0 = aus, 1 = an | uint16 | bleibt |

- Aus bleibt aus. Ist Bluetooth der einzige Weg zum drahtlosen Flashen, muss die Firmware das in ihrer Beschreibung sagen.

#### Bit 7: BMS-Zwangsladeflag

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48007 | Bit 0 Zwangsladung angefordert, Bit 1 Packdaten noch nicht bereit, Bit 2 Kalibrierungsladung | uint16 | – |

#### Bit 8: Maximale PV-Leistung

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48008 | Grenze für alle PV-Eingänge zusammen in W; die Suite schreibt 100–2800 | uint16 | bleibt |

- Die Grenze 2800 W ist die der Suite: Betrieb darüber ist ungetestet (Brandgefahr möglich).

#### Bit 9, 26: Eigenverbrauch-Offset

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48010 | Offset in W | int16 | bleibt |

- Nur Bit 9: erlaubt ist der Bereich zwischen eingestellter Entlade- (negativ) und Ladeleistung (positiv), außerhalb Exception 3.
- Mit Bit 26 zusätzlich: der ganze int16-Bereich wird angenommen.

#### Bit 10: CT-Profil

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48012 | 0–2 (ohne Namen) | uint16 | bleibt |

#### Bit 11: Kapazitätsfaktor

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48013 | 30–100 % | uint16 | bleibt |

#### Bit 12: Parallelbetrieb

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48015 | 0 = aus, 1 = bereit, 2 = an | uint16 | bleibt |

- Die Marstek-App schaltet nur aus „bereit“ heraus um; wer diese Prüfung nicht hat, nimmt jeden der drei Werte an.

#### Bit 13: Kalibrierungsladung

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48017 | schreiben 1 = starten, 0 = stoppen; lesen Status: 0 inaktiv, 1 läuft, 2 fertig, 3 gestoppt, 4 Zeitüberschreitung Pack, 5 kein Strom, 6 nie voll, 7 Packs geändert, 8 Modus geändert, 9 Gerätefehler, 10 Netz weg | uint16 | Standard |
| 48018 | Ladeleistung 800–2500 W | uint16 | bleibt |

- Jedes Pack wird nacheinander auf 100 % geladen. Ein Neustart beendet den Lauf.
- Während Status 1 (oder 11) **soll** die Firmware andere Schreibzugriffe mit Exception 6 ablehnen; 48017–48019 bleiben dabei schreibbar.

#### Bit 14: Haltephase der Kalibrierung

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48019 | Leistung am Akku: 0 = aus (Standard) oder 50–200 W; 1–49 ergibt Exception 3 | uint16 | bleibt |

- 48017 meldet zusätzlich 11 = Haltephase und 12 = fertig, ein Pack nach 60 min Haltephase beendet.

#### Bit 15: Packauswahl

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48024 | Packs des nächsten Laufs als Maske (Bit 0 = Pack 1), 0 = alle | uint16 | Standard |

- Nach dem Lauf und nach Neustart wieder 0. Während eines Laufs abgelehnt.
- Nennt die Maske ein fehlendes Pack, wird der Start mit Exception 3 abgelehnt.

#### Bit 16: Ladegrenze je Pack

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48020 | 50–100 %, 100 = aus | uint16 | bleibt |
| 48021 | 2–20 Punkte unter der Grenze, ab denen wieder geladen wird | uint16 | bleibt |
| 20046–20052 | Tage seit der letzten Vollladung, Pack 1–7 | uint16 | – |
| 20053–20059 | BMS-Ladezyklen seit der letzten Vollladung, Pack 1–7 | uint16 | – |

- 65535 = unbekannt (Tage auch, solange die Uhr nicht gestellt ist).

#### Bit 17: Netzunabhängige Ladequelle

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48022 | 0 = aus, 1 = an | uint16 | bleibt |
| 48023 | Ladeleistung 0–2500 W | uint16 | Standard |

- Solange 48022 an ist, geht nichts in den Netzstecker; Laden und Ersatzstrom-Steckdose bleiben wie sie sind.
- **Ein- und Ausschalten lehnt die Firmware mit Exception 6 ab, solange sie ein Netz misst.** Den bereits eingestellten Wert nimmt sie immer an.
- Venus D: geändert wird nur unter 50 V und unter 10 Hz am Stecker, mit Verbindung zum Wechselrichter und frühestens 30 s nach dem Start.
- Ist 48023 größer 0, wird mit dieser Leistung geladen, egal was der Arbeitsmodus verlangt; 0 = nur Entladesperre.
- Solange 48022 an ist: 42020 und ein Kalibrierungsstart ergeben Exception 6.

#### Bit 18: Balancing bei leerem Pack

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48025 | 0 = aus (Standard), 1 = an | uint16 | bleibt |

- Ein leer ruhendes Pack zieht seine höheren Zellen herunter. Während einer Kalibrierung abgelehnt.

#### Bit 19: Diagnoseblock (nur lesen)

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 20000 | Fehlerbits: 0 BMS, 1 MPPT, 2 Micro ohne Verbindung, 3 BMS-Versionen verschieden, 8 EEPROM, 9 Flash, 10 externes RAM, 11 Netzwerkchip | uint32 | – |
| 20002 | Ursache des letzten Neustarts: 0 Watchdog, 1 Window-Watchdog, 2 Software, 3 Einschalten, 4 Reset-Pin, 5 Aufwachen, 6 unbekannt | uint32 | – |
| 20004, 20005 | Zählerdaten gültig / aktuell (0/1) | uint16 | – |
| 20006 | Zählertyp: 0 keiner, 1 Shelly 3EM, 2 P1, 3 CT HME-4, 4 CT HME-3, 5 Shelly EM1 2222, 6 Shelly EM1 2223, 7 EcoTracker, 8 SMR-0, 9 SMR-1, 10 SMR-2, 11 TPM-2, 12 StormOne | uint16 | – |
| 20007 | Überschusseinspeisung aktiv (0/1) | uint16 | – |
| 20008 | PV-Eingänge als Maske, Bit 0 = PV1 | uint16 | – |
| 20009 | MPPT-Betriebsmodus (Rohwert) | uint16 | – |
| 20010, 20011 | EPS-Reserve eingeschaltet / Entladesperre aktiv (0/1) | uint16 | – |
| 20012, 20014, 20016 | CT-Leistung Phase 1–3 in W | int32 | – |
| 20018, 20020, 20022 | Netzbezug Tag, Monat, gesamt, 0,001 kWh | uint32 | – |
| 20024, 20026, 20028 | Einspeisung Tag, Monat, gesamt, 0,001 kWh | uint32 | – |
| 20030, 20032 | PV-Ertrag Tag, Monat, 0,01 kWh | uint32 | – |
| 20034–20036 | MPPT-Fehler, -Warnung, aktiver Kanal | uint16 | – |
| 20037, 20039 | Controller-Fehlercodes 1 und 2 | uint32 | – |
| 20041 | Pack 1, Stufe 2: 0 Zell-Unter-, 1 Zell-Überspannung, 2 Lade-, 3 Entladeüberstrom, 4 Lade-Unter-, 5 Lade-Über-, 6 Entlade-Unter-, 7 Entlade-Übertemperatur, 8 MOSFET-Übertemperatur, 9 Relais/Treiber/Vorladung | uint16 | – |
| 20042 | Pack 1: 9 Temperatursensor, 11 Zellspannungsmessung, 12 MOSFET-Übertemperatur, 14 BMS-Versionen verschieden, 15 Pack offline | uint16 | – |
| 20043 | ausgeführter Arbeitsmodus: 0 Eigenverbrauch, 1 manuell, 3 passiv, 5 AI, 10 RS485 | uint16 | – |
| 20044 | Fernsteuer-Modus (nur bei RS485): 0 Standby, 1 Laden, 2 Entladen, 3 Ziel-SoC | uint16 | – |

#### Bit 20: Balancing-Maske

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 20045 | Bit 0 = Pack 1 … Bit 6 = Pack 7 balanciert gerade | uint16 | – |

- Schreiben ergibt Exception 2. 0 auch dann, wenn seit 5 s kein BMS-Frame kam.

#### Bit 21: Zeitpläne bleiben erhalten

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 43100–43129 | Stock-Register, Bedeutung wie Stock | – | bleibt |

- Per Modbus geschriebene Zeitpläne sind nach einem Neustart noch da (Stock: nur die aus der App).

#### Bit 22: Spiegelblock

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 20100–20671 | Kopien der gelesenen Register | – | – |

- Aufbau exakt wie in `registers/custom_fw/shared/d_mirror.yaml`; das Schreiben bleibt bei den Originalregistern.

#### Bit 23: RS485-Modus bleibt erhalten

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 42000 | Stock-Register, Werte wie Stock | uint16 | bleibt |

#### Bit 24: Cloud-frei

- Keine Verbindung zur Hersteller-Cloud, kein MQTT; Bluetooth bleibt.
- Folge in der Venus-D-Firmware: Die HTTP-Zähler P1, EcoTracker und StormOne gehen nicht.

#### Bit 25: Zwischenstufe 95 %

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48026 | 0 = aus, 1 = an | uint16 | Standard |

- Erst laden alle Packs bis 95 %, dann bis 100 % oder zur Ladegrenze. Während einer Kalibrierung abgelehnt.

#### Bit 27: Zielvorgabe am Zähler, Peak Shaving

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48500 | 0 = aus (0 W), 1 = Offset (48010, Standard), 2 = Peak Shaving | uint16 | bleibt |
| 48501, 48502 | Lade- und Entladeschwelle in W am Zähler (+ Bezug, - Einspeisung) | int16 | bleibt |

- Liegt 48501 über 48502, gilt für beide Richtungen 48502. Leistungs- und Entladegrenzen bleiben wirksam.
- Während einer Kalibrierung nur lesbar (gilt für 48500–48523).

#### Bit 28: Shelly-IP und IP des Zählers

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48503, 48504 | feste IP des Shelly (192.168.1.20 = `0xC0A8 0x0114`), 0.0.0.0 = suchen | 2 × uint16 | bleibt |
| 48505, 48506 | IP des Zählers, der zuletzt geantwortet hat, 0 = keiner | 2 × uint16 | – |

- Die Suite schreibt per FC06 erst 48504, dann 48503.

#### Bit 29: Zählertyp

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48507 | Werte wie 20006 | uint16 | bleibt |

- Ein Typ, den die Firmware nicht bedienen kann, ergibt Exception 3 (Venus D: 2, 7, 12).
- SMR-2 (10) hat eine eigene Regelung: Offset und Peak Shaving wirken nicht.

#### Bit 30: CT-Kennung

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48508–48513 | 12 Zeichen (0–9, a–z, A–Z), 2 je Register, erstes im High-Byte | 6 × uint16 | bleibt |

- Sechs FC06 der Reihe nach, übernommen beim Schreiben von 48513. Sechs Nullen = löschen. Gelesen kommen nur Kennung oder Nullen.

#### Bit 31: Zählersuche

| Register | Inhalt | Typ | Neustart |
|---|---|---|---|
| 48520 | schreiben 1 = starten, 0 = abbrechen; lesen 0 aus, 1 läuft, 2 fertig | uint16 | Standard |
| 48521, 48522 | abgefragte Adressen 0–254, Treffer 0–8 | uint16 | – |
| 48523 | Treffer n übernehmen | uint16 | – |
| 48530 + 8·k | Treffer k (0–7): 2 Register IP, 6 Register Kennung; bis 64 Register in einer Anfrage | 8 × uint16 | – |

- Gesucht wird nur der eingestellte Typ im eigenen /24. Währenddessen darf der Regler ohne Zählerwerte sein.
- Start ohne suchbaren Zählertyp ergibt Exception 6; 48523 während der Suche ebenso.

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
