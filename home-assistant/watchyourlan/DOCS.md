# WatchYourLAN

*Deutsche Anleitung: [gbomacfly.github.io/WatchYourLAN/de](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#home-assistant)*

## Setup

1. Start the app.
2. In Home Assistant, open **Settings > System > Network** and note the name of your network interface, for example `end0`, `enp1s0` or `wlan0`.
3. Click **Open Web UI** on the page of the app.
4. Open **Configuration**, enter the name under **Scan settings > Interfaces** and click **Save**.

The first devices show up after one to two minutes.

All settings are in the web GUI of WatchYourLAN, so the app has no options in Home Assistant. They are explained in the [documentation](https://gbomacfly.github.io/WatchYourLAN/).

## Good to know

- **No login:** The web GUI has no login of its own. Everyone in your network can open it on port 8840, so do not make this port reachable from the internet.
- **Host network:** The app runs in the network of the host and may send raw network packets (`NET_RAW`). Otherwise it can't find the devices in your network.
- **Port:** Do not change the port in the settings of WatchYourLAN, otherwise **Open Web UI** no longer works. Port 8840 must be free, so don't run a second WatchYourLAN on the same device.
- **Data:** The database and settings are part of the Home Assistant backups. The app is stopped for a moment during a backup.

## Help

Please report problems on [GitHub](https://github.com/gbomacfly/WatchYourLAN/issues).

WatchYourLAN is released under the MIT license.
