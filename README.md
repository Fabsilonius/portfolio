# Portfolio Fabian Schlag

Persönliche Website als „Infinite Canvas“: sieben Themenfelder im Kreis um ein
Hamburg-Modell in Schrägansicht. Statisch, ohne Build-Schritt, für GitHub Pages.

- `index.html`, `css/style.css`
- `js/data.js` – alle Texte, Kategorien, Projekte, Links und Orte (hier bearbeiten)
- `js/city.js` – Hamburg-Modell: Gesamtansicht, Flug zu Projektorten, Pfeile zu Orten außerhalb
- `js/app.js` – Fläche, Zoom, Projektansicht, Index, Kontakt
- `assets/p/` – Vorschaubilder, erzeugt mit `tools/build_assets.py`
- `assets/city/` – Modelldaten, erzeugt mit `tools/fetch_hamburg.py` + `tools/build_city.py`
- `tools/geo/orte.geojson` – Projektflächen (EPSG:25832, Feld `id` → `ort1` … in `data.js`)

Lokal ansehen:

    python3 -m http.server 8742

Vorschaubilder neu erzeugen (Quellordner = „Meine Ablage“ in Google Drive);
`ONLY=<projekt-id>` baut nur ein Projekt neu:

    PORTFOLIO_SRC="/Pfad/zu/Meine Ablage" python3 tools/build_assets.py

Modelldaten neu erzeugen (lädt ca. 425 000 Gebäude, dauert etwa 20 Minuten;
Stadtteile und Landesgrenze vorher aus `HH_WFS_Verwaltungsgrenzen` als
`stadtteile.json` / `landesgrenze.json` in den Arbeitsordner legen):

    python3 tools/fetch_hamburg.py /tmp/hh
    python3 tools/build_city.py /tmp/hh

Daten des Modells: ALKIS vereinfacht (Gebäude, Nutzung) und Verwaltungsgrenzen,
© Freie und Hansestadt Hamburg, Landesbetrieb Geoinformation und Vermessung (LGV),
[Datenlizenz Deutschland – Namensnennung – Version 2.0](https://www.govdata.de/dl-de/by-2-0).

Status: Platzhalter-Fassung, `noindex` gesetzt.
