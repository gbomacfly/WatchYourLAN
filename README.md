<h1><a href="https://github.com/gbomacfly/WatchYourLAN">
    <img src="https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/logo.png" width="20" />
</a>WatchYourLAN</h1>

**English** · [Deutsch](README.de.md)

[![CI](https://github.com/gbomacfly/WatchYourLAN/actions/workflows/ci.yml/badge.svg)](https://github.com/gbomacfly/WatchYourLAN/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/gbomacfly/WatchYourLAN)](https://github.com/gbomacfly/WatchYourLAN/releases)
[![Docker](https://img.shields.io/badge/ghcr.io-watchyourlan-blue.svg?logo=docker&logoColor=white)](https://github.com/gbomacfly/WatchYourLAN/pkgs/container/watchyourlan)
[![Docker Hub](https://img.shields.io/badge/Docker%20Hub-gbomacfly%2Fwatchyourlan-blue.svg?logo=docker&logoColor=white)](https://hub.docker.com/r/gbomacfly/watchyourlan)
[![Docs](https://img.shields.io/badge/docs-GitHub%20Pages-blue.svg)](https://gbomacfly.github.io/WatchYourLAN/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> [!NOTE]
> **This is a fork of [aceberg/WatchYourLAN](https://github.com/aceberg/WatchYourLAN)**, created because the original project has seen very little activity lately. All credit for the original design and the vast majority of the codebase goes to [aceberg](https://github.com/aceberg) — this fork builds on that work rather than replacing it.
>
> New here are, among other things, a redesigned web GUI in English and German with a light and a dark mode that also works on phones, several tags per device, port scans with saved results, a map of free IP addresses, cleaning up offline devices, your own vendor names, a vendor database that updates itself, and packages for Docker, Linux, Home Assistant, Proxmox VE and Unraid. See the [changelog](CHANGELOG.md) for the full list.
>
> Please consider supporting the original author too: [aceberg#donate](https://github.com/aceberg#donate).

Lightweight network IP scanner with web GUI:

- Lists all devices in your network
- Notifies you when a new device shows up, for example by email, Telegram or ntfy
- Records when each device was online or offline
- Shows which IP addresses are free
- Finds open TCP ports and wakes devices with Wake-on-LAN
- Sends data to Home Assistant, `InfluxDB2` or `Prometheus`, for example for a `Grafana` dashboard

![Screenshot light mode](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-light.png)
![Screenshot dark mode](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-dark.png)

> [!WARNING]
> **Changes in this fork are written by an AI** (Claude, Anthropic), and **no human has reviewed them line by line.**
> This does not apply to aceberg's original code. Use at your own risk, see [LICENSE](LICENSE).

## Quick start

<details>
  <summary>Expand</summary>

```sh
docker run -d --name watchyourlan \
  --restart unless-stopped \
  --network host \
  -e TZ="Europe/Berlin" \
  -v ./data:/data/WatchYourLAN \
  ghcr.io/gbomacfly/watchyourlan
```

Then open http://localhost:8840 and [choose the network interface](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#set-the-interface) to scan. The network mode must be `host`, because `arp-scan` needs direct access to it.

The same image is also published to Docker Hub as `gbomacfly/watchyourlan` - swap the image name above if you prefer pulling from there.

Or use the [docker-compose.yml](docker-compose.yml) in this repo together with `.env.example` (copy it to `.env` and adjust your values).

</details>

## Auth

<details>
  <summary>Expand</summary>

**WatchYourLAN** does not have built-in auth option. But you can use it with SSO tools like Authelia, or the simple auth app [ForAuth](https://github.com/aceberg/ForAuth) by aceberg.
Here is an example [docker-compose-auth.yml](docker-compose-auth.yml).

> :warning:  **WARNING!**
> Please, don't forget that WYL needs `host` network mode to work. So, WYL port will be exposed in this setup. You need to limit access to it with firewall or other measures.

</details>

## Home Assistant

[![Add the repository to Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fgbomacfly%2Fha-apps)

WatchYourLAN is also available as an app (add-on) for Home Assistant OS, see the [instructions](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#home-assistant).

The [integration](https://github.com/gbomacfly/ha-watchyourlan) brings the devices into Home Assistant as entities: who is at home, the IP address and open ports of each device, how many devices are online, and an event for each new device. It works with every installation of WatchYourLAN.

## Proxmox VE

Creates a container with WatchYourLAN. Run it in the shell of the host, see the [instructions](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#proxmox-ve):

```sh
bash -c "$(wget -qO- https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/scripts/proxmox-lxc.sh)"
```

## Unraid, TrueNAS, Synology and others

There are instructions for [Unraid](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#unraid), [TrueNAS](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#truenas) and [Synology, CasaOS, ZimaOS, OpenMediaVault and Portainer](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#synology-casaos-zimaos-openmediavault-and-portainer).

## Install on Linux

<details>
  <summary>Expand</summary>

This fork publishes its own binary packages (`.deb`, `.rpm`, `.apk`, `.tar.gz`) via [GoReleaser](https://goreleaser.com/) on every tagged release - see the [Releases page](https://github.com/gbomacfly/WatchYourLAN/releases/latest). The packages are built automatically; if one doesn't install or run properly on your system, please [open an issue](https://github.com/gbomacfly/WatchYourLAN/issues).

For Debian, Ubuntu and Raspberry Pi OS there is a [package source](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#debian-and-ubuntu), so updates come with your normal system updates.

With [Homebrew on Linux](https://docs.brew.sh/Homebrew-on-Linux) (there are no macOS builds):

```sh
brew install gbomacfly/tap/watchyourlan
```

Supported architectures: `386`, `amd64`, `arm` (`v5`/`v6`/`v7`), `arm64`.
Dependencies: `arp-scan`, `tzdata`.

The `.deb`/`.rpm` packages also install a systemd service; see [backend/configs/install.sh](backend/configs/install.sh) if you're installing from the `.tar.gz` archive manually.

</details>

## Documentation

The full documentation is at **[gbomacfly.github.io/WatchYourLAN](https://gbomacfly.github.io/WatchYourLAN/)** ([auf Deutsch](https://gbomacfly.github.io/WatchYourLAN/de/)):

- [Installation](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html)
- [User Guide](https://gbomacfly.github.io/WatchYourLAN/USER_GUIDE.html)
- [Configuration](https://gbomacfly.github.io/WatchYourLAN/CONFIGURATION.html), with all settings, the config file and command line options
- [VLANs and arp-scan arguments](https://gbomacfly.github.io/WatchYourLAN/VLAN_ARP_SCAN.html)
- [API Reference](https://gbomacfly.github.io/WatchYourLAN/API.html)
- [FAQ](https://gbomacfly.github.io/WatchYourLAN/FAQ.html)

> [!NOTE]
> The web GUI is fully offline-capable - no CDN or external assets are loaded at runtime.

## Contributing

- [Contributing](CONTRIBUTING.md)
- [Report a security problem](SECURITY.md)
- [Accessibility](ACCESSIBILITY.md)
- [Code of conduct](CODE_OF_CONDUCT.md)

## API & Integrations

<details>
  <summary>Expand</summary>

### API
See the [API Reference](https://gbomacfly.github.io/WatchYourLAN/API.html).

### Integrations
These are built against upstream `aceberg/WatchYourLAN` and haven't been verified against this fork's API additions (e.g. the `tags` endpoints):
- [ArchLinux (AUR)](https://aur.archlinux.org/packages/watch-your-lan) by `gilcu3`
- [Python API client](https://github.com/drwahl/py-watchyourlanclient) by [drwahl](https://github.com/drwahl)
- [Umbrel](https://apps.umbrel.com/app/watch-your-lan) by [Jasper](https://github.com/ceramicwhite)
- [YunoHost](https://apps.yunohost.org/app/watchyourlan)
</details>

## Thanks
<details>
  <summary>Expand</summary>

- [aceberg](https://github.com/aceberg) for the original WatchYourLAN, which this fork is built on
- [MAM59](https://forums.unraid.net/profile/143871-mam59/) from the Unraid forum for testing on Unraid and many ideas, such as cleaning up the list, better notifications and the address map for large networks
- All go packages listed in [dependencies](https://github.com/gbomacfly/WatchYourLAN/network/dependencies)
- Favicon and logo: [Access point icons created by Freepik - Flaticon](https://www.flaticon.com/free-icons/access-point)
- [Tailwind CSS](https://tailwindcss.com/)

</details>
