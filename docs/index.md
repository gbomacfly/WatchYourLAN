---
title: WatchYourLAN Documentation
---

WatchYourLAN is a lightweight network IP scanner with a web GUI. It regularly scans your network with `arp-scan` and shows which devices are there.

![Host list in WatchYourLAN](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-light.png)

## What it does

- Lists all devices in your network, with name, IP and MAC address and hardware vendor
- Notifies you when an unknown device shows up
- Records when each device was online or offline
- Shows which IP addresses in your network are free
- Scans devices for open TCP ports and reads service banners
- Groups devices with tags
- Wakes devices with Wake-on-LAN
- Exports data to InfluxDB2 and Prometheus, for example for Grafana
- Brings the devices into [Home Assistant](INSTALLATION.md#home-assistant) as entities

## Where to start

1. [Install WatchYourLAN](INSTALLATION.md), with Docker, as a Linux package, or on Home Assistant, Proxmox VE, Unraid, TrueNAS and others.
2. Read the [User Guide](USER_GUIDE.md) to find your way around the web GUI.
3. Look up settings in the [Configuration](CONFIGURATION.md) reference.

For special cases, see [VLANs and arp-scan arguments](VLAN_ARP_SCAN.md), the [API Reference](API.md) and the [FAQ](FAQ.md).

## About this fork

This is a fork of [aceberg/WatchYourLAN](https://github.com/aceberg/WatchYourLAN). The original design and most of the code are by [aceberg](https://github.com/aceberg). The [changelog](https://github.com/gbomacfly/WatchYourLAN/blob/main/CHANGELOG.md) lists what is different here. The changes in this fork are written by an AI (Claude, Anthropic), and no human has reviewed them line by line. This does not apply to the original code.

To help out, see [how to contribute](https://github.com/gbomacfly/WatchYourLAN/blob/main/CONTRIBUTING.md). Please report security problems [privately](https://github.com/gbomacfly/WatchYourLAN/blob/main/SECURITY.md).
