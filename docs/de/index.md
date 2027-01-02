---
title: WatchYourLAN-Dokumentation
lang: de
---

WatchYourLAN ist ein schlanker Netzwerkscanner mit Weboberfläche. Er durchsucht dein Netzwerk regelmäßig mit `arp-scan` und zeigt, welche Geräte da sind.

![Geräteliste in WatchYourLAN](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-light-de.png)

## Was es kann

- Alle Geräte im Netzwerk mit Name, IP- und MAC-Adresse und Hersteller auflisten
- Benachrichtigen, wenn ein unbekanntes Gerät auftaucht
- Aufzeichnen, wann welches Gerät online oder offline war
- Zeigen, welche IP-Adressen in deinem Netzwerk frei sind
- Geräte auf offene TCP-Ports prüfen und Begrüßungstexte der Dienste auslesen
- Geräte mit Tags gruppieren
- Geräte per Wake-on-LAN aufwecken
- Daten an InfluxDB2 und Prometheus weitergeben, zum Beispiel für Grafana
- Die Geräte als Entitäten nach [Home Assistant](INSTALLATION.md#home-assistant) bringen

## Wo anfangen

1. [WatchYourLAN installieren](INSTALLATION.md), mit Docker, als Linux-Paket oder auf Home Assistant, Proxmox VE, Unraid, TrueNAS und anderen.
2. In der [Bedienungsanleitung](USER_GUIDE.md) die Weboberfläche kennenlernen.
3. Einstellungen in der [Konfiguration](CONFIGURATION.md) nachschlagen.

Für besondere Fälle gibt es die Seiten [VLANs und arp-scan](VLAN_ARP_SCAN.md), [API-Referenz](API.md) und [FAQ](FAQ.md).

## Über diesen Fork

Dies ist ein Fork von [aceberg/WatchYourLAN](https://github.com/aceberg/WatchYourLAN). Das ursprüngliche Design und der größte Teil des Codes stammen von [aceberg](https://github.com/aceberg). Was hier anders ist, steht im [Changelog](https://github.com/gbomacfly/WatchYourLAN/blob/main/CHANGELOG.de.md). Die Änderungen in diesem Fork schreibt eine KI (Claude, Anthropic), und kein Mensch hat sie Zeile für Zeile geprüft. Für den ursprünglichen Code gilt das nicht.

Wenn du mithelfen möchtest, lies [wie du beitragen kannst](https://github.com/gbomacfly/WatchYourLAN/blob/main/CONTRIBUTING.de.md). Sicherheitsprobleme melde bitte [vertraulich](https://github.com/gbomacfly/WatchYourLAN/blob/main/SECURITY.de.md).
