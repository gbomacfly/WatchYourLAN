# Changelog

[English](CHANGELOG.md) · **Deutsch**

Alle nennenswerten Änderungen an diesem Projekt stehen in dieser Datei.

> [!NOTE]
> Dies ist [gbomacfly/WatchYourLAN](https://github.com/gbomacfly/WatchYourLAN), ein Fork von [aceberg/WatchYourLAN](https://github.com/aceberg/WatchYourLAN). Die Einträge bis einschließlich `v2.1.4` sind die Geschichte des ursprünglichen Projekts. Alles unter **Fork** gilt nur für dieses Repo.

## Unveröffentlicht
### Geändert
- Home Assistant: Die App hat eine neue Adresse, `https://github.com/gbomacfly/ha-apps`. Hast du sie von der alten installiert, bekommt sie weiterhin Updates, siehe [Anleitung](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#die-app-von-der-alten-adresse).

## [Fork 2.28.0] - 2027-01-01
### Neu
- **Freie IPs** zeigt die Karte aller Adressen auch bei großen Netzen, immer 256 Adressen auf einmal. Bisher gab es bei Netzen mit mehr als 1022 Adressen nur die Liste der freien Bereiche. Danke, [MAM59](https://forums.unraid.net/profile/143871-mam59/)!

## [Fork 2.27.0] - 2027-01-01
### Neu
- Unraid: WatchYourLAN gibt es bei Community Applications und lässt sich über **Apps** installieren.
- Manpage auf Deutsch und Englisch: `man watchyourlan`. Sie ist in den Linux-Paketen und bei Homebrew dabei.
### Geändert
- Releases enthalten keine `checksums.txt` mehr. Zu jedem Download gibt es weiterhin eine eigene `.sha256`-Datei.

## [Fork 2.26.0] - 2026-12-31
### Neu
- Benachrichtigungen haben einen Titel, bei E-Mail den Betreff, zum Beispiel `Neues Gerät im Netz: Drucker (192.168.1.50)`. Ein Titel oder Betreff in der Shoutrrr-URL hat weiterhin Vorrang. Danke an [MAM59](https://forums.unraid.net/profile/143871-mam59/) für die Anregung!
- Benachrichtigungen gibt es auf Deutsch und Englisch, je nach Sprache der Weboberfläche. Bei **Automatisch** sind sie auf Englisch.
### Geändert
- Benachrichtigungen zeigen Name, IP-Adresse, MAC-Adresse, Hersteller und Schnittstelle in eigenen Zeilen. Wertest du den Text automatisch aus, musst du das anpassen. Das Log ist unverändert.
- E-Mail: WatchYourLAN meldet sich beim Mailserver mit dem Namen des Rechners statt mit `localhost`. Mit `clienthost` in der Shoutrrr-URL legst du einen anderen fest.

## [Fork 2.25.0] - 2026-12-31
### Neu
- **Testbenachrichtigung** zeigt, ob die Nachricht gesendet wurde oder warum nicht. Bei Mailservern ohne gültiges Zertifikat steht auch dabei, wie du das löst.
- Das Feld für die Shoutrrr-URL und das Handbuch zeigen, wie die URL für E-Mail aussieht.
- Doku: Installation auf Unraid, Synology, CasaOS, ZimaOS, OpenMediaVault und Portainer.
- Proxmox VE: Mit dem Skript erstellte Container haben den Befehl `update` und das Tag `network`.
### Geändert
- API: `/api/notify_test` liefert einen Fehler, wenn die Nachricht nicht gesendet werden konnte, statt immer `OK`.

## [Fork 2.24.0] - 2026-12-31
### Neu
- FRITZ!-Repeater und Mesh-Geräte mit einer abgeleiteten MAC-Adresse werden erkannt und als **FRITZ! (vermutlich)** angezeigt.
- Das Feld für die Shoutrrr-URL erklärt, wie du Benachrichtigungen mit ntfy bekommst, und verlinkt alle anderen Dienste.
### Geändert
- **Zufällige oder virtuelle Adresse** statt `(Unknown: locally administered)`, zum Beispiel bei Handys. Die Geräteseite erklärt es.
- Debian und Ubuntu: Die Paketquelle ist jetzt `https://gbomacfly.github.io/apt`, zusammen mit groovelint und rbtop.
- Docker: `latest` ändert sich nur noch mit einem Release, nicht mehr mit jeder Änderung auf `main`.
### Behoben
- Die Links zur Dokumentation von Shoutrrr führten auf eine Seite, die es nicht mehr gibt.
### Veraltet
- Die frühere Paketquelle `https://gbomacfly.github.io/WatchYourLAN/apt` wird mit einer späteren Version abgeschaltet. Bis dahin bekommt sie weiter alle Updates. [So stellst du um](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html)

## [Fork 2.23.0] - 2026-12-30
### Neu
- Geräte mit mehreren IP-Adressen: Die Übersicht zeigt, wie viele es sind, die Geräteseite listet sie auf, und die Suche findet sie. Die API liefert sie als `Addresses`.
- **Zurück zur Übersicht** auf der Geräteseite. Die Übersicht zeigt dann die Stelle der Liste, an der das Gerät steht, statt den Anfang.
### Behoben
- **Freie IPs** zeigte belegte Adressen als frei an, wenn ein Gerät mehrere Adressen mit derselben MAC-Adresse hat, zum Beispiel ein Router mit einer Adresse in jedem Netz. Nach dem nächsten Scan gelten jetzt alle als belegt.
- Die Hauptadresse eines solchen Geräts bleibt gleich, solange sie antwortet.

## [Fork 2.22.0] - 2026-12-30
### Neu
- Benachrichtigungen enthalten einen Link zur Seite des neuen Geräts. Die Adresse wird automatisch ermittelt. Hinter einem Reverse Proxy trägst du sie in der Konfiguration oder mit `GUI_URL` ein.
### Behoben
- **Übersicht:** Löschen, Taggen und Portscans mehrerer Geräte betrafen auch markierte Geräte, die ein Filter oder die Suche ausgeblendet hatte. Jetzt werden nur die sichtbaren geändert, und der Knopf zum Löschen zeigt, wie viele es sind.
- Filter, Suche und Sortierung wirken zusammen und bleiben erhalten, wenn sich die Liste aktualisiert. Vorher hob Sortieren den Filter auf, und beim Löschen von Zeichen in der Suche kamen Geräte nicht zurück.
- Ein Name, den du direkt vor dem Verlassen der Seite oder dem Klick auf **Fertig** eingibst, wird gespeichert.
- **Geräteseite:** Wer während eines Portscans zum nächsten Gerät ging, scannte dort weiter, und die Ergebnisse wurden vermischt. Auch der Verlauf zeigte noch das vorige Gerät.
- Angehaltene Portscans behalten die bisher gefundenen Ports. Vorher gingen sie beim Anhalten und Fortsetzen verloren.
- Bei unbekannten Geräten erscheint eine Meldung statt einer leeren Seite.
- **Scan:** Es läuft immer nur ein Scan. Das Speichern der Einstellungen oder das Anfordern eines Scans konnte mehrere gleichzeitig starten.
- Namen, Tags und Portscan-Ergebnisse, die während eines Scans geändert wurden, konnten verloren gehen, und gelöschte Geräte konnten zurückkommen.
- Eine unerwartete Ausgabe von `arp-scan` beendet nicht mehr das ganze Programm.
- `ARP_ARGS` mit mehreren Argumenten und zusätzliche Leerzeichen zwischen Schnittstellen.
- **Einstellungen:** Leere oder ungültige Werte für Timeout, Verlaufsgrenze oder Port ersetzen nicht mehr den aktuellen Wert. Ein Timeout von 0 scannte ununterbrochen, eine Verlaufsgrenze von 0 löschte den ganzen Verlauf.
- Wer in der Konfiguration die Datenbank wechselt, bekommt die Tabellen in der neuen angelegt.
- Ein Port ohne Anführungszeichen in `config_v2.yaml` verhindert nicht mehr den Start.
- Kann die Weboberfläche nicht starten, zum Beispiel weil ihr Port belegt ist, endet das Programm mit einem Fehler, sodass systemd es neu startet.
- **API:** Anfragen zu unbekannten Geräten werden mit Status 404 beantwortet. Einige davon legten ein leeres Gerät an. MAC-Adressen werden geprüft und wie die aus Scans geschrieben, damit von Hand angelegte Geräte nicht ein zweites Mal gefunden werden.
- Die API-Dokumentation unter `/swagger/index.html` war veraltet.
- **InfluxDB:** eine Anfrage pro Scan statt einer pro Gerät. Auch Geräte ohne Adresse oder Schnittstelle werden geschrieben.
- **Prometheus:** Entfernte Geräte und alte Namen oder Adressen verschwinden aus den Metriken.
- Namen aus dem DNS enden nicht mehr mit einem Punkt. Vorhandene Namen bleiben, wie sie sind.
- Das Alpine-Paket installiert auch `curl` und `gawk`, die für das Aktualisieren der Herstellerdatenbank nötig sind.

## [Fork 2.21.0] - 2026-12-30
### Neu
- Seite **Freie IPs**: zeigt für jedes gescannte Netz die freien Adressbereiche und eine Karte aller Adressen.
- Die laufende Version steht unten in der Seitenleiste, mit einem Link zum Changelog.
- Nach dem Speichern der Konfiguration bestätigt eine Meldung das und sagt, ob ein neuer Scan gestartet wurde.
### Behoben
- Auf dem Handy schließt sich das Menü jetzt, nachdem du eine Seite gewählt hast.
- Schnittstellen wie `docker0` lassen sich in der Konfiguration auswählen, sobald sie als zu scannende Schnittstellen eingetragen sind.

## [Fork 2.20.0] - 2026-12-30
### Neu
- Farben für die Netzwerkschnittstellen, wenn du magst: Sie kennzeichnen die Geräte jeder Schnittstelle in der Übersicht, im Verlauf und auf der Geräteseite. Du wählst sie in den Scan-Einstellungen oder mit `IFACE_COLORS`. Standardmäßig aus.

## [Fork 2.19.0] - 2026-12-30
### Neu
- Beim Einrichten von WatchYourLAN lassen sich mehrere Netzwerkschnittstellen auf einmal auswählen. Bisher ging das nur in der Konfiguration.
- Die Konfiguration zeigt, wenn es eine der Schnittstellen auf dem Gerät nicht gibt.

## [Fork 2.18.0] - 2026-12-30
### Neu
- Knopf **Aufräumen** in der Übersicht: entfernt nach einer Rückfrage alle Geräte, die offline sind. Bekannte Geräte und Geräte mit Tags bleiben. Danke an [MAM59](https://forums.unraid.net/profile/143871-mam59/) für die Idee!
- Offline-Geräte nach einer Anzahl von Tagen automatisch entfernen, in der Konfiguration oder mit `TRIM_OFFLINE`. Standardmäßig aus.
- API: `POST /api/cleanup`.

## [Fork 2.17.0] - 2026-12-29
### Neu
- Ein [Skript für Proxmox VE](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#proxmox-ve), das einen Container mit WatchYourLAN erstellt.
### Geändert
- Home Assistant: WatchYourLAN lässt sich nur noch innerhalb von Home Assistant öffnen, geschützt durch dessen Login. Port 8840 antwortet anderen Geräten nicht mehr, außer du schaltest die neue Option **Direkter Zugriff ohne Login** ein. Andere Installationen sind nicht betroffen.

## [Fork 2.16.0] - 2026-12-29
### Neu
- Die Netzwerkschnittstelle mit einem Klick wählen: Solange es keine Geräte gibt, listet die Übersicht die gefundenen Schnittstellen mit ihren Adressen auf. Auch die Konfiguration zeigt sie.
- Gibt es die eingestellte Schnittstelle auf dem Gerät nicht, sagt die Übersicht das.
- In Home Assistant öffnet sich WatchYourLAN innerhalb von Home Assistant, geschützt durch dessen Login, und kann in der Seitenleiste erscheinen.
- WatchYourLAN kann unter einem Pfad hinter einem Reverse Proxy laufen, der `X-Forwarded-Prefix` sendet.
- API: `GET` und `POST /api/ifaces`.
### Geändert
- Die ersten Geräte erscheinen innerhalb von Sekunden nach dem Scan von selbst in der Übersicht, statt bis zu einer Minute später.
- Scheitert ein Scan, zeigt das Log die Meldung von `arp-scan` statt nur „exit status 1“.

## [Fork 2.15.1] - 2026-12-29
### Neu
- Eine signierte [APT-Paketquelle](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#debian-und-ubuntu) für Debian und Ubuntu, damit Updates mit den normalen Systemupdates kommen. Softwareverwaltungen wie KDE Discover finden WatchYourLAN dort auch schon vor der Installation.
- Eine App (Add-on) für [Home Assistant](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#home-assistant).
### Behoben
- Softwareverwaltungen wie KDE Discover zeigen jetzt beim installierten `.deb`- oder `.rpm`-Paket den Autor und die Neuerungen.

## [Fork 2.15.0] - 2026-12-29
### Neu
- Solange es keine Geräte gibt, erklärt die Übersicht, wie du die Netzwerkschnittstelle findest und einstellst, statt eine leere Liste zu zeigen. Ist eine eingestellt, sagt sie, wann die ersten Geräte erscheinen.
- Das Feld für die Schnittstelle in der Konfiguration hat eine kurze Erklärung.
- Doku: Schritt-für-Schritt-Anleitung zum [Einstellen der Schnittstelle](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#schnittstelle-einstellen).

## [Fork 2.14.4] - 2026-12-29
### Behoben
- Das installierte `.deb`- oder `.rpm`-Paket war in KDE Discover nicht zu finden und ließ sich dort deshalb nicht entfernen, weil in seinen Metadaten der Paketname fehlte.

## [Fork 2.14.3] - 2026-12-29
### Neu
- Die `.deb`- und `.rpm`-Pakete installieren jetzt einen Menüeintrag mit Icon. Er öffnet die Weboberfläche und startet, nach Eingabe deines Passworts, den Dienst, falls er nicht läuft.
- Die Pakete enthalten jetzt eine vollständige Beschreibung, die Lizenz und Screenshots für Softwareverwaltungen. `curl` und `gawk`, die die Herstellerdatenbank aktualisieren, sind jetzt empfohlene Pakete.
- Doku: Installation auf Proxmox VE und TrueNAS.
### Behoben
- Ein Update des `.deb`- oder `.rpm`-Pakets startet den laufenden Dienst neu, sodass die neue Version sofort benutzt wird. Beim Entfernen des Pakets wird der Dienst gestoppt.

## [Fork 2.14.2] - 2026-12-29
### Geändert
- Abhängigkeiten des Backends aktualisiert, darunter Gin, GORM, Viper, der Prometheus-Client und Shoutrrr (0.8 auf 0.28).
- Abhängigkeiten des Frontends aktualisiert, darunter der Router, und das Frontend neu gebaut.
### Sicherheit
- `vite`, `postcss-selector-parser` und `source-map-js` aktualisiert, die bekannte Schwachstellen hatten. Sie werden nur zum Bauen des Frontends benutzt und sind nicht Teil der veröffentlichten App.

## [Fork 2.14.1] - 2026-12-28
### Geändert
- Hängst du eine eigene `ieee-oui.txt` in den Container ein, erkennt WatchYourLAN das und schreibt ins Log, dass die automatischen Hersteller-Updates aus sind. Vorher lud es die Datenbank herunter und scheiterte mit „device or resource busy“.

## [Fork 2.14.0] - 2026-12-28
### Neu
- Mobile Ansicht: In schmalen Fenstern ist die Seitenleiste jetzt ein Menü, das sich über der Seite öffnet, und Geräteliste, Verlauf und Geräteseite passen auf den Bildschirm.
- API: `POST /api/host/:id` ändert den Namen eines Geräts, den Status „bekannt“ oder beides.
### Behoben
- Der Schalter „Bekannt“ bewegte sich beim Klicken nicht und tat bei Geräten ohne Namen gar nichts. Er funktioniert jetzt überall und aktualisiert Kacheln und Filter sofort.
- Gerätenamen mit Zeichen wie `/` oder `#` ließen sich nicht speichern, und ein Name ließ sich nicht entfernen.
- Wer direkt nach dem Eintippen eines Namens zum nächsten Gerät ging, konnte das falsche Gerät umbenennen.
- Geräteliste: In Fenstern unter 1280 Pixeln Breite standen die Spaltentitel nicht über ihren Spalten.

## [Fork 2.13.1] - 2026-12-28
### Geändert
- Barrierefreiheit: höherer Textkontrast in beiden Designs, ein Link „Zum Inhalt springen“, Überschriften auf jeder Seite, unterstrichene Links in Texten und Namen für Bedienelemente, die keine hatten. Screenreader sagen die Tag-Vorschläge jetzt an.
- Verlauf: Offline-Zeiten erscheinen als leere statt als graue Kästchen, damit sie sich auch ohne Farben unterscheiden lassen.
- Geräte ohne Namen erscheinen als „(ohne Namen)“ und lassen sich aus der Geräteliste und dem Verlauf öffnen. Gerätenamen in der Liste sind jetzt echte Links, die mit der Tastatur funktionieren.
### Behoben
- Der Versions-Link auf der Konfigurationsseite führte zu einer Seite, die es nicht gibt.

## [Fork 2.13.0] - 2026-12-28
### Neu
- Die Weboberfläche gibt es jetzt vollständig auf Englisch und Deutsch, statt beides zu mischen. Standardmäßig folgt sie der Sprache des Browsers; mit **Sprache** auf der Konfigurationsseite, `ui_language` in der Konfigurationsdatei oder der Umgebungsvariable `UI_LANGUAGE` legst du eine fest.
- Barrierefreiheit: Das Attribut `lang` der Seite passt zur aktiven Sprache, und Formularfelder, Kontrollkästchen und der Online-Status haben Namen für Screenreader.
### Geändert
- Der Hinweis zur Unterstützung auf der Konfigurationsseite bezieht sich jetzt klar auf den ursprünglichen Autor.
### Behoben
- Geräteliste: Die Werkzeugleiste bricht im Bearbeitungsmodus um, statt die letzten Knöpfe abzuschneiden, und die Namensfelder sind breit genug.

## [Fork 2.12.0] - 2026-12-28
### Neu
- Eigene Herstellernamen: Ordne MAC-Präfixen eigene Namen zu, für Geräte, die die OUI-Datenbank nicht erkennt (selbst gebaute Hardware, Proxmox-VMs, ...), auf der Konfigurationsseite, mit `mac_vendors` in der Konfigurationsdatei oder mit der Umgebungsvariable `MAC_VENDORS`. Siehe [FAQ](https://gbomacfly.github.io/WatchYourLAN/de/FAQ.html#eigene-herstellernamen-festlegen) und [#185](https://github.com/aceberg/WatchYourLAN/issues/185) im ursprünglichen Projekt.
- Issue-Formulare und eine Vorlage für Pull Requests.

## [Fork 2.11.3] - 2026-12-28
### Sicherheit
- `seroval`/`seroval-plugins` (Laufzeit-Abhängigkeiten von `solid-js`, im Frontend enthalten) auf 1.6.12 aktualisiert und das eingebettete Frontend neu gebaut. Das behebt mehrere schwerwiegende Probleme beim Deserialisieren. Das Changelog von 2.11.2 nannte diese Korrektur ursprünglich schon, dieses Release enthielt aber noch das alte Frontend.
### Behoben
- Portscan und Banner-Abfrage bilden die Zieladresse für Geräte mit IPv6 jetzt richtig (`net.JoinHostPort`).

## [Fork 2.11.2] - 2026-12-28
### Sicherheit
- Die indirekte Abhängigkeit `golang.org/x/crypto` auf die neueste Version aktualisiert, was eine Reihe für dieses Modul gemeldeter CVEs erledigt.
- `github.com/jackc/pgx/v5` (der Postgres-Treiber, eingebunden über `gorm.io/driver/postgres`) aktualisiert, um eine kritische CVE zur Speichersicherheit zu beheben. Das betrifft dich, wenn du WatchYourLAN mit Postgres statt dem voreingestellten SQLite betreibst.
### Neu
- CI-Workflow: `go vet` und `go test` für das Backend sowie Typprüfung und Build für das Frontend laufen jetzt bei jedem Push und PR.
- Dependabot-Konfiguration für automatische PRs mit neuen Abhängigkeiten (Go-Module, npm-Pakete, GitHub Actions, Docker-Basisimage).
- `FUNDING.yml` mit einem Link zur Spendenseite des ursprünglichen Autors.
- Docker-Images erscheinen jetzt neben GHCR auch auf Docker Hub (`gbomacfly/watchyourlan`).
- Native Pakete (`.deb`/`.rpm`/`.apk`/`.tar.gz`) über GoReleaser bei jedem Release mit Tag.

## [Fork 2.11.1] - 2026-08-21
### Geändert
- Portscan über mehrere Geräte: Geräte, die laut ihrem letzten ARP-Scan offline sind, werden gleich übersprungen, statt wie alle anderen gescannt zu werden. Das spart etwa 3 s Wartezeit pro Port, in denen man sonst dasselbe Port für Port herausfände.

## [Fork 2.11.0] - 2026-08-21
### Neu
- Portscan (einzeln und über mehrere Geräte): Antwortet ein Gerät mitten im Scan nicht mehr (weil es zum Beispiel ausgeschaltet wurde), wird das nach einigen langsamen Prüfungen in Folge erkannt. Die restlichen Ports werden übersprungen, statt jeden einzeln in den Verbindungs-Timeout des Backends von etwa 3 s laufen zu lassen. Ein Scan über mehrere Geräte macht direkt beim nächsten weiter, ein einzelner zeigt an, bei welchem Port er aufgehört hat. Was bis dahin gefunden wurde, wird trotzdem gespeichert.
### Behoben
- Portscans, einzeln und über mehrere Geräte, bleiben nicht mehr für immer bei „scanning“ hängen, wenn eine Anfrage ganz scheitert (statt nur „geschlossen“ zu melden). Der Fehler steht jetzt im Log, und der Scan (oder bei mehreren Geräten der dieses Geräts) endet sauber.
- `/api/port/:addr/:port` und `/api/banner/:addr/:port` prüfen nur noch Adressen, die zu einem schon bekannten Gerät gehören, statt jede übergebene Adresse anzunehmen. Vorher ließ sich die API als offener TCP-Scan-Proxy gegen beliebige Adressen benutzen.
- `/api/portscan/:id` antwortet bei einem nicht vorhandenen Gerät mit 404, statt stillschweigend eine fast leere Zeile anzulegen. Es weist außerdem ungültige Portbereiche zurück und verwirft oder begrenzt gemeldete Ports und Banner, die nicht hineinpassen, statt dem Inhalt der Anfrage ungeprüft zu vertrauen.

## [Fork 2.10.0] - 2026-08-20
### Neu
- Bearbeitungsmodus für mehrere Geräte („Bearbeiten“) in der Geräteliste: mehrere Geräte auswählen und auf allen zugleich einen Portscan starten, auf Wunsch mit Portbereich, mit laufendem Fortschritt pro Gerät und einem Knopf zum Anhalten. Die Ergebnisse werden pro Gerät genauso gespeichert wie bei einem einzelnen Scan auf der Geräteseite, dort stehen danach also die frisch gescannten Ports.

## [Fork 2.9.3] - 2026-08-20
### Geändert
- Geräteseite: Die Vorschlagsliste für Tags wählt den ersten Eintrag vor, sobald es Treffer gibt. Enter übernimmt ihn also sofort, ohne vorher Pfeil runter zu drücken, wie in der Adressleiste eines Browsers.

## [Fork 2.9.2] - 2026-08-20
### Neu
- Geräteseite: In der Vorschlagsliste für Tags kannst du dich mit Pfeil hoch und runter bewegen (am Ende geht es von vorn weiter, der markierte Eintrag bleibt im Bild), Enter übernimmt den markierten Vorschlag, Escape schließt die Liste. Ist nichts markiert, fügt Enter wie bisher den eingetippten Text als neuen Tag hinzu.

## [Fork 2.9.1] - 2026-08-20
### Neu
- Geräteseite: Pfeil links und rechts führen zum vorigen und nächsten Gerät, wie die Knöpfe „← Vorheriges“ und „Nächstes →“. Beim Tippen in einem Textfeld (Gerätename, Tags, Portbereich, Datum im Verlauf) ist das abgeschaltet, damit es nicht stört.

## [Fork 2.9.0] - 2026-08-20
### Neu
- Geräteseite: Mit „← Vorheriges“ und „Nächstes →“ gehst du die Geräte durch, ohne zur Übersicht zurückzukehren, dazu gibt es eine Anzeige „Position / Gesamt“. Die Reihenfolge ist die, nach der die Tabelle gerade sortiert und gefiltert ist, nicht die der IDs. Am ersten und letzten Gerät sind die Pfeile abgeschaltet.

## [Fork 2.8.1] - 2026-08-18
### Behoben
- Ein Portscan über einen Teilbereich (z. B. noch einmal nur 1-1024) überschrieb das *ganze* gespeicherte Ergebnis und löschte damit Ports, die vorher außerhalb gefunden wurden. Beim Speichern werden jetzt nur Ergebnisse im gescannten Bereich ersetzt; `POST /api/portscan/:id` bekommt dafür neben den gefundenen Ports den Bereich `Begin`/`End`.

## [Fork 2.8.0] - 2026-08-18
### Neu
- Ergebnisse von Portscans (offene Ports und Banner) werden jetzt pro Gerät gespeichert, sobald ein Scan fertig ist, mit dem Zeitpunkt des letzten Scans. Die Geräteseite zeigt beim nächsten Öffnen sofort die letzten Ergebnisse statt einer leeren Liste. Ein neuer Scan (ganz oder über einen Teilbereich) lässt sich jederzeit starten und überschreibt die gespeicherten Ergebnisse, wenn er fertig ist. Ein angehaltener Scan wird erst gespeichert, wenn er zu Ende gelaufen ist. Neuer Endpunkt: `POST /api/portscan/:id`.

## [Fork 2.7.6] - 2026-08-18
### Neu
- Geräteseite: Das Tag-Feld schlägt beim Tippen passende vorhandene Tags vor, statt nur über den Pfeilknopf die ganze Liste anzubieten. Escape schließt die Liste.

## [Fork 2.7.5] - 2026-08-18
### Behoben
- Die Geräteseite stürzte mit „y is not a function or its return value is not iterable“ ab, und die Tags fehlten ohne Hinweis, weil das vorige Release nur 2 der 6 gebauten JS-Dateien des Frontends enthielt. Vite vergibt bei jedem Build kurze interne Namen für gemeinsame Exporte, auch bei Dateien, deren Quelltext sich nicht geändert hat. Die nicht aktualisierten Dateien (`MacHistory.js`, `Config.js`, `History.js`, `formStyles.js`) importierten deshalb Namen, die es in der neu gebauten `index.js` nicht mehr gab. Die gebauten JS-Dateien passen jetzt immer zusammen: Jedes Release enthält alle, nicht nur die mit geändertem Quelltext.

## [Fork 2.7.4] - 2026-08-18
### Behoben
- Die Geräteseite konnte für immer bei „Lade...“ hängen bleiben: Der Parameter `id` des Routers war manchmal noch nicht gesetzt, wenn die Seite ihre Daten abrief. Das löste eine Anfrage an `/api/host/undefined` statt an die richtige ID aus, und die Seite wartete auf Daten, die nie kamen. Die ID wird jetzt ersatzweise direkt aus der URL gelesen, und solange keine da ist, wird gar nichts abgerufen.

## [Fork 2.7.3] - 2026-08-18
### Behoben
- Reverse-DNS-Abfragen (beim Laden einer Geräteseite und zum Benennen neu gefundener Geräte während eines Scans) hatten kein Zeitlimit. Ein langsamer oder nicht erreichbarer DNS-Server (z. B. ohne PTR-Einträge im Heimnetz) konnte die Anfrage endlos blockieren. Durch das neue „Lade...“ wurde dieses alte Problem sichtbar, als Seite, die nie fertig lädt. Abfragen geben jetzt nach 2 Sekunden auf.

## [Fork 2.7.2] - 2026-08-18
### Behoben
- Die Geräteseite konnte ohne geladenes Gerät angezeigt werden (z. B. solange die Anfrage `/api/host/:id` noch lief). Das ließ den Tag-Editor und alles andere auf der Seite abstürzen. Weil der Absturz mitten im Aufbau der Seite geschah, konnte die App danach beim Wechseln der Seite „festhängen“ (die URL ändert sich, der Inhalt nicht), bis man sie neu lud. Die Seite wartet jetzt, bis das Gerät geladen ist, und zeigt so lange ein kleines „Lade...“. Tags werden nur noch mit gültigem Gerät gespeichert.

## [Fork 2.7.1] - 2026-08-18
### Geändert
- Geräteseite: Tags erscheinen jetzt als kleine Schildchen zum Entfernen, mit einer Liste der vorhandenen Tags (Klick fügt hinzu) und einem Textfeld für neue. Das ersetzt das einfache Textfeld mit Kommas, das die schon zugewiesenen Tags eines Geräts auch nicht zuverlässig zeigte.

## [Fork 2.7.0] - 2026-08-17
### Neu
- Geräte können jetzt mehrere frei wählbare Tags haben statt einer einzelnen Gruppe. Sie lassen sich in der Seitenleiste filtern und pro Gerät (Geräteseite) oder für mehrere (Geräte auswählen, Tags mit Kommas eingeben, zuweisen) bearbeiten. Erledigt [#152](https://github.com/aceberg/WatchYourLAN/issues/152) des ursprünglichen Projekts.

### Geändert
- API: `/api/group/:id/*name` und `/api/groups` werden durch `/api/tags/:id/*name` (Tag-Liste mit Kommas) und `/api/tags` ersetzt. Bisherige Gruppen bleiben als Liste mit einem Tag erhalten. Von Hand umzustellen ist nichts, die Datenbankspalte ist dieselbe.

## [Fork 2.6.2] - 2026-08-17
### Geändert
- Ein Klick auf den Namen eines Geräts in der Tabelle öffnet jetzt dessen Seite (`/host/:id`), statt die ganze Tabelle in den Bearbeitungsmodus zu schalten

## [Fork 2.6.1] - 2026-08-17
### Neu
- Ein Klick auf den Namen eines Geräts in der Tabelle öffnet jetzt ebenfalls den Bearbeitungsmodus (vorher nur der Knopf „Bearbeiten“)

## [Fork 2.6.0] - 2026-08-17
### Neu
- Der Portscanner liest jetzt von jedem offenen Port eine kurze Begrüßung (Banner) aus (`GET /api/banner/:addr/:port`): Bei Protokollen, die von sich aus grüßen (SSH, FTP, SMTP, ...), liest er, was der Dienst beim Verbinden sendet, sonst schickt er eine minimale HTTP-HEAD-Anfrage, bei üblichen TLS-Ports (443, 993, ...) automatisch über TLS. Das Banner erscheint unter dem gefundenen Port, sobald es da ist, ohne den Scan selbst zu bremsen.

## [Fork 2.5.0] - 2026-08-17
### Neu
- Offene Ports aus dem Portscan zeigen jetzt neben der Nummer den bekannten Namen des Dienstes (z. B. „22 SSH“, „80 HTTP“, „32400 Plex“), mit dem vollen Namen beim Darüberfahren. Abgedeckt sind gängige IANA-Ports und selbst gehostete Apps, die in Heim- und kleinen Büronetzen häufig sind

## [Fork 2.4.0] - 2026-08-17
### Neu
- Die Kacheln über der Gerätetabelle (Gesamt/Online/Offline/Bekannt/Unbekannt) sind jetzt anklickbar und filtern die Tabelle, die aktive Kachel ist hervorgehoben
- Knopf „Alle“/„Keine“ im Bearbeitungsmodus, um alle sichtbaren Geräte auf einmal aus- oder abzuwählen
- Der Knopf zum Zuweisen der Gruppe heißt jetzt „Gruppe entfernen“, und sein Hinweistext erklärt, dass ein leeres Gruppenfeld die ausgewählten Geräte aus ihrer Gruppe entfernt

### Geändert
- Die Auswahl wird nach dem Zuweisen oder Entfernen einer Gruppe und beim Verlassen des Bearbeitungsmodus automatisch aufgehoben

## [Fork 2.3.0] - 2026-08-17
### Geändert
- Konfiguration, Verlauf und Geräteseite sind von Bootstrap auf Tailwind CSS umgestellt und passen zum Rest der Oberfläche (Karten, Felder, Knöpfe, helles und dunkles Design). Das waren die letzten Seiten mit Bootstrap.

### Entfernt
- Bootstrap ist ganz weg, keine Seite benutzt es mehr. Die in 2.2.0 eingeführten Bootswatch-Themes und bootstrap-icons (etwa 7,6 MB im Programm) sind deshalb wieder entfernt, ebenso die Option `THEME` und die Theme-Auswahl auf der Konfigurationsseite. `COLOR` (light/dark/system) ist nicht betroffen und steuert weiter die Oberfläche.

## [Fork 2.2.0] - 2026-08-17
### Neu
- Neue Oberfläche mit Tailwind CSS: feste Seitenleiste, Kacheln mit Zahlen, Umschalter für dunkel/hell/System (schrittweise Einführung, noch im Gange)
- Feld `Group` für Geräte, dazu die API-Endpunkte `GET /api/group/:id/:name` und `GET /api/groups`, eingebunden in die Seitenleiste (Filter nach Gruppe) und den Bearbeitungsmodus (Gruppe den ausgewählten Geräten zuweisen)
- Automatischer Download und wöchentliche Aktualisierung einer Herstellerdatenbank (`ieee-oui.txt`), umgewandelt aus der Datei `manuf` von Wireshark, die vollständigere Herstellernamen enthält als die Kopie von arp-scan, siehe [FAQ.md](FAQ.md)
- Konfiguration über `.env` für `docker-compose.yml` und `docker-compose-auth.yml`, mit `.env.example` als Vorlage

### Geändert
- Docker-Images erscheinen unter `ghcr.io/gbomacfly/watchyourlan` über den eigenen GitHub-Actions-Workflow dieses Repos, statt der Images des ursprünglichen Projekts auf Docker Hub und GHCR
- Go-Modul umbenannt von `github.com/aceberg/WatchYourLAN` in `github.com/gbomacfly/WatchYourLAN`
- `COLOR` kennt neben `light` und `dark` jetzt auch `system`
- Die Volumes in `docker-compose.yml` liegen standardmäßig in `./data` neben der Compose-Datei, statt in `~/.dockerdata`
- Alle Bootswatch-Themes und bootstrap-icons sind direkt im Programm enthalten, statt von einem CDN oder dem optionalen Hilfscontainer `node-bootstrap` zu kommen. Die Weboberfläche funktioniert damit ohne weiteres Zutun komplett offline. Die Option `NODEPATH`/`-n` und der Compose-Dienst `node-bootstrap` entfallen.

### Behoben
- Das Feld Hardware/Hersteller wurde nur beim ersten Fund eines Geräts gesetzt und bei späteren Scans nie aktualisiert, auch wenn die Herstellerdatenbank besser wurde. Jetzt wird es bei jedem Scan aktualisiert.
- Der Verlauf zeigte nach dem Neuladen der Seite eine leere Liste (erst ein Klick auf einen Filter, z. B. „Zurücksetzen“, brachte sie zurück). Die Seite hielt eine einmalige, nicht reaktive Kopie der Geräteliste, statt direkt den reaktiven Store zu lesen, und bekam die nachgeladenen Daten deshalb nie mit.
- Das Kästchen zum Auswählen einer Zeile steht jetzt vor dem Online-Status statt ganz rechts.

## [v2.1.4] - 2025-09-10
### Neu
- API-Dokumentation mit Swagger (`/swagger/index.html`)
- Geräte über die API hinzufügen [#72](https://github.com/aceberg/WatchYourLAN/issues/72)
- Neuen Scan über die API oder mit `Save` unter `Config/Scan settings` auslösen [#74](https://github.com/aceberg/WatchYourLAN/issues/74)
- Ausgewählte Geräte löschen [#195](https://github.com/aceberg/WatchYourLAN/issues/195)
- Wake-on-LAN [#135](https://github.com/aceberg/WatchYourLAN/issues/135), [#196](https://github.com/aceberg/WatchYourLAN/issues/196)

## [v2.1.3] - 2025-07-26
### Behoben
- Speicherleck [#149](https://github.com/aceberg/WatchYourLAN/issues/149)
- Doppelte Geräte [#187](https://github.com/aceberg/WatchYourLAN/issues/187) [#198](https://github.com/aceberg/WatchYourLAN/issues/198)

### Geändert
- **VERALTET:** Option `HIST_IN_DB`. Der Verlauf wird jetzt immer in der `DB` gespeichert
- Aktualisiert auf `go 1.24.5`
- Umgang mit der `DB` auf `GORM` umgestellt
- Wechsel zum gepflegten `Shoutrrr`: [github.com/nicholas-fedor/shoutrrr](https://github.com/nicholas-fedor/shoutrrr) ([#197](https://github.com/aceberg/WatchYourLAN/issues/197))

## [v2.1.2] - 2025-03-30
### Behoben
- Fehler beim Bearbeiten von Namen
- Der Verlauf baut nur noch geänderte Daten neu auf statt die ganze Seite
- Zurücksetzen der Auswahlfelder

## [v2.1.1] - 2025-03-26
### Behoben
- Fehler beim Filtern in Chrome

## [v2.1.0] - 2025-03-25
### Neu
- Weboberfläche neu geschrieben in `SolidJS` und `TypeScript`
- Anbindung an Prometheus [#181](https://github.com/aceberg/WatchYourLAN/pull/181)
- Optimierter Docker-Build [#180](https://github.com/aceberg/WatchYourLAN/pull/180)

### Behoben
- Vite: Dateinamen
- Fehler mit Node Path

## [v2.0.4] - 2024-10-21
### Neu
- Test für Benachrichtigungen [#147](https://github.com/aceberg/WatchYourLAN/issues/147)
- API-Status [#148](https://github.com/aceberg/WatchYourLAN/issues/148)

### Behoben
- [#101](https://github.com/aceberg/WatchYourLAN/issues/101)
- Dasselbe Problem bei Theme, Farbmodus und Log-Level
- Fehler beim Sortieren in Chrome [#140](https://github.com/aceberg/WatchYourLAN/issues/140)

## [v2.0.3] - 2024-09-17
### Behoben
- `ARP_STRS_JOINED` soll in der Konfigurationsdatei leer sein
- Kürzen des Verlaufs optimiert

## [v2.0.2] - 2024-09-07
### Neu
- Die Einstellung für Refresh im Browser merken [#123](https://github.com/aceberg/WatchYourLAN/issues/123)

### Behoben
- Fehler, wenn `IFACES` leer ist
- Fehler mit der gemerkten Sortierung
- Fehler [#124](https://github.com/aceberg/WatchYourLAN/issues/124)
- Fehler [#128](https://github.com/aceberg/WatchYourLAN/issues/128)

## [v2.0.1] - 2024-09-02
### Neu
- Unterstützung für `Vlans` und `docker0` [#47](https://github.com/aceberg/WatchYourLAN/issues/47). Danke, [thehijacker](https://github.com/thehijacker)!
- Das Feld `sort` merken
- Fehlerbehandlung für `InfluxDB`

### Behoben
- Fehler [#103](https://github.com/aceberg/WatchYourLAN/issues/103)
- Fehler [#104](https://github.com/aceberg/WatchYourLAN/issues/104). Danke, [Steve Clement](https://github.com/SteveClement)!

## [v2.0.0] - 2024-08-30
### Neu
- API
- Option für Argumente von `arp-scan`
- Export nach `InfluxDB`
- `PostgreSQL` oder `SQLite` als Datenbank
- Namen aus dem DNS

### Geändert
- Bessere Oberfläche mit JS
- Wechsel zum Webframework `gin`
- Datenbankschema und Konfigurationsvariablen überarbeitet
