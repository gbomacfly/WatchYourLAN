---
title: FAQ
lang: de
---

## Herstellernamen sind veraltet oder fehlen (`(Unknown: ...)`)

Dieser Fork lädt beim Start automatisch die Herstellerdatenbank `manuf` von Wireshark, wandelt sie in das Format von arp-scan um (`ieee-oui.txt`) und aktualisiert sie einmal pro Woche. Sie enthält oft ausführlichere Namen als die Liste von arp-scan. AVM-Geräte erscheinen zum Beispiel als „FRITZ! Technology GmbH“ statt ohne Namen. Im Log des Containers steht dann:

```
INFO Updating arp-scan MAC vendor database url=https://www.wireshark.org/download/automated/data/manuf
INFO OUI vendor database updated path=/usr/share/arp-scan/ieee-oui.txt lines=59279
```

Fehlt die zweite Zeile, hat der Container wahrscheinlich keinen Internetzugang. Dann wird einfach die letzte vorhandene Datenbank weiterbenutzt.

Wenn du eine eigene Datei verwenden willst, zum Beispiel ganz ohne Internet, sieh dir das auskommentierte Volume in der [docker-compose.yml](https://github.com/gbomacfly/WatchYourLAN/blob/main/docker-compose.yml) an. WatchYourLAN benutzt dann genau diese Datei und aktualisiert sie nicht. Im Log steht dazu `Using the mounted MAC vendor database, automatic updates are off`. Für automatische Aktualisierungen entfernst du das Volume wieder.

Neue Herstellernamen erscheinen beim **nächsten Scan**, auch bei bereits bekannten Geräten. Du musst ein Gerät dafür nicht löschen.

## Was bedeutet „Zufällige oder virtuelle Adresse“?

Das Gerät hat sich seine MAC-Adresse selbst gegeben, sie verrät also keinen Hersteller. Handys machen das zum Schutz deiner Privatsphäre, virtuelle Maschinen, Container und manche Repeater ebenso. Gib solchen Geräten einen Namen, oder lege wie unten beschrieben einen eigenen Herstellernamen fest.

FRITZ!-Repeater leiten solche Adressen von ihrer echten ab. WatchYourLAN erkennt das und zeigt **FRITZ! (vermutlich)**. In seltenen Fällen, etwa einem von tausend, sieht die zufällige Adresse eines anderen Geräts genauso aus.

In der API, der Datenbank und in Benachrichtigungen steht der ursprüngliche Text `(Unknown: locally administered)`.

## Eigene Herstellernamen festlegen

Upstream-Issues [#169](https://github.com/aceberg/WatchYourLAN/issues/169), [#185](https://github.com/aceberg/WatchYourLAN/issues/185)

Seit `2.12.0` kannst du MAC-Präfixen unter **Konfiguration > Scan-Einstellungen > Eigene MAC-Hersteller** eigene Herstellernamen geben, einen pro Zeile:

```
BC:24:11=Proxmox VM
02:42=Docker
AA:BB:CC:DD:EE:FF=ESP32 in der Garage
```

- Ein Präfix hat 2 bis 12 Hex-Ziffern, mit oder ohne `:`, `-` oder `.`, groß oder klein geschrieben. Passen mehrere, gewinnt der längste.
- Deine Namen ersetzen beim nächsten Scan den erkannten Hersteller aller passenden Geräte, auch wenn sie offline sind. Vorhandene Einträge im Verlauf behalten den alten Namen.
- Entfernst du einen Eintrag, bekommt ein Gerät wieder den erkannten Hersteller, sobald es das nächste Mal online ist.
- Ungültige Einträge werden übersprungen, mit einer Warnung im Log. Zeilen, die mit `#` beginnen, werden ignoriert.

Es geht auch mit `mac_vendors` in der `config_v2.yaml` oder mit der Umgebungsvariable `MAC_VENDORS`, jeweils mit `;` getrennt. Ist die Umgebungsvariable gesetzt, ersetzt sie nach einem Neustart die Änderungen aus der Weboberfläche.

### Stattdessen die Datei von arp-scan nutzen

Du kannst auch die eigene Datei von `arp-scan` verwenden:

1. Lege eine [mac-vendor.txt](https://manpages.debian.org/testing/arp-scan/mac-vendor.5.en.html) mit deinen MAC-Adressen im eingebundenen WatchYourLAN-Ordner an.
2. Wenn du `IFACES` benutzt, trage den Pfad bei `ARP_ARGS` ein:

   ```yaml
   arp_args: --macfile=/data/WatchYourLAN/mac-vendor.txt
   ```

3. Bei `ARP_STRS` setzt du ihn an den Anfang jedes Eintrags:

   ```yaml
   arp_strs:
       - --macfile=/data/WatchYourLAN/mac-vendor.txt -gNx 10.144.0.1/24 -I eth0
   ```
