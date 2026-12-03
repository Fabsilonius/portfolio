# Portfolio Fabian Schlag

Persönliche Website als „Infinite Canvas“: sechs Themenfelder und „Über mich“
im Kreis um ein angedeutetes LoD2-Stadtmodell. Statisch, ohne Build-Schritt,
für GitHub Pages.

- `index.html`, `css/style.css`
- `js/data.js` – alle Texte, Kategorien, Projekte und Links (hier bearbeiten)
- `js/city.js` – Stadtmodell
- `js/app.js` – Fläche, Zoom, Projektansicht, Index, Kontakt
- `assets/` – Vorschaubilder, erzeugt mit `tools/build_assets.py`

Lokal ansehen:

    python3 -m http.server 8742

Vorschaubilder neu erzeugen (Quellordner = „Meine Ablage“ in Google Drive):

    PORTFOLIO_SRC="/Pfad/zu/Meine Ablage" python3 tools/build_assets.py

Status: Platzhalter-Fassung, `noindex` gesetzt.
