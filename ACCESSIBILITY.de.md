# Barrierefreiheit

[English](ACCESSIBILITY.md) · **Deutsch**

Die Weboberfläche dieses Forks soll für alle benutzbar sein. Sie wird mit
einem automatischen Werkzeug geprüft und wurde mit VoiceOver unter macOS
ausprobiert, aber **nicht** formell begutachtet. Hier steht, was umgesetzt ist
und was bekanntermaßen noch fehlt.

## Was umgesetzt ist

- **Helles und dunkles Design:** Es richtet sich nach dem Betriebssystem oder
  lässt sich fest einstellen (`system`, `light`, `dark`), falls du bestimmte
  Kontraste oder Helligkeiten brauchst.
- **Tastaturbedienung auf der Geräteseite:**
  - `←` / `→` wechseln zum vorherigen oder nächsten Gerät, in der aktuell
    sortierten und gefilterten Reihenfolge.
  - In den Tag-Vorschlägen bewegst du dich mit `↑`/`↓`, übernimmst mit `Enter`
    den markierten Eintrag und schließt die Liste mit `Escape`, wie in der
    Adresszeile eines Browsers.
  - Während du in ein Feld tippst, wechseln die Pfeiltasten nie die Seite.
- Schalter und Knöpfe haben eine Beschreibung. Den Zustand von Schaltern geben
  sie auch an Hilfsmittel weiter, nicht nur über die Farbe.
- Eingabefelder, Kontrollkästchen und der Online-Status auf der Geräteseite
  haben Namen, die Screenreader vorlesen können.
- Die Oberfläche gibt es auf Deutsch und Englisch. Das `lang`-Attribut der
  Seite entspricht immer der angezeigten Sprache.
- Texte haben im hellen und dunklen Design einen Kontrast von mindestens 4,5:1
  (große Texte 3:1), gemessen mit axe-core.
- Der erste Druck auf `Tab` erreicht den Link „Zum Inhalt springen“.
- Seiten haben Überschriften, und Links in Sätzen sind unterstrichen.
- Der Verlauf zeigt Offline-Zeiten als leere Kästchen statt nur in einer
  anderen Farbe. Screenreader bekommen eine Zusammenfassung als Text.
- Das Tag-Feld sagt seine Vorschläge und den markierten Eintrag an.
- In schmalen Fenstern und bei starker Vergrößerung wird die Seitenleiste zu
  einem Menü über der Seite. `Escape` schließt es. Solange es offen ist,
  erreicht die Tastatur die Seite dahinter nicht.
- Die Geräteliste sagt an, nach welcher Spalte sie sortiert ist.

Seit 2.14.0 findet axe-core 4 auf keiner Seite Verstöße gegen WCAG 2.2 A/AA
oder gegen empfohlene Vorgehensweisen, in beiden Designs und in Desktop-,
Tablet- und Handybreite. Automatische Werkzeuge finden aber nur einen Teil
aller möglichen Probleme.

## Was noch fehlt

- NVDA, JAWS und Screenreader auf dem Handy sind nicht getestet.
- Der Fortschritt eines laufenden Portscans wird nicht angesagt, nur sein
  Ergebnis.

## Ein Problem melden

Öffne bitte ein [GitHub-Issue](https://github.com/gbomacfly/WatchYourLAN/issues),
gern auch auf Deutsch. Schreib dazu, was du benutzt (Browser, Betriebssystem
und gegebenenfalls Hilfsmittel) und wo es hakt. Solche Fehler behandeln wir
wie alle anderen, siehe [CONTRIBUTING.de.md](CONTRIBUTING.de.md).
