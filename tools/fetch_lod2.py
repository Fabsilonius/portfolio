"""Lädt nur die LoD2-Kacheln eines Ausschnitts aus dem Hamburger Gesamtarchiv (HTTP-Range).

    python3 tools/fetch_lod2.py <zielordner> x0 y0 x1 y1      # EPSG:25832, Meter

Quelle: 3D-Gebäudemodell LoD2-DE Hamburg, © FHH, LGV – Datenlizenz Deutschland Namensnennung 2.0
"""
import io, re, sys, os, zipfile, urllib.request

URL = "https://www.daten-hamburg.de/opendata/3d_stadtmodell_lod2/LoD2-DE_HH_2026-04-28.zip"


class HttpFile(io.RawIOBase):
    def __init__(self, url):
        self.url, self.pos = url, 0
        req = urllib.request.Request(url, method="HEAD")
        self.size = int(urllib.request.urlopen(req, timeout=60).headers["Content-Length"])
    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.pos
    def seek(self, off, whence=0):
        self.pos = {0: off, 1: self.pos + off, 2: self.size + off}[whence]; return self.pos
    def read(self, n=-1):
        if n < 0: n = self.size - self.pos
        if n == 0 or self.pos >= self.size: return b""
        end = min(self.size, self.pos + n) - 1
        req = urllib.request.Request(self.url, headers={"Range": f"bytes={self.pos}-{end}"})
        data = urllib.request.urlopen(req, timeout=300).read()
        self.pos += len(data); return data
    def readinto(self, b):
        d = self.read(len(b)); b[:len(d)] = d; return len(d)


out = sys.argv[1]; x0, y0, x1, y1 = map(float, sys.argv[2:6])
os.makedirs(out, exist_ok=True)
z = zipfile.ZipFile(io.BufferedReader(HttpFile(URL), buffer_size=1 << 20))
names = z.namelist()
print(len(names), "Dateien, z. B.", names[:3], flush=True)
for n in names:
    m = re.search(r"_(\d{3})_(\d{4})_", os.path.basename(n))
    if not m: continue
    tx, ty = int(m.group(1)) * 1000, int(m.group(2)) * 1000
    if tx + 1000 < x0 or tx > x1 or ty + 1000 < y0 or ty > y1: continue
    dst = os.path.join(out, os.path.basename(n))
    if os.path.exists(dst): continue
    with z.open(n) as src, open(dst, "wb") as fh: fh.write(src.read())
    print("geladen", os.path.basename(n), os.path.getsize(dst) // 1024, "KB", flush=True)
