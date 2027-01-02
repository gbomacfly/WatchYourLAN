# WatchYourLAN

**Lightweight network IP scanner with web GUI.** Shows which devices are in your network, notifies you about new ones and records when each was online. In English and German.

This is a maintained fork of [aceberg/WatchYourLAN](https://github.com/aceberg/WatchYourLAN). The original design and most of the code are by [aceberg](https://github.com/aceberg).

**English** · [Deutsch](#deutsch)

![WatchYourLAN](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-light.png)

## Run

```sh
docker run -d --name watchyourlan --restart unless-stopped \
  --network host \
  -e IFACES=eth0 \
  -e TZ=Europe/Berlin \
  -v ./data:/data/WatchYourLAN \
  gbomacfly/watchyourlan
```

Then open `http://<host>:8840`. Set `IFACES` to the network interface to scan ([how to find it](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#set-the-interface)), several are separated by spaces. `--network host` is required, because `arp-scan` needs the interface itself. There is also a [docker-compose.yml](https://github.com/gbomacfly/WatchYourLAN/blob/main/docker-compose.yml), and there are instructions for [Unraid, TrueNAS, Synology and others](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#unraid).

**There is no login.** Everybody who can reach the port can use WatchYourLAN. Limit access with a firewall or put a login in front of it.

## Tags

- `latest`: the newest release
- `X.Y.Z`: a fixed version

For Linux hosts, amd64, arm64 and arm/v7. The same image is at `ghcr.io/gbomacfly/watchyourlan`.

## Links

- [Source and issues](https://github.com/gbomacfly/WatchYourLAN)
- [Documentation](https://gbomacfly.github.io/WatchYourLAN/), with all settings
- [Changelog](https://github.com/gbomacfly/WatchYourLAN/blob/main/CHANGELOG.md)

Changes in this fork are written by an AI (Claude, Anthropic) and have not been reviewed line by line by a human. License: MIT.

## Deutsch

**Schlanker IP-Scanner fürs Netzwerk mit Weboberfläche.** Zeigt, welche Geräte in deinem Netz sind, meldet neue und merkt sich, wann jedes online war. Auf Deutsch und Englisch.

Dies ist ein gepflegter Fork von [aceberg/WatchYourLAN](https://github.com/aceberg/WatchYourLAN). Das ursprüngliche Design und der größte Teil des Codes stammen von [aceberg](https://github.com/aceberg).

Der Startbefehl steht oben, danach `http://<host>:8840` öffnen. Trag bei `IFACES` die Netzwerkschnittstelle ein, die gescannt werden soll, mehrere mit Leerzeichen getrennt. `--network host` ist nötig, weil `arp-scan` direkt auf die Schnittstelle zugreift. Es gibt auch eine [docker-compose.yml](https://github.com/gbomacfly/WatchYourLAN/blob/main/docker-compose.yml) und Anleitungen für [Unraid, TrueNAS, Synology und andere](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#unraid).

**Es gibt keine Anmeldung.** Wer den Port erreicht, kann WatchYourLAN benutzen. Beschränke den Zugriff mit einer Firewall oder schalte eine Anmeldung davor.

`latest` ist die neueste Version, `X.Y.Z` eine feste. Für Linux-Hosts, amd64, arm64 und arm/v7. Dasselbe Image liegt unter `ghcr.io/gbomacfly/watchyourlan`.

[Deutsche Dokumentation](https://gbomacfly.github.io/WatchYourLAN/de/) · [Changelog](https://github.com/gbomacfly/WatchYourLAN/blob/main/CHANGELOG.de.md)

Die Änderungen in diesem Fork schreibt eine KI (Claude, Anthropic), kein Mensch hat sie Zeile für Zeile geprüft. Lizenz: MIT.
