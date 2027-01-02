---
title: User Guide
---

## Host list

The start page (**Overview**) lists all known devices. A green dot means the device answered the last scan.

- **Filter:** Click one of the tiles at the top (all, online, offline, known, unknown), use the filter menus, or pick a tag in the sidebar. **Reset** clears the filter.
- **Known and unknown:** New devices start as unknown. Switch a device to known once you have recognized it.
- **Details:** Click a name to open the device's page.

### Editing several devices

Click **Edit** to rename devices directly in the list, or select several to:

- set tags, separated by commas. This replaces their existing tags, and an empty field removes them all.
- delete them
- run a port scan on all of them. Devices that are offline are skipped.

Click **Done** when you are done.

> **Note:** A deleted device comes back as a new, unknown device if it is found again in a later scan.

### Removing offline devices

Click **Clean up** to remove all devices that are offline, for example after you switched to another interface. The button only appears if there are any, and it asks before it removes something. The current filter doesn't matter.

WatchYourLAN can also do this by itself: under **Configuration > Scan settings > Remove offline devices after (days)**, enter for example `30`. This is off by default. If no device is online at all, nothing is removed, because then the scan probably doesn't work.

Known devices and devices with tags are always kept. To remove one of those, use **Edit** or its device page.

### Interface colors

If you scan several networks, you can give each interface its own color. Turn it on under **Configuration > Scan settings > Interface colors** and choose any color you like.

In the overview and the history, each device then has a stripe in the color of its interface. Interfaces without a color stay as they are.

## Device page

Here you can rename a device, edit its tags, mark it as known, wake it with **Wake-on-LAN** or delete it. Below that you see its online history for a day of your choice.

Use the **←** and **→** keys to go to the previous or next device. **Back to the overview** leads to its place in the list.

If a device has several IP addresses, for example a router with one in every network, the overview shows their number next to the main address. The others are listed on the device page under **Other IPs**.

![Device page with details, port scan results and online history](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-device.png)

## Port scan

Enter a port range on the device page and click **Scan**. Without a range, all 65535 TCP ports are checked. For each open port you see the usual service name and, if the service sends one, its banner.

- The scan is controlled by your browser, so keep the page open until it is done.
- **Stop/Continue** pauses and resumes a scan.
- Results are saved when a scan finishes. A new scan only replaces results within its own port range.
- If the device stops answering, the scan ends early.

Only scan devices that you are allowed to scan.

## History

**History** shows when each device was online. Each box is one scan, with the newest first: filled means online, empty means offline. Entries are kept for 48 hours by default. Change this with [`TRIM_HIST`](CONFIGURATION.md#scan-settings).

![History page with online and offline times of each device](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-history.png)

## Free IPs

**Free IPs** shows which addresses in your network are not in use, for example to give a device a fixed address. For each scanned network, you see the free ranges and a map of all addresses. Click a taken address to open its device.

![Free IPs with the free ranges and a map of all addresses](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-free-ips.png)

- **Free** means that no device has been found at this address so far. Devices that are switched off or don't answer can still use it. Make sure before you assign an address.
- Devices with several addresses take up all of them that answered in the last scan.
- Only IPv4 is supported, because `arp-scan` can't find IPv6 addresses.
- Devices that are **offline** count as taken, because they may want their address back. Remove old ones with **Clean up**.
- Your router can still hand out a free address by itself. For fixed addresses, choose one outside of its DHCP range.

In networks with more than 1022 addresses, the map shows 256 addresses at a time. Choose the range above the map. If the network has more than 64 such ranges, for example `10.0.0.0/8`, the list only contains the ones with devices. To see another one, enter any address in it.

Networks that are only scanned with `ARP_STRS` don't show up here.

## Notifications

WatchYourLAN can tell you about new devices through [Shoutrrr](https://shoutrrr.nickfedor.com/latest/services/overview/), which supports Telegram, Discord, email, Gotify, ntfy and many more.

1. Open **Configuration** and enter your service's address in **Shoutrrr URL**.
2. Click **Save**.
3. Click **Test notification** to check it. If it fails, the page shows the reason.

The easiest way is [ntfy](https://ntfy.sh), without an account: Install the app on your phone and subscribe to a topic with a name that is hard to guess, because anyone who knows it can read along. If your topic is `my-topic`, the Shoutrrr URL is `ntfy://ntfy.sh/my-topic`.

For email, the URL looks like this:

```
smtp://user:password@mail.example.com:587/?fromaddress=wyl@example.com&toaddresses=me@example.com
```

Leave out `user:password@` if your mail server needs no login, for example with a relay in your own network. If the user name or password contains special characters, write them percent-encoded, for example `%40` for `@`. Many mail servers in a home network have no valid certificate, then sending fails with an error about the certificate. Add one of these to the end of the URL:

- `&usestarttls=no` sends without encryption.
- `&skiptlsverify=yes` encrypts, but does not check the certificate.

WatchYourLAN introduces itself to the mail server with the name of the device it runs on. If your mail server expects a different one, add `&clienthost=wyl.example.com`.

For all other services, the [Shoutrrr documentation](https://shoutrrr.nickfedor.com/latest/services/overview/) shows what the URL looks like. You can also put it together in the [playground](https://shoutrrr.nickfedor.com/latest/playground/).

A notification looks like this:

```
New device in the network: Printer (192.168.1.50)

Name: Printer
IP address: 192.168.1.50
MAC address: 00:11:22:33:44:55
Vendor: Brother
Interface: br0

View: http://192.168.1.10:8840/host/12

WatchYourLAN on server
```

The first line is the title, for email the subject. For a title of your own that is always the same, add `title=My title` to the URL, for the first option after `?`, for all others after `&`. For email, `subject=My subject` works as well.

Notifications are in the language set under **Configuration > Language**. With **Automatic**, they are in English, because there is no browser to follow.

The link leads to the page of the new device. It uses the IP address of the device WatchYourLAN runs on. If you open the web GUI at a different address, for example behind a reverse proxy, enter it in **Address of this page**. In Home Assistant, there is only a link if you enter an address, and it always leads to that address.

## Custom vendor names

If the vendor of a device is missing or not helpful, for example for virtual machines or homemade hardware, set your own under **Configuration > Scan settings > Custom MAC vendors**. The [FAQ](FAQ.md#allow-custom-mac-vendor-overrides) explains how.

## On the phone

On narrow screens, the button at the top left opens the menu with the pages, tags and color mode. The host list then only shows the most important columns. Open a device to see the rest.

## Language

The web GUI is available in English and German. By default it follows your browser. To choose a language yourself, open **Configuration**, set **Language** and click **Save**.

The setting applies to everyone who uses this WatchYourLAN.

## Light and dark mode

The button at the bottom of the sidebar switches between light, dark and system.
