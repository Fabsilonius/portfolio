"""LoD2-Gebäude, deren Mitte in Fläche 6 liegt, für tools/antistyle_anim.py einlesen.

    cd <arbeitsordner> && python3 <repo>/tools/parse_lod2.py <repo>/tools/geo/orte.geojson

Erwartet die Kacheln in ./lod2 (tools/fetch_lod2.py), schreibt ./lod2_area6.pkl.
"""
import glob, json, pickle, sys
import xml.etree.ElementTree as ET
import numpy as np
from shapely.geometry import shape, Point
from shapely.prepared import prep
NS = {"bldg": "http://www.opengis.net/citygml/building/1.0", "gml": "http://www.opengis.net/gml"}
B = "{%s}" % NS["bldg"]; G = "{%s}" % NS["gml"]
orte = json.load(open(sys.argv[1]))
area = [shape(f["geometry"]) for f in orte["features"] if str(f["properties"]["id"]) == "6"][0]
pa = prep(area)
KIND = {B + "RoofSurface": "r", B + "WallSurface": "w", B + "GroundSurface": "g"}
bld = []
for fn in sorted(glob.glob("lod2/*.gml")):
    for ev, el in ET.iterparse(fn, events=("end",)):
        if el.tag != B + "Building": continue
        faces = []
        for surf in el.iter():
            k = KIND.get(surf.tag)
            if not k: continue
            for pl in surf.iter(G + "posList"):
                a = np.array(pl.text.split(), float).reshape(-1, 3)
                faces.append((k, a))
        el.clear()
        g = [f for k, f in faces if k == "g"]
        if not faces: continue
        c = np.vstack([f for _, f in faces]).mean(0)
        if pa.contains(Point(c[0], c[1])):
            bld.append([(k, f.astype(np.float32)) for k, f in faces])
    print(fn, len(bld), flush=True)
pickle.dump({"bld": bld, "area": area}, open("lod2_area6.pkl", "wb"))
print("Gebäude", len(bld), "Flächen", sum(len(b) for b in bld))
