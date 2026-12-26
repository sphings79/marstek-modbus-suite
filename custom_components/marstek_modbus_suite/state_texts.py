"""Texts of decoded register values, in the languages the integration speaks.

The register maps carry the English wording of every mapped state and every bit
of a fault word. Those are strings the sensor reports as its state or in its
attributes, so Home Assistant's translation catalogues cannot reach them (they
only translate enum options and entity names). They are translated here
instead, keyed by the English text, and the sensor picks the language Home
Assistant is set to. English stays the fallback, and the number behind a state
is always available as the `raw_value` attribute.
"""

from __future__ import annotations

# English text -> {language: text}
TEXTS: dict[str, dict[str, str]] = {
    'AC voltage waveform deviates from the grid sine (seen when the backup output fails)': {
        "de": 'AC-Spannungsverlauf weicht von der Netz-Sinuskurve ab (tritt auf, wenn der Backup-Ausgang ausfällt)',
        "nl": 'AC-spanningsverloop wijkt af van de netsinus (komt voor als de backup-uitgang uitvalt)',
        "uk": 'Форма напруги AC відхиляється від синусоїди мережі (трапляється, коли виходить з ладу вихід backup)',
    },
    'ATE aging': {
        "de": 'ATE-Alterungstest',
        "nl": 'ATE-verouderingstest',
        "uk": 'Тест старіння ATE',
    },
    'Abnormal Line Sequence Detection': {
        "de": 'Fehlerhafte Phasenfolge erkannt',
        "nl": 'Afwijkende fasevolgorde gedetecteerd',
        "uk": 'Виявлено неправильне чергування фаз',
    },
    'Advertising': {
        "de": 'Sendet Advertising',
        "nl": 'Adverteert',
        "uk": 'Рекламування (advertising)',
    },
    'Aging': {
        "de": 'Alterungstest',
        "nl": 'Verouderingstest',
        "uk": 'Тест старіння',
    },
    'Ambient NTC over-temperature (level 2)': {
        "de": 'Umgebungs-NTC Übertemperatur (Stufe 2)',
        "nl": 'Omgevings-NTC overtemperatuur (niveau 2)',
        "uk": 'Перегрів NTC довкілля (рівень 2)',
    },
    'Ambient NTC under-temperature (level 1)': {
        "de": 'Umgebungs-NTC Untertemperatur (Stufe 1)',
        "nl": 'Omgevings-NTC ondertemperatuur (niveau 1)',
        "uk": 'Занизька температура NTC довкілля (рівень 1)',
    },
    'Ambient above 73 °C': {
        "de": 'Umgebung über 73 °C',
        "nl": 'Omgeving boven 73 °C',
        "uk": 'Довкілля понад 73 °C',
    },
    'Ambient above 90 °C': {
        "de": 'Umgebung über 90 °C',
        "nl": 'Omgeving boven 90 °C',
        "uk": 'Довкілля понад 90 °C',
    },
    'Ambient sensor open or shorted': {
        "de": 'Umgebungssensor unterbrochen oder kurzgeschlossen',
        "nl": 'Omgevingssensor onderbroken of kortgesloten',
        "uk": 'Датчик довкілля розірваний або замкнений',
    },
    'BAT Overcurrent': {
        "de": 'Batterie-Überstrom',
        "nl": 'Batterij-overstroom',
        "uk": 'Перевантаження батареї за струмом',
    },
    'BAT Overvoltage': {
        "de": 'Batterie-Überspannung',
        "nl": 'Batterij-overspanning',
        "uk": 'Перенапруга батареї',
    },
    'BAT Undervoltage': {
        "de": 'Batterie-Unterspannung',
        "nl": 'Batterij-onderspanning',
        "uk": 'Занизька напруга батареї',
    },
    'BAT communication failure': {
        "de": 'Batterie-Kommunikationsfehler',
        "nl": 'Batterij-communicatiefout',
        "uk": "Помилка зв'язку з батареєю",
    },
    'BAT low SOC': {
        "de": 'Batterie-SOC niedrig',
        "nl": 'Batterij-SOC laag',
        "uk": 'Низький SOC батареї',
    },
    'BLE Abnormal': {
        "de": 'BLE-Fehler',
        "nl": 'BLE-storing',
        "uk": 'Збій BLE',
    },
    'BMS offline / Battery disconnected': {
        "de": 'BMS offline / Batterie getrennt',
        "nl": 'BMS offline / batterij losgekoppeld',
        "uk": "BMS офлайн / батарею від'єднано",
    },
    'BMS offline / battery disconnected': {
        "de": 'BMS offline / Batterie getrennt',
        "nl": 'BMS offline / batterij losgekoppeld',
        "uk": "BMS офлайн / батарею від'єднано",
    },
    'BMS protect': {
        "de": 'BMS-Schutz',
        "nl": 'BMS-beveiliging',
        "uk": 'Захист BMS',
    },
    'BMS protection active': {
        "de": 'BMS-Schutz aktiv',
        "nl": 'BMS-beveiliging actief',
        "uk": 'Захист BMS активний',
    },
    'BMS reports a fault (check pack firmware versions)': {
        "de": 'BMS meldet einen Fehler (Firmware-Versionen der Packs prüfen)',
        "nl": 'BMS meldt een fout (controleer de firmwareversies van de packs)',
        "uk": 'BMS повідомляє про помилку (перевірте версії прошивки блоків)',
    },
    'Backup Mode': {
        "de": 'Backup-Modus',
        "nl": 'Backupmodus',
        "uk": 'Режим backup',
    },
    'Backup Passthrough': {
        "de": 'Backup-Durchleitung',
        "nl": 'Backup-doorvoer',
        "uk": 'Транзит backup',
    },
    'Battery communication failure': {
        "de": 'Batterie-Kommunikationsfehler',
        "nl": 'Batterij-communicatiefout',
        "uk": "Помилка зв'язку з батареєю",
    },
    'Battery over-current': {
        "de": 'Batterie-Überstrom',
        "nl": 'Batterij-overstroom',
        "uk": 'Перевантаження батареї за струмом',
    },
    'Battery over-current (hardware trip)': {
        "de": 'Batterie-Überstrom (Hardware-Abschaltung)',
        "nl": 'Batterij-overstroom (hardwarematige uitschakeling)',
        "uk": 'Перевантаження батареї за струмом (апаратне спрацювання)',
    },
    'Battery over-voltage': {
        "de": 'Batterie-Überspannung',
        "nl": 'Batterij-overspanning',
        "uk": 'Перенапруга батареї',
    },
    'Battery over-voltage (hardware trip)': {
        "de": 'Batterie-Überspannung (Hardware-Abschaltung)',
        "nl": 'Batterij-overspanning (hardwarematige uitschakeling)',
        "uk": 'Перенапруга батареї (апаратне спрацювання)',
    },
    'CAN test mode': {
        "de": 'CAN-Testmodus',
        "nl": 'CAN-testmodus',
        "uk": 'Тестовий режим CAN',
    },
    'CT Connection Abnormal': {
        "de": 'CT-Verbindung fehlerhaft',
        "nl": 'CT-verbinding afwijkend',
        "uk": 'Несправне підключення CT',
    },
    'Calibration': {
        "de": 'Kalibrierung',
        "nl": 'Kalibratie',
        "uk": 'Калібрування',
    },
    'Cell break (a cell below 1500 mV while the pack is above 35.00 V)': {
        "de": 'Zellbruch (eine Zelle unter 1500 mV bei Pack über 35,00 V)',
        "nl": 'Celbreuk (een cel onder 1500 mV terwijl het pack boven 35,00 V zit)',
        "uk": 'Обрив комірки (комірка нижче 1500 мВ, коли блок вище 35,00 В)',
    },
    'Cell over-voltage (level 2)': {
        "de": 'Zell-Überspannung (Stufe 2)',
        "nl": 'Cel-overspanning (niveau 2)',
        "uk": 'Перенапруга комірки (рівень 2)',
    },
    'Cell over-voltage warning': {
        "de": 'Warnung Zell-Überspannung',
        "nl": 'Waarschuwing cel-overspanning',
        "uk": 'Попередження про перенапругу комірки',
    },
    'Cell over-voltage warning (above 3600 mV)': {
        "de": 'Warnung Zell-Überspannung (über 3600 mV)',
        "nl": 'Waarschuwing cel-overspanning (boven 3600 mV)',
        "uk": 'Попередження про перенапругу комірки (понад 3600 мВ)',
    },
    'Cell under-voltage (level 2)': {
        "de": 'Zell-Unterspannung (Stufe 2)',
        "nl": 'Cel-onderspanning (niveau 2)',
        "uk": 'Занизька напруга комірки (рівень 2)',
    },
    'Cell under-voltage warning': {
        "de": 'Warnung Zell-Unterspannung',
        "nl": 'Waarschuwing cel-onderspanning',
        "uk": 'Попередження про занизьку напругу комірки',
    },
    'Cell under-voltage warning (below 2700 mV, 2400 mV when cold)': {
        "de": 'Warnung Zell-Unterspannung (unter 2700 mV, bei Kälte 2400 mV)',
        "nl": 'Waarschuwing cel-onderspanning (onder 2700 mV, bij kou 2400 mV)',
        "uk": 'Попередження про занизьку напругу комірки (нижче 2700 мВ, на холоді 2400 мВ)',
    },
    'Cell voltage spread above 1000 mV': {
        "de": 'Zellspannungsstreuung über 1000 mV',
        "nl": 'Celspanningsspreiding boven 1000 mV',
        "uk": 'Розкид напруг комірок понад 1000 мВ',
    },
    'Charge': {
        "de": 'Laden',
        "nl": 'Laden',
        "uk": 'Заряджання',
    },
    'Charge MOSFET breakdown (current above 5 A with the MOSFET off)': {
        "de": 'Lade-MOSFET defekt (Strom über 5 A bei ausgeschaltetem MOSFET)',
        "nl": 'Laad-MOSFET defect (stroom boven 5 A terwijl de MOSFET uit staat)',
        "uk": 'Пробій MOSFET заряду (струм понад 5 А за вимкненого MOSFET)',
    },
    'Charge over-current (level 1)': {
        "de": 'Lade-Überstrom (Stufe 1)',
        "nl": 'Laad-overstroom (niveau 1)',
        "uk": 'Перевантаження за струмом заряду (рівень 1)',
    },
    'Charge over-current (level 2)': {
        "de": 'Lade-Überstrom (Stufe 2)',
        "nl": 'Laad-overstroom (niveau 2)',
        "uk": 'Перевантаження за струмом заряду (рівень 2)',
    },
    'Charge over-current warning (55 A)': {
        "de": 'Warnung Lade-Überstrom (55 A)',
        "nl": 'Waarschuwing laad-overstroom (55 A)',
        "uk": 'Попередження про перевантаження за струмом заряду (55 А)',
    },
    'Charge over-temperature (level 1)': {
        "de": 'Lade-Übertemperatur (Stufe 1)',
        "nl": 'Laad-overtemperatuur (niveau 1)',
        "uk": 'Перегрів під час заряду (рівень 1)',
    },
    'Charge over-temperature (level 2)': {
        "de": 'Lade-Übertemperatur (Stufe 2)',
        "nl": 'Laad-overtemperatuur (niveau 2)',
        "uk": 'Перегрів під час заряду (рівень 2)',
    },
    'Charge under-temperature (level 1)': {
        "de": 'Lade-Untertemperatur (Stufe 1)',
        "nl": 'Laad-ondertemperatuur (niveau 1)',
        "uk": 'Занизька температура під час заряду (рівень 1)',
    },
    'Charge under-temperature (level 2)': {
        "de": 'Lade-Untertemperatur (Stufe 2)',
        "nl": 'Laad-ondertemperatuur (niveau 2)',
        "uk": 'Занизька температура під час заряду (рівень 2)',
    },
    'Connected': {
        "de": 'Verbunden',
        "nl": 'Verbonden',
        "uk": "Під'єднано",
    },
    'Current Dcover': {
        "de": 'Gleichstrom-Überschreitung',
        "nl": 'Gelijkstroom-overschrijding',
        "uk": 'Перевищення постійного струму',
    },
    'DC bus over-voltage (above 530 V)': {
        "de": 'DC-Bus-Überspannung (über 530 V)',
        "nl": 'DC-bus-overspanning (boven 530 V)',
        "uk": 'Перенапруга шини DC (понад 530 В)',
    },
    'DC bus over-voltage (above 530 V, 570 V in LLC mode 0x0E)': {
        "de": 'DC-Bus-Überspannung (über 530 V, 570 V im LLC-Modus 0x0E)',
        "nl": 'DC-bus-overspanning (boven 530 V, 570 V in LLC-modus 0x0E)',
        "uk": 'Перенапруга шини DC (понад 530 В, 570 В у режимі LLC 0x0E)',
    },
    'Debug': {
        "de": 'Debug',
        "nl": 'Debug',
        "uk": 'Налагодження',
    },
    'Disabled / no data': {
        "de": 'Deaktiviert / keine Daten',
        "nl": 'Uitgeschakeld / geen gegevens',
        "uk": 'Вимкнено / немає даних',
    },
    'Discharge': {
        "de": 'Entladen',
        "nl": 'Ontladen',
        "uk": 'Розряджання',
    },
    'Discharge MOSFET breakdown (current above 5 A with the MOSFET off)': {
        "de": 'Entlade-MOSFET defekt (Strom über 5 A bei ausgeschaltetem MOSFET)',
        "nl": 'Ontlaad-MOSFET defect (stroom boven 5 A terwijl de MOSFET uit staat)',
        "uk": 'Пробій MOSFET розряду (струм понад 5 А за вимкненого MOSFET)',
    },
    'Discharge over-current (level 1)': {
        "de": 'Entlade-Überstrom (Stufe 1)',
        "nl": 'Ontlaad-overstroom (niveau 1)',
        "uk": 'Перевантаження за струмом розряду (рівень 1)',
    },
    'Discharge over-current (level 2)': {
        "de": 'Entlade-Überstrom (Stufe 2)',
        "nl": 'Ontlaad-overstroom (niveau 2)',
        "uk": 'Перевантаження за струмом розряду (рівень 2)',
    },
    'Discharge over-current warning (55 A)': {
        "de": 'Warnung Entlade-Überstrom (55 A)',
        "nl": 'Waarschuwing ontlaad-overstroom (55 A)',
        "uk": 'Попередження про перевантаження за струмом розряду (55 А)',
    },
    'Discharge over-temperature (level 1)': {
        "de": 'Entlade-Übertemperatur (Stufe 1)',
        "nl": 'Ontlaad-overtemperatuur (niveau 1)',
        "uk": 'Перегрів під час розряду (рівень 1)',
    },
    'Discharge over-temperature (level 2)': {
        "de": 'Entlade-Übertemperatur (Stufe 2)',
        "nl": 'Ontlaad-overtemperatuur (niveau 2)',
        "uk": 'Перегрів під час розряду (рівень 2)',
    },
    'Discharge under-temperature (level 1)': {
        "de": 'Entlade-Untertemperatur (Stufe 1)',
        "nl": 'Ontlaad-ondertemperatuur (niveau 1)',
        "uk": 'Занизька температура під час розряду (рівень 1)',
    },
    'Discharge under-temperature (level 2)': {
        "de": 'Entlade-Untertemperatur (Stufe 2)',
        "nl": 'Ontlaad-ondertemperatuur (niveau 2)',
        "uk": 'Занизька температура під час розряду (рівень 2)',
    },
    'Disconnected': {
        "de": 'Getrennt',
        "nl": 'Losgekoppeld',
        "uk": "Від'єднано",
    },
    'EEPROM fault': {
        "de": 'EEPROM-Fehler',
        "nl": 'EEPROM-fout',
        "uk": 'Помилка EEPROM',
    },
    'Ethernet chip reports another version than expected (harmless)': {
        "de": 'Ethernet-Chip meldet eine andere Version als erwartet (harmlos)',
        "nl": 'Ethernet-chip meldt een andere versie dan verwacht (onschadelijk)',
        "uk": 'Чип Ethernet повідомляє іншу версію, ніж очікувалося (безпечно)',
    },
    'FSM abnormal': {
        "de": 'Zustandsautomat fehlerhaft',
        "nl": 'Toestandsmachine afwijkend',
        "uk": 'Збій кінцевого автомата',
    },
    'Factory test': {
        "de": 'Werkstest',
        "nl": 'Fabriekstest',
        "uk": 'Заводський тест',
    },
    'Fan Abnormal Warning': {
        "de": 'Warnung Lüfterfehler',
        "nl": 'Waarschuwing ventilatorfout',
        "uk": 'Попередження про несправність вентилятора',
    },
    'Firmware update': {
        "de": 'Firmware-Update',
        "nl": 'Firmware-update',
        "uk": 'Оновлення прошивки',
    },
    'Flash fault': {
        "de": 'Flash-Fehler',
        "nl": 'Flashfout',
        "uk": 'Помилка flash',
    },
    'Forced charge requested': {
        "de": 'Zwangsladung angefordert',
        "nl": 'Geforceerd laden gevraagd',
        "uk": 'Запитано примусовий заряд',
    },
    'No link to the BMS': {
        "de": 'Keine Verbindung zum BMS',
        "nl": 'Geen verbinding met de BMS',
        "uk": "Немає зв'язку з BMS",
    },
    'No link to the MPPT': {
        "de": 'Keine Verbindung zum MPPT',
        "nl": 'Geen verbinding met de MPPT',
        "uk": "Немає зв'язку з MPPT",
    },
    'No link to the Micro': {
        "de": 'Keine Verbindung zum Micro',
        "nl": 'Geen verbinding met de Micro',
        "uk": "Немає зв'язку з Micro",
    },
    'Pack BMS versions differ': {
        "de": 'BMS-Versionen der Packs verschieden',
        "nl": 'BMS-versies van de packs verschillen',
        "uk": 'Версії BMS пакетів відрізняються',
    },
    'EEPROM error': {
        "de": 'EEPROM-Fehler',
        "nl": 'EEPROM-fout',
        "uk": 'Помилка EEPROM',
    },
    'Flash memory not detected': {
        "de": 'Flash-Speicher nicht erkannt',
        "nl": 'Flashgeheugen niet herkend',
        "uk": "Флеш-пам'ять не виявлено",
    },
    'Network chip failed to start': {
        "de": 'Netzwerkchip nicht gestartet',
        "nl": 'Netwerkchip niet gestart',
        "uk": 'Мережевий чип не запустився',
    },
    'Watchdog reset': {
        "de": 'Watchdog-Reset',
        "nl": 'Watchdog-reset',
        "uk": 'Перезапуск сторожовим таймером',
    },
    'Window watchdog reset': {
        "de": 'Fenster-Watchdog-Reset',
        "nl": 'Window-watchdog-reset',
        "uk": 'Перезапуск віконним сторожовим таймером',
    },
    'Software restart': {
        "de": 'Neustart per Software',
        "nl": 'Herstart door software',
        "uk": 'Програмний перезапуск',
    },
    'Reset pin': {
        "de": 'Reset-Pin',
        "nl": 'Resetpin',
        "uk": 'Вивід скидання',
    },
    'Unknown cause': {
        "de": 'Unbekannte Ursache',
        "nl": 'Onbekende oorzaak',
        "uk": 'Невідома причина',
    },
    'Power on': {
        "de": 'Strom eingeschaltet',
        "nl": 'Stroom ingeschakeld',
        "uk": 'Увімкнення живлення',
    },
    'Wake-up from low-power mode': {
        "de": 'Aufwachen aus dem Stromsparmodus',
        "nl": 'Ontwaken uit de energiebesparingsstand',
        "uk": 'Вихід з режиму енергозбереження',
    },
    'External RAM test failed': {
        "de": 'Test des externen RAM fehlgeschlagen',
        "nl": 'Test van het externe RAM mislukt',
        "uk": 'Тест зовнішньої RAM не пройдено',
    },
    'Temperature sensor defective': {
        "de": 'Temperatursensor defekt',
        "nl": 'Temperatuursensor defect',
        "uk": 'Несправний датчик температури',
    },
    'Cell voltage measurement implausible': {
        "de": 'Zellspannungsmessung unplausibel',
        "nl": 'Celspanningsmeting onaannemelijk',
        "uk": 'Неправдоподібне вимірювання напруги елементів',
    },
    'MOSFET over-temperature': {
        "de": 'MOSFET-Übertemperatur',
        "nl": 'MOSFET-overtemperatuur',
        "uk": 'Перегрів MOSFET',
    },
    'Pack offline': {
        "de": 'Pack offline',
        "nl": 'Pack offline',
        "uk": 'Пакет не в мережі',
    },
    'Pack data not ready yet': {
        "de": 'Packdaten noch nicht fertig',
        "nl": 'Pakketgegevens nog niet gereed',
        "uk": 'Дані пакетів ще не готові',
    },
    'Calibration charge': {
        "de": 'Kalibrierungsladung',
        "nl": 'Kalibratielading',
        "uk": 'Калібрувальний заряд',
    },
    'Grid Overfrequency': {
        "de": 'Netz-Überfrequenz',
        "nl": 'Net-overfrequentie',
        "uk": 'Завищена частота мережі',
    },
    'Grid Overvoltage': {
        "de": 'Netz-Überspannung',
        "nl": 'Net-overspanning',
        "uk": 'Перенапруга мережі',
    },
    'Grid Peak Voltage': {
        "de": 'Netz-Spitzenspannung',
        "nl": 'Net-piekspanning',
        "uk": 'Пікова напруга мережі',
    },
    'Grid Underfrequency': {
        "de": 'Netz-Unterfrequenz',
        "nl": 'Net-onderfrequentie',
        "uk": 'Занижена частота мережі',
    },
    'Grid Undervoltage': {
        "de": 'Netz-Unterspannung',
        "nl": 'Net-onderspanning',
        "uk": 'Занизька напруга мережі',
    },
    'Grid over-frequency': {
        "de": 'Netz-Überfrequenz',
        "nl": 'Net-overfrequentie',
        "uk": 'Завищена частота мережі',
    },
    'Grid over-voltage': {
        "de": 'Netz-Überspannung',
        "nl": 'Net-overspanning',
        "uk": 'Перенапруга мережі',
    },
    'Grid overfrequency (above limit for too long)': {
        "de": 'Netz-Überfrequenz (zu lange über dem Grenzwert)',
        "nl": 'Net-overfrequentie (te lang boven de limiet)',
        "uk": 'Завищена частота мережі (надто довго вище межі)',
    },
    'Grid overvoltage (above limit for too long)': {
        "de": 'Netz-Überspannung (zu lange über dem Grenzwert)',
        "nl": 'Net-overspanning (te lang boven de limiet)',
        "uk": 'Перенапруга мережі (надто довго вище межі)',
    },
    'Grid peak voltage (above 430 V)': {
        "de": 'Netz-Spitzenspannung (über 430 V)',
        "nl": 'Net-piekspanning (boven 430 V)',
        "uk": 'Пікова напруга мережі (понад 430 В)',
    },
    'Grid protection tripped (low confidence)': {
        "de": 'Netzschutz ausgelöst (geringe Sicherheit)',
        "nl": 'Netbeveiliging geactiveerd (lage zekerheid)',
        "uk": 'Спрацював мережевий захист (низька достовірність)',
    },
    'Grid release missing / waiting for the grid': {
        "de": 'Netzfreigabe fehlt / wartet auf das Netz',
        "nl": 'Netvrijgave ontbreekt / wacht op het net',
        "uk": 'Немає дозволу мережі / очікування мережі',
    },
    'Grid under-frequency': {
        "de": 'Netz-Unterfrequenz',
        "nl": 'Net-onderfrequentie',
        "uk": 'Занижена частота мережі',
    },
    'Grid under-voltage': {
        "de": 'Netz-Unterspannung',
        "nl": 'Net-onderspanning',
        "uk": 'Занизька напруга мережі',
    },
    'Grid underfrequency (below limit for too long)': {
        "de": 'Netz-Unterfrequenz (zu lange unter dem Grenzwert)',
        "nl": 'Net-onderfrequentie (te lang onder de limiet)',
        "uk": 'Занижена частота мережі (надто довго нижче межі)',
    },
    'Grid undervoltage (below limit for too long)': {
        "de": 'Netz-Unterspannung (zu lange unter dem Grenzwert)',
        "nl": 'Net-onderspanning (te lang onder de limiet)',
        "uk": 'Занизька напруга мережі (надто довго нижче межі)',
    },
    'Grid voltage peak': {
        "de": 'Netz-Spannungsspitze',
        "nl": 'Net-spanningspiek',
        "uk": 'Пік напруги мережі',
    },
    'Grid voltage peak above 430 V': {
        "de": 'Netz-Spannungsspitze über 430 V',
        "nl": 'Net-spanningspiek boven 430 V',
        "uk": 'Пік напруги мережі понад 430 В',
    },
    'Hardware Bus overvoltage': {
        "de": 'Hardware: Bus-Überspannung',
        "nl": 'Hardware: bus-overspanning',
        "uk": 'Апаратна перенапруга шини',
    },
    'Hardware Output overcurrent': {
        "de": 'Hardware: Ausgangs-Überstrom',
        "nl": 'Hardware: uitgangsovercurrent',
        "uk": 'Апаратне перевантаження виходу за струмом',
    },
    'Hardware Protecion': {
        "de": 'Hardware-Schutz',
        "nl": 'Hardwarebeveiliging',
        "uk": 'Апаратний захист',
    },
    'Hardware battery overcurrent': {
        "de": 'Hardware: Batterie-Überstrom',
        "nl": 'Hardware: batterij-overstroom',
        "uk": 'Апаратне перевантаження батареї за струмом',
    },
    'Hardware protection latch A': {
        "de": 'Hardware-Schutzspeicher A',
        "nl": 'Hardwarebeveiliging-vergrendeling A',
        "uk": 'Блокування апаратного захисту A',
    },
    'Hardware protection latch B': {
        "de": 'Hardware-Schutzspeicher B',
        "nl": 'Hardwarebeveiliging-vergrendeling B',
        "uk": 'Блокування апаратного захисту B',
    },
    'Hardware protection latch C': {
        "de": 'Hardware-Schutzspeicher C',
        "nl": 'Hardwarebeveiliging-vergrendeling C',
        "uk": 'Блокування апаратного захисту C',
    },
    'Hardware protection triggered': {
        "de": 'Hardware-Schutz ausgelöst',
        "nl": 'Hardwarebeveiliging geactiveerd',
        "uk": 'Спрацював апаратний захист',
    },
    'Hardware trans overcurrent': {
        "de": 'Hardware: Trafo-Überstrom',
        "nl": 'Hardware: trafo-overstroom',
        "uk": 'Апаратне перевантаження трансформатора за струмом',
    },
    'High Voltage bus overvoltage': {
        "de": 'Hochvolt-Bus-Überspannung',
        "nl": 'Hoogspanningsbus-overspanning',
        "uk": 'Перенапруга високовольтної шини',
    },
    'High Voltage bus undervoltage': {
        "de": 'Hochvolt-Bus-Unterspannung',
        "nl": 'Hoogspanningsbus-onderspanning',
        "uk": 'Занизька напруга високовольтної шини',
    },
    'Idle': {
        "de": 'Leerlauf',
        "nl": 'Inactief',
        "uk": 'Бездіяльність',
    },
    'Idle in backup / parallel mode': {
        "de": 'Leerlauf im Backup- / Parallelbetrieb',
        "nl": 'Inactief in backup- / parallelmodus',
        "uk": 'Бездіяльність у режимі backup / паралельному режимі',
    },
    'Idle in backup / parallel mode (passthrough)': {
        "de": 'Leerlauf im Backup- / Parallelbetrieb (Durchleitung)',
        "nl": 'Inactief in backup- / parallelmodus (doorvoer)',
        "uk": 'Бездіяльність у режимі backup / паралельному режимі (транзит)',
    },
    'Invalid state-machine state': {
        "de": 'Ungültiger Zustand des Zustandsautomaten',
        "nl": 'Ongeldige toestand van de toestandsmachine',
        "uk": 'Некоректний стан кінцевого автомата',
    },
    'Inverter over-current (above 15 A peak)': {
        "de": 'Wechselrichter-Überstrom (über 15 A Spitze)',
        "nl": 'Omvormer-overstroom (boven 15 A piek)',
        "uk": 'Перевантаження інвертора за струмом (понад 15 А пік)',
    },
    'Inverter soft start timeout': {
        "de": 'Zeitüberschreitung beim Sanftanlauf des Wechselrichters',
        "nl": 'Time-out bij zachte start van de omvormer',
        "uk": 'Тайм-аут плавного пуску інвертора',
    },
    'Limit exceeded for more than 3000 cycles': {
        "de": 'Grenzwert über mehr als 3000 Zyklen überschritten',
        "nl": 'Limiet gedurende meer dan 3000 cycli overschreden',
        "uk": 'Перевищення межі понад 3000 циклів',
    },
    'Low Battery SOC Warning': {
        "de": 'Warnung: Batterie-SOC niedrig',
        "nl": 'Waarschuwing: batterij-SOC laag',
        "uk": 'Попередження: низький SOC батареї',
    },
    'Low Temperature Limit': {
        "de": 'Untertemperaturgrenze',
        "nl": 'Ondertemperatuurlimiet',
        "uk": 'Межа низької температури',
    },
    'MOSFET over-temperature (level 2)': {
        "de": 'MOSFET-Übertemperatur (Stufe 2)',
        "nl": 'MOSFET-overtemperatuur (niveau 2)',
        "uk": 'Перегрів MOSFET (рівень 2)',
    },
    'MOSFET temperature A high (level 1)': {
        "de": 'MOSFET-Temperatur A hoch (Stufe 1)',
        "nl": 'MOSFET-temperatuur A hoog (niveau 1)',
        "uk": 'Висока температура MOSFET A (рівень 1)',
    },
    'MOSFET temperature B low': {
        "de": 'MOSFET-Temperatur B niedrig',
        "nl": 'MOSFET-temperatuur B laag',
        "uk": 'Низька температура MOSFET B',
    },
    'MOSFET temperature high (level 1)': {
        "de": 'MOSFET-Temperatur hoch (Stufe 1)',
        "nl": 'MOSFET-temperatuur hoog (niveau 1)',
        "uk": 'Висока температура MOSFET (рівень 1)',
    },
    'MPPT chip above 85 °C': {
        "de": 'MPPT-Chip über 85 °C',
        "nl": 'MPPT-chip boven 85 °C',
        "uk": 'Чип MPPT понад 85 °C',
    },
    'MPPT chip over-temperature': {
        "de": 'MPPT-Chip Übertemperatur',
        "nl": 'MPPT-chip overtemperatuur',
        "uk": 'Перегрів чипа MPPT',
    },
    'MPPT power or voltage reference out of range': {
        "de": 'MPPT-Leistungs- oder Spannungsvorgabe außerhalb des Bereichs',
        "nl": 'MPPT-vermogens- of spanningsreferentie buiten bereik',
        "uk": 'Опорна потужність або напруга MPPT поза діапазоном',
    },
    'Manual': {
        "de": 'Manuell',
        "nl": 'Handmatig',
        "uk": 'Ручний',
    },
    'NTC sensor fault (an NTC or the MOSFET NTC outside its valid range)': {
        "de": 'NTC-Sensorfehler (ein NTC oder der MOSFET-NTC außerhalb des gültigen Bereichs)',
        "nl": 'NTC-sensorfout (een NTC of de MOSFET-NTC buiten het geldige bereik)',
        "uk": 'Несправність датчика NTC (NTC або NTC MOSFET поза допустимим діапазоном)',
    },
    'Network Abnormal': {
        "de": 'Netzwerkfehler',
        "nl": 'Netwerkstoring',
        "uk": "Збій мережі зв'язку",
    },
    'No error': {
        "de": 'Kein Fehler',
        "nl": 'Geen fout',
        "uk": 'Без помилок',
    },
    'No warning': {
        "de": 'Keine Warnung',
        "nl": 'Geen waarschuwing',
        "uk": 'Без попереджень',
    },
    'Normal': {
        "de": 'Normal',
        "nl": 'Normaal',
        "uk": 'Норма',
    },
    'Not advertising': {
        "de": 'Sendet nicht',
        "nl": 'Adverteert niet',
        "uk": 'Не рекламується',
    },
    'Not run yet': {
        "de": 'Noch nicht ausgeführt',
        "nl": 'Nog niet uitgevoerd',
        "uk": 'Ще не виконувалося',
    },
    'OK': {
        "de": 'OK',
        "nl": 'OK',
        "uk": 'OK',
    },
    'OTA Upgrade': {
        "de": 'OTA-Update',
        "nl": 'OTA-update',
        "uk": 'Оновлення OTA',
    },
    'Off / not initialised': {
        "de": 'Aus / nicht initialisiert',
        "nl": 'Uit / niet geïnitialiseerd',
        "uk": 'Вимк. / не ініціалізовано',
    },
    'Off-grid overload or off-grid voltage below 207 V': {
        "de": 'Off-Grid-Überlast oder Off-Grid-Spannung unter 207 V',
        "nl": 'Off-grid-overbelasting of off-grid-spanning onder 207 V',
        "uk": 'Перевантаження офгріду або напруга офгріду нижче 207 В',
    },
    'Operating limit exceeded for too long (overload integrator)': {
        "de": 'Betriebsgrenze zu lange überschritten (Überlast-Integrator)',
        "nl": 'Bedrijfslimiet te lang overschreden (overbelastingsintegrator)',
        "uk": 'Робочу межу надто довго перевищено (інтегратор перевантаження)',
    },
    'Output Overcurrent': {
        "de": 'Ausgangs-Überstrom',
        "nl": 'Uitgangsovercurrent',
        "uk": 'Перевантаження виходу за струмом',
    },
    'Output Overcurrent Warning': {
        "de": 'Warnung Ausgangs-Überstrom',
        "nl": 'Waarschuwing uitgangsovercurrent',
        "uk": 'Попередження про перевантаження виходу за струмом',
    },
    'Over-voltage above 530 V': {
        "de": 'Überspannung über 530 V',
        "nl": 'Overspanning boven 530 V',
        "uk": 'Перенапруга понад 530 В',
    },
    'Overpower Protection': {
        "de": 'Überlastschutz',
        "nl": 'Oververmogenbeveiliging',
        "uk": 'Захист від перевищення потужності',
    },
    'Overtemperature Limit': {
        "de": 'Übertemperaturgrenze',
        "nl": 'Overtemperatuurlimiet',
        "uk": 'Межа перегріву',
    },
    'Overtemperature Protection': {
        "de": 'Übertemperaturschutz',
        "nl": 'Overtemperatuurbeveiliging',
        "uk": 'Захист від перегріву',
    },
    'PE (earth) over-voltage': {
        "de": 'PE-(Erd-)Überspannung',
        "nl": 'PE-(aard-)overspanning',
        "uk": 'Перенапруга PE (заземлення)',
    },
    'PE (earth) voltage warning': {
        "de": 'PE-(Erd-)Spannungswarnung',
        "nl": 'PE-(aard-)spanningswaarschuwing',
        "uk": 'Попередження про напругу PE (заземлення)',
    },
    'PLL Abnormal Restart': {
        "de": 'PLL-Fehler, Neustart',
        "nl": 'PLL-fout, herstart',
        "uk": 'Збій PLL, перезапуск',
    },
    'PV1': {
        "de": 'PV1',
        "nl": 'PV1',
        "uk": 'PV1',
    },
    'PV1 over-current': {
        "de": 'PV1 Überstrom',
        "nl": 'PV1 overstroom',
        "uk": 'Перевантаження за струмом PV1',
    },
    'PV1 over-current (hardware trip)': {
        "de": 'PV1 Überstrom (Hardware-Abschaltung)',
        "nl": 'PV1 overstroom (hardwarematige uitschakeling)',
        "uk": 'Перевантаження за струмом PV1 (апаратне спрацювання)',
    },
    'PV1 over-voltage': {
        "de": 'PV1 Überspannung',
        "nl": 'PV1 overspanning',
        "uk": 'Перенапруга PV1',
    },
    'PV1 reverse current': {
        "de": 'PV1 Rückstrom',
        "nl": 'PV1 terugstroom',
        "uk": 'Зворотний струм PV1',
    },
    'PV2': {
        "de": 'PV2',
        "nl": 'PV2',
        "uk": 'PV2',
    },
    'PV2 over-current': {
        "de": 'PV2 Überstrom',
        "nl": 'PV2 overstroom',
        "uk": 'Перевантаження за струмом PV2',
    },
    'PV2 over-current (hardware trip)': {
        "de": 'PV2 Überstrom (Hardware-Abschaltung)',
        "nl": 'PV2 overstroom (hardwarematige uitschakeling)',
        "uk": 'Перевантаження за струмом PV2 (апаратне спрацювання)',
    },
    'PV2 over-voltage': {
        "de": 'PV2 Überspannung',
        "nl": 'PV2 overspanning',
        "uk": 'Перенапруга PV2',
    },
    'PV2 reverse current': {
        "de": 'PV2 Rückstrom',
        "nl": 'PV2 terugstroom',
        "uk": 'Зворотний струм PV2',
    },
    'PV3': {
        "de": 'PV3',
        "nl": 'PV3',
        "uk": 'PV3',
    },
    'PV3 over-current': {
        "de": 'PV3 Überstrom',
        "nl": 'PV3 overstroom',
        "uk": 'Перевантаження за струмом PV3',
    },
    'PV3 over-current (hardware trip)': {
        "de": 'PV3 Überstrom (Hardware-Abschaltung)',
        "nl": 'PV3 overstroom (hardwarematige uitschakeling)',
        "uk": 'Перевантаження за струмом PV3 (апаратне спрацювання)',
    },
    'PV3 over-voltage': {
        "de": 'PV3 Überspannung',
        "nl": 'PV3 overspanning',
        "uk": 'Перенапруга PV3',
    },
    'PV3 reverse current': {
        "de": 'PV3 Rückstrom',
        "nl": 'PV3 terugstroom',
        "uk": 'Зворотний струм PV3',
    },
    'PV4': {
        "de": 'PV4',
        "nl": 'PV4',
        "uk": 'PV4',
    },
    'PV4 over-current': {
        "de": 'PV4 Überstrom',
        "nl": 'PV4 overstroom',
        "uk": 'Перевантаження за струмом PV4',
    },
    'PV4 over-current (hardware trip)': {
        "de": 'PV4 Überstrom (Hardware-Abschaltung)',
        "nl": 'PV4 overstroom (hardwarematige uitschakeling)',
        "uk": 'Перевантаження за струмом PV4 (апаратне спрацювання)',
    },
    'PV4 over-voltage': {
        "de": 'PV4 Überspannung',
        "nl": 'PV4 overspanning',
        "uk": 'Перенапруга PV4',
    },
    'PV4 reverse current': {
        "de": 'PV4 Rückstrom',
        "nl": 'PV4 terugstroom',
        "uk": 'Зворотний струм PV4',
    },
    'Power derating, radiator or ambient above 73 °C': {
        "de": 'Leistungsreduzierung, Kühlkörper oder Umgebung über 73 °C',
        "nl": 'Vermogensreductie, koelplaat of omgeving boven 73 °C',
        "uk": 'Обмеження потужності, радіатор або довкілля понад 73 °C',
    },
    'Radiator 1 above 73 °C': {
        "de": 'Kühlkörper 1 über 73 °C',
        "nl": 'Koelplaat 1 boven 73 °C',
        "uk": 'Радіатор 1 понад 73 °C',
    },
    'Radiator 1 above 90 °C': {
        "de": 'Kühlkörper 1 über 90 °C',
        "nl": 'Koelplaat 1 boven 90 °C',
        "uk": 'Радіатор 1 понад 90 °C',
    },
    'Radiator 1 sensor open or shorted': {
        "de": 'Kühlkörper-1-Sensor unterbrochen oder kurzgeschlossen',
        "nl": 'Koelplaat-1-sensor onderbroken of kortgesloten',
        "uk": 'Датчик радіатора 1 розірваний або замкнений',
    },
    'Radiator 2 above 73 °C': {
        "de": 'Kühlkörper 2 über 73 °C',
        "nl": 'Koelplaat 2 boven 73 °C',
        "uk": 'Радіатор 2 понад 73 °C',
    },
    'Radiator 2 above 90 °C': {
        "de": 'Kühlkörper 2 über 90 °C',
        "nl": 'Koelplaat 2 boven 90 °C',
        "uk": 'Радіатор 2 понад 90 °C',
    },
    'Radiator 2 sensor open or shorted': {
        "de": 'Kühlkörper-2-Sensor unterbrochen oder kurzgeschlossen',
        "nl": 'Koelplaat-2-sensor onderbroken of kortgesloten',
        "uk": 'Датчик радіатора 2 розірваний або замкнений',
    },
    'Relay check failed (grid relay welded)': {
        "de": 'Relaisprüfung fehlgeschlagen (Netzrelais verschweißt)',
        "nl": 'Relaiscontrole mislukt (netrelais vastgelast)',
        "uk": 'Перевірка реле не пройдена (реле мережі приварилося)',
    },
    'Relay, MOSFET driver or pre-charge fault': {
        "de": 'Relais-, MOSFET-Treiber- oder Vorladefehler',
        "nl": 'Relais-, MOSFET-driver- of voorlaadfout',
        "uk": 'Несправність реле, драйвера MOSFET або попереднього заряду',
    },
    'Short circuit': {
        "de": 'Kurzschluss',
        "nl": 'Kortsluiting',
        "uk": 'Коротке замикання',
    },
    'Shut down by supervisor, retry after 60 s': {
        "de": 'Vom Supervisor abgeschaltet, neuer Versuch nach 60 s',
        "nl": 'Uitgeschakeld door de supervisor, nieuwe poging na 60 s',
        "uk": 'Вимкнено супервізором, повторна спроба через 60 с',
    },
    'Sleep': {
        "de": 'Schlaf',
        "nl": 'Slaap',
        "uk": 'Сон',
    },
    'Software over-current (above 30 A, 3 consecutive samples)': {
        "de": 'Software-Überstrom (über 30 A, 3 Messungen in Folge)',
        "nl": 'Software-overstroom (boven 30 A, 3 opeenvolgende metingen)',
        "uk": 'Програмне перевантаження за струмом (понад 30 А, 3 виміри поспіль)',
    },
    'Software over-current (current loop outside its +/-30 window)': {
        "de": 'Software-Überstrom (Stromregelkreis außerhalb seines ±30-Fensters)',
        "nl": 'Software-overstroom (stroomregelkring buiten zijn ±30-venster)',
        "uk": 'Програмне перевантаження за струмом (контур струму поза вікном ±30)',
    },
    'Standby': {
        "de": 'Standby',
        "nl": 'Stand-by',
        "uk": 'Очікування',
    },
    'Standby / disabled (or no data)': {
        "de": 'Standby / deaktiviert (oder keine Daten)',
        "nl": 'Stand-by / uitgeschakeld (of geen gegevens)',
        "uk": 'Очікування / вимкнено (або немає даних)',
    },
    'State transition timeout (pre-charge, LLC or relay)': {
        "de": 'Zeitüberschreitung beim Zustandswechsel (Vorladung, LLC oder Relais)',
        "nl": 'Time-out bij toestandsovergang (voorlading, LLC of relais)',
        "uk": 'Тайм-аут переходу стану (попередній заряд, LLC або реле)',
    },
    'State-machine shutdown (reason 5)': {
        "de": 'Abschaltung des Zustandsautomaten (Grund 5)',
        "nl": 'Uitschakeling van de toestandsmachine (reden 5)',
        "uk": 'Вимкнення кінцевого автомата (причина 5)',
    },
    'Supervisor fault (low confidence)': {
        "de": 'Supervisor-Fehler (geringe Sicherheit)',
        "nl": 'Supervisorfout (lage zekerheid)',
        "uk": 'Помилка супервізора (низька достовірність)',
    },
    'Voltage Dcover': {
        "de": 'Gleichspannungs-Überschreitung',
        "nl": 'Gelijkspanning-overschrijding',
        "uk": 'Перевищення постійної напруги',
    },
    'Voltage source': {
        "de": 'Spannungsquelle',
        "nl": 'Spanningsbron',
        "uk": 'Джерело напруги',
    },
    'WiFi Abnormal': {
        "de": 'WLAN-Fehler',
        "nl": 'Wifi-storing',
        "uk": 'Збій Wi-Fi',
    },
    'eeprom failure': {
        "de": 'EEPROM-Fehler',
        "nl": 'EEPROM-fout',
        "uk": 'Помилка EEPROM',
    },
    'other system failure': {
        "de": 'Sonstiger Systemfehler',
        "nl": 'Overige systeemfout',
        "uk": 'Інша системна помилка',
    },
    'self-checking failure': {
        "de": 'Selbsttest fehlgeschlagen',
        "nl": 'Zelftest mislukt',
        "uk": 'Самодіагностика не пройдена',
    },
}

UNKNOWN_BIT = {
    "en": "unknown bit {bit}",
    "de": "unbekanntes Bit {bit}",
    "nl": "onbekend bit {bit}",
    "uk": "невідомий біт {bit}",
}


def _code(language: str | None) -> str:
    return str(language or "en").split("-")[0].lower()


def localize(text: str, language: str | None) -> str:
    """The text in one language; unknown text or language gives the English."""
    return TEXTS.get(text, {}).get(_code(language), text)


def unknown_bit(bit: int, language: str | None) -> str:
    """The label for a set bit the register map does not describe."""
    template = UNKNOWN_BIT.get(_code(language), UNKNOWN_BIT["en"])
    return template.format(bit=bit)
