---
title: Installation
---

WatchYourLAN has no login of its own. Everyone who can reach its port can use it, so limit access with a firewall or [put a login in front of it](#adding-a-login).

## Docker Compose

1. Download [docker-compose.yml](https://github.com/gbomacfly/WatchYourLAN/blob/main/docker-compose.yml) and [.env.example](https://github.com/gbomacfly/WatchYourLAN/blob/main/.env.example) into a new folder.
2. Copy `.env.example` to `.env` and adjust the time zone.
3. Start it:

   ```sh
   docker compose up -d
   ```

4. Open `http://<your-server>:8840` and [choose the interface](#set-the-interface).

The database and config file are stored in `./data`, next to the compose file.

## Docker run

```sh
docker run -d --name watchyourlan \
  --restart unless-stopped \
  --network host \
  -e TZ="Europe/Berlin" \
  -v ./data:/data/WatchYourLAN \
  ghcr.io/gbomacfly/watchyourlan
```

Then open `http://<your-server>:8840` and [choose the interface](#set-the-interface).

The network mode must be `host`, because `arp-scan` needs direct access to the network interface.

The same image is on Docker Hub as `gbomacfly/watchyourlan`. Images are built for `amd64`, `arm64` and `arm/v7`.

## Debian and Ubuntu

Add the package source, then install and start WatchYourLAN:

```sh
sudo mkdir -p /etc/apt/keyrings
sudo wget -O /etc/apt/keyrings/gbomacfly.asc https://gbomacfly.github.io/apt/gbomacfly.asc
sudo wget -O /etc/apt/sources.list.d/gbomacfly.sources https://gbomacfly.github.io/apt/gbomacfly.sources
sudo apt update
sudo apt install watchyourlan
sudo systemctl enable --now watchyourlan
```

This also works on Raspberry Pi OS and other systems based on Debian or Ubuntu. Updates then come with the normal system updates. In software centers such as KDE Discover or GNOME Software, you can also search for WatchYourLAN once the package source is set up.

The service does not start by itself after the installation, because the web GUI has no login. On a desktop, you can also start it from the menu entry **WatchYourLAN**.

Then open `http://<your-server>:8840` and [set the interface](#set-the-interface).

The service stores its data in `/etc/watchyourlan/`. Removing the package keeps this data.

If you already installed WatchYourLAN from a downloaded `.deb` file, just add the package source. Your data and settings stay as they are.

The [package source](https://github.com/gbomacfly/apt) also contains [groovelint](https://github.com/gbomacfly/groovelint) and [rbtop](https://github.com/gbomacfly/rbtop).

**Please change if you use the former address**, `https://gbomacfly.github.io/WatchYourLAN/apt`: it will be shut down with a later version. Until then, it still gets all updates of WatchYourLAN. Add the new package source as above and delete the old one:

```sh
sudo rm /etc/apt/sources.list.d/watchyourlan.list /etc/apt/keyrings/watchyourlan.gpg
```

## Other Linux packages

Every [release](https://github.com/gbomacfly/WatchYourLAN/releases/latest) includes `.deb`, `.rpm`, `.apk` and `.tar.gz` files for `386`, `amd64`, `arm` (v5, v6, v7) and `arm64`. They need `arp-scan` and `tzdata`. `curl` and `gawk` keep the MAC vendor database up to date.

For Fedora, download the `.rpm` file for your device and run this in the download folder:

```sh
sudo dnf install ./watchyourlan_*_linux_amd64.rpm
sudo systemctl enable --now watchyourlan
```

Then open `http://<your-server>:8840` and [set the interface](#set-the-interface). To update, install the new `.rpm` file the same way. The running service then restarts by itself, and your data stays. `dnf` reports that it skipped the OpenPGP check, because the packages are not signed.

### Verify a download

Every file of a release has a second one with its SHA-256 checksum, ending in `.sha256`. Download both to the same folder and run, for example:

```sh
sha256sum -c watchyourlan_*_linux_amd64.deb.sha256
```

If the file is complete and unchanged, its name is shown with `OK`. The package source and Docker check this by themselves.

## Home Assistant

With Home Assistant OS, you can run WatchYourLAN as an app (formerly called add-on):

1. [Add the repository with the apps to Home Assistant](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fgbomacfly%2Fha-apps). Or open **Settings > Apps > Install app**, choose **Repositories** in the menu at the top right and add `https://github.com/gbomacfly/ha-apps`.
2. Install **WatchYourLAN** and start it.
3. Click **Open Web UI** and [choose the interface](#set-the-interface). To have WatchYourLAN in the sidebar, turn on **Show in sidebar**.

WatchYourLAN is protected by the login of Home Assistant and can only be opened there. If you need port 8840, for example for Prometheus or the API, turn on **Direct access without login** in the configuration of the app. Then everyone in your network can use it without a login.

It runs on `amd64` and `aarch64` devices. The settings and database are part of the Home Assistant backups.

### The app from the old address

The app used to be in the repository `https://github.com/gbomacfly/WatchYourLAN`. If you installed it from there, you don't have to do anything for now: it still gets updates. The [changelog](https://github.com/gbomacfly/WatchYourLAN/blob/main/CHANGELOG.md) will say so in advance before that ends.

For Home Assistant, the app from the new address is a different one with its own, empty database. Names, history and settings are not moved. Don't run both at the same time, because they use the same port.

### Devices as entities

The [WatchYourLAN integration](https://github.com/gbomacfly/ha-watchyourlan) shows your devices as entities in Home Assistant: a device tracker for each device, its IP address, when it was last seen and its open ports, sensors for the number of devices, an event for new devices and a button to scan. You install it through the Marketplace of Home Assistant, no matter how WatchYourLAN itself is installed. If it runs as an app in Home Assistant, turn on **Direct access without login** first.

## Proxmox VE

A script creates a small Debian container (LXC) with WatchYourLAN, without Docker. In the web interface of Proxmox VE, select your node, open **Shell** and run:

```sh
bash -c "$(wget -qO- https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/scripts/proxmox-lxc.sh)"
```

It is a good idea to [read the script](https://github.com/gbomacfly/WatchYourLAN/blob/main/scripts/proxmox-lxc.sh) first, because it runs as root on your host.

**Default** creates an unprivileged container with 1 core, 512 MB memory and 4 GB disk that gets its address by DHCP. Choose **Advanced** to change the ID, host name, size, VLAN or address. If there are several storages or bridges, the script asks for them. Choose the bridge of the network you want to scan, because WatchYourLAN only sees devices in that network.

At the end, WatchYourLAN is running, the interface is set, and the script shows the address of the web GUI.

| Task | Command on the host |
| ---- | ------------------- |
| Update | `pct exec <ID> -- update` |
| Open a console | `pct enter <ID>` |
| Show the log | `pct exec <ID> -- journalctl -u watchyourlan -n 30` |
| Delete it with all data | `pct stop <ID>; pct destroy <ID>` |

Older containers do not have the command `update` yet. For them, use `pct exec <ID> -- bash -c "apt update && apt upgrade -y"`.

The root account of the container has no password, so use `pct enter` instead of the console in the web interface.

### Without questions

With `YES=1`, the script uses the default values. You can replace them with `CTID`, `CT_HOSTNAME`, `STORAGE`, `TEMPLATE_STORAGE`, `BRIDGE`, `VLAN`, `IP`, `GATEWAY`, `DISK`, `MEMORY` and `CORES`:

```sh
YES=1 BRIDGE=vmbr0 IP=192.168.1.50/24 GATEWAY=192.168.1.1 bash -c "$(wget -qO- https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/scripts/proxmox-lxc.sh)"
```

### Without the script

1. Create a container from a Debian template. Connect its network to the bridge of the network you want to scan, usually `vmbr0`. WatchYourLAN only sees devices in that network.
2. Open the console of the container and run:

   ```sh
   apt update && apt install -y wget
   mkdir -p /etc/apt/keyrings
   wget -O /etc/apt/keyrings/gbomacfly.asc https://gbomacfly.github.io/apt/gbomacfly.asc
   wget -O /etc/apt/sources.list.d/gbomacfly.sources https://gbomacfly.github.io/apt/gbomacfly.sources
   apt update
   apt install watchyourlan
   systemctl enable --now watchyourlan
   ```

3. Open `http://<container-ip>:8840` and [set the interface](#set-the-interface). In a container it is usually `eth0`.

## TrueNAS

On TrueNAS versions with Docker apps (24.10 or newer), you can install WatchYourLAN as a custom app. These steps were tested with TrueNAS 25.10:

1. Open **Datasets**, select your pool and click **Add Dataset**. Name it `watchyourlan` and keep the default values.
2. Open **Apps > Discover Apps**, click the three-dot menu and choose **Install via YAML**. If TrueNAS asks for a pool for apps first, choose one.
3. Enter `watchyourlan` as the name and paste this under **Custom Config**. Adjust the path to your dataset and the time zone:

   ```yaml
   services:
     watchyourlan:
       image: ghcr.io/gbomacfly/watchyourlan:latest
       network_mode: host
       restart: unless-stopped
       environment:
         TZ: "Europe/Berlin"
       volumes:
         - /mnt/tank/watchyourlan:/data/WatchYourLAN
   ```

4. Click **Save**. When the app is running, open `http://<truenas-ip>:8840` and [choose the interface](#set-the-interface).

## Unraid

WatchYourLAN is available in [Community Applications](https://ca.unraid.net/apps/watchyourlan-gbomacfly-1wrcytp0dyb36x):

1. Open **Apps** and search for `WatchYourLAN-gbomacfly`. The entry **WatchYourLAN** without the addition is the original project.
2. Click **Install**.
3. Check **Interfaces**. It is usually `br0`, or `bond0` or `eth0` if bridging is off. Several are separated by spaces.
4. Click **Apply** and open `http://<unraid-ip>:8840`.

If you don't have the **Apps** tab, download the [template](https://github.com/gbomacfly/unraid-templates) in the terminal of Unraid. Then open **Docker > Add Container**, choose **WatchYourLAN-gbomacfly** under **Template** and continue with step 3:

```sh
wget -O /boot/config/plugins/dockerMan/templates-user/my-WatchYourLAN-gbomacfly.xml https://raw.githubusercontent.com/gbomacfly/unraid-templates/main/templates/watchyourlan-gbomacfly.xml
```

The network type must stay on **Host**. If the original WatchYourLAN is running, stop it first, because both use port 8840. Questions are welcome in the [Unraid forum](https://forums.unraid.net/topic/201771-docker-watchyourlan-fork-netzwerkscanner-mit-weboberfl%C3%A4che-tester-gesucht/).

## Synology, CasaOS, ZimaOS, OpenMediaVault and Portainer

These systems take a Docker Compose file. This one works without an `.env` file. Adjust the time zone and replace `/path/to/watchyourlan` with a folder for the data:

```yaml
services:
  watchyourlan:
    image: ghcr.io/gbomacfly/watchyourlan:latest
    container_name: watchyourlan
    network_mode: host
    restart: unless-stopped
    environment:
      TZ: "Europe/Berlin"
    volumes:
      - /path/to/watchyourlan:/data/WatchYourLAN
```

| System | Where to paste it | Example for the folder |
| ------ | ----------------- | ---------------------- |
| Synology (Container Manager, DSM 7.2 or newer) | **Project > Create**, with **Create docker-compose.yml** as the source | `/volume1/docker/watchyourlan` |
| CasaOS, ZimaOS | **App Store > Custom Install > Import** | `/DATA/AppData/watchyourlan` |
| OpenMediaVault (compose plugin) | **Services > Compose > Files > Add**, then select the file and click **Up** | a folder on your data drive |
| Portainer | **Stacks > Add stack > Web editor**, then **Deploy the stack** | `/opt/watchyourlan` |

On Synology, create the folder in File Station first. Names of buttons can differ slightly between versions. These systems have not been tested one by one, so [reports](https://github.com/gbomacfly/WatchYourLAN/discussions) are welcome.

Then open `http://<your-server>:8840` and [choose the interface](#set-the-interface). The network mode must stay `host`.

## Homebrew on Linux

```sh
brew install gbomacfly/tap/watchyourlan
sudo "$(brew --prefix)/bin/watchyourlan" -d /etc/watchyourlan
```

Scanning needs root rights. There are no macOS builds.

## Set the interface

WatchYourLAN needs to know which network interface to scan. Without it, no devices show up.

1. Open WatchYourLAN. As long as no interface is set, the overview lists the ones it found, with their addresses.
2. Select the interface of your home network and click **Start scan**. The recommended one is already selected and usually right.

   To scan several networks, select more than one, for example `br0` and `br1`.

The first devices usually show up within a minute. You can change the interfaces later in the configuration under **Scan settings > Interfaces**. If one of them no longer exists on the device, you see a message there. A device that is found through several interfaces is only listed once. For VLANs, see [VLANs and arp-scan](VLAN_ARP_SCAN.md).

**Docker:** You can also set the interfaces as `IFACES`, for example in `.env`. Separate several with spaces: `IFACES=br0 br1`. This then replaces the choice from the web GUI at every start.

### Finding the name yourself

Run this on the computer running WatchYourLAN. With Docker, run it on the host, not in the container:

```sh
ip route show default
```

The name after `dev` is your interface, here `enp3s0`:

```
default via 192.168.1.1 dev enp3s0 proto dhcp src 192.168.1.20 metric 100
```

If there are several lines, use the one whose address belongs to your home network. Names such as `tun0` or `wg0` belong to a VPN and `docker0` to Docker, so they are not the right ones.

In Home Assistant, you find the name under **Settings > System > Network**. The terminal app shows the interface of its own container instead, usually `eth0`.

### No devices show up

The log says why a scan failed, for example because an interface does not exist:

```sh
journalctl -u watchyourlan -n 30   # Linux package
docker logs --tail 30 watchyourlan # Docker
```

In Home Assistant, the log is on the page of the app.

## Updating

With Docker Compose:

```sh
docker compose pull
docker compose up -d
```

On Debian and Ubuntu with the package source, WatchYourLAN is updated together with the system, for example with `sudo apt update && sudo apt upgrade`. On TrueNAS, update the image of the app. On Unraid, click **Check for Updates** on the Docker page. Otherwise install the package from the new release, or run `brew upgrade watchyourlan`.

## Adding a login

You can put WatchYourLAN behind a tool such as Authelia, or the simple login proxy [ForAuth](https://github.com/aceberg/ForAuth). [docker-compose-auth.yml](https://github.com/gbomacfly/WatchYourLAN/blob/main/docker-compose-auth.yml) is an example with ForAuth.

> **Warning:** Because WatchYourLAN runs in the `host` network, its own port stays reachable without a login. Block it with a firewall.

If your reverse proxy serves WatchYourLAN under a path such as `/lan`, it must remove the path from the request and send it in the header `X-Forwarded-Prefix`.
