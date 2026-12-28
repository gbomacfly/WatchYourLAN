---
title: Installation
---

WatchYourLAN has no login of its own. Everyone who can reach its port can use it, so limit access with a firewall or [put a login in front of it](#adding-a-login).

## Docker Compose

1. Download [docker-compose.yml](https://github.com/gbomacfly/WatchYourLAN/blob/main/docker-compose.yml) and [.env.example](https://github.com/gbomacfly/WatchYourLAN/blob/main/.env.example) into a new folder.
2. Copy `.env.example` to `.env` and set `IFACES` to the network interface to scan, for example `eth0`. `ip link show` lists your interfaces.
3. Start it:

   ```sh
   docker compose up -d
   ```

4. Open `http://<your-server>:8840`.

The database and config file are stored in `./data`, next to the compose file.

## Docker run

```sh
docker run -d --name watchyourlan \
  --restart unless-stopped \
  --network host \
  -e IFACES="eth0" \
  -e TZ="Europe/Berlin" \
  -v ./data:/data/WatchYourLAN \
  ghcr.io/gbomacfly/watchyourlan
```

The network mode must be `host`, because `arp-scan` needs direct access to the network interface.

The same image is on Docker Hub as `gbomacfly/watchyourlan`. Images are built for `amd64`, `arm64` and `arm/v7`.

## Linux packages

Every [release](https://github.com/gbomacfly/WatchYourLAN/releases/latest) includes `.deb`, `.rpm`, `.apk` and `.tar.gz` files for `386`, `amd64`, `arm` (v5, v6, v7) and `arm64`. They need `arp-scan` and `tzdata`. To keep the MAC vendor database up to date, also install `curl` and `gawk`.

For Debian and Ubuntu, for example:

```sh
sudo apt install ./watchyourlan_*_linux_amd64.deb
sudo systemctl enable --now watchyourlan
```

Then open `http://<your-server>:8840/config` and enter your interface under **Scan settings**.

The systemd service stores its data in `/etc/watchyourlan/`.

## Homebrew on Linux

```sh
brew install gbomacfly/tap/watchyourlan
sudo "$(brew --prefix)/bin/watchyourlan" -d /etc/watchyourlan
```

Scanning needs root rights. There are no macOS builds.

## Updating

With Docker Compose:

```sh
docker compose pull
docker compose up -d
```

Otherwise install the package from the new release, or run `brew upgrade watchyourlan`.

## Adding a login

You can put WatchYourLAN behind a tool such as Authelia, or the simple login proxy [ForAuth](https://github.com/aceberg/ForAuth). [docker-compose-auth.yml](https://github.com/gbomacfly/WatchYourLAN/blob/main/docker-compose-auth.yml) is an example with ForAuth.

> **Warning:** Because WatchYourLAN runs in the `host` network, its own port stays reachable without a login. Block it with a firewall.
