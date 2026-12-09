"""Vereinfachte Landflächen für die kleine Weltkarte (Verortung außerhalb Hamburgs).

    python3 tools/build_world.py

Quelle: Natural Earth (gemeinfrei), wie es QGIS als resources/data/world_map.gpkg mitliefert.
Schreibt assets/world.js: window.WORLD = [[[lon, lat], …], …] (Außenringe, 0,1° gerundet).
"""
import glob, json, os
import geopandas as gpd
from shapely.geometry import box
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sorted(glob.glob("/Applications/QGIS*.app/Contents/Resources/**/world_map.gpkg", recursive=True))[0]
land = unary_union(gpd.read_file(SRC, layer="countries").geometry.buffer(0))
land = land.intersection(box(-120, -60, 60, 75)).simplify(0.12)
polys = [land] if land.geom_type == "Polygon" else list(land.geoms)
rings = [[[round(x, 1), round(y, 1)] for x, y in p.exterior.coords] for p in polys if p.area > 0.4]
with open(os.path.join(ROOT, "assets", "world.js"), "w") as fh:
    fh.write("// automatisch erzeugt von tools/build_world.py · Natural Earth (gemeinfrei)\nwindow.WORLD = ")
    json.dump(rings, fh, separators=(",", ":"))
    fh.write(";\n")
print(len(rings), "Ringe,", os.path.getsize(os.path.join(ROOT, "assets", "world.js")) // 1024, "KB")
