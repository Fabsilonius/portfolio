"""Baut die Daten für das Hamburg-Modell in der Mitte der Website.

    python3 tools/build_city.py <arbeitsordner von fetch_hamburg.py>

Eingaben
  <arbeitsordner>/buildings.npy, landuse.png, landuse.json, stadtteile.json, landesgrenze.json
  tools/geo/orte.geojson      Projektflächen (EPSG:25832, property id)

Ausgaben
  assets/city/hamburg.js      Grenzen, Projektorte, Metadaten  (window.HH)
  assets/city/ground.png      Wasser/Grün als 50-m-Raster
  assets/city/blocks.bin      100-m-Blöcke für die Gesamtansicht
  assets/city/bld.bin         Einzelgebäude rund um die Projektorte

Daten: © Freie und Hansestadt Hamburg, LGV – Datenlizenz Deutschland Namensnennung 2.0
"""
import json, os, sys
import numpy as np
from PIL import Image
from shapely.geometry import shape, mapping, box
from shapely.ops import unary_union

SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "city")
os.makedirs(OUT, exist_ok=True)

OX, OY = 566000, 5934000          # Ursprung (≈ Rathaus), Meter
BLOCK = 100                       # Rastergröße Gesamtansicht
GROUND = 25                       # Rastergröße Wasser/Grün
MARGIN = 2200                     # Gebäude rund um Projektorte


def rel(geom, tol):
    g = geom.simplify(tol, preserve_topology=True)
    polys = [g] if g.geom_type == "Polygon" else list(g.geoms)
    out = []
    for p in polys:
        if p.area < (tol * 4) ** 2:
            continue
        out.append([[round(x - OX), round(y - OY)] for x, y in p.exterior.coords])
    return out


# ── Grenzen ─────────────────────────────────────────────────────────
lg = json.load(open(os.path.join(SRC, "landesgrenze.json")))
land = unary_union([shape(f["geometry"]) for f in lg["features"]])
land = unary_union([p for p in (land.geoms if land.geom_type == "MultiPolygon" else [land])
                    if p.centroid.x > 540000])          # ohne Neuwerk/Scharhörn
st = json.load(open(os.path.join(SRC, "stadtteile.json")))
teil = {f["properties"]["stadtteil_name"]: shape(f["geometry"]) for f in st["features"]}
elbinsel = unary_union([teil[n] for n in ("Wilhelmsburg", "Veddel", "Kleiner Grasbrook")])
wilhelmsburg = teil["Wilhelmsburg"]

orte = json.load(open(os.path.join(ROOT, "tools", "geo", "orte.geojson")))
ort = {str(f["properties"]["id"]): shape(f["geometry"]) for f in orte["features"]}

AREAS = {
    "hamburg": (land, 60),
    "elbinsel": (elbinsel, 25),
    "wilhelmsburg": (wilhelmsburg, 25),
    **{f"ort{k}": (g, 2) for k, g in ort.items()},
}
areas = {k: {"rings": rel(g, tol),
             "bbox": [round(v - o) for v, o in zip(g.bounds, (OX, OY, OX, OY))]}
         for k, (g, tol) in AREAS.items()}

# ── Gebäude ─────────────────────────────────────────────────────────
B = np.load(os.path.join(SRC, "buildings.npy"))
B = B[B[:, 4] == 0]                                   # ohne Bauteile (liegen in Gebäuden)
x, y, A, g = B[:, 0], B[:, 1], B[:, 2], np.where(B[:, 3] > 0, B[:, 3], 1)
inside = (x > land.bounds[0]) & (x < land.bounds[2]) & (y > land.bounds[1]) & (y < land.bounds[3])
x, y, A, g = x[inside], y[inside], A[inside], g[inside]
hgt = g * 3.0 + 1.0

# 100-m-Blöcke
bx0, by0 = int(land.bounds[0] // BLOCK * BLOCK), int(land.bounds[1] // BLOCK * BLOCK)
ix, iy = ((x - bx0) // BLOCK).astype(int), ((y - by0) // BLOCK).astype(int)
key = ix * 100000 + iy
order = np.argsort(key)
k_s, A_s, h_s = key[order], A[order], hgt[order]
uk, start = np.unique(k_s, return_index=True)
area_sum = np.add.reduceat(A_s, start)
h_w = np.add.reduceat(A_s * h_s, start) / area_sum
cov = np.clip(area_sum / BLOCK ** 2, 0, 1)
keep = cov > 0.015
cells = np.stack([uk // 100000, uk % 100000], 1)[keep]
blocks = b"".join([
    np.array([len(cells), bx0 - OX, by0 - OY, BLOCK], np.int32).tobytes(),
    cells[:, 0].astype(np.uint16).tobytes(), cells[:, 1].astype(np.uint16).tobytes(),
    np.round(cov[keep] * 255).astype(np.uint8).tobytes(),
    np.clip(np.round(h_w[keep]), 1, 255).astype(np.uint8).tobytes()])
open(os.path.join(OUT, "blocks.bin"), "wb").write(blocks)

# Einzelgebäude rund um die Projektorte
regions = unary_union([box(*a.bounds).buffer(MARGIN, join_style=2)
                       for k, a in [("e", elbinsel)] + list(ort.items())])
from shapely import contains_xy
sel = contains_xy(regions, x, y) & (A >= 20)
qx = np.round((x[sel] - OX) / 2).astype(np.int16)
qy = np.round((y[sel] - OY) / 2).astype(np.int16)
side = np.clip(np.round(np.sqrt(A[sel])), 2, 255).astype(np.uint8)
fl = np.clip(g[sel], 1, 255).astype(np.uint8)
n = int(sel.sum())
open(os.path.join(OUT, "bld.bin"), "wb").write(
    np.array([n], np.int32).tobytes() + qx.tobytes() + qy.tobytes() + side.tobytes() + fl.tobytes())

# ── Wasser/Grün ─────────────────────────────────────────────────────
meta = json.load(open(os.path.join(SRC, "landuse.json")))
lu = np.array(Image.open(os.path.join(SRC, "landuse.png")))
f = GROUND // meta["res"]
H, W = lu.shape[0] // f * f, lu.shape[1] // f * f
blk = lu[:H, :W].reshape(H // f, f, W // f, f).transpose(0, 2, 1, 3).reshape(H // f, W // f, f * f)
water = (blk == 1).mean(2) >= 0.5
green = ((blk == 2) | (blk == 3)).mean(2) >= 0.5
out = np.zeros(water.shape, np.uint8)
out[green] = 2
out[water] = 1
# nur innerhalb der Landesgrenze (+ etwas Elbe)
Image.fromarray(out * 100).save(os.path.join(OUT, "ground.png"), optimize=True)

HH = {
    "origin": [OX, OY],
    "detail": rel(regions, 20),
    "ground": {"x0": meta["x0"] - OX, "y1": meta["y1"] - OY, "res": GROUND,
               "w": int(out.shape[1]), "h": int(out.shape[0])},
    "areas": areas,
    "credit": "Gebäude, Nutzung, Grenzen: © FHH, LGV · dl-de/by-2.0",
}
with open(os.path.join(OUT, "hamburg.js"), "w") as fh:
    fh.write("// automatisch erzeugt von tools/build_city.py\nwindow.HH = ")
    json.dump(HH, fh, separators=(",", ":"))
    fh.write(";\n")

print("Blöcke", len(cells), "· Gebäude im Detail", n)
for fn in os.listdir(OUT):
    print(f"{fn:14s} {os.path.getsize(os.path.join(OUT, fn)) / 1024:8.0f} KB")
