# WatchYourLAN

*Deutsche Anleitung: [gbomacfly.github.io/WatchYourLAN/de](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#home-assistant)*

## Setup

1. Start the app and click **Open Web UI**. To have it in the sidebar, turn on **Show in sidebar**.
2. Choose the network interface of your home network. The recommended one is usually right.

The first devices usually show up within a minute.

All settings are in the web GUI of WatchYourLAN, so the app has no options in Home Assistant. They are explained in the [documentation](https://gbomacfly.github.io/WatchYourLAN/).

## Good to know

- **Port 8840 has no login:** Inside Home Assistant, WatchYourLAN is protected by its login. But everyone in your network can also open `http://<home-assistant>:8840` directly, so do not make this port reachable from the internet.
- **Host network:** The app runs in the network of the host and may send raw network packets (`NET_RAW`). Otherwise it can't find the devices in your network.
- **Port:** Do not change the port in the settings of WatchYourLAN, otherwise Home Assistant can no longer open it. Port 8840 must be free, so don't run a second WatchYourLAN on the same device.
- **Data:** The database and settings are part of the Home Assistant backups. The app is stopped for a moment during a backup.

## Help

Please report problems on [GitHub](https://github.com/gbomacfly/WatchYourLAN/issues).

WatchYourLAN is released under the MIT license.
