---
title: Konfiguration
lang: de
---

Einstellungen kannst du auf drei Wegen setzen:

- auf der Seite **Konfiguration** der Weboberfläche
- in der Datei `config_v2.yaml`, mit den Namen in Kleinbuchstaben
- als Umgebungsvariablen, mit den Namen in Großbuchstaben

Umgebungsvariablen haben Vorrang: Ist eine gesetzt, ersetzt sie nach einem Neustart die Änderungen aus der Weboberfläche.

![Scan-Einstellungen auf der Konfigurationsseite](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-config-de.png)

## Grundeinstellungen

| Variable | Beschreibung | Standard |
| -------- | ------------ | -------- |
| `TZ` | Zeitzone, damit die Uhrzeiten stimmen | Europe/Berlin (in der docker-compose.yml dieses Forks) |
| `HOST` | Adresse, auf der WatchYourLAN lauscht | 0.0.0.0 |
| `PORT` | Port der Weboberfläche | 8840 |
| `COLOR` | `light`, `dark` oder `system` (richtet sich nach dem Betriebssystem) | system (in der docker-compose.yml dieses Forks) |
| `UI_LANGUAGE` | Sprache der Weboberfläche: `en`, `de` oder `auto` (richtet sich nach dem Browser, bei anderen Sprachen Englisch). Benachrichtigungen haben dieselbe Sprache, bei `auto` Englisch | auto |
| `SHOUTRRR_URL` | Adresse für Benachrichtigungen über [Shoutrrr](https://github.com/nicholas-fedor/shoutrrr). Beispiele für Discord, E-Mail, Gotify, Matrix, Ntfy, Pushover, Slack, Telegram und andere stehen in der [Shoutrrr-Dokumentation](https://shoutrrr.nickfedor.com/latest/services/overview/). | |
| `GUI_URL` | Adresse der Weboberfläche für den Link in Benachrichtigungen, zum Beispiel `https://wyl.example.com`. Ist sie leer, wird die IP-Adresse des Geräts verwendet. | |

## Scan-Einstellungen

| Variable | Beschreibung | Standard |
| -------- | ------------ | -------- |
| `IFACES` | Schnittstellen, die gescannt werden, mit Leerzeichen getrennt. Siehe [VLANs und arp-scan](VLAN_ARP_SCAN.md). | |
| `TIMEOUT` | Zeit zwischen zwei Scans in Sekunden. Mindestens 60. | 120 |
| `ARP_ARGS` | Zusätzliche Argumente für `arp-scan`, zum Beispiel `-r 1`. Mit dem Log-Level `debug` siehst du den fertigen Befehl. Siehe [VLANs und arp-scan](VLAN_ARP_SCAN.md). | |
| `ARP_STRS` `ARP_STRS_JOINED` | Siehe [VLANs und arp-scan](VLAN_ARP_SCAN.md). | |
| `IFACE_COLORS` | Farben der Schnittstellen als `SCHNITTSTELLE=#RRGGBB`, getrennt mit `;`, zum Beispiel `br0=#2563eb;br1=#16a34a`. Siehe [Bedienung](USER_GUIDE.md#farben-der-schnittstellen). | |
| `MAC_VENDORS` | Eigene Herstellernamen für MAC-Präfixe als `PREFIX=Name`, getrennt mit `;` oder Zeilenumbrüchen, zum Beispiel `BC:24:11=Proxmox VM;02:42=Docker`. Siehe [FAQ](FAQ.md#eigene-herstellernamen-festlegen). | |
| `LOG_LEVEL` | `debug`, `info`, `warn` oder `error` | info |
| `TRIM_HIST` | Verlauf nach so vielen Stunden löschen | 48 |
| `TRIM_OFFLINE` | Geräte aus der Liste entfernen, die so viele Tage offline sind. `0` bedeutet nie. Bekannte Geräte und Geräte mit Tags bleiben immer erhalten. | 0 |
| `HIST_IN_DB` | Seit 2.1.3 veraltet. Der Verlauf liegt immer in der Datenbank. Mit `TRIM_HIST` hältst du sie klein. | |
| `USE_DB` | `sqlite` oder `postgres` | sqlite |
| `PG_CONNECT` | Adresse der PostgreSQL-Datenbank, zum Beispiel `postgres://username:password@192.168.0.1:5432/dbname?sslmode=disable`. [Alle Parameter](https://pkg.go.dev/github.com/lib/pq#hdr-Connection_String_Parameters) | |

> **Hinweis:** Dieser Fork lädt die Herstellerdatenbank von Wireshark automatisch und aktualisiert sie wöchentlich. Mehr dazu in der [FAQ](FAQ.md).

## InfluxDB2

Die Einstellungen entsprechen denen einer InfluxDB-Datenquelle in Grafana.

| Variable | Beschreibung | Standard | Beispiel |
| -------- | ------------ | -------- | -------- |
| `INFLUX_ENABLE` | Export nach InfluxDB2 einschalten | false | true |
| `INFLUX_SKIP_TLS` | TLS-Zertifikat nicht prüfen | false | true |
| `INFLUX_ADDR` | Adresse und Port des InfluxDB2-Servers | | https://192.168.2.3:8086/ |
| `INFLUX_BUCKET` | Bucket | | test |
| `INFLUX_ORG` | Organisation | | home |
| `INFLUX_TOKEN` | Geheimes Token, das InfluxDB2 erzeugt | | |

## Prometheus

| Variable | Beschreibung | Standard | Beispiel |
| -------- | ------------ | -------- | -------- |
| `PROMETHEUS_ENABLE` | Endpunkt `/metrics` einschalten | false | true |

Der Messwert `watch_your_lan_up` ist 1 für jedes Gerät, das online ist, und 0 für jedes, das offline ist. Die Labels heißen `ip`, `iface`, `name`, `mac` und `known`. Beispiel für `prometheus.yml`:

```yaml
scrape_configs:
  - job_name: watchyourlan
    static_configs:
      - targets: ["192.168.0.1:8840"]
```

## Konfigurationsdatei

Die Datei heißt `config_v2.yaml` und liegt im Konfigurationsordner: `/data/WatchYourLAN` im Docker-Container, `/etc/watchyourlan` beim systemd-Dienst. Beispiel:

```yaml
arp_args: ""
color: system
gui_url: ""
host: 0.0.0.0
ifaces: enp4s0
influx_addr: ""
influx_bucket: ""
influx_enable: false
influx_org: ""
influx_skip_tls: false
influx_token: ""
log_level: info
iface_colors: br0=#2563eb;br1=#16a34a
mac_vendors: BC:24:11=Proxmox VM;02:42=Docker
pg_connect: ""
port: "8840"
prometheus_enable: false
shoutrrr_url: "gotify://192.168.0.1:8083/AwQqpAae.rrl5Ob/?DisableTLS=yes"
timeout: 60
trim_hist: 48
trim_offline: 0
ui_language: auto
use_db: sqlite
```

## Kommandozeile

| Option | Beschreibung | Standard |
| ------ | ------------ | -------- |
| `-d` | Pfad zum Konfigurationsordner | `/data/WatchYourLAN` |

Die Linux-Pakete und Homebrew installieren auch eine Manpage auf Deutsch und Englisch: `man watchyourlan`.
