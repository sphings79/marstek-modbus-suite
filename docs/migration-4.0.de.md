# Umstieg auf 4.0.0

🇬🇧 [English version](migration-4.0.md)

4.0.0 benennt die Domain der Integration von `marstek_modbus` in `marstek_modbus_suite` um. Der
alte Name gehört zu [ViperRNMC/marstek_venus_modbus](https://github.com/ViperRNMC/marstek_venus_modbus),
und zwei Integrationen können sich keine Domain teilen.

Home Assistant kann über einen Domain-Wechsel hinweg nicht aktualisieren. Wer 4.0.0 über eine
ältere Version installiert, bekommt den Hinweis *„changed its domain … uninstall it and install it
again“*. Das ist zu erwarten.

## Vor dem Start

1. **3.2.0** oder eine spätere 3.x-Version installieren und Home Assistant neu starten. Sie
   speichert selbst einen Snapshot deiner Batterien. Jede Batterie muss unter Geräte & Dienste
   aktiviert sein; eine deaktivierte wird nicht erfasst.
2. **Lösche nichts, bevor dir 4.0.0 angeboten wird.**

## Schritte

1. Ein Backup erstellen. Nur darüber geht es zurück.
2. Unter **Einstellungen → Geräte & Dienste → Marstek Modbus Suite** jede Batterie löschen.
   Die Historie der Entitäten nicht aus dem Recorder entfernen.
3. **Marstek Modbus Suite** im Marketplace deinstallieren (HACS bis Home Assistant 2026.10).
4. Neu herunterladen.
5. Home Assistant neu starten.
6. Die Integration **Marstek Modbus Suite** hinzufügen und die Wiederherstellung aus dem Snapshot
   wählen. Für jede Batterie wiederholen.

## Was zurückkommt

| | Mit Snapshot | Ohne Snapshot |
|---|---|---|
| Verbindung und Optionen | wiederhergestellt | neu eingeben |
| Standard-Entity-IDs | wiederhergestellt | gleich, bei gleichem Gerätenamen |
| Eigene Entity-IDs, Namen, Icons | wiederhergestellt | verloren |
| Bereiche, Labels, aktivierte und versteckte Entitäten | wiederhergestellt | verloren |
| Historie | läuft unter gleicher Entity-ID weiter | läuft unter gleicher Entity-ID weiter |

Automationen, die den Service `marstek_modbus.set_wifi` aufrufen, müssen auf
`marstek_modbus_suite.set_wifi` geändert werden.
