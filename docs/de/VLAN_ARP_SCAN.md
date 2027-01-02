---
title: VLANs und arp-scan-Argumente
lang: de
---

## IFACES

WatchYourLAN braucht `IFACES`, es sei denn, du nutzt nur `ARP_STRS`. Normalerweise wählst du die Schnittstellen in der Weboberfläche, es geht aber auch mit der Konfigurationsdatei oder einer Umgebungsvariable. Es ist eine Liste von Netzwerkschnittstellen, mit Leerzeichen getrennt:

```sh
IFACES: "enp4s0 wlxf4ec3892dd51"
```

`ip link show` oder `netstat -i` zeigt deine Schnittstellen. Der Scan-Befehl sieht dann für jede davon so aus:

```sh
arp-scan -glNx -I $ONE_IFACE
```

## ARP_ARGS

`ARP_ARGS` ist optional und enthält zusätzliche Argumente für `arp-scan`. Sie gelten für **jede** Schnittstelle aus `IFACES`. Zum Beispiel macht

```sh
ARP_ARGS: "-r 1"
```

daraus diesen Befehl:

```sh
arp-scan -glNx -r 1 -I $ONE_IFACE
```

Alle Argumente findest du mit `man arp-scan`.

## ARP_STRS für VLANs, docker0 und andere besondere Scans

`ARP_STRS` startet eigene Scans, unabhängig von `IFACES`.

> **Warnung:** `ARP_STRS` geht nur über die Weboberfläche oder die Konfigurationsdatei. Für Umgebungsvariablen (Docker Compose) nimm `ARP_STRS_JOINED`.

`ARP_STRS` ist eine Liste. Für jeden Eintrag läuft `arp-scan` einmal:

```sh
arp-scan $ONE_STRING
```

Jeder Eintrag muss alles enthalten, was `arp-scan` braucht, zum Beispiel:

```sh
arp-scan -gNx 10.0.107.0/24 -Q 107 -I eth0
```

`-Q` ist dabei die VLAN-ID.

> **Warnung:** Das letzte Wort des Eintrags (hier `eth0`) wird bei den gefundenen Geräten als Schnittstelle eingetragen. Setze die Schnittstelle deshalb ans Ende.

In der Konfigurationsdatei:

```yaml
arp_strs:
    - -gNx 172.17.0.1/24 -I docker0
    - -glNx -I virbr0
```

In der Weboberfläche trägst du einen Eintrag bei **Eigene arp-scan-Aufrufe** ein und klickst auf **Speichern**. Danach erscheint ein weiteres leeres Feld.

## ARP_STRS_JOINED

Damit setzt du `ARP_STRS` als Umgebungsvariable. Die Einträge werden mit Komma getrennt, ohne Leerzeichen davor oder danach:

```sh
ARP_STRS_JOINED: "-gNx 172.17.0.1/24 -I docker0,-gNx 10.0.107.0/24 -Q 107 -I eth0"
```

## Beispiele

VLAN mit der ID 107:

```sh
ARP_STRS_JOINED: "-gNx 10.0.107.0/24 -Q 107 -I eth0"
```

docker0:

```sh
ARP_STRS_JOINED: "-gNx 172.17.0.1/24 -I docker0"
```
