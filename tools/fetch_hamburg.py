"""Holt Gebäude (Grundfläche, Geschosse) und Flächennutzung für ganz Hamburg
vom ALKIS-vereinfacht-WFS des LGV (dl-de/by-2.0) und speichert sie kompakt.

    python3 tools/fetch_hamburg.py <arbeitsordner>

Ergebnis im Arbeitsordner: buildings.npy (cx, cy, fläche, geschosse, bauteil) und
landuse.png (Klassenraster 25 m) + landuse.json (Ausdehnung). Rohdaten werden
nicht gespeichert und gehören nicht ins Repo.
"""
import json, sys, os, time, urllib.request
import numpy as np
from PIL import Image, ImageDraw

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
U = "https://geodienste.hamburg.de/WFS_HH_ALKIS_vereinfacht?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&OUTPUTFORMAT=application/geo%2Bjson"
X0, Y0, X1, Y1 = 548000, 5914000, 590000, 5956000   # Festland-Hamburg (ohne Neuwerk)
RES = 25


def get(url, tries=4):
    for k in range(tries):
        try:
            with urllib.request.urlopen(url, timeout=300) as r:
                return json.load(r)
        except Exception as e:
            print("retry", k, e, flush=True); time.sleep(5 * (k + 1))
    raise SystemExit("WFS nicht erreichbar")


def area_centroid(ring):
    a = np.asarray(ring, float)[:, :2]
    x, y = a[:, 0], a[:, 1]
    cr = x[:-1] * y[1:] - x[1:] * y[:-1]
    A = cr.sum() / 2
    if abs(A) < 1e-6:
        return 0, x.mean(), y.mean()
    return abs(A), ((x[:-1] + x[1:]) * cr).sum() / (6 * A), ((y[:-1] + y[1:]) * cr).sum() / (6 * A)


def polys(geom):
    if geom is None:
        return []
    return geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]


# Gebäude
B = []
start, page = 0, 10000
while True:
    fc = get(f"{U}&TYPENAMES=ave:GebaeudeBauwerk&PROPERTYNAME=ave:anzahlgs,ave:geometrie&COUNT={page}&STARTINDEX={start}&SORTBY=ave:oid")
    feats = fc.get("features", [])
    for f in feats:
        pr = f.get("properties") or {}
        g = pr.get("anzahlgs")
        teil = 1.0 if pr.get("gebnutzbez") == "Bauteil" else 0.0
        try: g = float(g)
        except (TypeError, ValueError): g = 0
        for poly in polys(f.get("geometry")):
            A, cx, cy = area_centroid(poly[0])
            if A > 0:
                B.append((cx, cy, A, g, teil))
    print("gebaeude", start + len(feats), flush=True)
    if len(feats) < page:
        break
    start += page
np.save(os.path.join(OUT, "buildings.npy"), np.array(B, dtype=np.float32))

# Flächennutzung → Klassenraster
CLS = {"wasser": 1, "gruen": 2, "wald": 3, "verkehr": 4}
def klass(n):
    n = (n or "").lower()
    if any(k in n for k in ("gewaesser", "hafenbecken", "meer", "fliess", "stehend")): return 1
    if any(k in n for k in ("wald", "gehoelz")): return 3
    if any(k in n for k in ("sport", "freizeit", "erholung", "friedhof", "landwirtschaft", "heide", "moor", "sumpf", "unland", "gruen")): return 2
    return 0
W, H = (X1 - X0) // RES, (Y1 - Y0) // RES
img = Image.new("L", (W, H), 0); dr = ImageDraw.Draw(img)
px = lambda p: ((p[0] - X0) / RES, (Y1 - p[1]) / RES)
start, seen = 0, {}
while True:
    fc = get(f"{U}&TYPENAMES=ave:Nutzung&COUNT={page}&STARTINDEX={start}&SORTBY=ave:oid")
    feats = fc.get("features", [])
    for f in feats:
        pr = f.get("properties") or f
        n = pr.get("nutzart"); seen[n] = seen.get(n, 0) + 1
        c = klass(n)
        if not c: continue
        for poly in polys(f.get("geometry")):
            dr.polygon([px(p) for p in poly[0]], fill=c)
            for hole in poly[1:]:
                dr.polygon([px(p) for p in hole], fill=0)
    print("nutzung", start + len(feats), flush=True)
    if len(feats) < page:
        break
    start += page
img.save(os.path.join(OUT, "landuse.png"))
json.dump({"x0": X0, "y0": Y0, "x1": X1, "y1": Y1, "res": RES, "nutzarten": seen}, open(os.path.join(OUT, "landuse.json"), "w"), ensure_ascii=False, indent=1)
print("fertig", len(B), flush=True)
