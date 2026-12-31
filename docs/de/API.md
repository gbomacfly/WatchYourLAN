---
title: API-Referenz
lang: de
---

Die API liegt unter `/api` und braucht keinen Login. Eine laufende Instanz hat zusätzlich eine Swagger-Dokumentation unter `/swagger/index.html`.

## Endpunkte
```http
GET /api/all
```

Gibt alle Geräte als `json` zurück.


```http
GET /api/history
```

Gibt den gesamten Verlauf zurück. Nicht empfohlen, das kann sehr viel sein.

```http
GET /api/history/:mac/:date
```

Gibt den Verlauf des Geräts mit dieser `mac` zurück, gefiltert nach `date`. Erlaubt ist jeder Anfang eines Datums, zum Beispiel `2`, `2025-07` oder `2025-07-26`.

```http
GET /api/history/:mac?num=20
```

Gibt nur die letzten 20 Einträge im Verlauf des Geräts mit dieser `mac` zurück. Ohne `num` sind es 200.


```http
GET /api/host/:id
```

Gibt das Gerät mit dieser `id` als `json` zurück, oder 404, wenn es das Gerät nicht gibt. Das gilt auch für alle anderen Anfragen mit einer `id`.


```http
GET /api/port/:addr/:port
```

Prüft einen `port` von `addr`. Gibt `true` zurück, wenn er offen ist, sonst `false`. `addr` muss die IP eines bekannten Geräts sein. Bei jeder anderen Adresse kommt `false` zurück, ohne dass eine Verbindung aufgebaut wird. So lassen sich keine beliebigen Adressen abfragen.

Beispiel:

```bash
curl http://0.0.0.0:8840/api/port/192.168.2.2/8844
```


```http
GET /api/banner/:addr/:port
```

Verbindet sich mit `port` auf `addr` und gibt den Begrüßungstext (Banner) zurück, zum Beispiel die SSH-Version oder bei Webservern die HTTP-Statuszeile mit dem `Server`-Header. Kommt nichts Brauchbares, ist die Antwort leer. Gedacht für Ports, die laut `/api/port/:addr/:port` offen sind. Für `addr` gilt dieselbe Einschränkung wie dort.

Beispiel:

```bash
curl http://0.0.0.0:8840/api/banner/192.168.2.2/22
```


```http
POST /api/portscan/:id
```

Speichert die Ergebnisse eines Portscans für das Gerät `id`. Die Weboberfläche ruft das nach jedem fertigen Scan auf. Der Inhalt der Anfrage ist `{"Begin": int, "End": int, "Ports": [{"Port": int, "Banner": string}, ...]}`. `Begin` und `End` geben den gescannten Bereich an, `Ports` die darin gefundenen offenen Ports.

- Nur gespeicherte Ergebnisse *in* diesem Bereich werden ersetzt.
- Gibt es das Gerät nicht, kommt 404 zurück. Ist der Bereich ungültig (nicht 1 bis 65535 oder `Begin` größer als `End`), kommt 400 zurück.
- Ports außerhalb des Bereichs werden stillschweigend verworfen, Banner auf 1024 Zeichen gekürzt.
- Den Zeitpunkt setzt der Server.

Zurück kommt das geänderte Gerät mit den Ergebnissen unter `PortScan` (`ScannedAt` und `Ports`). Sie stehen auch in `/api/host/:id` und `/api/all`.

Beispiel:

```bash
curl -X POST http://0.0.0.0:8840/api/portscan/5 \
  -H "Content-Type: application/json" \
  -d '{"Begin": 1, "End": 1024, "Ports": [{"Port": 22, "Banner": "SSH-2.0-OpenSSH_9.6"}, {"Port": 80, "Banner": ""}]}'
```


```http
POST /api/host/:id
```

Ändert `Name` und/oder `Known` (0 oder 1) des Geräts `id`. Was nicht mitgeschickt wird, bleibt gleich. Gibt das geänderte Gerät zurück, 404, wenn es das Gerät nicht gibt, oder 400 bei unerlaubten Werten. Verfügbar seit `2.14.0`.

Beispiel:

```bash
curl -X POST http://0.0.0.0:8840/api/host/5 \
  -H "Content-Type: application/json" \
  -d '{"Name": "nas", "Known": 1}'
```


```http
GET /api/edit/:id/:name/*known
```

Ändert das Gerät mit der ID `id`, zum Beispiel seinen `name`. `known` ist optional. Mit `toggle` wechselt das Gerät zwischen bekannt und unbekannt. Geht nicht bei Geräten ohne Namen oder mit `/` im Namen. Nimm dafür `POST /api/host/:id`.


```http
GET /api/tags/:id/*name
```

Ersetzt alle Tags des Geräts `id` durch eine kommagetrennte Liste, zum Beispiel `Network,IoT`. Ein leerer letzter Teil (`/api/tags/5/`) entfernt alle Tags. Gibt das geänderte Gerät zurück.

Beispiel:

```bash
curl http://0.0.0.0:8840/api/tags/5/Network,IoT
```


```http
GET /api/tags
```

Gibt eine sortierte Liste aller Tags zurück, die gerade verwendet werden.


```http
GET /api/host/del/:id
```

Löscht das Gerät mit der ID `id`.


```http
GET /api/ifaces
```

Zeigt die Netzwerkschnittstellen, die gescannt werden können (`Found`), und eingestellte, die es auf diesem Gerät nicht gibt (`Missing`).


```http
POST /api/ifaces
```

Setzt die Schnittstellen und startet einen Scan. Mehrere trennst du mit Leerzeichen. Gibt es eine davon nicht, kommt der Status 400 zurück.

```bash
curl -d '{"Ifaces": "eth0"}' http://0.0.0.0:8840/api/ifaces
```


```http
GET /api/notify_test
```

Sendet eine Testbenachrichtigung. Klappt das nicht, kommt `{"error": "..."}` mit dem Grund zurück, mit Status 500, oder 400, wenn keine Shoutrrr-URL eingestellt ist.


```http
GET /api/status/*iface
```

Zeigt, wie viele Geräte es insgesamt gibt und wie viele online, offline, bekannt und unbekannt sind. `iface` ist optional und beschränkt das auf eine Schnittstelle. Für alle Schnittstellen rufe `/api/status/` auf.


```http
POST /api/cleanup
```

Entfernt alle Geräte, die gerade offline sind. Bekannte Geräte, Geräte mit Tags und solche, die noch nie gesehen wurden, bleiben erhalten. Gibt die Anzahl zurück, zum Beispiel `{"removed": 4}`.


```http
GET /api/host/add/:mac?name=&ip=&hw=
```

Fügt ein Gerät mit dieser `mac` hinzu. `name`, `ip` und `hw` (Hardware) sind optional. Gibt das Gerät zurück, das vorhandene, wenn die `mac` schon bekannt ist, oder 400, wenn sie ungültig ist.


```http
GET /api/wol/:mac
```

Sendet ein Wake-on-LAN-Paket an `mac`. Gibt `true` zurück, wenn es gesendet wurde.


```http
GET /api/rescan
```

Startet sofort einen Scan.


```http
GET /api/config
```

Gibt die aktuelle Konfiguration als `json` zurück. Darin stehen auch Geheimnisse wie das InfluxDB-Token und die Adresse für Benachrichtigungen.


```http
GET /api/version
```

Gibt die Version der laufenden Instanz zurück.
