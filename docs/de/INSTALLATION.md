---
title: Installation
lang: de
---

WatchYourLAN hat keinen eigenen Login. Wer den Port erreicht, kann es benutzen. Schränke den Zugriff deshalb mit einer Firewall ein oder [schalte einen Login davor](#login-davorschalten).

## Docker Compose

1. Lade [docker-compose.yml](https://github.com/gbomacfly/WatchYourLAN/blob/main/docker-compose.yml) und [.env.example](https://github.com/gbomacfly/WatchYourLAN/blob/main/.env.example) in einen neuen Ordner.
2. Kopiere `.env.example` nach `.env` und trage bei `IFACES` die Netzwerkschnittstelle ein, die gescannt werden soll, zum Beispiel `eth0`. `ip link show` zeigt deine Schnittstellen.
3. Starte den Container:

   ```sh
   docker compose up -d
   ```

4. Öffne `http://<dein-server>:8840`.

Datenbank und Konfigurationsdatei liegen in `./data` neben der Compose-Datei.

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

Der Netzwerkmodus muss `host` sein, weil `arp-scan` direkten Zugriff auf die Netzwerkschnittstelle braucht.

Dasselbe Image liegt auf Docker Hub als `gbomacfly/watchyourlan`. Es gibt Images für `amd64`, `arm64` und `arm/v7`.

## Linux-Pakete

Zu jedem [Release](https://github.com/gbomacfly/WatchYourLAN/releases/latest) gibt es `.deb`, `.rpm`, `.apk` und `.tar.gz` für `386`, `amd64`, `arm` (v5, v6, v7) und `arm64`. Sie brauchen `arp-scan` und `tzdata`. Damit die Herstellerdatenbank aktuell bleibt, installiere zusätzlich `curl` und `gawk`.

Zum Beispiel unter Debian und Ubuntu:

```sh
sudo apt install ./watchyourlan_*_linux_amd64.deb
sudo systemctl enable --now watchyourlan
```

Öffne danach `http://<dein-server>:8840/config` und trage unter **Scan-Einstellungen** bei **Interfaces** deine Schnittstelle ein.

Der systemd-Dienst speichert seine Daten in `/etc/watchyourlan/`.

## Homebrew unter Linux

```sh
brew install gbomacfly/tap/watchyourlan
sudo "$(brew --prefix)/bin/watchyourlan" -d /etc/watchyourlan
```

Zum Scannen sind Root-Rechte nötig. Für macOS gibt es keine Builds.

## Aktualisieren

Mit Docker Compose:

```sh
docker compose pull
docker compose up -d
```

Sonst installierst du das Paket aus dem neuen Release oder führst `brew upgrade watchyourlan` aus.

## Login davorschalten

Du kannst WatchYourLAN hinter ein Werkzeug wie Authelia oder den einfachen Login-Proxy [ForAuth](https://github.com/aceberg/ForAuth) stellen. [docker-compose-auth.yml](https://github.com/gbomacfly/WatchYourLAN/blob/main/docker-compose-auth.yml) ist ein Beispiel mit ForAuth.

> **Warnung:** WatchYourLAN läuft im `host`-Netzwerk. Sein eigener Port bleibt deshalb ohne Login erreichbar. Sperre ihn mit einer Firewall.
