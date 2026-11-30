# Moving to 4.0.0

🇩🇪 [Deutsche Fassung](migration-4.0.de.md)

4.0.0 renames the integration domain from `marstek_modbus` to `marstek_modbus_suite`. The old name
belongs to [ViperRNMC/marstek_venus_modbus](https://github.com/ViperRNMC/marstek_venus_modbus),
and two integrations cannot share one domain.

Home Assistant cannot update across a domain change. Trying to install 4.0.0 over an older version
fails with *"changed its domain … uninstall it and install it again"*. This is expected.

## Before you start

1. Install **3.2.0** or later of the 3.x line and restart Home Assistant. It saves a snapshot of
   your batteries on its own. Every battery has to be enabled under Devices & services; a disabled one is not captured.
2. **Delete nothing until 4.0.0 is offered to you.**

## Steps

1. Create a backup. Restoring it is the only way back.
2. Delete every battery under **Settings → Devices & services → Marstek Modbus Suite**.
   Do not purge the recorder history of its entities.
3. Uninstall **Marstek Modbus Suite** in the Marketplace (HACS on Home Assistant 2026.10 and older).
4. Download it again.
5. Restart Home Assistant.
6. Add the integration **Marstek Modbus Suite** and choose to restore from the snapshot. Repeat
   this for each battery.

## What comes back

| | With the snapshot | Without it |
|---|---|---|
| Connection settings and options | restored | enter again |
| Default entity ids | restored | same, if you enter the same device name |
| Renamed entity ids, names, icons | restored | lost |
| Areas, labels, enabled and hidden entities | restored | lost |
| History | continues under the same entity id | continues under the same entity id |

Automations that call the service `marstek_modbus.set_wifi` have to be changed to
`marstek_modbus_suite.set_wifi`.
