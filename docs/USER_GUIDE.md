---
title: User Guide
---

Parts of the web GUI are in German. This guide gives the German labels where you need them.

## Host list

The start page (**Übersicht**) lists all known devices. A green dot means the device answered the last scan.

- **Filter:** Click one of the tiles at the top (all, online, offline, known, unknown), use the filter menus, or pick a tag in the sidebar. **Zurücksetzen** clears the filter.
- **Known and unknown:** New devices start as unknown. Switch a device to known once you have recognized it.
- **Details:** Click a name to open the device's page.

### Editing several devices

Click **Bearbeiten** to rename devices directly in the list, or select several to:

- set tags, separated by commas. This replaces their existing tags, and an empty field removes them all.
- delete them
- run a port scan on all of them. Devices that are offline are skipped.

Click **Fertig** when you are done.

> **Note:** A deleted device comes back as a new, unknown device if it is found again in a later scan.

## Device page

Here you can rename a device, edit its tags, mark it as known, wake it with **Wake-on-LAN** or delete it. Below that you see its online history for a day of your choice.

Use the **←** and **→** keys to go to the previous or next device.

![Device page with details, port scan results and online history](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-device.png)

## Port scan

Enter a port range on the device page and click **Scan**. Without a range, all 65535 TCP ports are checked. For each open port you see the usual service name and, if the service sends one, its banner.

- The scan is controlled by your browser, so keep the page open until it is done.
- **Stop/Continue** pauses and resumes a scan.
- Results are saved when a scan finishes. A new scan only replaces results within its own port range.
- If the device stops answering, the scan ends early.

Only scan devices that you are allowed to scan.

## History

**Verlauf** shows when each device was online. Entries are kept for 48 hours by default. Change this with [`TRIM_HIST`](CONFIGURATION.md#scan-settings).

![History page with online and offline times of each device](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-history.png)

## Notifications

WatchYourLAN can tell you about new devices through [Shoutrrr](https://nicholas-fedor.github.io/shoutrrr/), which supports Telegram, Discord, email, Gotify, ntfy and many more.

1. Open **Konfiguration** and enter your service's address in **Shoutrrr URL**.
2. Click **Save**.
3. Click **Test notification** to check it.

## Custom vendor names

If the vendor of a device is missing or not helpful, for example for virtual machines or homemade hardware, set your own under **Konfiguration > Scan settings > Custom MAC vendors**. The [FAQ](FAQ.md#allow-custom-mac-vendor-overrides) explains how.

## Light and dark mode

The button at the bottom of the sidebar switches between light, dark and system.
