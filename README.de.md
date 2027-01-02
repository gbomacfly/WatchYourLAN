<h1><a href="https://github.com/gbomacfly/WatchYourLAN">
    <img src="https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/logo.png" width="20" alt="" />
</a>WatchYourLAN</h1>

[English](README.md) · **Deutsch**

[![CI](https://github.com/gbomacfly/WatchYourLAN/actions/workflows/ci.yml/badge.svg)](https://github.com/gbomacfly/WatchYourLAN/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/gbomacfly/WatchYourLAN)](https://github.com/gbomacfly/WatchYourLAN/releases)
[![Docker](https://img.shields.io/badge/ghcr.io-watchyourlan-blue.svg?logo=docker&logoColor=white)](https://github.com/gbomacfly/WatchYourLAN/pkgs/container/watchyourlan)
[![Docker Hub](https://img.shields.io/badge/Docker%20Hub-gbomacfly%2Fwatchyourlan-blue.svg?logo=docker&logoColor=white)](https://hub.docker.com/r/gbomacfly/watchyourlan)
[![Doku](https://img.shields.io/badge/Doku-GitHub%20Pages-blue.svg)](https://gbomacfly.github.io/WatchYourLAN/de/)
[![Lizenz](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> [!NOTE]
> **Dies ist ein Fork von [aceberg/WatchYourLAN](https://github.com/aceberg/WatchYourLAN)**, weil sich im ursprünglichen Projekt zuletzt wenig getan hat. Das ursprüngliche Design und der größte Teil des Codes stammen von [aceberg](https://github.com/aceberg). Dieser Fork baut darauf auf und will es nicht ersetzen.
>
> Neu sind hier unter anderem eine überarbeitete Oberfläche auf Deutsch und Englisch mit hellem und dunklem Design, die auch am Handy funktioniert, mehrere Tags pro Gerät, Portscans mit gespeicherten Ergebnissen, eine Karte der freien IP-Adressen, das Aufräumen von Offline-Geräten, eigene Herstellernamen, eine automatisch aktualisierte Herstellerdatenbank und Pakete für Docker, Linux, Home Assistant, Proxmox VE und Unraid. Alles Weitere steht im [Changelog](CHANGELOG.de.md).
>
> Bitte unterstütze auch den ursprünglichen Autor: [aceberg#donate](https://github.com/aceberg#donate).

Schlanker Netzwerkscanner mit Weboberfläche:

- Listet alle Geräte in deinem Netzwerk auf
- Benachrichtigt dich, wenn ein neues Gerät auftaucht, zum Beispiel per E-Mail, Telegram oder ntfy
- Zeichnet auf, wann welches Gerät online oder offline war
- Zeigt, welche IP-Adressen frei sind
- Findet offene TCP-Ports und weckt Geräte per Wake-on-LAN
- Gibt Daten an Home Assistant, `InfluxDB2` oder `Prometheus` weiter, zum Beispiel für ein `Grafana`-Dashboard

![Geräteliste im hellen Design](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-light-de.png)
![Geräteliste im dunklen Design](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-dark-de.png)

> [!WARNING]
> **Die Änderungen in diesem Fork schreibt eine KI** (Claude, Anthropic), und **kein Mensch hat sie Zeile für Zeile geprüft.**
> Für den ursprünglichen Code von aceberg gilt das nicht. Nutzung auf eigene Gefahr, siehe [LICENSE](LICENSE).

## Schnellstart

```sh
docker run -d --name watchyourlan \
  --restart unless-stopped \
  --network host \
  -e TZ="Europe/Berlin" \
  -v ./data:/data/WatchYourLAN \
  ghcr.io/gbomacfly/watchyourlan
```

Öffne dann http://localhost:8840 und [wähle die Netzwerkschnittstelle](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#schnittstelle-einstellen), die gescannt werden soll. Der Netzwerkmodus muss `host` sein, weil `arp-scan` direkten Zugriff darauf braucht.

Dasselbe Image liegt auf Docker Hub als `gbomacfly/watchyourlan`. Für Docker Compose nimm die [docker-compose.yml](docker-compose.yml) aus diesem Repo, kopiere `.env.example` nach `.env` und passe deine Werte an.

> [!WARNING]
> WatchYourLAN hat keinen eigenen Login, und durch den Netzwerkmodus `host` ist sein Port direkt erreichbar. Schränke den Zugriff mit einer Firewall ein. Ein Beispiel mit vorgeschaltetem Login findest du in der [docker-compose-auth.yml](docker-compose-auth.yml).

## Home Assistant

[![Repository zu Home Assistant hinzufügen](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fgbomacfly%2Fha-apps)

WatchYourLAN gibt es auch als App (Add-on) für Home Assistant OS, siehe [Anleitung](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#home-assistant).

Die [Integration](https://github.com/gbomacfly/ha-watchyourlan/blob/main/README.de.md) bringt die Geräte als Entitäten nach Home Assistant: wer zu Hause ist, IP-Adresse und offene Ports jedes Geräts, wie viele Geräte online sind, und ein Ereignis bei jedem neuen Gerät. Sie funktioniert mit jeder Installation von WatchYourLAN.

## Proxmox VE

Erstellt einen Container mit WatchYourLAN. Führe es in der Shell des Hosts aus, siehe [Anleitung](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#proxmox-ve):

```sh
bash -c "$(wget -qO- https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/scripts/proxmox-lxc.sh)"
```

## Unraid, TrueNAS, Synology und andere

Es gibt Anleitungen für [Unraid](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#unraid), [TrueNAS](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#truenas) und [Synology, CasaOS, ZimaOS, OpenMediaVault und Portainer](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#synology-casaos-zimaos-openmediavault-und-portainer).

## Linux-Pakete

Zu jedem [Release](https://github.com/gbomacfly/WatchYourLAN/releases/latest) gibt es `.deb`, `.rpm`, `.apk` und `.tar.gz` für `386`, `amd64`, `arm` (`v5`/`v6`/`v7`) und `arm64`. Sie werden automatisch gebaut. Klappt eines auf deinem System nicht, öffne bitte ein [Issue](https://github.com/gbomacfly/WatchYourLAN/issues).

Für Debian, Ubuntu und Raspberry Pi OS gibt es eine [Paketquelle](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#debian-und-ubuntu). Updates kommen damit über die normalen Systemupdates.

Mit [Homebrew unter Linux](https://docs.brew.sh/Homebrew-on-Linux) (für macOS gibt es keine Builds):

```sh
brew install gbomacfly/tap/watchyourlan
```

## Dokumentation

Die vollständige Dokumentation findest du unter **[gbomacfly.github.io/WatchYourLAN/de](https://gbomacfly.github.io/WatchYourLAN/de/)**:

- [Installation](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html)
- [Bedienung](https://gbomacfly.github.io/WatchYourLAN/de/USER_GUIDE.html)
- [Konfiguration](https://gbomacfly.github.io/WatchYourLAN/de/CONFIGURATION.html)
- [VLANs und arp-scan](https://gbomacfly.github.io/WatchYourLAN/de/VLAN_ARP_SCAN.html)
- [API-Referenz](https://gbomacfly.github.io/WatchYourLAN/de/API.html)
- [FAQ](https://gbomacfly.github.io/WatchYourLAN/de/FAQ.html)

Die Weboberfläche funktioniert komplett offline und lädt nichts aus dem Internet nach.

## Mitmachen

- [Beitragen](CONTRIBUTING.de.md)
- [Sicherheitsprobleme melden](SECURITY.de.md)
- [Barrierefreiheit](ACCESSIBILITY.de.md)
- [Verhaltenskodex](CODE_OF_CONDUCT.de.md)

## Integrationen

Diese Projekte sind für das ursprüngliche `aceberg/WatchYourLAN` gebaut und nicht mit den API-Erweiterungen dieses Forks getestet:

- [ArchLinux (AUR)](https://aur.archlinux.org/packages/watch-your-lan) von `gilcu3`
- [Python-Client für die API](https://github.com/drwahl/py-watchyourlanclient) von [drwahl](https://github.com/drwahl)
- [Umbrel](https://apps.umbrel.com/app/watch-your-lan) von [Jasper](https://github.com/ceramicwhite)
- [YunoHost](https://apps.yunohost.org/app/watchyourlan)

## Dank

- [aceberg](https://github.com/aceberg) für das ursprüngliche WatchYourLAN
- [MAM59](https://forums.unraid.net/profile/143871-mam59/) aus dem Unraid-Forum für das Testen unter Unraid und viele Ideen, zum Beispiel das Aufräumen der Liste, bessere Benachrichtigungen und die Adresskarte für große Netze
- Alle Go-Pakete aus den [Abhängigkeiten](https://github.com/gbomacfly/WatchYourLAN/network/dependencies)
- Favicon und Logo: [Access point icons created by Freepik - Flaticon](https://www.flaticon.com/free-icons/access-point)
- [Tailwind CSS](https://tailwindcss.com/)
