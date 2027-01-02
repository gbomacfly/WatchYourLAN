---
title: Bedienung
lang: de
---

## Geräteliste

Die Startseite (**Übersicht**) zeigt alle bekannten Geräte. Ein grüner Punkt heißt, dass das Gerät beim letzten Scan geantwortet hat.

- **Filtern:** Klicke oben auf eine der Kacheln (Gesamt, Online, Offline, Bekannt, Unbekannt), nutze die Filtermenüs oder wähle links einen Tag. **Zurücksetzen** hebt den Filter auf.
- **Bekannt und unbekannt:** Neue Geräte gelten als unbekannt. Schalte ein Gerät auf bekannt (Spalte **Bekannt**), sobald du es zugeordnet hast.
- **Details:** Ein Klick auf den Namen öffnet die Geräteseite.

### Mehrere Geräte bearbeiten

Mit **Bearbeiten** kannst du Geräte direkt in der Liste umbenennen. Oder du wählst mehrere aus, um:

- Tags zu setzen, mit Komma getrennt. Das ersetzt die vorhandenen Tags, ein leeres Feld entfernt alle.
- sie zu löschen
- bei allen einen Portscan zu starten. Geräte, die offline sind, werden übersprungen.

Mit **Fertig** beendest du das Bearbeiten.

> **Hinweis:** Wird ein gelöschtes Gerät bei einem späteren Scan wieder gefunden, erscheint es als neues, unbekanntes Gerät.

### Offline-Geräte entfernen

Mit **Aufräumen** entfernst du alle Geräte, die offline sind, zum Beispiel nach dem Wechsel auf eine andere Schnittstelle. Der Knopf erscheint nur, wenn es welche gibt, und fragt vor dem Entfernen nach. Der aktuelle Filter spielt dabei keine Rolle.

WatchYourLAN kann das auch von selbst: Trage unter **Konfiguration > Scan-Einstellungen > Offline-Geräte entfernen nach (Tagen)** zum Beispiel `30` ein. Standardmäßig ist das aus. Ist gar kein Gerät online, wird nichts entfernt, weil dann vermutlich der Scan nicht funktioniert.

Bekannte Geräte und Geräte mit Tags bleiben immer erhalten. Willst du eines davon entfernen, nutze **Bearbeiten** oder seine Geräteseite.

### Farben der Schnittstellen

Scannst du mehrere Netze, kannst du jeder Schnittstelle eine eigene Farbe geben. Schalte sie unter **Konfiguration > Scan-Einstellungen > Farben der Interfaces** ein und wähle eine beliebige Farbe.

In Übersicht und Verlauf bekommt dann jedes Gerät einen Streifen in der Farbe seiner Schnittstelle. Schnittstellen ohne Farbe bleiben, wie sie sind.

## Geräteseite

Hier kannst du ein Gerät umbenennen, seine Tags bearbeiten, es als bekannt markieren, mit **Wake-on-LAN** aufwecken oder löschen. Darunter siehst du, wann es an einem Tag deiner Wahl online war.

Mit den Tasten **←** und **→** wechselst du zum vorherigen oder nächsten Gerät. **Zurück zur Übersicht** führt an seine Stelle in der Liste.

Hat ein Gerät mehrere IP-Adressen, zum Beispiel ein Router mit einer in jedem Netz, zeigt die Übersicht ihre Anzahl neben der Hauptadresse. Die anderen stehen auf der Geräteseite unter **Weitere IPs**.

![Geräteseite mit Details, Portscan-Ergebnissen und Online-Verlauf](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-device-de.png)

## Portscan

Gib auf der Geräteseite einen Portbereich ein und klicke auf **Scannen**. Ohne Angabe werden alle 65535 TCP-Ports geprüft. Zu jedem offenen Port siehst du den üblichen Dienstnamen und, falls der Dienst einen sendet, seinen Begrüßungstext (Banner).

- Dein Browser steuert den Scan. Lass die Seite offen, bis er fertig ist.
- **Anhalten/Fortsetzen** hält einen Scan an und setzt ihn fort.
- Die Ergebnisse werden gespeichert, wenn der Scan fertig ist. Ein neuer Scan ersetzt nur Ergebnisse in seinem eigenen Portbereich.
- Antwortet das Gerät nicht mehr, endet der Scan vorzeitig.

Scanne nur Geräte, bei denen du das darfst.

## Verlauf

**Verlauf** zeigt, wann welches Gerät online war. Jedes Kästchen ist ein Scan, der neueste steht vorn: gefüllt heißt online, leer heißt offline. Einträge werden standardmäßig 48 Stunden aufbewahrt. Das änderst du mit [`TRIM_HIST`](CONFIGURATION.md#scan-einstellungen).

![Verlauf mit den Online- und Offline-Zeiten aller Geräte](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-history-de.png)

## Freie IPs

**Freie IPs** zeigt, welche Adressen in deinem Netz nicht benutzt werden, zum Beispiel um einem Gerät eine feste Adresse zu geben. Für jedes gescannte Netz siehst du die freien Bereiche und eine Karte aller Adressen. Ein Klick auf eine belegte Adresse öffnet das Gerät.

![Freie IPs mit den freien Bereichen und einer Karte aller Adressen](https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/screenshot-free-ips-de.png)

- **Frei** heißt, dass unter dieser Adresse bisher kein Gerät gefunden wurde. Geräte, die ausgeschaltet sind oder nicht antworten, können sie trotzdem benutzen. Prüfe das, bevor du eine Adresse vergibst.
- Geräte mit mehreren Adressen belegen alle, die beim letzten Scan geantwortet haben.
- Nur IPv4 wird unterstützt, weil `arp-scan` keine IPv6-Adressen findet.
- Geräte, die **offline** sind, zählen als belegt, weil sie ihre Adresse vielleicht wieder brauchen. Alte entfernst du mit **Aufräumen**.
- Dein Router kann eine freie Adresse trotzdem von sich aus vergeben. Nimm für feste Adressen eine außerhalb seines DHCP-Bereichs.

Bei Netzen mit mehr als 1022 Adressen zeigt die Karte 256 Adressen auf einmal. Den Bereich wählst du über der Karte aus. Hat das Netz mehr als 64 solche Bereiche, zum Beispiel `10.0.0.0/8`, stehen nur die mit Geräten in der Liste. Für einen anderen gibst du irgendeine Adresse daraus ein.

Netze, die nur über `ARP_STRS` gescannt werden, erscheinen hier nicht.

## Benachrichtigungen

WatchYourLAN kann dir neue Geräte über [Shoutrrr](https://shoutrrr.nickfedor.com/latest/services/overview/) melden. Damit gehen Telegram, Discord, E-Mail, Gotify, ntfy und viele andere Dienste.

1. Öffne **Konfiguration** und trage die Adresse deines Dienstes bei **Shoutrrr-URL** ein.
2. Klicke auf **Speichern**.
3. Prüfe mit **Testbenachrichtigung**, ob es klappt. Wenn nicht, zeigt die Seite den Grund an.

Am einfachsten geht es mit [ntfy](https://ntfy.sh), ohne Konto: Installiere die App auf dem Handy und abonniere ein Thema mit einem schwer zu erratenden Namen, denn wer ihn kennt, kann mitlesen. Heißt dein Thema `mein-thema`, ist die Shoutrrr-URL `ntfy://ntfy.sh/mein-thema`.

Für E-Mail sieht die URL so aus:

```
smtp://benutzer:passwort@mail.example.com:587/?fromaddress=wyl@example.com&toaddresses=ich@example.com
```

Braucht dein Mailserver keine Anmeldung, zum Beispiel ein Relay im eigenen Netz, lass `benutzer:passwort@` weg. Sonderzeichen in Benutzername oder Passwort schreibst du prozentkodiert, zum Beispiel `%40` für `@`. Viele Mailserver im Heimnetz haben kein gültiges Zertifikat, dann schlägt das Senden mit einem Fehler zum Zertifikat fehl. Hänge in dem Fall eines davon an die URL an:

- `&usestarttls=no` sendet ohne Verschlüsselung.
- `&skiptlsverify=yes` verschlüsselt, prüft aber das Zertifikat nicht.

WatchYourLAN meldet sich beim Mailserver mit dem Namen des Rechners, auf dem es läuft. Erwartet dein Mailserver einen anderen, hänge `&clienthost=wyl.example.com` an.

Für alle anderen Dienste zeigt die [Shoutrrr-Dokumentation](https://shoutrrr.nickfedor.com/latest/services/overview/) (Englisch), wie die URL aussieht. Du kannst sie dir auch im [Playground](https://shoutrrr.nickfedor.com/latest/playground/) zusammenstellen.

So sieht eine Benachrichtigung aus:

```
Neues Gerät im Netz: Drucker (192.168.1.50)

Name: Drucker
IP-Adresse: 192.168.1.50
MAC-Adresse: 00:11:22:33:44:55
Hersteller: Brother
Schnittstelle: br0

Ansehen: http://192.168.1.10:8840/host/12

WatchYourLAN auf server
```

Die erste Zeile ist der Titel, bei E-Mail der Betreff. Willst du einen eigenen, immer gleichen Titel, ergänze die URL um `title=Mein Titel`, als erste Angabe nach `?`, sonst nach `&`. Bei E-Mail geht auch `subject=Mein Betreff`.

Benachrichtigungen haben die Sprache, die unter **Konfiguration > Sprache** eingestellt ist. Bei **Automatisch** sind sie auf Englisch, weil es dann keinen Browser gibt, nach dem sie sich richten könnten.

Der Link führt zur Seite des neuen Geräts. Darin steht die IP-Adresse des Rechners, auf dem WatchYourLAN läuft. Öffnest du die Weboberfläche unter einer anderen Adresse, zum Beispiel hinter einem Reverse Proxy, trage sie bei **Adresse dieser Seite** ein. In Home Assistant gibt es nur einen Link, wenn du eine Adresse einträgst, und er führt immer genau dorthin.

## Eigene Herstellernamen

Fehlt der Hersteller eines Geräts oder sagt er nichts aus, zum Beispiel bei virtuellen Maschinen oder Selbstgebautem, kannst du unter **Konfiguration > Scan-Einstellungen > Eigene MAC-Hersteller** einen eigenen festlegen. Wie das geht, steht in der [FAQ](FAQ.md#eigene-herstellernamen-festlegen).

## Auf dem Handy

Auf schmalen Bildschirmen öffnet der Knopf oben links das Menü mit den Seiten, Tags und dem Farbmodus. Die Geräteliste zeigt dann nur die wichtigsten Spalten. Den Rest siehst du auf der Geräteseite.

## Sprache

Die Weboberfläche gibt es auf Deutsch und Englisch. Normalerweise richtet sie sich nach deinem Browser. Willst du die Sprache selbst festlegen, öffne **Konfiguration**, wähle sie bei **Sprache** aus und klicke auf **Speichern**.

Die Einstellung gilt für alle, die dieses WatchYourLAN benutzen.

## Heller und dunkler Modus

Der Knopf unten in der Seitenleiste wechselt zwischen hell, dunkel und Systemeinstellung.
