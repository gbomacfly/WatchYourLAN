---
title: Installation
lang: de
---

WatchYourLAN hat keinen eigenen Login. Wer den Port erreicht, kann es benutzen. Schränke den Zugriff deshalb mit einer Firewall ein oder [schalte einen Login davor](#login-davorschalten).

## Docker Compose

1. Lade [docker-compose.yml](https://github.com/gbomacfly/WatchYourLAN/blob/main/docker-compose.yml) und [.env.example](https://github.com/gbomacfly/WatchYourLAN/blob/main/.env.example) in einen neuen Ordner.
2. Kopiere `.env.example` nach `.env` und passe die Zeitzone an.
3. Starte den Container:

   ```sh
   docker compose up -d
   ```

4. Öffne `http://<dein-server>:8840` und [wähle die Schnittstelle](#schnittstelle-einstellen).

Datenbank und Konfigurationsdatei liegen in `./data` neben der Compose-Datei.

## Docker run

```sh
docker run -d --name watchyourlan \
  --restart unless-stopped \
  --network host \
  -e TZ="Europe/Berlin" \
  -v ./data:/data/WatchYourLAN \
  ghcr.io/gbomacfly/watchyourlan
```

Öffne dann `http://<dein-server>:8840` und [wähle die Schnittstelle](#schnittstelle-einstellen).

Der Netzwerkmodus muss `host` sein, weil `arp-scan` direkten Zugriff auf die Netzwerkschnittstelle braucht.

Dasselbe Image liegt auf Docker Hub als `gbomacfly/watchyourlan`. Es gibt Images für `amd64`, `arm64` und `arm/v7`.

## Debian und Ubuntu

Füge die Paketquelle hinzu, dann installiere und starte WatchYourLAN:

```sh
sudo mkdir -p /etc/apt/keyrings
sudo wget -O /etc/apt/keyrings/gbomacfly.asc https://gbomacfly.github.io/apt/gbomacfly.asc
sudo wget -O /etc/apt/sources.list.d/gbomacfly.sources https://gbomacfly.github.io/apt/gbomacfly.sources
sudo apt update
sudo apt install watchyourlan
sudo systemctl enable --now watchyourlan
```

Das klappt auch mit Raspberry Pi OS und anderen Systemen auf Basis von Debian oder Ubuntu. Updates kommen danach mit den normalen Systemupdates. Sobald die Paketquelle eingerichtet ist, findest du WatchYourLAN auch in Softwareverwaltungen wie KDE Discover oder GNOME Software.

Der Dienst startet nach der Installation nicht von selbst, weil die Weboberfläche keinen Login hat. Auf einem Desktop kannst du ihn auch über den Menüeintrag **WatchYourLAN** starten.

Öffne danach `http://<dein-server>:8840` und [stelle die Schnittstelle ein](#schnittstelle-einstellen).

Der Dienst speichert seine Daten in `/etc/watchyourlan/`. Beim Entfernen des Pakets bleiben sie erhalten.

Hast du WatchYourLAN schon aus einer heruntergeladenen `.deb`-Datei installiert, füge einfach die Paketquelle hinzu. Deine Daten und Einstellungen bleiben, wie sie sind.

Die [Paketquelle](https://github.com/gbomacfly/apt) enthält auch [groovelint](https://github.com/gbomacfly/groovelint) und [rbtop](https://github.com/gbomacfly/rbtop).

**Bitte umsteigen, wenn du die frühere Adresse nutzt**, `https://gbomacfly.github.io/WatchYourLAN/apt`: Sie wird mit einer späteren Version abgeschaltet. Bis dahin bekommt sie weiter alle Updates von WatchYourLAN. Füge die neue Paketquelle wie oben hinzu und lösche die alte:

```sh
sudo rm /etc/apt/sources.list.d/watchyourlan.list /etc/apt/keyrings/watchyourlan.gpg
```

## Andere Linux-Pakete

Zu jedem [Release](https://github.com/gbomacfly/WatchYourLAN/releases/latest) gibt es `.deb`, `.rpm`, `.apk` und `.tar.gz` für `386`, `amd64`, `arm` (v5, v6, v7) und `arm64`. Sie brauchen `arp-scan` und `tzdata`. `curl` und `gawk` halten die Herstellerdatenbank aktuell.

Für Fedora lädst du die `.rpm`-Datei für dein Gerät herunter und führst im Download-Ordner aus:

```sh
sudo dnf install ./watchyourlan_*_linux_amd64.rpm
sudo systemctl enable --now watchyourlan
```

Öffne danach `http://<dein-server>:8840` und [stelle die Schnittstelle ein](#schnittstelle-einstellen). Zum Aktualisieren installierst du die neue `.rpm`-Datei genauso. Der laufende Dienst startet dabei von selbst neu, und deine Daten bleiben erhalten. `dnf` meldet, dass es die OpenPGP-Prüfung übersprungen hat, weil die Pakete nicht signiert sind.

### Download prüfen

Zu jeder Datei eines Releases gibt es eine zweite mit ihrer SHA-256-Prüfsumme, sie endet auf `.sha256`. Lade beide in denselben Ordner und führe zum Beispiel aus:

```sh
sha256sum -c watchyourlan_*_linux_amd64.deb.sha256
```

Ist die Datei vollständig und unverändert, erscheint ihr Name mit `OK`. Die Paketquelle und Docker prüfen das von selbst.

## Home Assistant

Mit Home Assistant OS kannst du WatchYourLAN als App betreiben (früher Add-on genannt):

1. [Füge das Repository mit den Apps zu Home Assistant hinzu](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fgbomacfly%2Fha-apps). Oder öffne in den Einstellungen die Apps, klicke auf **App installieren**, wähle oben rechts im Menü **Repositories** und füge `https://github.com/gbomacfly/ha-apps` hinzu.
2. Installiere **WatchYourLAN** und starte es.
3. Öffne auf der Seite der App die Benutzeroberfläche und [wähle die Schnittstelle](#schnittstelle-einstellen). Dort kannst du WatchYourLAN auch in der Seitenleiste anzeigen lassen.

WatchYourLAN ist durch das Login von Home Assistant geschützt und lässt sich nur dort öffnen. Brauchst du Port 8840, zum Beispiel für Prometheus oder die API, schalte in der Konfiguration der App **Direkter Zugriff ohne Login** ein. Dann kann es jeder in deinem Netz ohne Login benutzen.

Es läuft auf Geräten mit `amd64` und `aarch64`. Einstellungen und Datenbank sind Teil der Backups von Home Assistant.

### Die App von der alten Adresse

Früher lag die App im Repository `https://github.com/gbomacfly/WatchYourLAN`. Hast du sie von dort installiert, musst du vorerst nichts tun: Sie bekommt weiterhin Updates. Bevor das endet, steht es rechtzeitig im [Changelog](https://github.com/gbomacfly/WatchYourLAN/blob/main/CHANGELOG.de.md).

Die App von der neuen Adresse ist für Home Assistant eine andere, mit eigener, leerer Datenbank. Namen, Verlauf und Einstellungen werden nicht übernommen. Lass nicht beide gleichzeitig laufen, denn sie verwenden denselben Port.

### Geräte als Entitäten

Die [WatchYourLAN-Integration](https://github.com/gbomacfly/ha-watchyourlan/blob/main/README.de.md) zeigt deine Geräte als Entitäten in Home Assistant: einen Geräte-Tracker je Gerät, seine IP-Adresse, wann es zuletzt gesehen wurde und seine offenen Ports, Sensoren für die Anzahl der Geräte, ein Ereignis bei neuen Geräten und einen Knopf zum Scannen. Du installierst sie über den Marketplace von Home Assistant, egal wie WatchYourLAN selbst installiert ist. Läuft es als App in Home Assistant, schalte vorher **Direkter Zugriff ohne Login** ein.

## Proxmox VE

Ein Skript erstellt einen kleinen Debian-Container (LXC) mit WatchYourLAN, ganz ohne Docker. Wähle in der Weboberfläche von Proxmox VE deinen Knoten, öffne die **Shell** und führe aus:

```sh
bash -c "$(wget -qO- https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/scripts/proxmox-lxc.sh)"
```

[Lies das Skript](https://github.com/gbomacfly/WatchYourLAN/blob/main/scripts/proxmox-lxc.sh) am besten vorher durch, denn es läuft als root auf deinem Host. Seine Texte sind auf Englisch.

**Default** erstellt einen unprivilegierten Container mit 1 Kern, 512 MB Arbeitsspeicher und 4 GB Speicherplatz, der seine Adresse per DHCP bekommt. Mit **Advanced** änderst du ID, Hostname, Größe, VLAN oder Adresse. Gibt es mehrere Speicher oder Bridges, fragt das Skript danach. Wähle die Bridge des Netzes, das gescannt werden soll, denn WatchYourLAN sieht nur Geräte in diesem Netz.

Am Ende läuft WatchYourLAN, die Schnittstelle ist eingestellt, und das Skript zeigt die Adresse der Weboberfläche an.

| Aufgabe | Befehl auf dem Host |
| ------- | ------------------- |
| Aktualisieren | `pct exec <ID> -- update` |
| Konsole öffnen | `pct enter <ID>` |
| Log anzeigen | `pct exec <ID> -- journalctl -u watchyourlan -n 30` |
| Mit allen Daten löschen | `pct stop <ID>; pct destroy <ID>` |

Ältere Container kennen den Befehl `update` noch nicht. Nimm dort `pct exec <ID> -- bash -c "apt update && apt upgrade -y"`.

Der root-Zugang des Containers hat kein Passwort. Nimm deshalb `pct enter` statt der Konsole in der Weboberfläche.

### Ohne Rückfragen

Mit `YES=1` nimmt das Skript die Standardwerte. Ändern kannst du sie mit `CTID`, `CT_HOSTNAME`, `STORAGE`, `TEMPLATE_STORAGE`, `BRIDGE`, `VLAN`, `IP`, `GATEWAY`, `DISK`, `MEMORY` und `CORES`:

```sh
YES=1 BRIDGE=vmbr0 IP=192.168.1.50/24 GATEWAY=192.168.1.1 bash -c "$(wget -qO- https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/scripts/proxmox-lxc.sh)"
```

### Ohne das Skript

1. Erstelle einen Container aus einer Debian-Vorlage. Verbinde sein Netzwerk mit der Bridge des Netzes, das gescannt werden soll, meist `vmbr0`. WatchYourLAN sieht nur Geräte in diesem Netz.
2. Öffne die Konsole des Containers und führe aus:

   ```sh
   apt update && apt install -y wget
   mkdir -p /etc/apt/keyrings
   wget -O /etc/apt/keyrings/gbomacfly.asc https://gbomacfly.github.io/apt/gbomacfly.asc
   wget -O /etc/apt/sources.list.d/gbomacfly.sources https://gbomacfly.github.io/apt/gbomacfly.sources
   apt update
   apt install watchyourlan
   systemctl enable --now watchyourlan
   ```

3. Öffne `http://<container-ip>:8840` und [stelle die Schnittstelle ein](#schnittstelle-einstellen). In einem Container ist das meist `eth0`.

## TrueNAS

Auf TrueNAS-Versionen mit Docker-Apps (ab 24.10) kannst du WatchYourLAN als eigene App installieren. Getestet sind diese Schritte mit TrueNAS 25.10:

1. Öffne **Datasets**, wähle deinen Pool und klicke auf **Add Dataset**. Nenne es `watchyourlan` und lass die Standardwerte stehen.
2. Öffne **Apps > Discover Apps**, klicke auf das Drei-Punkte-Menü und wähle **Install via YAML**. Fragt TrueNAS vorher nach einem Pool für Apps, wähle einen aus.
3. Gib als Namen `watchyourlan` ein und füge das bei **Custom Config** ein. Passe den Pfad zu deinem Dataset und die Zeitzone an:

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

4. Klicke auf **Save**. Sobald die App läuft, öffne `http://<truenas-ip>:8840` und [wähle die Schnittstelle](#schnittstelle-einstellen).

## Unraid

WatchYourLAN gibt es bei [Community Applications](https://ca.unraid.net/apps/watchyourlan-gbomacfly-1wrcytp0dyb36x):

1. Öffne **Apps** und suche nach `WatchYourLAN-gbomacfly`. Der Eintrag **WatchYourLAN** ohne den Zusatz ist das ursprüngliche Projekt.
2. Klicke auf **Install**.
3. Prüfe **Interfaces**. Meist ist es `br0`, ohne Bridging `bond0` oder `eth0`. Mehrere trennst du mit Leerzeichen.
4. Klicke auf **Apply** und öffne `http://<unraid-ip>:8840`.

Fehlt bei dir der Reiter **Apps**, lade die [Vorlage](https://github.com/gbomacfly/unraid-templates) im Terminal von Unraid herunter. Öffne danach **Docker > Add Container**, wähle bei **Template** den Eintrag **WatchYourLAN-gbomacfly** und mache mit Schritt 3 weiter:

```sh
wget -O /boot/config/plugins/dockerMan/templates-user/my-WatchYourLAN-gbomacfly.xml https://raw.githubusercontent.com/gbomacfly/unraid-templates/main/templates/watchyourlan-gbomacfly.xml
```

Der Netzwerktyp muss auf **Host** bleiben. Läuft schon das ursprüngliche WatchYourLAN, stoppe es vorher, denn beide benutzen Port 8840. Fragen kannst du im [Unraid-Forum](https://forums.unraid.net/topic/201771-docker-watchyourlan-fork-netzwerkscanner-mit-weboberfl%C3%A4che-tester-gesucht/) stellen.

## Synology, CasaOS, ZimaOS, OpenMediaVault und Portainer

Diese Systeme nehmen eine Docker-Compose-Datei an. Diese hier kommt ohne `.env`-Datei aus. Passe die Zeitzone an und ersetze `/path/to/watchyourlan` durch einen Ordner für die Daten:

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

| System | Wo du sie einfügst | Beispiel für den Ordner |
| ------ | ------------------ | ----------------------- |
| Synology (Container Manager, ab DSM 7.2) | **Projekt > Erstellen**, als Quelle **docker-compose.yml erstellen** | `/volume1/docker/watchyourlan` |
| CasaOS, ZimaOS | **App Store > Custom Install > Import** | `/DATA/AppData/watchyourlan` |
| OpenMediaVault (Compose-Plugin) | **Dienste > Compose > Dateien > Hinzufügen**, dann die Datei auswählen und **Up** klicken | ein Ordner auf deiner Datenplatte |
| Portainer | **Stacks > Add stack > Web editor**, dann **Deploy the stack** | `/opt/watchyourlan` |

Auf Synology legst du den Ordner vorher in der File Station an. Die Namen der Schaltflächen können je nach Version etwas abweichen. Diese Systeme sind nicht einzeln getestet, [Rückmeldungen](https://github.com/gbomacfly/WatchYourLAN/discussions) sind willkommen.

Öffne danach `http://<dein-server>:8840` und [wähle die Schnittstelle](#schnittstelle-einstellen). Der Netzwerkmodus muss `host` bleiben.

## Homebrew unter Linux

```sh
brew install gbomacfly/tap/watchyourlan
sudo "$(brew --prefix)/bin/watchyourlan" -d /etc/watchyourlan
```

Zum Scannen sind Root-Rechte nötig. Für macOS gibt es keine Builds.

## Schnittstelle einstellen

WatchYourLAN muss wissen, welche Netzwerkschnittstelle es scannen soll. Ohne sie erscheinen keine Geräte.

1. Öffne WatchYourLAN. Solange keine Schnittstelle eingestellt ist, zeigt die Übersicht die gefundenen mit ihren Adressen.
2. Wähle die Schnittstelle deines Heimnetzes und klicke auf **Scan starten**. Die empfohlene ist schon ausgewählt und meistens richtig.

   Um mehrere Netze zu scannen, wähle mehrere aus, zum Beispiel `br0` und `br1`.

Die ersten Geräte erscheinen meist innerhalb einer Minute. Später änderst du die Schnittstellen in der Konfiguration unter **Scan-Einstellungen > Interfaces**. Gibt es eine davon auf dem Gerät nicht mehr, steht dort ein Hinweis. Ein Gerät, das über mehrere Schnittstellen gefunden wird, erscheint nur einmal in der Liste. Zu VLANs siehe [VLANs und arp-scan](VLAN_ARP_SCAN.md).

**Docker:** Du kannst die Schnittstellen auch als `IFACES` setzen, zum Beispiel in der `.env`. Mehrere trennst du mit Leerzeichen: `IFACES=br0 br1`. Das ersetzt dann bei jedem Start die Auswahl aus der Weboberfläche.

### Den Namen selbst herausfinden

Führe das auf dem Rechner aus, auf dem WatchYourLAN läuft. Bei Docker ist das der Host, nicht der Container:

```sh
ip route show default
```

Der Name nach `dev` ist deine Schnittstelle, hier `enp3s0`:

```
default via 192.168.1.1 dev enp3s0 proto dhcp src 192.168.1.20 metric 100
```

Bei mehreren Zeilen nimmst du die, deren Adresse zu deinem Heimnetz gehört. Namen wie `tun0` oder `wg0` gehören zu einem VPN und `docker0` zu Docker, die sind es also nicht.

In Home Assistant steht der Name unter **Einstellungen > System > Netzwerk**. Die Terminal-App zeigt dagegen die Schnittstelle ihres eigenen Containers, meist `eth0`.

### Es erscheinen keine Geräte

Im Log steht, warum ein Scan fehlgeschlagen ist, zum Beispiel weil es eine Schnittstelle nicht gibt:

```sh
journalctl -u watchyourlan -n 30   # Linux-Paket
docker logs --tail 30 watchyourlan # Docker
```

In Home Assistant findest du das Protokoll auf der Seite der App.

## Aktualisieren

Mit Docker Compose:

```sh
docker compose pull
docker compose up -d
```

Unter Debian und Ubuntu mit der Paketquelle wird WatchYourLAN zusammen mit dem System aktualisiert, zum Beispiel mit `sudo apt update && sudo apt upgrade`. Auf TrueNAS aktualisierst du das Image der App. Auf Unraid klickst du auf der Docker-Seite auf **Check for Updates**. Sonst installierst du das Paket aus dem neuen Release oder führst `brew upgrade watchyourlan` aus.

## Login davorschalten

Du kannst WatchYourLAN hinter ein Werkzeug wie Authelia oder den einfachen Login-Proxy [ForAuth](https://github.com/aceberg/ForAuth) stellen. [docker-compose-auth.yml](https://github.com/gbomacfly/WatchYourLAN/blob/main/docker-compose-auth.yml) ist ein Beispiel mit ForAuth.

> **Warnung:** WatchYourLAN läuft im `host`-Netzwerk. Sein eigener Port bleibt deshalb ohne Login erreichbar. Sperre ihn mit einer Firewall.

Stellt dein Reverse Proxy WatchYourLAN unter einem Pfad wie `/lan` bereit, muss er den Pfad aus der Anfrage entfernen und im Header `X-Forwarded-Prefix` mitschicken.
