# Beckhoff InfoSys Offline Viewer

Statischer HTML-Viewer für exportierte Beckhoff TwinCAT Offline-Hilfe (HelpViewer Export).

## Features
- **Hierarchische Navigation** mit dynamischem Baum (automatisches Root-Scanning + Flatten von Sprachcodes/HTML-Containern)
- **Suchfilter** für Topics
- **ms-xhelp GUID-Link Auflösung** (lazy scan)
- **Dark/Light Theme Toggle** mit localStorage Persistenz
- **Syntax Highlighting** via Google Prettify
- **Broken Resource Monitoring** (Bilderstatus im Footer)

## Setup & Deployment

### Lokal testen
```bash
# Im Verzeichnis mit index.html:
python -m http.server 8080
# oder
npx serve .
```
Dann öffnen: `http://localhost:8080`

### GitHub Pages Deployment
1. **Repository erstellen** (falls nicht vorhanden):
   ```bash
   git init
   git remote add origin https://github.com/DEIN_USER/DEIN_REPO.git
   ```

2. **Alle Dateien committen**:
   ```bash
   git add .
   git commit -m "Initial InfoSys Viewer"
   git push -u origin main
   ```

3. **GitHub Pages aktivieren**:
   - Gehe zu **Settings** → **Pages**
   - Setze Source auf **main** branch, **/ (root)**
   - Warte ~2 Minuten, dann ist die Site live unter:  
     `https://DEIN_USER.github.io/DEIN_REPO/`

### Context7 Integration
Sobald live, kannst du die URL als Dokumentationsquelle einbinden:
```
https://DEIN_USER.github.io/DEIN_REPO/index.html
```

## Projektstruktur
```
.
├── index.html               # Entry Point
├── viewer.js                # Core logic (navigation, GUID resolution, theme)
├── viewer.css               # Styling (dark/light theme)
├── build-index.js           # Node-Script für pages-index.json
├── pages-index.json         # Generierter Hierarchie-Index (~51k Seiten)
├── prettify.js + lang-*.js  # Syntax Highlighting
├── prettify.css             # Highlight Styles
├── TwinCAT.css              # Original Beckhoff CSS (optional)
├── .nojekyll                # Wichtig: verhindert Jekyll-Processing
├── assets/                  # Icons, CSS, JS (falls vorhanden)
└── <root-dirs>/             # Beckhoff Exportdaten (bkinfosys3, tc3_*, etc.)
```

## Hinweise
- **Große Datenmenge**: `pages-index.json` ist ~30 MB; GitHub Pages unterstützt bis 1 GB Repos.
- **GUID-Scan**: Beim ersten Klick auf ms-xhelp Links startet ein Background-Scan (bis 30000 Seiten); kann einige Sekunden dauern.
- **Relative Pfade**: Alle Ressourcen nutzen relative Pfade (funktioniert auch in Subdir-Deployments).

## Technologie
- Plain HTML/CSS/JS (keine Build-Tools, kein Framework)
- Google Prettify für Code-Highlighting
- LocalStorage für Theme-Persistenz

## Lizenz / Copyright
Inhalte: © 2023 Beckhoff Automation  
Viewer-Code: Proof of Concept (anpassen nach Bedarf)
