# Contributing to WatchYourLAN (fork)

**English** · [Deutsch](CONTRIBUTING.de.md)

Thanks for considering a contribution! This is a fork of
[aceberg/WatchYourLAN](https://github.com/aceberg/WatchYourLAN) - please
also check whether a given fix or feature makes more sense upstream before
sending it here.

## Ground rules

- **Code, comments, commit messages and PR descriptions are in English**,
  regardless of what language an issue discussion happens in.
- Every user-facing change (bugfix or feature) gets a
  [CHANGELOG.md](CHANGELOG.md) entry and the same in German in
  [CHANGELOG.de.md](CHANGELOG.de.md),
  both under `## Unreleased`. The maintainer sets the version for a release.
  It is in `backend/internal/web/public/version` (the Docker build reads it),
  `frontend/package.json` and `package-lock.json`, both changelogs, the
  `metainfo.xml` in `backend/configs/`, and `config.yaml` and `CHANGELOG.md`
  in `home-assistant/watchyourlan/`. `go test ./configs/` checks most of them.
- Keep PRs focused - one fix/feature per PR is easier to review than a
  grab-bag of unrelated changes.

## Project layout

- `backend/` - Go (Gin + GORM/SQLite/Postgres), the API and the ARP/port
  scanning logic
- `frontend/` - SolidJS + TypeScript + Vite + Tailwind, the web UI
- `docs/` - the [documentation site](https://gbomacfly.github.io/WatchYourLAN/), in English and, under `docs/de/`, in German

The documentation and the project pages exist in both languages (`CONTRIBUTING.md`
and `CONTRIBUTING.de.md`, for example). Please update both versions; if you don't
speak German, say so in the PR.

## Building locally

### Backend

```sh
cd backend
go build -o WatchYourLAN ./cmd/WatchYourLAN
```

Needs `arp-scan` installed and on `PATH` to actually scan a network (see the
[Dockerfile](Dockerfile) for the full runtime dependency list:
`arp-scan`, `tzdata`, `curl`, `gawk`).

### Frontend

```sh
cd frontend
npm install
npm run dev        # dev server with hot reload, proxies the API
make -f Makefile all   # production build: builds, then copies the built
                        # assets into backend/internal/web/public/assets
                        # and rewrites index.js's asset paths/API host
```

**Important:** Vite reassigns internal minified export names across the
*entire* bundle on every production build, even for files you didn't touch.
Always run `make -f Makefile all` and commit **the whole**
`backend/internal/web/public/assets/` folder together - never just the one
or two chunk files that seem to have changed. Shipping a partial asset set
has caused real runtime crashes in the past (a stale chunk importing an
export name that no longer exists in a freshly-built `index.js`).

The `CI` action rebuilds the frontend and fails if the committed assets don't
match the source. This also affects Dependabot's frontend PRs: check out the
PR branch, run `npm ci` and `make -f Makefile all`, then commit and push the
assets to it.

### Docker (full stack)

```sh
docker build -t watchyourlan-dev .
```

Cross-builds `amd64`/`arm/v7`/`arm64` the same way the release workflow
does, via `tonistiigi/xx` + `golang:alpine`.

## Submitting a change

1. Fork the repo and create a branch off `main`.
2. Make your change, following the rules above.
3. Open a pull request describing *what* changed and *why*. Link any
   related issue.
4. The `CI` GitHub Action runs `go vet`/`go test` for the backend and a
   type-check/build for the frontend. Docker images are only built and
   published from `v*` tags, not from `main` or PRs.

## Reporting bugs / requesting features

Please use [GitHub Issues](https://github.com/gbomacfly/WatchYourLAN/issues).
For security-relevant bugs, see [SECURITY.md](SECURITY.md) instead - please
don't file those as public issues.

## Code of Conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md). By
participating, you're expected to uphold it.
