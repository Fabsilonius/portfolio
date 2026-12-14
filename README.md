# Portfolio Fabian Schlag

Persönliche Website als „Infinite Canvas“: sechs Themenfelder im Kreis um einen
Schwarzplan Hamburgs. Statisch, ohne Build-Schritt, für GitHub Pages.

- `index.html`, `css/style.css`
- `js/data.js` – alle Texte, Kategorien, Projekte, Links und Orte (hier bearbeiten)
- `js/city.js` – Schwarzplan: Flug zu Projektorten, Pfeile zu Orten außerhalb
- `js/locator.js` + `assets/world.js` – kleine Weltkarte für Projekte in Südamerika (`geo.locator`),
  Landflächen aus Natural Earth (gemeinfrei), erzeugt mit `tools/build_world.py`
- `js/app.js` – Fläche, Zoom, Projektansicht, Index, Kontakt
- `assets/p/` – Vorschaubilder, erzeugt mit `tools/build_assets.py`
- `assets/v/` – Animationen (`anim:` in `data.js`): New Urban Order als Video (von Hand abgelegt),
  Antistyle als animiertes WebP aus dem LoD2-Modell (`tools/fetch_lod2.py`, `parse_lod2.py`,
  `antistyle_anim.py`; Ablauf oben in `antistyle_anim.py`)
- `assets/city/` – Schwarzplan-Bilder + Orte, erzeugt mit `tools/fetch_plan.py` + `tools/build_plan.py`
- `tools/geo/orte.geojson` – Projektflächen (EPSG:25832, Feld `id` → `ort1` … in `data.js`)

Lokal ansehen:

    python3 -m http.server 8742

Vorschaubilder neu erzeugen (Quellordner = „Meine Ablage“ in Google Drive);
`ONLY=<projekt-id>` baut nur ein Projekt neu:

    PORTFOLIO_SRC="/Pfad/zu/Meine Ablage" python3 tools/build_assets.py

Schwarzplan neu erzeugen (Ablauf steht oben in `tools/build_plan.py`; der Download
von Gebäuden und Gewässern dauert jeweils etwa 10–15 Minuten).

Daten des Modells: ALKIS vereinfacht (Gebäude, Gewässer), Verwaltungsgrenzen und 3D-Gebäudemodell LoD2-DE,
© Freie und Hansestadt Hamburg, Landesbetrieb Geoinformation und Vermessung (LGV),
[Datenlizenz Deutschland – Namensnennung – Version 2.0](https://www.govdata.de/dl-de/by-2-0).

Live unter https://fabianschlag.de (Datei `CNAME`, DNS bei one.com), für Suchmaschinen freigegeben.
