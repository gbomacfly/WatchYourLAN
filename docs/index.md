---
title: WatchYourLAN Documentation
---

# WatchYourLAN Documentation

This is the documentation site for [gbomacfly/WatchYourLAN](https://github.com/gbomacfly/WatchYourLAN),
a fork of [aceberg/WatchYourLAN](https://github.com/aceberg/WatchYourLAN).

For installation, quick start, and configuration reference, see the
[project README](https://github.com/gbomacfly/WatchYourLAN#readme).

## Guides

- **[API Reference](API.md)** - every REST endpoint the backend exposes
  (`/api/all`, `/api/host/:id`, tags, port scanning, Wake-on-LAN, and more),
  with request/response shapes and `curl` examples.
- **[VLAN / Multi-Interface ARP Scanning](VLAN_ARP_SCAN.md)** - how to point
  `arp-scan` at specific interfaces, VLANs, or custom argument strings when
  the defaults don't fit your network.
- **[FAQ](https://github.com/gbomacfly/WatchYourLAN/blob/main/FAQ.md)** -
  answers to common questions (outdated vendor names, custom MAC overrides,
  and more).

## Project & Community

- **[CHANGELOG](https://github.com/gbomacfly/WatchYourLAN/blob/main/CHANGELOG.md)**
  - what changed in each fork release.
- **[CONTRIBUTING](https://github.com/gbomacfly/WatchYourLAN/blob/main/CONTRIBUTING.md)**
  - how to build the project locally and submit changes.
- **[SECURITY](https://github.com/gbomacfly/WatchYourLAN/blob/main/SECURITY.md)**
  - how to report a vulnerability.
- **[ACCESSIBILITY](https://github.com/gbomacfly/WatchYourLAN/blob/main/ACCESSIBILITY.md)**
  - what's implemented and what's known to still be missing.
- **[CODE OF CONDUCT](https://github.com/gbomacfly/WatchYourLAN/blob/main/CODE_OF_CONDUCT.md)**

## Getting the app

- Docker image: `ghcr.io/gbomacfly/watchyourlan` (see the README's Quick
  Start section for a `docker run` one-liner and a ready-to-use
  `docker-compose.yml`)
- Source: [github.com/gbomacfly/WatchYourLAN](https://github.com/gbomacfly/WatchYourLAN)
