"""Schwarzplan Hamburgs für die Mitte der Website.

    python3 tools/build_plan.py <arbeitsordner> regions   # 1. Ausschnitte festlegen
    python3 tools/fetch_plan.py <arbeitsordner> bld       # 2. Gebäude rastern (~10 min)
    python3 tools/fetch_plan.py <arbeitsordner> water     #    Wasser rastern (parallel möglich)
    python3 tools/build_plan.py <arbeitsordner>           # 3. Bilder + hamburg.js schreiben

Im Arbeitsordner vorher: stadtteile.json, landesgrenze.json (HH_WFS_Verwaltungsgrenzen,
EPSG:25832). Projektflächen: tools/geo/orte.geojson.
Daten: © Freie und Hansestadt Hamburg, LGV – Datenlizenz Deutschland Namensnennung 2.0
"""
import json, os, sys
import numpy as np
from PIL import Image
from shapely.geometry import shape, box, Point, Polygon
from shapely.ops import unary_union, transform
from pyproj import Transformer

SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "city")
OX, OY = 566000, 5934000          # Ursprung (≈ Rathaus), Meter

BLD = (61, 66, 72)                # Gebäude: dunkles, leicht kühles Grau
WATER = (196, 209, 217)           # Wasser: helles Blaugrau, auf das Grau abgestimmt


def chaikin(coords, n=3):
    pts = np.asarray(coords[:-1], float)
    for _ in range(n):
        q = 0.75 * pts + 0.25 * np.roll(pts, -1, 0)
        r = 0.25 * pts + 0.75 * np.roll(pts, -1, 0)
        pts = np.empty((2 * len(q), 2)); pts[0::2] = q; pts[1::2] = r
    return Polygon(pts)


def smooth(g, tol):
    g = g.simplify(tol)
    polys = [g] if g.geom_type == "Polygon" else list(g.geoms)
    return unary_union([chaikin(p.exterior.coords) for p in polys])


# ── Flächen ─────────────────────────────────────────────────────────
lg = json.load(open(os.path.join(SRC, "landesgrenze.json")))
land = unary_union([shape(f["geometry"]) for f in lg["features"]])
land = unary_union([p for p in (land.geoms if land.geom_type == "MultiPolygon" else [land])
                    if p.centroid.x > 540000])          # ohne Neuwerk/Scharhörn
st = json.load(open(os.path.join(SRC, "stadtteile.json")))
teil = {f["properties"]["stadtteil_name"]: shape(f["geometry"]) for f in st["features"]}
elbinsel = unary_union([teil[n] for n in ("Wilhelmsburg", "Veddel", "Kleiner Grasbrook", "Steinwerder")])

orte = json.load(open(os.path.join(ROOT, "tools", "geo", "orte.geojson")))
ort = {str(f["properties"]["id"]): shape(f["geometry"]) for f in orte["features"]}
ort["5"] = smooth(ort["5"], 12)                       # Harburg: Linie glätten

# Reiherstiegviertel: bisher nur als Punkt (OpenStreetMap) → Pin
to_utm = Transformer.from_crs("EPSG:4326", "EPSG:25832", always_xy=True).transform
reiher = Point(to_utm(9.9900952, 53.5121479)).buffer(40)

AREAS = {
    "hamburg": (land, 60),
    "elbinsel": (elbinsel, 20),
    "reiherstieg": (reiher, 1),
    **{f"ort{k}": (g, 1.5) for k, g in ort.items()},
}

# ── Ausschnitte (Bildregionen) ──────────────────────────────────────
def reg(name, geom, margin, res):
    x0, y0, x1, y1 = geom.bounds
    m = margin
    return {"name": name, "x0": int(x0 - m), "y0": int(y0 - m), "x1": int(x1 + m), "y1": int(y1 + m), "res": res}

REGIONS = [
    reg("overview", land, 400, 16),
    reg("elbinsel", unary_union([elbinsel, ort["2"], ort["6"]]), 900, 4),
    reg("harburg", unary_union([ort["3"], ort["5"]]), 1300, 2),
    reg("wandsbek", ort["1"], 1300, 2),
    reg("alster", ort["4"], 1300, 2),
    reg("reiherstieg", reiher, 1300, 2),
]

if len(sys.argv) > 2 and sys.argv[2] == "regions":
    json.dump(REGIONS, open(os.path.join(SRC, "regions.json"), "w"), indent=1)
    print("regions.json geschrieben")
    sys.exit()

# ── Bilder: Masken einfärben ────────────────────────────────────────
os.makedirs(OUT, exist_ok=True)
for fn in os.listdir(OUT):
    os.remove(os.path.join(OUT, fn))


def colorize(mask_path, rgb, out_path):
    a = np.array(Image.open(mask_path))
    img = np.zeros(a.shape + (4,), np.uint8)
    img[..., :3] = rgb
    img[..., 3] = a
    Image.fromarray(img, "RGBA").save(out_path, optimize=True)


layers = []
for r in REGIONS:
    for kind, rgb in (("water", WATER), ("bld", BLD)):
        src = os.path.join(SRC, f"mask_{kind}_{r['name']}.png")
        colorize(src, rgb, os.path.join(OUT, f"{kind}_{r['name']}.png"))
    layers.append({"name": r["name"], "x0": r["x0"] - OX, "y1": r["y1"] - OY,
                   "w": r["x1"] - r["x0"], "h": r["y1"] - r["y0"], "res": r["res"]})


def rel(geom, tol):
    g = geom.simplify(tol, preserve_topology=True) if tol > 1 else geom
    polys = [g] if g.geom_type == "Polygon" else list(g.geoms)
    return [[[round(x - OX), round(y - OY)] for x, y in p.exterior.coords]
            for p in polys if p.area >= min(geom.area, (tol * 4) ** 2)]


areas = {k: {"rings": rel(g, tol), "bbox": [round(v - o) for v, o in zip(g.bounds, (OX, OY, OX, OY))]}
         for k, (g, tol) in AREAS.items()}
HH = {"origin": [OX, OY], "layers": layers, "areas": areas,
      "credit": "Gebäude, Gewässer, Grenzen: © FHH, LGV · dl-de/by-2.0"}
with open(os.path.join(OUT, "hamburg.js"), "w") as fh:
    fh.write("// automatisch erzeugt von tools/build_plan.py\nwindow.HH = ")
    json.dump(HH, fh, separators=(",", ":"))
    fh.write(";\n")
for fn in sorted(os.listdir(OUT)):
    print(f"{fn:26s} {os.path.getsize(os.path.join(OUT, fn)) / 1024:8.0f} KB")
