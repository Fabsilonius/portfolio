"""Rastert Gebäudegrundrisse oder Wasserflächen ganz Hamburgs für den Schwarzplan.

    python3 tools/fetch_plan.py <arbeitsordner> bld|water

Lädt ALKIS vereinfacht (GebaeudeBauwerk bzw. Nutzung) seitenweise vom WFS des LGV
(dl-de/by-2.0) und zeichnet jede Fläche direkt in Masken (Graustufe = Deckung):
eine Gesamtansicht und schärfere Ausschnitte rund um die Projektorte
(Ausschnitte aus regions.json, erzeugt von tools/build_city.py --regions).
Rohdaten werden nicht gespeichert.
"""
import json, os, sys, time, urllib.request
from PIL import Image, ImageDraw

OUT, KIND = sys.argv[1], sys.argv[2]
U = ("https://geodienste.hamburg.de/WFS_HH_ALKIS_vereinfacht?SERVICE=WFS&VERSION=2.0.0"
     "&REQUEST=GetFeature&OUTPUTFORMAT=application/geo%2Bjson&SORTBY=ave:oid")
TYPE = "ave:GebaeudeBauwerk" if KIND == "bld" else "ave:Nutzung"
SS = 4                                            # Überabtastung für weiche Kanten
regions = json.load(open(os.path.join(OUT, "regions.json")))

canv = []
for r in regions:
    x0, y0, x1, y1, res = r["x0"], r["y0"], r["x1"], r["y1"], r["res"]
    w, h = round((x1 - x0) / res) * SS, round((y1 - y0) / res) * SS
    img = Image.new("L", (w, h), 0)
    canv.append((r, img, ImageDraw.Draw(img), res / SS))
print({r["name"]: img.size for r, img, _, _ in canv}, flush=True)


def get(url, tries=5):
    for k in range(tries):
        try:
            with urllib.request.urlopen(url, timeout=300) as resp:
                return json.load(resp)
        except Exception as e:
            print("retry", k, e, flush=True)
            time.sleep(5 * (k + 1))
    raise SystemExit("WFS nicht erreichbar")


def is_water(pr):
    n = (pr.get("nutzart") or "").lower()
    return any(k in n for k in ("gewaesser", "hafenbecken", "meer"))


def polys(geom):
    if not geom:
        return []
    return geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]


start, page, total = 0, 10000, 0
while True:
    fc = get(f"{U}&TYPENAMES={TYPE}&COUNT={page}&STARTINDEX={start}")
    feats = fc.get("features", [])
    for f in feats:
        pr = f.get("properties") or {}
        if KIND == "bld" and pr.get("gebnutzbez") == "Bauteil":
            continue
        if KIND == "water" and not is_water(pr):
            continue
        for poly in polys(f.get("geometry")):
            ext = poly[0]
            xs = [p[0] for p in ext]; ys = [p[1] for p in ext]
            bx0, bx1, by0, by1 = min(xs), max(xs), min(ys), max(ys)
            for r, img, dr, px in canv:
                if bx1 < r["x0"] or bx0 > r["x1"] or by1 < r["y0"] or by0 > r["y1"]:
                    continue
                tr = lambda p: ((p[0] - r["x0"]) / px, (r["y1"] - p[1]) / px)
                dr.polygon([tr(p) for p in ext], fill=255)
                for hole in poly[1:]:
                    dr.polygon([tr(p) for p in hole], fill=0)
        total += 1
    print(KIND, start + len(feats), flush=True)
    if len(feats) < page:
        break
    start += page

for r, img, _, _ in canv:
    img.reduce(SS).save(os.path.join(OUT, f"mask_{KIND}_{r['name']}.png"), optimize=True)
print("fertig", KIND, total, flush=True)
