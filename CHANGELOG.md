# Changelog

**English** · [Deutsch](CHANGELOG.de.md)

All notable changes to this project will be documented in this file.

> [!NOTE]
> This is [gbomacfly/WatchYourLAN](https://github.com/gbomacfly/WatchYourLAN), a fork of [aceberg/WatchYourLAN](https://github.com/aceberg/WatchYourLAN). Entries from `v2.1.4` and earlier are upstream's original history. Everything under **Fork** below is specific to this repo.

## Unreleased
### Changed
- Home Assistant: the app has a new address, `https://github.com/gbomacfly/ha-apps`. If you installed it from the old one, it still gets updates, see the [instructions](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#the-app-from-the-old-address).

## [Fork 2.28.0] - 2027-01-01
### Added
- **Free IPs** shows the map of all addresses for large networks too, with 256 addresses at a time. Before, networks with more than 1022 addresses only had the list of free ranges. Thanks [MAM59](https://forums.unraid.net/profile/143871-mam59/)!

## [Fork 2.27.0] - 2027-01-01
### Added
- Unraid: WatchYourLAN is available in Community Applications and can be installed through **Apps**.
- Man page in English and German: `man watchyourlan`. It is part of the Linux packages and Homebrew.
### Changed
- Releases no longer contain `checksums.txt`. Every download still has its own `.sha256` file.

## [Fork 2.26.0] - 2026-12-31
### Added
- Notifications have a title, for email the subject, for example `New device in the network: Printer (192.168.1.50)`. A title or subject in the Shoutrrr URL still takes precedence. Thanks [MAM59](https://forums.unraid.net/profile/143871-mam59/) for the suggestion!
- Notifications are available in English and German, depending on the language of the web GUI. With **Automatic**, they are in English.
### Changed
- Notifications show name, IP address, MAC address, vendor and interface on separate lines. If you process the text automatically, you need to adjust that. The log is unchanged.
- Email: WatchYourLAN introduces itself to the mail server with the name of the device instead of `localhost`. `clienthost` in the Shoutrrr URL sets a different one.

## [Fork 2.25.0] - 2026-12-31
### Added
- **Test notification** shows whether the notification was sent, or why not. For mail servers without a valid certificate, it also says how to solve that.
- The field for the Shoutrrr URL and the user guide show what the URL for email looks like.
- Docs: how to install on Unraid, Synology, CasaOS, ZimaOS, OpenMediaVault and Portainer.
- Proxmox VE: containers created by the script have the command `update` and the tag `network`.
### Changed
- API: `/api/notify_test` returns an error if the notification could not be sent, instead of always `OK`.

## [Fork 2.24.0] - 2026-12-31
### Added
- FRITZ! repeaters and mesh devices with a derived MAC address are recognized and shown as **FRITZ! (probably)**.
- The field for the Shoutrrr URL explains how to get notifications with ntfy, and links to all other services.
### Changed
- **Random or virtual address** instead of `(Unknown: locally administered)`, for example for phones. The device page explains it.
- Debian and Ubuntu: the package source is now `https://gbomacfly.github.io/apt`, together with groovelint and rbtop.
- Docker: `latest` now only changes with a release, no longer with every change on `main`.
### Fixed
- The links to the documentation of Shoutrrr led to a page that no longer exists.
### Deprecated
- The former package source, `https://gbomacfly.github.io/WatchYourLAN/apt`, will be shut down with a later version. Until then, it still gets all updates. [How to change](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html)

## [Fork 2.23.0] - 2026-12-30
### Added
- Devices with several IP addresses: the overview shows how many there are, the device page lists them, and the search finds them. The API returns them as `Addresses`.
- **Back to the overview** on the device page. The overview then shows the place in the list where the device is, instead of the start.
### Fixed
- **Free IPs** showed addresses as free that were in use, if a device has several addresses with the same MAC address, for example a router with one in every network. Now all of them count as taken after the next scan.
- The main address of such a device stays the same as long as it answers.

## [Fork 2.22.0] - 2026-12-30
### Added
- Notifications contain a link to the page of the new device. The address is found automatically. Behind a reverse proxy, set it in the configuration or with `GUI_URL`.
### Fixed
- **Overview:** Deleting, tagging or port scanning several devices also affected selected devices that a filter or the search had hidden. Now only the visible ones are changed, and the delete button shows how many.
- Filters, search and sorting work together, and stay when the list refreshes. Before, sorting removed the filter, and deleting characters in the search did not bring devices back.
- A name typed right before leaving the page or clicking **Done** is saved.
- **Device page:** After going to the next device during a port scan, the scan continued with the new device and the results were mixed up. The history also still showed the previous device.
- Port scans that are stopped keep the ports found so far. Before, pausing and continuing lost them.
- Unknown devices get a message instead of an empty page.
- **Scan:** Only one scan runs at a time. Saving the settings or requesting a scan could start several in parallel.
- Names, tags and port scan results changed while a scan was running could be lost, and deleted devices could come back.
- Unexpected output of `arp-scan` no longer stops the whole program.
- `ARP_ARGS` with several arguments, and additional spaces between interfaces.
- **Settings:** An empty or invalid timeout, history limit or port no longer replaces the current value. A timeout of 0 scanned all the time, a history limit of 0 removed the whole history.
- Changing the database in the configuration creates the tables in the new one.
- A port without quotes in `config_v2.yaml` no longer prevents the start.
- If the web GUI can't start, for example because its port is in use, the program ends with an error, so systemd restarts it.
- **API:** Requests for unknown devices answer with status 404. Some of them created an empty device. MAC addresses are checked and written like those from scans, so devices added by hand are not found a second time.
- The API documentation under `/swagger/index.html` was out of date.
- **InfluxDB:** One request per scan instead of one per device. Devices without an address or interface are written as well.
- **Prometheus:** Removed devices and old names or addresses disappear from the metrics.
- Names from DNS no longer end with a dot. Existing names stay as they are.
- The Alpine package also installs `curl` and `gawk`, which are needed to update the vendor database.

## [Fork 2.21.0] - 2026-12-30
### Added
- **Free IPs** page: shows the free address ranges and a map of all addresses for each scanned network.
- The running version is shown at the bottom of the sidebar, with a link to the changelog.
- After saving the configuration, a message confirms it and says if a new scan was started.
### Fixed
- On phones, the menu now closes after choosing a page.
- Interfaces such as `docker0` can be selected in the configuration once they are set as interfaces to scan.

## [Fork 2.20.0] - 2026-12-30
### Added
- Optional colors for the network interfaces: they mark the devices of each interface in the overview, the history and on the device page. You can choose them in the scan settings or with `IFACE_COLORS`. Off by default.

## [Fork 2.19.0] - 2026-12-30
### Added
- Select several network interfaces at once when you set up WatchYourLAN. So far, this was only possible in the configuration.
- The configuration shows if one of the interfaces does not exist on the device.

## [Fork 2.18.0] - 2026-12-30
### Added
- **Clean up** button in the overview: removes all devices that are offline, after asking. Known devices and devices with tags are kept. Thanks [MAM59](https://forums.unraid.net/profile/143871-mam59/) for the idea!
- Remove offline devices automatically after a number of days, in the configuration or with `TRIM_OFFLINE`. Off by default.
- API: `POST /api/cleanup`.

## [Fork 2.17.0] - 2026-12-29
### Added
- A [script for Proxmox VE](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#proxmox-ve) that creates a container with WatchYourLAN.
### Changed
- Home Assistant: WatchYourLAN can now only be opened inside Home Assistant, protected by its login. Port 8840 no longer answers other devices, unless you turn on the new option **Direct access without login**. Other installations are not affected.

## [Fork 2.16.0] - 2026-12-29
### Added
- Choose the network interface with one click: while there are no devices, the overview lists the interfaces it found with their addresses. The configuration lists them too.
- If the configured interface does not exist on the device, the overview says so.
- In Home Assistant, WatchYourLAN opens inside Home Assistant, protected by its login, and can be shown in the sidebar.
- WatchYourLAN can run under a path behind a reverse proxy that sends `X-Forwarded-Prefix`.
- API: `GET` and `POST /api/ifaces`.
### Changed
- The first devices show up in the overview by themselves within seconds after the scan, instead of up to a minute later.
- If a scan fails, the log shows the message of `arp-scan` instead of only "exit status 1".

## [Fork 2.15.1] - 2026-12-29
### Added
- A signed [APT package source](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#debian-and-ubuntu) for Debian and Ubuntu, so updates come with the normal system updates. Software centers such as KDE Discover also find WatchYourLAN there before it is installed.
- An app (add-on) for [Home Assistant](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#home-assistant).
### Fixed
- Software centers such as KDE Discover now show the author and what is new in the installed `.deb` or `.rpm` package.

## [Fork 2.15.0] - 2026-12-29
### Added
- While there are no devices, the overview now explains how to find and set the network interface, instead of showing an empty list. If one is set, it says when the first devices show up.
- The interface field in the configuration has a short explanation.
- Docs: step-by-step instructions for [setting the interface](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#set-the-interface).

## [Fork 2.14.4] - 2026-12-29
### Fixed
- The installed `.deb` or `.rpm` package could not be found in KDE Discover, and so not removed there, because its metadata lacked the package name.

## [Fork 2.14.3] - 2026-12-29
### Added
- The `.deb` and `.rpm` packages now install a menu entry with an icon. It opens the web GUI and, after asking for your password, starts the service if it isn't running.
- The packages now contain a full description, license and screenshots for software centers. `curl` and `gawk`, which update the vendor database, are now recommended packages.
- Docs: how to install on Proxmox VE and TrueNAS.
### Fixed
- Updating the `.deb` or `.rpm` package now restarts the running service, so the new version is used right away. Removing the package now stops the service.

## [Fork 2.14.2] - 2026-12-29
### Changed
- Updated backend dependencies, among them Gin, GORM, Viper, the Prometheus client and Shoutrrr (0.8 to 0.28).
- Updated frontend dependencies, among them the router, and rebuilt the frontend.
### Security
- Updated `vite`, `postcss-selector-parser` and `source-map-js`, which had known vulnerabilities. They are only used to build the frontend and are not part of the released app.

## [Fork 2.14.1] - 2026-12-28
### Changed
- If you mount your own `ieee-oui.txt` into the container, WatchYourLAN now recognizes it and logs that automatic vendor updates are off, instead of downloading the database and failing with "device or resource busy".

## [Fork 2.14.0] - 2026-12-28
### Added
- Mobile layout: on narrow windows, the sidebar is now a menu that opens over the page, and the host list, history and device page fit the screen.
- API: `POST /api/host/:id` changes a host's name and/or known status.
### Fixed
- The "Known" switch did not move when it was clicked, and did nothing at all for devices without a name. It now works everywhere and updates the tiles and filters right away.
- Device names containing characters such as `/` or `#` could not be saved, and a name could not be removed.
- Going to the next device right after typing a name could rename the wrong device.
- Host list: the column headers did not line up with their columns in windows narrower than 1280 pixels.

## [Fork 2.13.1] - 2026-12-28
### Changed
- Accessibility: higher text contrast in both themes, a "Skip to content" link, headings on every page, underlined links in texts, and names for controls that had none. The tag suggestions are now announced by screen readers.
- History: offline times are shown as empty boxes instead of grey ones, so they can be told apart without seeing colors.
- Devices without a name are shown as "(no name)" and can be opened from the host list and the history. Device names in the host list are now real links that work with the keyboard.
### Fixed
- The version link on the Config page led to a page that doesn't exist.

## [Fork 2.13.0] - 2026-12-28
### Added
- The web GUI is now fully available in English and German instead of mixing both. It follows the browser language by default; set **Language** on the Config page, `ui_language` in the config file or the `UI_LANGUAGE` environment variable to choose one.
- Accessibility: the page's `lang` attribute matches the active language, and form fields, checkboxes and the online status have names for screen readers.
### Changed
- The support note on the Config page now clearly refers to the original author.
### Fixed
- Host list: the toolbar in edit mode wraps instead of cutting off its last buttons, and the name fields are wide enough to use.

## [Fork 2.12.0] - 2026-12-28
### Added
- Custom MAC vendor names: map MAC prefixes to your own names for hosts the OUI database can't identify (homemade hardware, Proxmox VMs, ...), on the Config page, with `mac_vendors` in the config file or with the `MAC_VENDORS` environment variable. See the [FAQ](https://gbomacfly.github.io/WatchYourLAN/FAQ.html#allow-custom-mac-vendor-overrides) and upstream [#185](https://github.com/aceberg/WatchYourLAN/issues/185).
- Issue forms and a pull request template.

## [Fork 2.11.3] - 2026-12-28
### Security
- Updated `seroval`/`seroval-plugins` (runtime dependencies of `solid-js`, shipped in the frontend bundle) to 1.6.12 and rebuilt the embedded frontend, fixing several high-severity deserialization issues. The 2.11.2 changelog originally listed this fix, but that release still shipped the old frontend build.
### Fixed
- Port scan and banner grab now build the target address correctly for IPv6 hosts (`net.JoinHostPort`).

## [Fork 2.11.2] - 2026-12-28
### Security
- Updated the indirect dependency `golang.org/x/crypto` to its latest version, clearing a batch of CVEs flagged for that module.
- Bumped `github.com/jackc/pgx/v5` (the Postgres driver, pulled in via `gorm.io/driver/postgres`) to patch a critical memory-safety CVE - relevant if you run WatchYourLAN with Postgres instead of the default SQLite.
### Added
- CI workflow: `go vet`/`go test` for the backend and a type-check/build for the frontend now run on every push and PR.
- Dependabot config for automated dependency-update PRs (Go modules, npm packages, GitHub Actions, Docker base image).
- `FUNDING.yml` linking to the original author's donate page.
- Docker images are now also published to Docker Hub (`gbomacfly/watchyourlan`) alongside GHCR.
- Native packages (`.deb`/`.rpm`/`.apk`/`.tar.gz`) via GoReleaser on every tagged release.

## [Fork 2.11.1] - 2026-08-21
### Changed
- Bulk port scan: hosts already known to be offline (per their last ARP scan result) are now skipped upfront instead of being scanned like any other selected host - saves the ~3s-per-port wait it would otherwise take to discover the same thing one port at a time.

## [Fork 2.11.0] - 2026-08-21
### Added
- Port scan (single-host and bulk): a host that stops responding mid-scan (e.g. it's switched off) is now detected after a few consecutive slow checks and its remaining ports are skipped instead of grinding through each one at the backend's ~3s connect timeout. A bulk scan moves straight on to the next selected host; a single-host scan shows a note with the port it stopped at. Whatever was actually found before that point is still saved.
### Fixed
- Port scan and bulk port scan no longer get stuck showing "scanning" forever if a request fails outright (rather than just resolving to "closed") - the error is now logged and the scan (or, for bulk, that one host) ends cleanly instead of hanging.
- `/api/port/:addr/:port` and `/api/banner/:addr/:port` now only ever probe an address that belongs to an already-known host, instead of accepting any address a caller passes in - closes a hole where the API could otherwise be used as an open TCP-scanning proxy against arbitrary addresses.
- `/api/portscan/:id` now returns 404 for a non-existent host instead of silently inserting a new, mostly-empty host row; it also rejects an invalid port range and drops/clamps any reported port or banner that doesn't actually fit within it, rather than trusting the request body as-is.

## [Fork 2.10.0] - 2026-08-20
### Added
- Bulk edit mode ("Bearbeiten") on the host list: select multiple hosts and run a port scan across all of them at once, with an optional port range, live per-host progress, and a Stop button. Results are saved per host the same way as a single-host scan on its detail page, so reopening any of them afterwards shows the freshly scanned ports as cached.

## [Fork 2.9.3] - 2026-08-20
### Changed
- Host detail page: the tag autocomplete dropdown now preselects its first entry as soon as it has any matches, so pressing Enter accepts it immediately without needing to press Down first - same as a browser address bar.

## [Fork 2.9.2] - 2026-08-20
### Added
- Host detail page: the tag autocomplete dropdown can now be navigated with Up/Down (wraps around at either end, scrolling the highlighted entry into view), Enter picks the highlighted suggestion, and Escape closes it. Enter with nothing highlighted still adds whatever's typed as a brand new tag, as before.

## [Fork 2.9.1] - 2026-08-20
### Added
- Host detail page: Left/Right arrow keys now also step to the previous/next device, same as the "← Vorheriges" / "Nächstes →" buttons. Disabled while typing in a text field (device name, tags, port range, history date), so it doesn't interfere with normal editing.

## [Fork 2.9.0] - 2026-08-20
### Added
- Host detail page: "← Vorheriges" / "Nächstes →" buttons to step through devices without going back to the Übersicht table, plus a "current position / total" indicator. Follows whatever order the table is currently sorted/filtered to, not raw ID order - the arrows disable themselves at the first/last device.

## [Fork 2.8.1] - 2026-08-18
### Fixed
- A limited-range port scan (e.g. re-scanning just 1-1024) was overwriting the *entire* saved scan result, wiping out ports previously found outside that range. Saving now only replaces results within the range that was actually scanned; `POST /api/portscan/:id` takes the scanned `Begin`/`End` range alongside the found ports to make this possible.

## [Fork 2.8.0] - 2026-08-18
### Added
- Port scan results (open ports + banners) are now saved per host once a scan finishes, with the timestamp of the last scan. Reopening a host's detail page shows the last results right away instead of an empty list - a new scan (partial range or full) can still be started at any time and overwrites the saved results once it completes. A scan that's stopped/paused mid-way is not saved until it's let run to completion. New endpoint: `POST /api/portscan/:id`.

## [Fork 2.7.6] - 2026-08-18
### Added
- Host detail page: the tag input now autocompletes as you type - the dropdown filters down to matching existing tags instead of only offering the full list via the arrow button. Escape closes it.

## [Fork 2.7.5] - 2026-08-18
### Fixed
- Host detail page crashed with "y is not a function or its return value is not iterable" and silently dropped the tag pills, because the previous release only shipped 2 of the 6 built frontend JS chunks. Vite assigns short internal names to shared exports on every build, even for files whose source didn't change, so the un-updated chunks (`MacHistory.js`, `Config.js`, `History.js`, `formStyles.js`) ended up importing names that no longer existed in the newly-built `index.js`. The built JS chunks are always a matched set now - all of them ship together on every release, not just the ones with source changes.

## [Fork 2.7.4] - 2026-08-18
### Fixed
- Host detail page could get stuck on "Lade..." forever: the router's `id` param was occasionally still undefined at the moment the page's data fetch kicked off, which fired a request to `/api/host/undefined` instead of the real host id and left the page waiting for data that was never coming. The page's id is now also read directly from the URL as a fallback, and the fetch is skipped entirely (instead of firing with a broken id) whenever no id is available yet.

## [Fork 2.7.3] - 2026-08-18
### Fixed
- Reverse-DNS lookups (used when loading a single host's detail page, and for naming newly discovered hosts during a scan) had no timeout - a slow or unreachable DNS server (e.g. no PTR records on a home network) could block the request indefinitely. The host detail page's new "Lade..." state made this pre-existing hang newly visible as a page that never finishes loading. Lookups now give up after 2 seconds.

## [Fork 2.7.2] - 2026-08-18
### Fixed
- Host detail page could end up rendering with an undefined host object (e.g. while the `/api/host/:id` request was still in flight), which crashed the tag editor and any other interaction on the page - and, since the crash happened mid-render, could leave the app looking "stuck" on subsequent client-side navigation (URL changes, content doesn't) until a full reload. The page now waits for the host to actually be loaded before rendering, with a small "Lade..." placeholder in the meantime, and tag-saving is guarded against firing without a valid host.

## [Fork 2.7.1] - 2026-08-18
### Changed
- Host detail page: tags are now shown as small removable pills, with a dropdown to pick from existing tags (click to add) plus a text field to add a brand new one. Replaces the plain comma-separated text field, which also wasn't reliably reflecting a host's already-assigned tags.

## [Fork 2.7.0] - 2026-08-17
### Added
- Hosts can now have multiple free-form tags instead of a single group, filterable in the sidebar and editable per-host (Host detail page) or in bulk (select hosts, type comma-separated tags, assign). Closes upstream [#152](https://github.com/aceberg/WatchYourLAN/issues/152).

### Changed
- API: `/api/group/:id/*name` and `/api/groups` are replaced by `/api/tags/:id/*name` (comma-separated tag list) and `/api/tags`. Existing single-group assignments are preserved as a one-tag list - no manual migration needed, same DB column is reused.

## [Fork 2.6.2] - 2026-08-17
### Changed
- Clicking a device's name in the host table now opens that device's detail/edit page (`/host/:id`), instead of switching the whole table into bulk edit mode

## [Fork 2.6.1] - 2026-08-17
### Added
- Clicking a device's name in the host table now also opens edit mode (previously only the "Bearbeiten" button did)

## [Fork 2.6.0] - 2026-08-17
### Added
- Port scanner now grabs a short greeting/banner from each open port (`GET /api/banner/:addr/:port`): reads what the service volunteers on connect for greeting-first protocols (SSH, FTP, SMTP, ...), or sends a minimal HTTP HEAD request otherwise, with automatic TLS for common TLS ports (443, 993, ...). Shown under each found port in the UI as soon as it's ready, without slowing down the scan itself.

## [Fork 2.5.0] - 2026-08-17
### Added
- Open ports found by the port scanner now show a well-known service name (e.g. "22 SSH", "80 HTTP", "32400 Plex") next to the port number, with the full name in a hover tooltip, covering common IANA well-knowns plus self-hosted apps often found on a home/small office LAN

## [Fork 2.4.0] - 2026-08-17
### Added
- The stat tiles above the host table (Gesamt/Online/Offline/Bekannt/Unbekannt) are now clickable and filter the table, with the active tile highlighted
- "Alle"/"Keine" button in edit mode to select or deselect all visible hosts at once
- The group-assign button now reads "Gruppe entfernen" and its tooltip explains that leaving the group field empty removes the selected hosts from their group

### Changed
- Selection checkboxes are now cleared automatically after assigning/removing a group, and when leaving edit mode

## [Fork 2.3.0] - 2026-08-17
### Changed
- Config, History and Host detail pages restyled from Bootstrap to Tailwind CSS, matching the rest of the UI (cards, inputs, buttons, dark/light mode). This was the last batch of pages still using Bootstrap.

### Removed
- Bootstrap is gone entirely - no page renders any Bootstrap markup anymore, so the Bootswatch theme bundle and bootstrap-icons introduced in 2.2.0 (~7.6 MB in the binary) are removed again, along with the `THEME` config option and the Config page's theme picker. `COLOR` (light/dark/system) is unaffected and still controls the UI.

## [Fork 2.2.0] - 2026-08-17
### Added
- Tailwind CSS-based UI redesign: fixed sidebar layout, stat tiles, dark/light/system color mode toggle (phased rollout, in progress)
- `Group` field on hosts, plus `GET /api/group/:id/:name` and `GET /api/groups` API endpoints, wired into the Sidebar (group filter) and edit mode (assign group to selected hosts)
- Automatic download and weekly refresh of a MAC vendor database (`ieee-oui.txt`) converted from Wireshark's `manuf` file, which includes fuller vendor names than arp-scan's own upstream copy, see [FAQ.md](FAQ.md)
- `.env`-based configuration for `docker-compose.yml` / `docker-compose-auth.yml`, with `.env.example` as a template

### Changed
- Docker images published to `ghcr.io/gbomacfly/watchyourlan` via this repo's own GitHub Actions workflow, instead of upstream's Docker Hub / GHCR images
- Go module renamed from `github.com/aceberg/WatchYourLAN` to `github.com/gbomacfly/WatchYourLAN`
- `COLOR` config gained a `system` option, in addition to `light`/`dark`
- `docker-compose.yml` volumes now default to `./data` next to the compose file, instead of `~/.dockerdata`
- All Bootswatch themes and bootstrap-icons are now bundled directly in the binary instead of being pulled from a CDN or the optional `node-bootstrap` helper container - the web GUI now works fully offline out of the box. The `NODEPATH`/`-n` config option and the `node-bootstrap` compose service are gone.

### Fixed
- Hardware/vendor field was only ever set on a host's first discovery and never refreshed on later scans, even after the MAC vendor database improved. It's now refreshed on every scan.
- History page showed an empty list after a hard reload (only a filter click, e.g. "Zurücksetzen", brought the list back). The page kept its own one-time, non-reactive snapshot of the host list instead of reading the reactive store directly, so it never picked up the async initial data load.
- Row-selection checkbox now sits before the online-status indicator instead of at the far right.

## [v2.1.4] - 2025-09-10
### Added
- Swagger API docs (`/swagger/index.html`)
- Add host from API [#72](https://github.com/aceberg/WatchYourLAN/issues/72)
- Trigger rescan from API or by pressing `Save` on `Config/Scan settings` [#74](https://github.com/aceberg/WatchYourLAN/issues/74)
- Delete selected hosts [#195](https://github.com/aceberg/WatchYourLAN/issues/195)
- Wake-on-LAN [#135](https://github.com/aceberg/WatchYourLAN/issues/135), [#196](https://github.com/aceberg/WatchYourLAN/issues/196)

## [v2.1.3] - 2025-07-26
### Fixed
- Memory leak bug [#149](https://github.com/aceberg/WatchYourLAN/issues/149)
- Duplicated devices bug [#187](https://github.com/aceberg/WatchYourLAN/issues/187) [#198](https://github.com/aceberg/WatchYourLAN/issues/198)

### Changed
- **DEPRECATED:** `HIST_IN_DB` config option. Now history is always stored in `DB`
- Upd to `go 1.24.5`
- Moved `DB` handling to `GORM`
- Moved to maintained `Shoutrrr`: [github.com/nicholas-fedor/shoutrrr](https://github.com/nicholas-fedor/shoutrrr) ([#197](https://github.com/aceberg/WatchYourLAN/issues/197))

## [v2.1.2] - 2025-03-30
### Fixed
- Edit names bug
- History page full rerenders replaced with only rerendering updated data
- Select options reset

## [v2.1.1] - 2025-03-26
### Fixed
- Filter bug in Chrome

## [v2.1.0] - 2025-03-25
### Added
- Rewrited GUI in `SolidJS` and `TypeScript`
- Prometheus integration [#181](https://github.com/aceberg/WatchYourLAN/pull/181)
- Optimized Docker build [#180](https://github.com/aceberg/WatchYourLAN/pull/180)

### Fixed
- Vite: file names
- Node Path bug

## [v2.0.4] - 2024-10-21
### Added
- Notification test [#147](https://github.com/aceberg/WatchYourLAN/issues/147) 
- API status [#148](https://github.com/aceberg/WatchYourLAN/issues/148) 

### Fixed
- [#101](https://github.com/aceberg/WatchYourLAN/issues/101) 
- The same problem for Theme, Color mode, Log level
- Sort bug in Chrome [#140](https://github.com/aceberg/WatchYourLAN/issues/140) 

## [v2.0.3] - 2024-09-17
### Fixed
- `ARP_STRS_JOINED` should be empty in config file
- Optimized History Trim

## [v2.0.2] - 2024-09-07
### Added
- Remember Refresh setting in browser [#123](https://github.com/aceberg/WatchYourLAN/issues/123)

### Fixed
- Error when `IFACES` are empty
- Sticky sort bug fix
- Bug [#124](https://github.com/aceberg/WatchYourLAN/issues/124)
- Bug [#128](https://github.com/aceberg/WatchYourLAN/issues/128)


## [v2.0.1] - 2024-09-02
### Added
- `Vlans` and `docker0` support [#47](https://github.com/aceberg/WatchYourLAN/issues/47). Thanks [thehijacker](https://github.com/thehijacker)!
- Remember `sort` field
- `InfluxDB` error handling

### Fixed
- Bug [#103](https://github.com/aceberg/WatchYourLAN/issues/103)
- Bug [#104](https://github.com/aceberg/WatchYourLAN/issues/104). Thanks [Steve Clement](https://github.com/SteveClement)!

## [v2.0.0] - 2024-08-30
### Added
- API
- Arguments for `arp-scan` option
- `InfluxDB` export
- `PostgreSQL` or `SQLite` DB options
- Names from DNS

### Changed
- Better UI with JS
- Switched to `gin` web framework
- Reworked DB schema and config variables

