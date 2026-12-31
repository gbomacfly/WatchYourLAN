---
title: API Reference
---

The API is available under `/api`, without a login. A running instance also has Swagger docs at `/swagger/index.html`.

## Endpoints
```http
GET /api/all
```

Returns all hosts in `json`.


```http
GET /api/history
```

Returns all History. Not recommended, the output can be a lot.

```http
GET /api/history/:mac/:date
```

Returns only history of a device with this `mac` filtered by `date`. `date` format can be anything from `2` to `2025-07` to `2025-07-26`.

```http
GET /api/history/:mac?num=20
```

Returns only last 20 lines of history of a device with this `mac`. Without `num`, it is 200.


```http
GET /api/host/:id
```

Returns host with this `id` in `json`, or 404 if there is no such host. This also applies to all other requests with an `id`.


```http
GET /api/port/:addr/:port
```

Gets state of one `port` of `addr`. Returns `true` if port is open or `false` otherwise. `addr` must be the IP of a host already tracked in the "now" table - a request for any other address returns `false` without attempting a connection, so this can't be used to probe arbitrary addresses.

Example:

```bash
curl http://0.0.0.0:8840/api/port/192.168.2.2/8844
```


```http
GET /api/banner/:addr/:port
```

Best-effort: connects to `port` on `addr` and returns whatever greeting/banner text it can read (e.g. an SSH version string, or the HTTP status line + `Server` header for web servers). Returns an empty string if nothing useful came back. Meant to be called after `/api/port/:addr/:port` confirms the port is open. Same `addr` restriction as `/api/port/:addr/:port` above.

Example:

```bash
curl http://0.0.0.0:8840/api/banner/192.168.2.2/22
```


```http
POST /api/portscan/:id
```

Save port scan results for host `id`, so they can be shown again later without re-scanning - the frontend calls this after a port scan finishes. Body is `{"Begin": int, "End": int, "Ports": [{"Port": int, "Banner": string}, ...]}`, where `Begin`/`End` is the range that was actually scanned and `Ports` the open ports found within it. Only saved results *inside* that range are replaced - anything previously found outside it (by an earlier, differently-ranged scan) is left untouched. `id` must be an existing host (404 otherwise), `Begin`/`End` must be a valid 1-65535 range with `Begin <= End` (400 otherwise), and any `Ports` entry outside that range or outside 1-65535 is silently dropped rather than trusted as-is; banner text is capped at 1024 characters. The scan timestamp is set server-side. Returns the updated host, which includes the saved results under `PortScan` (`ScannedAt` + `Ports`) - also returned as part of `/api/host/:id` and `/api/all`.

Example:

```bash
curl -X POST http://0.0.0.0:8840/api/portscan/5 \
  -H "Content-Type: application/json" \
  -d '{"Begin": 1, "End": 1024, "Ports": [{"Port": 22, "Banner": "SSH-2.0-OpenSSH_9.6"}, {"Port": 80, "Banner": ""}]}'
```


```http
POST /api/host/:id
```

Change the `Name` and/or `Known` status (0 or 1) of host `id`. Fields that are not sent stay as they are. Returns the updated host, 404 if there is no such host, or 400 if a value is not allowed. Available since `2.14.0`.

Example:

```bash
curl -X POST http://0.0.0.0:8840/api/host/5 \
  -H "Content-Type: application/json" \
  -d '{"Name": "nas", "Known": 1}'
```


```http
GET /api/edit/:id/:name/*known
```

Edit host with ID `id`. Can change `name`. `known` is optional, when set to `toggle` will change Known state. Does not work for hosts without a name or with a `/` in it, use `POST /api/host/:id` instead.


```http
GET /api/tags/:id/*name
```

Replace all tags on host `id` with a comma-separated list, e.g. `Network,IoT`. Pass an empty trailing segment (`/api/tags/5/`) to clear all tags on that host. Returns the updated host.

Example:

```bash
curl http://0.0.0.0:8840/api/tags/5/Network,IoT
```


```http
GET /api/tags
```

Returns a sorted list of all distinct, non-empty tags currently in use across all hosts.


```http
GET /api/host/del/:id
```

Remove host with ID `id`.


```http
GET /api/ifaces
```

Lists the network interfaces that can be scanned (`Found`) and configured ones that don't exist on this device (`Missing`).


```http
POST /api/ifaces
```

Sets the interfaces to scan and starts a scan. Separate several with spaces. Returns status 400 if one of them does not exist.

```bash
curl -d '{"Ifaces": "eth0"}' http://0.0.0.0:8840/api/ifaces
```


```http
GET /api/notify_test
```

Send test notification. If it cannot be sent, the answer is `{"error": "..."}` with the reason, and status 500, or 400 if no Shoutrrr URL is set.


```http
GET /api/status/*iface
```

Show status (Total number of hosts, online/offline, known/unknown). The `iface` parameter is optional and shows status for one interface only. For all interfaces just call `/api/status/`.


```http
POST /api/cleanup
```

Removes all hosts that are offline now. Known hosts, hosts with tags and hosts that were never seen are kept. Returns their number, for example `{"removed": 4}`.


```http
GET /api/host/add/:mac?name=&ip=&hw=
```

Add a host by `mac`. `name`, `ip` and `hw` (hardware) are optional. Returns the host, the existing one if this `mac` is already known, or 400 if it is not a valid MAC address.


```http
GET /api/wol/:mac
```

Send a Wake-on-LAN packet to `mac`. Returns `true` if it was sent.


```http
GET /api/rescan
```

Start a scan now.


```http
GET /api/config
```

Returns the current configuration in `json`. This includes secrets such as the InfluxDB token and the notification URL.


```http
GET /api/version
```

Returns the version of the running instance.
