# Beckhoff InfoSys Offline Viewer POC

Dieser Proof of Concept stellt eine einfache Startseite (`index.html`) bereit, über die lokal abgelegte Beckhoff InfoSys HTML-Dateien geladen werden können. Er löst defekte/absolute Pfade (führender `/`) zu Bildern, CSS oder Scripts für die Anzeige im Browser und aktiviert Syntax-Highlighting via Google Prettify.

## Bestandteile

- `index.html` – Einstieg, Navigation, Suchfeld, Breadcrumb.
- `viewer.css` – Minimales Dark-Theme & Layout.
- `viewer.js` – Logik zum Laden und Injizieren externer HTML-Dateien, Pfad-Normalisierung, Suche.
- Vorhandene Assets genutzt: `TwinCAT.css`, `prettify.css`, `prettify.js`, diverse `lang-*.js` Sprachmodule.

## Nutzung

Öffne `index.html` direkt im Browser. Wähle einen Eintrag in der linken Navigation (aktuell nur "Intro"). Der Inhalt wird per `fetch` geladen und injiziert. Syntax-Highlight wird automatisch angewendet, wenn Code-Blöcke vorhanden sind.

### Hinweis zu Pfaden

HTML-Dateien mit Bildquellen wie `/bkinfosys3/1033/images/...` werden angepasst (führender Slash entfernt und durch `./` ersetzt), damit sie lokal funktionieren.

### Erweiterungsmöglichkeiten

- Automatische Verzeichnisindizierung für Navigation
- Volltextsuche mit Lunr/FlexSearch
- Breadcrumb-Verlinkung
- Theme Switch (Light/Dark)
- Service Worker für Offline-Caching

## Troubleshooting

- Falls `fetch` bei direktem Öffnen über `file://` blockiert oder CORS-Probleme auftreten, einen lokalen Server verwenden (z.B. VS Code Live Server Extension oder `npx serve`).
- Externe Links bleiben unverändert und öffnen im selben oder neuen Tab abhängig vom Attribut.

## Lizenz / Sicherheit

Inline Scripts aus geladenen Seiten werden derzeit nicht ausgeführt (Sicherheitsaspekt). Bei Bedarf kann ein kontrollierter Mechanismus ergänzt werden.
