# Zu WatchYourLAN (Fork) beitragen

[English](CONTRIBUTING.md) · **Deutsch**

Danke, dass du mithelfen möchtest! Dies ist ein Fork von
[aceberg/WatchYourLAN](https://github.com/aceberg/WatchYourLAN). Überlege
bitte auch, ob eine Korrektur oder Funktion besser dort aufgehoben ist.

## Grundregeln

- **Code, Kommentare, Commit-Nachrichten und PR-Beschreibungen sind auf
  Englisch.** In Issues und Discussions kannst du auch Deutsch schreiben.
- Jede für Nutzer sichtbare Änderung bekommt einen Eintrag in
  [CHANGELOG.md](CHANGELOG.md) und denselben auf Deutsch in
  [CHANGELOG.de.md](CHANGELOG.de.md), beide unter `## Unreleased`. Die Version
  für ein Release setzt der Projektverantwortliche. Sie steht in
  `backend/internal/web/public/version` (daraus liest sie der Docker-Build),
  `frontend/package.json` und `package-lock.json`, beiden Changelogs, der
  `metainfo.xml` in `backend/configs/` sowie `config.yaml` und `CHANGELOG.md`
  in `home-assistant/watchyourlan/`. `go test ./configs/` prüft die meisten davon.
- Halte PRs überschaubar: eine Korrektur oder Funktion pro PR.

## Aufbau des Projekts

- `backend/` - Go (Gin + GORM/SQLite/Postgres): API, ARP- und Portscans
- `frontend/` - SolidJS + TypeScript + Vite + Tailwind: die Weboberfläche
- `docs/` - die [Dokumentation](https://gbomacfly.github.io/WatchYourLAN/de/),
  auf Englisch und unter `docs/de/` auf Deutsch

Doku und Projektseiten gibt es in beiden Sprachen (`CONTRIBUTING.md` und
`CONTRIBUTING.de.md` zum Beispiel). Ändere bitte immer beide Fassungen.

## Lokal bauen

### Backend

```sh
cd backend
go build -o WatchYourLAN ./cmd/WatchYourLAN
```

Um wirklich ein Netzwerk zu scannen, muss `arp-scan` installiert und im `PATH`
sein. Was zur Laufzeit insgesamt gebraucht wird, steht im
[Dockerfile](Dockerfile): `arp-scan`, `tzdata`, `curl` und `gawk`.

### Frontend

```sh
cd frontend
npm install
npm run dev            # Entwicklungsserver, lädt bei Änderungen neu
make -f Makefile all   # fertiger Build: baut das Frontend, kopiert es nach
                       # backend/internal/web/public/assets und passt die
                       # Pfade in index.js an
```

**Wichtig:** Vite vergibt bei jedem Build im *gesamten* Bundle neue interne
Kurznamen, auch in Dateien, die du nicht angefasst hast. Führe deshalb immer
`make -f Makefile all` aus und committe **den ganzen Ordner**
`backend/internal/web/public/assets/`, nie nur einzelne Dateien daraus.
Unvollständige Dateisätze haben die Oberfläche schon einmal zum Absturz
gebracht.

Die `CI`-Action baut das Frontend selbst und schlägt fehl, wenn die
committeten Dateien nicht zum Quellcode passen. Das betrifft auch die
Frontend-PRs von Dependabot: Checke den Branch des PRs aus, führe `npm ci` und
`make -f Makefile all` aus, committe die Dateien und pushe sie dorthin.

### Docker (alles zusammen)

```sh
docker build -t watchyourlan-dev .
```

Der Build funktioniert über `tonistiigi/xx` + `golang:alpine` für `amd64`,
`arm/v7` und `arm64`, wie der Release-Workflow.

## Eine Änderung einreichen

1. Forke das Repo und lege einen Branch von `main` an.
2. Mach deine Änderung und beachte die Regeln oben.
3. Öffne einen Pull Request und beschreibe auf Englisch, *was* sich ändert und
   *warum*. Verlinke passende Issues.
4. Die GitHub-Action `CI` führt für das Backend `go vet` und `go test` aus und
   prüft und baut das Frontend. Docker-Images entstehen nur aus
   `v*`-Tags, nicht aus `main` oder Pull Requests.

## Fehler melden und Funktionen vorschlagen

Nutze bitte die [GitHub-Issues](https://github.com/gbomacfly/WatchYourLAN/issues).
Sicherheitsprobleme gehören nicht dorthin, siehe
[SECURITY.de.md](SECURITY.de.md).

## Verhaltenskodex

Für dieses Projekt gilt der [Contributor Covenant](CODE_OF_CONDUCT.de.md).
Wer mitmacht, hält sich daran.
