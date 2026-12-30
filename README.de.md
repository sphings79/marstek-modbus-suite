<div align="center">

<img src="assets/banner.svg" alt="Marstek Modbus Suite — Home-Assistant-Integration für Marstek-Venus-Speicher über lokales Modbus TCP" width="100%">

# Marstek Modbus Suite

### Dein Marstek Venus, ausgelesen und gesteuert über lokales Modbus TCP — mit eigenem Dashboard.

[![Release](https://img.shields.io/github/v/release/sphings79/marstek-modbus-suite?include_prereleases&style=for-the-badge&color=2ae6dc&labelColor=0b131d)](https://github.com/sphings79/marstek-modbus-suite/releases)
[![Marketplace](https://img.shields.io/badge/Marketplace-2ae6dc?style=for-the-badge&labelColor=0b131d)](https://my.home-assistant.io/redirect/marketplace_browse/)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2025.9%2B-2ae6dc?style=for-the-badge&labelColor=0b131d)](https://www.home-assistant.io/)
[![Lizenz](https://img.shields.io/github/license/sphings79/marstek-modbus-suite?style=for-the-badge&color=2ae6dc&labelColor=0b131d)](LICENSE)

[![Öffne deine Home-Assistant-Instanz und zeige dieses Repository im Marketplace an.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=sphings79&repository=marstek-modbus-suite&category=integration)

**Kein Marstek-Konto · Keine Cloud · Kein MQTT-Broker · Kein YAML**

🇩🇪 Deutsch · 🇬🇧 English · 🇳🇱 Nederlands · 🇺🇦 Українська — [English version of this page](README.md)

</div>

<div align="center">

|  |  |  |
|:--|:--|:--|
| 🔌 **Nur lokal** | ein TCP-Socket, nichts verlässt das Haus | |
| 📊 **Eigenes Panel** | sieben Reiter, keine Custom Cards nötig | |
| 🎛️ **Steuern & Auslesen** | Leistung, Grenzwerte, Modi, sechs Zeitpläne | |
| 🔬 **Je Pack, je Zelle** | 112 Zellspannungen auf einer gemeinsamen Achse | |
| 🎨 **Sieben Farbschemata** | hell und dunkel, deine Wahl | |
| 🌍 **Vier Sprachen** | und es folgt Home Assistant | |

</div>

---

## Das Panel

Die Integration bringt ihre eigene Seite mit. Sie erscheint in der Seitenleiste, sobald ein
Speicher eingerichtet ist, und braucht keine installierten Custom Cards — jedes Element darin
gehört zur Integration.

Unter **Optionen → Seitenleisten-Panel** legst du fest, wer den Eintrag in der Seitenleiste sieht:
alle (Vorgabe), nur Administratoren oder niemand. Die Einstellung gilt für alle Speicher. Sie
betrifft nur das Panel; die Entitäten bleiben für jeden Benutzer bedienbar.

### Übersicht

<div align="center">
<img src="assets/ui-overview.svg" alt="Übersicht: Ladezustand als Doppelring, elektrische Messwerte, Reserve und Lebensdauer sowie sechs Kacheln für Tagesenergie, Zelldelta, Temperatur, MPPT und Wirkungsgrad" width="100%">
</div>

Der äußere Ring ist die Meldung des BMS, der innere das, was oberhalb der Entladegrenze nutzbar
ist — der Abstand zwischen beiden **ist** die Reserve, gezeigt statt beschrieben.

Zwei der vier Felder darunter folgen der Flussrichtung: beim Laden steht dort, was noch hineinpasst
und wie lange es bis voll dauert, beim Entladen, was noch herauskommt und wie lange bis leer. Immer
nur eine der beiden Laufzeiten zählt, und ein fester Platz zeigte die Hälfte der Zeit einen
stehenden Countdown.

### Zellen

<div align="center">
<img src="assets/ui-cells.svg" alt="Zellen: Zellspannungsbereich jedes Packs auf einer gemeinsamen Achse, wobei Pack 3 sichtbar breiter ist als die anderen" width="100%">
</div>

Der Zellbereich jedes Packs auf **einer gemeinsamen Achse**. Der Speicher meldet ein Delta je Pack,
aber nie eines über den ganzen Stapel — ein Pack, das in sich auseinanderläuft, ist in den Zahlen
eine unter vielen und hier sofort erkennbar. Es ist der Balken, der breit geworden ist.

Die Spreizung **über** den Stapel steht bewusst ohne Bewertung da: Das Gerät arbeitet ein Pack nach
dem anderen, also stehen die Packs auf verschiedenen Niveaus und ihre Zellen folgen. Das sagt nichts
über die Zellgesundheit. Das Delta **innerhalb** eines Packs schon.

### Packs

<div align="center">
<img src="assets/ui-packs.svg" alt="Packs: Ladezustand je Pack als Säulen mit kWh-Angabe, Entladegrenze und Notstromgrenze eingezeichnet, das arbeitende Pack markiert" width="100%">
</div>

Ladezustand je Pack auf gemeinsamer Skala, mit zwei eingezeichneten Linien: der Entladegrenze und
darunter der Grenze, die die **Notstromsteckdose** bei einem Ausfall erreicht. Das in Akzentfarbe
markierte Pack ist das, das gerade Strom führt — das Gerät arbeitet eines nach dem anderen.

### Steuerung

<div align="center">
<img src="assets/ui-control.svg" alt="Steuerung: Lade- und Entladeleistung, Grenzwerte, Benutzer- und erzwungener Modus, Notstrom- und RS485-Schalter sowie die sechs Zeitpläne mit Zeiten, Leistung und Tagen" width="100%">
</div>

Lade- und Entladeleistung, die Grenzwerte, Benutzer- und erzwungener Modus, die Schalter für
Notstrom und RS485 — und alle sechs Zeitpläne mit Zeiten, Leistung, beliebigen Wochentagen und An/Aus.

Jeder Regler liest seine Grenzen aus der Entität, statt sie fest zu verdrahten. Derselbe Editor ist
damit auf einem **1450-W**-Venus-A genauso richtig wie auf einem **2500-W**-Venus-D. Zeiten werden
zwischen dem HHMM der Register und einem Uhrzeitfeld umgerechnet.

So führt das Gerät die Zeitpläne aus, laut Control-Firmware 150 auf A, D und E3:

- Ein Zeitplan läuft, solange Start ≤ jetzt < Ende an einem seiner Tage gilt. Die End-Minute gehört
  nicht mehr dazu, und ein Fenster über Mitternacht läuft nie — dafür zwei Zeitpläne nehmen.
- Positive Leistung entlädt, negative lädt. **−1 W** ist ein Sonderwert: Der Speicher regelt in
  diesem Fenster auf Eigenverbrauch.
- Es läuft nur der erste passende Zeitplan. Die Integration lehnt es deshalb ab, Zeitpläne zu
  aktivieren, die sich an einem gemeinsamen Tag überschneiden — egal ob aus dem Panel, per Dienst oder
  aus einer Automation. Inaktive Zeitpläne lassen sich frei vorbereiten.
- Das Gerät schaltet einen Zeitplan aus, sobald Tage, Start oder Ende geschrieben werden. Die
  Integration schaltet ihn danach wieder ein, ein aktiver Zeitplan bleibt beim Bearbeiten also aktiv.
- Die Firmware speichert Zeitpläne nur ins EEPROM, wenn sie aus der App kommen, nicht per Modbus.
  Hier gesetzte Zeitpläne können nach einem Neustart des Speichers also weg sein. Das ist aus der
  Firmware gelesen und noch nicht getestet.

> [!NOTE]
> Was den Speicher von außen regelt — eine Nulleinspeisungs-Automation, ein Energiemanager —
> schreibt dieselben Register und gewinnt innerhalb von Sekunden. Passiert das direkt nach einer
> Eingabe, sagt der Reiter das, statt kaputt auszusehen.

### System und Wartung

Der Reiter System zeigt Modell, Firmware, Verbindung und die Störungsregister. Sein Banner nennt die
Ursache eines gesetzten Störungsworts im Klartext, nicht nur das Register; die BMS-Fehlersperre (und
der BMS-Werksmodus, wenn du diese Entität aktiviert hast) erscheint als Warnung, und das Warten der
Venus E v3 auf die Netzfreigabe als Hinweis, nicht als Störung.

Ganz unten sitzt, standardmäßig eingeklappt, ein als Gefahrenzone gestalteter **Wartungsbereich**.
Er listet jede Befehlstaste des Speichers, die du aktiviert hast (Werksreset, Pack-Codierung,
LED-Test und die Servicetests). Ein Befehl mit der zweistufigen Bestätigung der Integration zeigt
zuerst die Warnung mit einem Countdown und wird nur gesendet, wenn du innerhalb des Zeitfensters
bestätigst.

### Einstellungen

<div align="center">
<img src="assets/ui-settings.svg" alt="Einstellungen: sieben Farbschemata als Kacheln in ihren eigenen Farben, Hell/Dunkel-Wahl, Nachkommastellen, Regler für Skalierung und Inhaltsbreite, Startreiter und Auswahl der sichtbaren Reiter" width="100%">
</div>

Sieben Farbschemata, jedes mit eigener heller und dunkler Fassung — darunter eines, das die Farben
deines Home-Assistant-Themes übernimmt. Dazu Hell/Dunkel-Vorgabe, Startreiter, Ausblenden einzelner
Reiter, eine zusätzliche Nachkommastelle und zwei Regler dafür, wie groß das Panel zeichnet und wie
breit es läuft.

Alles davon außer den beiden Reglern liegt in Home Assistant unter deinem eigenen Benutzer — das
Panel sieht auf dem Handy also aus wie am Schreibtisch, und wer neben dir sitzt, behält seine
eigenen Einstellungen. Skalierung und Breite bleiben in dem Browser, in dem du sie gesetzt hast; ein
Handy und ein 4K-Monitor wollen verschiedene Werte. Aus demselben Grund lässt der Import/Export sie
weg.

Reiter, die dein Speicher nicht füllen kann, stehen ausgegraut mit Begründung in der Liste — so
bleibt ein selbst ausgeblendeter Reiter von einem unterscheidbar, den es nie gab.

Mit **zwei oder mehr Batterien** legen die Einstellungen außerdem fest, auf welcher Batterie sich das
Panel öffnet, und welche bis zu vier Batterien der Reiter **Alle Batterien** zeigt: eine
kompakte Ansicht nur zum Lesen mit einer Kachel je Batterie (Ladestand, Leistung, Zustand, PV,
Temperatur, ein Fehlerpunkt). Zwei Kacheln stehen nebeneinander, bei dreien steht die dritte darunter
über die volle Breite, vier ergeben 2×2, auf dem Handy stehen sie untereinander. Eine Kachel öffnet
die Vollansicht ihrer Batterie.

---

## Sprachen

| | Einrichtung und Optionen | Entitätsnamen | Das Panel |
|---|:---:|:---:|:---:|
| 🇩🇪 **Deutsch** | ✅ | ✅ | ✅ |
| 🇬🇧 **English** | ✅ | ✅ | ✅ |
| 🇳🇱 **Nederlands** | ✅ | ✅ | ✅ |
| 🇺🇦 **Українська** | ✅ | ✅ | ✅ |

Alle vier folgen der Sprache, auf die Home Assistant eingestellt ist — nichts zu konfigurieren. Die
Entitätsnamen kommen aus dem Übersetzungssystem von Home Assistant, und genau deshalb findet das
Panel seine Werte über das **Register** hinter einer Entität statt über ihren Namen: Gerät
umbenennen, in einen anderen Bereich verschieben, Sprache wechseln — das Panel arbeitet weiter.

Eine weitere Sprache ist ein Pull Request mit einer Datei.
`custom_components/marstek_modbus_suite/translations/` enthält die Entitätsnamen,
`frontend/src/locales/` den eigenen Text des Panels.

---

## Was dein Modell kann

Nicht jede Venus hat dieselbe Hardware. Eine Venus E hat einen fest eingebauten Speicher, der sich
nicht erweitern lässt, und keine Solareingänge; A und D nehmen bis zu sechs beziehungsweise sieben
Packs auf und haben MPPT. Das Panel blendet Reiter aus, für die ein Modell keine Daten hat, und die
Entitätsliste folgt denselben Grenzen.

### Messwerte

| | Venus A | Venus D | Venus E v1/v2 | Venus E v3 |
|---|:---:|:---:|:---:|:---:|
| Ladezustand, Leistung, Spannung, Strom | ✅ | ✅ | ✅ | ✅ |
| AC-Seite: Leistung, Spannung, Frequenz | ✅ | ✅ | ✅ | ✅ |
| Notstromausgang | ✅ | ✅ | ✅ | ✅ |
| Energiezähler: Tag, Monat, gesamt | ✅ | ✅ | ✅ | ✅ |
| Roundtrip- und Umwandlungswirkungsgrad | ✅ | ✅ | ✅ | ✅ |
| Nutzbare Energie, Energie bis voll, Laufzeit | ✅ | ✅ | ✅ | ✅ |
| **Notstromreserve** — Energie, an die nur die Notstromsteckdose kommt | ✅ | ✅ | ❌ | ❌ |
| Verbleibende Zyklen und Batteriezustand | ✅ | ✅ | ✅ | ✅ |
| Innen- und Zelltemperaturen | ✅ | ✅ | ✅ | ✅ |
| Firmware-Versionen, Netzwerkdiagnose | ✅ | ✅ | ✅ | ✅ |
| Stör- und Alarmregister | ✅ | ✅ | ✅ | ✅ |
| **Solareingänge (MPPT)** | ✅ | ✅ | ❌ | ❌ |
| **Zellspannungen je Pack** | ✅ | ✅ | ❌ | ✅¹ |
| **Ladezustand je Pack** | ✅ | ✅ | ❌ | ❌ |
| **Temperaturen und Zyklen je Pack** | ✅ | ✅ | ❌ | ✅¹ |
| **Schutzflags je Pack** | ✅ | ✅ | ❌ | ✅¹ |
| **Welches Pack gerade Strom führt** | ✅ | ✅ | ❌ | ❌ |
| Batteriepacks | bis zu 6 | bis zu 7 | 1, fest verbaut | 1, fest verbaut |

¹ Das eine fest verbaute Pack der Venus E v3. Diese Messwerte gibt es, sie sind dort aber standardmäßig
deaktiviert; in der Entitätsliste einschalten, um sie zu sehen.

### Steuerung

| | Venus A | Venus D | Venus E v1/v2 | Venus E v3 |
|---|:---:|:---:|:---:|:---:|
| Lade- und Entladeleistung | ✅ | ✅ | ✅ | ✅ |
| Leistungsgrenzen | 1450 W | 2500 W | 2500 W | 2500 W |
| Ladeziel (SoC-Obergrenze) | ✅ | ✅ | ✅ | ✅ |
| Betriebsmodus, erzwungener Modus | ✅ | ✅ | ✅ | ✅ |
| Sechs Zeitpläne mit Tagesauswahl | ✅ | ✅ | ✅ | ✅ |
| Notstrommodus | ✅ | ✅ | ✅ | ✅ |
| RS485-Steuermodus | ✅ | ✅ | ✅ | ✅ |
| Gerät neu starten | ✅ | ✅ | ✅ | ✅ |
| Netzstandard | ❌ | ❌ | ✅ | ❌ |

Alles in dieser Tabelle lässt sich sowohl im Reiter **Steuerung** als auch in der Entitätsliste
ändern.

### Wartung und Dienste

| | Venus A | Venus D | Venus E v1/v2 | Venus E v3 |
|---|:---:|:---:|:---:|:---:|
| Werksreset (mit Bestätigungsschritt) | ✅ | ✅ | ✅ | ✅ |
| LED-Test, EEPROM-Test des Wechselrichters | ✅ | ✅ | ❌ | ✅ |

Der Wartungsbereich im Reiter **System** listet die Befehle, die dein Speicher hat.

### Panel-Reiter

| | Venus A | Venus D | Venus E v1/v2 | Venus E v3 |
|---|:---:|:---:|:---:|:---:|
| Übersicht | ✅ | ✅ | ✅ | ✅ |
| Alle Batterien (ab zwei eingerichteten Batterien) | ✅ | ✅ | ✅ | ✅ |
| Zellen | ✅ | ✅ | ❌ | ✅¹ |
| Packs | ✅ | ✅ | ❌ | ✅¹ |
| Solar | ✅ | ✅ | ❌ | ❌ |
| Energie | ✅ | ✅ | ✅ | ✅ |
| **Steuerung** | ✅ | ✅ | ✅ | ✅ |
| System | ✅ | ✅ | ✅ | ✅ |
| **Einstellungen** (das Zahnrad) | ✅ | ✅ | ✅ | ✅ |

Ein Reiter erscheint nur, wenn der Speicher etwas hineinzustellen hat, und lässt sich in den
Einstellungen von Hand ausblenden — dort stehen die, die dein Modell nicht füllen kann, ausgegraut
mit Begründung.

¹ Das eine eingebaute Pack. Seine Werte (Zellspannungen, Pack-Temperaturen, Schutz- und Warnwörter,
MOSFET-Status, Batterieprofil) sind bei der Venus E v3 standardmäßig deaktiviert; die Reiter sagen
das und füllen sich, sobald du sie aktivierst.

> [!IMPORTANT]
> Venus **A**, **D** und **E v3** teilen eine Firmware-Basis. Venus **E v1/v2** baut auf einer
> **völlig anderen** auf — ein Registerfund aus A-/D-/E3-Firmware sagt nichts über E v1/v2, wo eine
> übereinstimmende Registernummer Zufall ist, solange sie nicht dort bestätigt wurde.

---

## Warum Modbus

Bluetooth erreicht den Speicher von einem Telefon aus, eines nach dem anderen. Die Cloud erreicht
ihn von überall, aber nur so weit, wie Marsteks App es zulässt, und nur solange deren Dienst läuft.
Modbus ist die Schnittstelle, die immer da ist, in Millisekunden antwortet und von Wechselrichtern,
SPSen und Energiemanagern gleichermaßen gelesen wird — Home Assistant sieht also **dieselben Zahlen
aus derselben Quelle** wie alles andere in deiner Anlage.

<div align="center">
<img src="assets/architecture.svg" alt="Die Integration öffnet eine Modbus-TCP-Verbindung zu einem Gateway am RS485-Port des Speichers oder direkt zum Speicher, wo dieser selbst Modbus TCP spricht" width="100%">
</div>

---

## Voraussetzungen

- Eine **Modbus-RTU-zu-TCP-Bridge** am RS485-Port des Speichers
  - oder eine **Ethernet-Verbindung** direkt zu einem Speicher, der selbst Modbus TCP spricht
- **IP-Adresse**, **Port** (meist 502) und **Unit ID** (auch Slave ID) dieser Bridge
- Home Assistant **2025.9** oder neuer
- Der Marketplace (Home Assistant 2026.11 und neuer) oder HACS (2026.10 und älter), für die bequeme Installation

### Getestete Gateways

| Gateway | Anmerkung |
|---|---|
| Elfin EW11 | WLAN auf RS485 |
| PUSR DR134 | Modbus-Gateway |
| Waveshare RS485 auf RJ45 | Ethernet-Wandler |
| M5Stack RS485 + Atom S3 Lite | RS485-Modul mit Atom S3 Lite |
| Venus A / D / E v3 über Ethernet | Kein Adapter nötig |

---

## Installation

### Marketplace (Home Assistant 2026.11 und neuer)

Home Assistant 2026.11 ersetzt HACS durch den eingebauten **Marketplace**. Wenn du Marstek Modbus Suite über HACS installiert hast, übernimmt der Marketplace es beim Update, und du musst nichts tun.

Für eine Neuinstallation öffne **Einstellungen → Marketplace**, suche nach **Marstek Modbus Suite** und installiere es, oder nutze diesen Button:

[![Öffne deine Home-Assistant-Instanz und zeige dieses Repository im Marketplace an.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=sphings79&repository=marstek-modbus-suite&category=integration)

Starte Home Assistant neu, falls eine Reparatur dich dazu auffordert. Mach danach mit der [Einrichtung](#einrichtung) weiter.

Wenn **Marstek Modbus Suite** in der Suche nicht auftaucht, füge es stattdessen als benutzerdefiniertes Repository hinzu: Füge in **Einstellungen → Marketplace** `https://github.com/sphings79/marstek-modbus-suite` hinzu (Kategorie **Integration**) und installiere es dort. Benutzerdefinierte Repositories setzen voraus, dass der Marketplace mit GitHub verbunden ist; beim ersten Mal fragt er danach.

### HACS (Home Assistant 2026.10 und älter)

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=sphings79&repository=marstek-modbus-suite&category=integration)

1. HACS öffnen, nach **Marstek Modbus Suite** suchen und herunterladen (oder den Button oben nutzen)
2. Home Assistant neu starten
3. Integration über **Einstellungen → Geräte & Dienste** hinzufügen

### Einrichtung

<div align="center">
<img src="assets/setup.de.svg" alt="Home-Assistant-Konfigurationsdialog: IP-Adresse, Port, Unit ID und Geräteversion des Marstek-Venus-Speichers" width="70%">
</div>

Trage die Adresse deines Modbus-TCP-Gateways ein, den Port (Standard 502), die Unit ID (Standard 1,
gültig 1–255) und die Geräteversion — `A`, `D`, `E v1/v2` oder `E v3`. Die Geräteversion wählt die
Registerkarte aus und muss deshalb zur tatsächlichen Hardware passen.

Im zweiten Schritt vergibst du den **Gerätenamen**, vorbelegt passend zur gewählten Geräteversion.
Der Name benennt nicht nur das Gerät, sondern steckt auch in jeder Entity-ID
(`sensor.marstek_venus_e_soc_batterie`). Er greift nur einmal: Ein späteres Umbenennen ändert den
Anzeigenamen, nicht die Entity-IDs. Zwei Speicher brauchen zwei verschiedene Namen — die
Integration weist einen bereits vergebenen zurück.

### Update von 3.x

4.0.0 hat die Domain der Integration in `marstek_modbus_suite` geändert, deshalb kann Home Assistant
nicht direkt darauf aktualisieren. Installiere zuerst 3.2.0 und folge dem
[Umstieg auf 4.0.0](docs/migration-4.0.de.md).

### Umstieg von Marstek Venus Modbus

Diese Integration ist ein Fork von
[ViperRNMC/marstek_venus_modbus](https://github.com/ViperRNMC/marstek_venus_modbus). Seit 4.0.0 hat
sie eine eigene Domain, der Config-Eintrag lässt sich also nicht übernehmen. So bleiben die
Entity-IDs erhalten:

1. Ein Backup erstellen.
2. Den alten Eintrag unter *Geräte & Dienste* löschen und das alte Repository entfernen.
3. Diese Integration installieren und beim Einrichten den Namen eintragen, den der alte Eintrag
   hatte - standardmäßig `Marstek Venus Modbus`.

Beide Integrationen verwenden dieselben Entitätsnamen, deshalb entstehen dieselben
Standard-Entity-IDs und ihr Verlauf läuft weiter. Selbst geänderte Entity-IDs, Namen und Bereiche
müssen neu gesetzt werden.

> Die Bilder in diesem README sind Illustrationen, keine Fotos einer laufenden Instanz.

---

## Entitäten

<div align="center">
<img src="assets/entities.svg" alt="Geräteseite in Home Assistant mit den Sensoren, die die Integration Marstek Modbus Suite anlegt" width="70%">
</div>

Alles landet auf einem Gerät. **Jede Entität, die das Panel liest, ist standardmäßig aktiv** — das
Panel ist damit vollständig, sobald die Integration eingerichtet ist, ohne dass du etwas von Hand
einschalten musst. Bewusst zum Einschalten sind nur die Befehlstasten des Wartungsabschnitts und
die Pack-Werte der Venus E v3. Deaktiviert bleibt, wonach keine Ansicht fragt: Register ohne geklärte Bedeutung,
Werte, die ein anderer Sensor bereits liefert, und Diagnosen für Fälle, die dich nichts angehen. Wer
die trotzdem will, aktiviert sie in der Entitätsliste.

Über die reinen Register hinaus leitet die Integration einige Werte ab, die das Gerät selbst nicht
meldet:

| Entität | Bedeutung |
|---|---|
| `usable_energy` | was oberhalb der Entladegrenze liegt |
| `energy_to_full` | was bis zur Ladeobergrenze fehlt |
| `runtime_to_empty` | Stunden bis zur Entladegrenze bei aktueller Leistung, zählt nur beim Entladen |
| `runtime_to_full` | Stunden bis zur Ladegrenze, zählt nur beim Laden. Beim A und D folgt die Rechnung der Reihenfolge, in der das BMS die Packs lädt, und den zwei Leistungsstufen über 90 %, die sie pro BMS-Firmware lernt; die Attribute `hours_to_90` und `hours_to_95` liefern die Zwischenmarken |
| `bms_charge_power_limit` | die Ladeleistung, die das BMS gerade annimmt (A und D): BMS-Spannung mal `bms_charge_current_limit` |
| `remaining_cycles`, `battery_health` | Verschleiß gegen die Zyklenangabe der Zellen |
| `backup_reserve_energy` | was unter der Grenze liegt und nur über die Notstromsteckdose erreichbar ist (A und D) |
| `stored_energy`, `round_trip_efficiency_*` | Energie im Speicher, Wirkungsgrad über drei Zeitebenen |

---

## Konfiguration

### Verbindung

Unter **Optionen → Verbindungseinstellungen**: IP-Adresse, Port und Unit ID des Gateways sowie die
**Wartezeit zwischen Nachrichten** (Standard 80 ms).

Diese Wartezeit gilt für jede Anfrage, ein höherer Wert verlängert also jeden Abfragezyklus
entsprechend: Bei 300 ms dauert ein Zyklus mit 50 Anfragen 15 Sekunden, bei 80 ms vier. Erhöhe sie
nur, wenn ein Gateway beim Standardwert Antworten verliert, und senke sie wieder, sobald die
Verbindung stabil läuft.

### Einer neuen IP-Adresse folgen

Für Router, die keine Adresse reservieren können. Bei der Einrichtung oder unter **Optionen →
Verbindungseinstellungen** den Haken **IP-Änderungen folgen (DHCP)** setzen. Die **MAC-Adresse** ist
die der LAN-Buchse des Speichers, nicht die Bluetooth-MAC; bleibt das Feld leer, wird sie aus dem
übernommen, was Home Assistant zu dieser IP gesehen hat. Ohne den Haken ändert sich nichts.

Gibt der Router dem Speicher eine neue Adresse, wird der Eintrag nur umgestellt, wenn der Speicher
unter der alten nicht mehr antwortet, die neue Adresse von keinem anderen Eintrag benutzt wird und
er dort über Modbus antwortet. Eine Benachrichtigung nennt die Änderung.

Das funktioniert nur, wenn Home Assistant den DHCP-Verkehr des Routers sieht (oder eine
Router-Integration dessen Clients meldet), in der Regel also im selben Netz. Bei anderem VLAN,
DHCP-Relay oder Container ohne Host-Netzwerk passiert nichts.

### Energiefenster

Unter **Optionen → Energiefenster**: die **Entladegrenze** in Prozent, Standard 12.

Venus A, D und E v3 geben die Entladegrenze nicht über Modbus heraus — was du in der Marstek-App
eingestellt hast, lässt sich also nicht zurücklesen und wird hier eingetragen. Die Einstellung gilt
je Speicher, zwei können sich also unterscheiden. Die obere Grenze liest die Integration aus dem
Gerät, sofern es sie meldet.

Daran messen `usable_energy`, `energy_to_full` und beide Laufzeit-Sensoren, und das Panel zeichnet
sie als Linie quer über die Pack-Säulen.

### Abfrageintervalle

| Klasse | Standard | Umfasst |
|---|---|---|
| **Hohe Priorität** | 10 s | Schnell veränderliche Werte — Leistung, Spannung, Strom, SoC, Zustände |
| **Niedrige Priorität** | 60 s | Träge Werte — Zählerstände, Diagnose, Firmware, Geräteangaben |

Benachbarte fällige Register werden nach Möglichkeit zu einem Blockzugriff zusammengefasst;
scheitert dieser, fallen die betroffenen Entitäten auf Einzelabfragen zurück. Deaktivierte
Entitäten werden übersprungen — außer ein berechneter Sensor hängt an ihnen, dann werden sie
trotzdem abgefragt.

### Einen Speicher pausieren

Ein Speicher, der über die Saison ausgeschaltet ist, antwortet nicht, und eine Integration, die
trotzdem weiterfragt, füllt das Log und hält einen Socket an ein Gerät offen, das lieber schlafen
würde. **Modbus-Abfrage des Geräts** auf der Geräteseite und im Control-Tab des Panels beendet das:

| Option | Wirkung |
|---|---|
| **Aktiv** | Normalbetrieb. |
| **Pausiert, Entitäten nicht verfügbar** | Hält die Abfrage an, schließt die Verbindung und nimmt die Messwerte mit. Reißt eine Lücke in die Historie und behauptet nichts, solange der Speicher aus ist. |
| **Pausiert, Entitäten eingefroren** | Hält die Abfrage an und schließt die Verbindung, lässt aber jede Entität auf ihrem letzten Wert stehen. Hält die Statistik lückenlos — um den Preis, dass ein Wert von vor der Pause aussieht wie ein aktueller. |

Es gibt die Einstellung einmal pro Speicher, bei jedem Modell, und sie überlebt einen Neustart —
was im Oktober pausiert wurde, ist im Januar noch pausiert. Ein pausierter Eintrag lädt ganz ohne
Verbindungsversuch und kommt deshalb auch dann sauber hoch, wenn das Gerät seit Monaten aus ist.
Während der Pause sind die Bedienelemente nicht verfügbar: ein Schreibzugriff würde die Verbindung
wieder aufbauen und das Gerät wecken.

Eingefrorene Werte überleben einen **Neustart von Home Assistant nicht** — es gibt dann nichts mehr
einzufrieren. Nach einem Neustart sieht ein eingefrorener Speicher aus wie ein nicht verfügbarer,
bis die Abfrage wieder eingeschaltet wird.

Home Assistants eigenes **Abfrage von Aktualisierungen aktivieren** in den Systemoptionen des
Eintrags funktioniert weiterhin und ist davon unabhängig. Sind beide gesetzt, gewinnt das von Home
Assistant, weil es den Zeitplan abklemmt, bevor die Integration überhaupt gefragt wird.

### Register, die nicht angeboten werden,

Einige Register der Venus D, A und E v3 werden bewusst nicht zu Entitäten oder Tasten, weil ihr Schreiben
den Ausgang stoppen, Schutzfunktionen umgehen oder Modbus dauerhaft abschalten kann.
[docs/not-offered-registers.de.md](docs/not-offered-registers.de.md) listet sie mit dem Grund je
Register.

---

### Custom-FW-Register (Venus D)

Die Entitäten für die Register der eigenen Venus-D-Control-Firmware legt die Integration selbst an,
einzuschalten ist nichts. Freigegeben werden sie vom Erkennungsblock (Register 20900–20915):
ein Projekt, das in der Integration liegt, gebaut für dein Modell. Ohne Block, also bei jedem Build
bis 9027, wird nichts freigegeben. Die Registerliste beschreibt den neuesten Build. Register ab 9021 werden nur bei einem Build gelesen und
geschrieben, der sie bedient; sonst sind ihre Entitäten nicht verfügbar. Die Tabelle zeigt, welcher Build was mitbrachte:

Ab Control-Firmware 902 (Beta 9012) liegen die gelesenen Register zusätzlich als Spiegelblock bei
20100, 20200 und 20600. Die Integration liest dann jede Polling-Gruppe in einer Anfrage; Schreiben
und die Custom-Register bleiben, wo sie sind. Das Layout steht in `registers/custom_fw/shared/d_mirror.yaml`, erzeugt
von `scripts/generate_mirror_map.py`. Nach einem Schreibvorgang, der die Leistung ändert, werden `ac_power` und `battery_power` einige Sekunden verfolgt, bis sie stabil sind, statt auf den nächsten Poll zu warten. Der Diagnose-Sensor „Lesequelle“ zeigt, ob der Spiegel oder die Originalregister gelesen werden.

| Ab Version | Register | Entitäten |
|---|---|---|
| 900 | 48000-48007 | Geräteuhr (mit Taste zum Stellen), Entladetiefe (mit Reset-Taste), Überschusseinspeisung, LED, Bluetooth-Advertising, Geräteklasse, BMS-Ladeflags |
| 9002 | 48003 = 2 | Überschusseinspeisung "Haus → Akku → Netz" |
| 9003 | 20000-20009 | Fehler- und Warnbitmaske, Zählerdaten gültig und aktuell, Zähler-Quelltyp, Überschusseinspeisung aktiv, PV-Eingänge, MPPT-Betriebsmodus |
| 9004 | 48008 | PV-Leistungsgrenze, 100-2800 W (Grenze der Suite; die Firmware nimmt bis 4000 W, oberhalb 2800 W ungetestet) |
| 9005 | 20010-20042 | EPS-Reserve eingeschaltet, Entladesperre aktiv, CT-Leistung je Phase, Energiezähler für Netzbezug, Netzeinspeisung und PV, MPPT-Fehler, -Warnung und aktiver Kanal, Controller-Fehlercodes, Fehlerwörter von Pack 1 |
| 9005 | 48009, 48010, 48012, 48013, 48015 | LED-Helligkeit (1 = dunkel, 7 = hell), Leistungsoffset im Eigenverbrauch, CT-Profil, Regelanteil, Parallelbetrieb |
| 9006 | 20043, 20044 | tatsächlicher Arbeitsmodus und Fernsteuer-Modus |
| 9007 | 48002 | Entladetiefe bis 95 % statt 91 % |
| 9008 | 48016 | Freigabe der Entladesperre, 2-20 Prozentpunkte über dem Floor |
| 9009 | 48017, 48018 | Kalibrierungsladung (Schalter und Status) und deren Ladeleistung, 800-2500 W; braucht BMS 7003 auf allen Packs |
| 9021 | 20045 | Zellbalancing: welche Packs gerade balancieren (Maske, dazu ein Binärsensor je Pack und einer für den ganzen Stack); braucht BMS 7021 auf allen Packs |
| 9023 (Releases ab 903) | 48019 | Haltephase der Kalibrierungsladung zum Balancieren: Leistung am Akku, 0 (aus) oder 50-200 W, dazu zwei weitere Kalibrierungszustände; braucht BMS 7021 auf allen Packs |
| 9024 (Releases ab 903) | 48020, 48021 | Ladegrenze je Pack, 50-100 % (100 = aus), und wie weit darunter ein Pack wieder lädt, 2-20 Punkte; braucht BMS 7024 (Release 703) auf allen Packs |
| 9024 (Releases ab 903) | 20046-20059 | Tage und Ladezyklen seit der letzten Vollladung je Pack; nur für vorhandene Packs |
| 9025 (Releases ab 903) | 48022 | netzunabhängige Ladequelle: eingeschaltet wird nichts über den Netzstecker eingespeist; ein- und ausschalten geht nur ohne Netz am Stecker |
| 9026 (Releases ab 903) | 48023 | Ladeleistung der netzunabhängigen Ladequelle, 0–2500 W, unabhängig vom Modus; nach einem Neustart 0. Solange die Quelle an ist, werden die erzwungene Ladeleistung und ein Kalibrierungsstart abgelehnt |
| 9027 (Releases ab 903) | 48024 | Packs der nächsten Kalibrierungsladung als Bitmaske (Bit 0 = Pack 1, 0 = alle), das kleinste zuerst; volle Packs werden übersprungen; nach dem Lauf oder Neustart wieder 0 |
| 9027 mit BMS 7025 (Releases 903 mit 703) | 48025 | Balancing bei leerem, ruhendem Pack, 0 aus (Vorgabe) / 1 ein; im EEPROM, geschrieben nur beim Umschalten; während einer Kalibrierung abgelehnt |
| 9028 (Releases ab 903) | 20900-20915 | Erkennungsblock für den Reiter „Custom FW“; nicht belegte Custom-Register antworten mit Exception 2 |
| 903 | 20908 | Release der 9028; meldet Merkmals-Bit 24 (cloudfrei) selbst |
| 9031 (Beta 903.1) mit BMS 703 | 48026 | Schalter „Zwischenstufe 95 %“, 0 aus / 1 ein: erst alle Packs bis 95 %, dann bis 100 % oder zur Ladegrenze; RAM, nach Neustart der Control aus; während einer Kalibrierung abgelehnt |
| 9031 (Beta 903.1) | 48010 | Offset im ganzen int16-Bereich |
| 9031 (Beta 903.1) | 48500-48502 | Zielvorgabe am Zähler (aus, Offset, Peak Shaving) mit Lade- und Entladeschwelle; EEPROM |
| 9031 (Beta 903.1) | 48503-48513 | feste Shelly-IP, IP des Zählers, Zählertyp, CT-Kennung; EEPROM |
| 9031 (Beta 903.1) | 48520-48593 | Zählersuche im eigenen /24 mit Übernahme eines Treffers; während der Suche bekommt der Regler keine Zählerwerte |

**Nicht unterstützt:** die HTTP-Zähler P1, EcoTracker und StormOne. Sie funktionieren in keiner Version der Custom-Firmware von sphings79 (900 bis 9031), weil ihre Tasks zusammen mit der Cloud entfernt wurden; 48507 lehnt sie mit Exception 3 ab.

Mit Control 9027 und Wechselrichter-Firmware 8022 nimmt der Wechselrichter bei eingeschalteter netzunabhängiger Ladequelle am 50-Hz-Netz bis 53 Hz an (Zuschalten bis 52,5 Hz).

Die Kalibrierungsladung lädt jedes Pack nacheinander auf 100 %. Max-SoC muss auf 100 % stehen.
Andere Werte auf 42000, 42010 oder 42020 während des Laufs brechen sie ab, ein Neustart beendet sie.

Ab 9006 zeigt die Auswahl Benutzer-Arbeitsmodus den Modus, den die Firmware wirklich ausführt
(Register 20043). Passivmodus
und RS485-Steuerung werden angezeigt, solange sie aktiv sind, lassen sich aber nicht auswählen.
Geschrieben wird weiterhin Register 43000.

Im Seitenleisten-Panel stehen diese Werte in den Tabs, zu denen sie gehören (Packs, Solar,
Energie, Steuerung, System), in Karten mit der Kennzeichnung „Custom FW“. Ohne Custom-Entitäten
erscheinen die Karten nicht, und ein ausgeblendeter oder fehlender Tab nimmt seine Karten mit.

Der Reiter „Custom FW“ im Panel zeigt, was auf einer Batterie läuft: Projekt, Build, Funktionen und
ob die Versionen von Control, Micro, BMS und MPPT zusammenpassen. Er liest den Erkennungsblock ab
Control 9028 und lässt sich ausblenden. Firmware anderer Projekte bindet sich über die
[Schnittstelle für Custom-Firmware](docs/custom-fw-interface.de.md) ein; siehe auch die
[Liste der Custom-Firmware](docs/custom-firmware.de.md).

Wird eine freigegebene Firmware zum ersten Mal erkannt, lädt sich der Eintrag einmal neu und die
Entitäten erscheinen. Nach dem Zurückflashen auf Stock bleiben sie stehen und sind nicht verfügbar;
wer sie nicht mehr braucht, löscht sie in Home Assistant. Bei jeder anderen Firmware wird kein
Custom-Register gelesen oder geschrieben, die einzige Anfrage gilt dem Erkennungsblock.

Bei freigegebener Firmware gilt als Entladegrenze der Energiefenster-Sensoren (Nutzbare Energie und alles darauf Aufbauende)
100 minus die vom Gerät gelesene Entladetiefe. Die Grenze aus den Optionen wird dann ignoriert.

Die Ladegrenze heißt „Maximaler SoC“. „Minimaler SoC“ (5-70 %) ist eine zweite Zahl auf Register
48002, angezeigt als 100 minus Entladetiefe: Wer eines ändert, ändert das andere mit. Im Panel stehen
beide in der Karte „SoC-Grenzen“ unter Steuerung.
Bluetooth-Advertising und Geräteklasse werden deaktiviert angelegt: Bluetooth ist
der einzige Weg zum drahtlosen Flashen, und ein Wechsel auf 800 W begrenzt alle Zeitplan-Slots
dauerhaft. Zähler-Quelltyp und MPPT-Betriebsmodus sind Rohwerte und ebenfalls deaktiviert, genauso der aktive
MPPT-Kanal und die Einstellungen, die das Regelverhalten ändern: Leistungsoffset, CT-Profil,
Regelanteil und Parallelbetrieb. Für die CT-Profile 0-2 nennt die Firmware keine Namen.

## Was lokal bleibt

Die Integration spricht mit deinem Gateway und mit sonst nichts. Kein Marstek-Konto, keine
Telemetrie, keine ausgehende Verbindung außer dem einen TCP-Socket zu der Adresse, die du
konfiguriert hast.

---

## Bekannte Probleme

- **RS485-Steuermodus und Benutzer-Arbeitsmodus heben sich gegenseitig auf**
  Wird `RS485-Steuermodus` eingeschaltet, meldet der `Benutzer-Arbeitsmodus` wenige Sekunden später
  `Nulleinspeisung`; wird dort etwas ausgewählt, schaltet sich der RS485-Steuermodus wieder ab.
  Beide sind dasselbe Firmware-Byte aus zwei Blickwinkeln: Register 42000 schreibt `0x55AA` hinein,
  Register 43000 schreibt `0x00`/`0x01`/`0x05`. Die angezeigte `Nulleinspeisung` ist eine falsche
  Rückmeldung, kein echter Moduswechsel — erzwungenes Laden und Entladen arbeiten weiter, auf einer
  Venus D mit 800 W nachgemessen. Was tatsächlich kaputtgeht, ist jede Automatisierung, die den
  Benutzer-Arbeitsmodus als Zustandsquelle liest: Der Wert springt von allein um. Bestätigt auf zwei
  Venus D mit Firmware V147 und in der v150-Firmwareanalyse; auf den übrigen Modellen nicht
  nachgeprüft. Von dieser Seite aus lässt sich das nicht verhindern — steuere den Speicher über
  eines von beiden, nicht über beide.

- **Benutzer-Arbeitsmodus (AI Optimized) wird nicht korrekt zurückgemeldet**
  Wird `User Work Mode` auf `2 (Trade Mode)` gesetzt, erscheint der neue Zustand unter Umständen
  nicht. Die Marstek-App zeigt den richtigen Modus, Home Assistant weiterhin den vorherigen — wegen
  einer Abweichung in der Antwort des Modbus-Registers. Das liegt an der Firmware.

- **`Force mode` meldet Standby, nachdem `Charge to SOC` geschrieben wurde**
  Wird `Charge to SOC` (Register 42011) geschrieben, liest `Force mode` (42010) `0` (Standby)
  zurück, bis 42010 erneut geschrieben wird — die Zwangsladung läuft dabei weiter, gemessen mit
  rund 2,3 kW. Beobachtet an einer Venus E v3 mit Firmware 150; auf anderen Modellen nicht
  nachgeprüft. Ein Controller, der bei Standby erneut `charge` sendet und `Charge to SOC` bei
  jedem Durchlauf neu schreibt (etwa weil ein Dezimalziel wie 89,4 nie dem gespeicherten Integer
  89 entspricht), gerät in eine Schreibschleife. Das Ziel vor dem Vergleich mit dem Zustand der
  Entität auf einen Integer runden und ein Standby direkt nach einem Schreiben von
  `Charge to SOC` nicht als beendete Ladung werten.

- **Der Speicher verschwindet alle 30 Minuten aus dem Netz**
  Ein paar Sekunden ohne Modbus und ohne Ping, in festem Rhythmus. Das ist die Firmware des Geräts,
  die ihren Netzwerkchip zurücksetzt, wenn sie Marsteks Cloud nicht erreicht — nicht diese
  Integration und nicht dein Netzwerk. Von hier aus lässt es sich nicht verhindern, nur schnell
  überstehen, und genau das tut die Integration seit 1.2.0. Mechanismus und Abhilfe:
  **[FIRMWARE-DROPOUTS.de.md](FIRMWARE-DROPOUTS.de.md)**. Firmware v151 ersetzt den Chip-Reset durch einen Neustart der Steuerung nach vier Stunden ohne erfolgreichen Upload — siehe dasselbe Dokument.

- **Alle paar Minuten scheitert ein Read, während die Batterie ihre Telemetrie hochlädt**
  Firmware v150 schickt die Telemetrie über TLS, und der Schlüsselaustausch lässt das Gerät rund
  viereinhalb Sekunden lang nicht mehr auf Modbus antworten. Jeder Read mit kürzerem Timeout gibt
  auf, und die Antwort kommt danach, ohne dass noch jemand auf sie wartet.

---

## Umbenannte Entitäten bei Venus A und D

Sieben Sensoren haben in 3.0.0-beta.3 ihren Schlüssel gewechselt, weil Messungen
gezeigt haben, dass sie nicht das liefern, was ihr Name behauptet. **Mehrere davon
sind typische Kandidaten für das Energie-Dashboard**, also dort zuerst nachsehen:
eine Entität mit geändertem Schlüssel verschwindet aus der Dashboard-Konfiguration
und muss neu ausgewählt werden.

| Alter Schlüssel | Neuer Schlüssel | Warum |
|---|---|---|
| `battery_power` | `dc_sample_power` | Register 30001 ist eine einzelne Messstelle auf der DC-Seite. Ohne etwas an den MPPT-Eingängen führt sie nur die Packs — auf einer Venus D stimmte sie auf 0,4 % mit ihnen überein —, mit PV führt sie die Strings mit. Eine Venus A zeigte hier −1557 W, während ihre Packs 870 W lieferten und 723 W vom Dach kamen. |
| *(neu, berechnet)* | `battery_power` | Den Schlüssel gibt es weiterhin, jetzt als Summe aus `dc_sample_power` und den vier String-Leistungen — übrig bleibt, was die Packs tun. Gegen Packspannung mal Packstrom auf einer Venus A geprüft: 39 W mittlere Abweichung, 85 W im schlechtesten Fall, beim Laden wie beim Entladen. **Automationen laufen weiter** — die Entity-ID bleibt, nur der Wert stimmt jetzt. |
| `total_charging_energy` | `total_ac_input_energy` | Wird am Netzanschluss gezählt, nicht an den Packs. Auf einer Venus A nahm die Batterie in 52 Minuten 0,483 kWh aus PV auf, während dieser Zähler sich überhaupt nicht bewegte. |
| `total_discharging_energy` | `total_ac_output_energy` | Dieselbe Stelle, andere Richtung: er stieg um 0,280 kWh, das Integral von `ac_power` betrug 0,274 kWh — sechs Wattstunden Unterschied — unabhängig davon, ob die Energie aus den Packs kam oder direkt vom Dach. |
| `total_daily_charging_energy` | `total_daily_ac_input_energy` | Wie oben, für den Tageszähler. |
| `total_daily_discharging_energy` | `total_daily_ac_output_energy` | Wie oben, für den Tageszähler. |
| `total_monthly_charging_energy` | `total_monthly_ac_input_energy` | Wie oben, für den Monatszähler. |
| `total_monthly_discharging_energy` | `total_monthly_ac_output_energy` | Wie oben, für den Monatszähler. |

**Beim Update bricht nichts.** Die sechs alten Schlüssel bleiben als Spiegel der
neuen bestehen: gleiche Unique-ID, also behalten Entität, Entity-ID und Statistik
ihren Lauf, und der Wert ist identisch, weil es dasselbe Register ist. Sie sind
deaktiviert ausgeliefert, was nur für neu angelegte Entitäten gilt — eine
bestehende Installation behält sie. Neues sollte auf die neuen Namen zeigen; die
Spiegel gibt es, damit ein Update nicht kaputtmacht, was schon gebaut wurde.

Ohne angeschlossenes PV waren die alten Namen zutreffend, deshalb ist es nie
aufgefallen: AC-Seite und Batterie sind derselbe Fluss, solange nichts sonst in
den DC-Bus einspeist. Venus E v3 und E v1/v2 haben keinen PV-Eingang und behalten
die ursprünglichen Schlüssel.

`battery_cycle_count_calc` entfällt bei diesen beiden Modellen, und
`battery_health` sowie `remaining_cycles` lesen jetzt den Zyklenzähler des BMS,
statt den Energiezähler durch die Packgröße zu teilen. Auf der Venus A ergab
diese Division 1211 Zyklen, wo das BMS 153 meldete, und einen Batteriezustand von
79,8 %, wo das BMS 97,5 % nahelegt.

## Häufige Fragen

**Brauche ich ein Gateway, oder kann der Speicher selbst Modbus TCP?**
Venus A, D und E v3 lassen sich direkt per Ethernet anschließen und sprechen Modbus TCP ohne
Adapter. Für alles andere brauchst du eine RS485-auf-TCP-Bridge am RS485-Port.

**Kann ich das parallel zu einem anderen Modbus-Client betreiben?**
Die meisten Gateways bedienen einen TCP-Client zur Zeit. Hält bereits ein Wechselrichter oder
Energiemanager die Verbindung, nimm entweder ein Gateway, das multiplext, oder lies den Speicher
über jenes System aus.

**Warum zeigt meine Venus E weniger Reiter?**
Weil sie weniger Sensoren hat. Eine Venus E hat einen fest eingebauten Speicher und keine
MPPT-Eingänge — Zellen, Packs und Solar wären leere Räume. Sie werden ausgeblendet statt leer
angezeigt.

**Kann ich mehrere Speicher nutzen?**
Ja. Lege jeden als eigenen Integrationseintrag an; das Panel bekommt dann eine Auswahl und merkt
sich, welchen du zuletzt angesehen hast. Eine Summenansicht über mehrere Speicher gibt es noch
nicht.

**Funktioniert das zusammen mit venuscontrol?**
Ja, beides ergänzt sich: [Marstek BLE Control](https://github.com/sphings79/marstek-ble-control) konfiguriert den
Speicher über Bluetooth — unter anderem lassen sich dort die Schnittstellen einschalten, die diese
Integration anschließend über Modbus liest.

**Wird meine Venus E v1/v2 vollständig unterstützt?**
Sie ist definiert, aber dieses Modell läuft auf einer anderen Firmware-Basis, und die
Registerforschung hier stammt von A-/D-/E3-Hardware. Behandle Funde zu E v1/v2 als unbestätigt.

---

## Verwandte Projekte

- 🖥️ **[Marstek BLE Control](https://github.com/sphings79/marstek-ble-control)** — cloudfreies
  Web-Bluetooth-Bedienpanel für Venus A / D / E, inklusive OTA-Firmware-Updates
- 📦 **[Marstek-Firmware-Archiv](https://github.com/sphings79/marstek-firmware-archiv)**
- 🛰️ **[Marstek Offline Endpoint](https://github.com/sphings79/Marstek-offline-endpoint)** —
  beantwortet den Telemetrie-Upload lokal, wodurch die 30-Minuten-Aussetzer verschwinden und die
  Daten im Haus bleiben
- 🔬 **[Reverse Engineering der Venus-Firmware](https://github.com/sphings79/Marstek-Venus-Firmware-Reverse-Engineering)**
- 🌐 **[Weitere Projekte und Tools](https://sphings-dev.de/)**

## Dank

- Upstream-Integration: **[ViperRNMC/marstek_venus_modbus](https://github.com/ViperRNMC/marstek_venus_modbus)**
