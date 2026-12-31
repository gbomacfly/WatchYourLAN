# Sicherheitsrichtlinie

[English](SECURITY.md) · **Deutsch**

## Unterstützte Versionen

Dies ist ein Fork von [aceberg/WatchYourLAN](https://github.com/aceberg/WatchYourLAN),
der direkt auf `main` entwickelt wird. Einen eigenen Zweig mit
Langzeitunterstützung gibt es nicht. Sicherheitskorrekturen bekommt nur die
neueste Version (das neueste Image `ghcr.io/gbomacfly/watchyourlan`
beziehungsweise der neueste Versions-Tag, siehe [CHANGELOG.de.md](CHANGELOG.de.md)).
Aktualisiere bitte nach Möglichkeit, bevor du ein Problem meldest.

## Eine Schwachstelle melden

Bitte öffne für Schwachstellen **kein** öffentliches GitHub-Issue.

Nutze stattdessen die vertrauliche Meldefunktion von GitHub: Öffne den Reiter
**Security** auf
[github.com/gbomacfly/WatchYourLAN](https://github.com/gbomacfly/WatchYourLAN/security)
und klicke auf **"Report a vulnerability"**. Die Meldung können nur die
Projektverantwortlichen sehen, bis das Problem behoben ist.

Gib bitte an, soweit es passt:

- die betroffene Version oder den Commit
- wie sich das Problem nachstellen lässt, oder ein kleines Beispiel
- die möglichen Folgen (was könnte ein Angreifer damit tun?)

Eine erste Antwort bekommst du in der Regel innerhalb weniger Tage. Bestätigt
sich das Problem, arbeiten wir gemeinsam an einer Korrektur und stimmen ab,
wann es veröffentlicht wird.

## Was dazugehört

WatchYourLAN ist für vertrauenswürdige lokale Netzwerke gedacht und hat keinen
eigenen Login. Wie du einen davorschaltest, zum Beispiel mit Authelia oder
[ForAuth](https://github.com/aceberg/ForAuth), steht in der
[Installationsanleitung](https://gbomacfly.github.io/WatchYourLAN/de/INSTALLATION.html#login-davorschalten).
Dass die API keinen Login hat, ist also bekannt und gewollt und keine
Schwachstelle.

Sehr willkommen sind dagegen Meldungen über alles, was die API einem nicht
angemeldeten Nutzer im LAN *über* das hinaus erlaubt, was die Oberfläche
selbst braucht. Beispiele sind Zugriff auf Geräte oder Dienste außerhalb des
gescannten Netzwerks, Lahmlegen durch eine einzelne Anfrage, SQL- oder
Befehlseinschleusung, Path Traversal und jede Möglichkeit, die Datenbank zu
beschädigen.
