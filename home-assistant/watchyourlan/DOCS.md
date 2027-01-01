# WatchYourLAN

*Deutsche Anleitung: [gbomacfly.github.io/WatchYourLAN/de](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#home-assistant)*

## Setup

1. Start the app and click **Open Web UI**. To have it in the sidebar, turn on **Show in sidebar**.
2. Select the network interface of your home network and click **Start scan**. The recommended one is already selected and usually right. To scan several networks, select more than one.

The first devices usually show up within a minute.

Almost all settings are in the web GUI of WatchYourLAN. They are explained in the [documentation](https://gbomacfly.github.io/WatchYourLAN/).

## Option: Direct access without login

Off by default: WatchYourLAN can only be opened in Home Assistant. Other devices get an error message on port 8840.

Turn it on if you need the port, for example for Prometheus, the API or the [integration](https://github.com/gbomacfly/ha-watchyourlan) that shows your devices as entities. Then everyone in your network can open `http://<home-assistant>:8840` and change settings without a login. Never make this port reachable from the internet. Restart the app after changing the option.

## Good to know

- **Host network:** The app runs in the network of the host and may send raw network packets (`NET_RAW`). Otherwise it can't find the devices in your network.
- **Port:** Do not change the port in the settings of WatchYourLAN, otherwise Home Assistant can no longer open it. Port 8840 must be free, so don't run a second WatchYourLAN on the same device.
- **Data:** The database and settings are part of the Home Assistant backups. The app is stopped for a moment during a backup.

## Help

Please report problems on [GitHub](https://github.com/gbomacfly/WatchYourLAN/issues).

WatchYourLAN is released under the MIT license.
