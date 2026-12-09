"""Animation für „Antistyle“: LoD2-Modell des Ausschnitts, Graffitis auf den Wänden,
die sich lösen und zum Plakat zusammenfließen.

    python3 tools/fetch_lod2.py <arbeitsordner>/lod2 563338 5928865 567140 5932658
    cd <arbeitsordner> && python3 <repo>/tools/parse_lod2.py <repo>/tools/geo/orte.geojson
    python3 tools/antistyle_anim.py <arbeitsordner> <plakat.pdf>

Im Arbeitsordner wird lod2_area6.pkl erwartet (Gebäude in Fläche 6 aus tools/geo/orte.geojson,
erzeugt aus den LoD2-Kacheln). Schreibt assets/v/antistyle.webp (animiertes WebP, Endlosschleife).
Die Graffitis sitzen auf echten Wänden im Ausschnitt, aber nicht an ihren echten Fundorten
(die Fotos haben keine Ortsangaben).
Daten: 3D-Gebäudemodell LoD2-DE, © FHH, LGV – Datenlizenz Deutschland Namensnennung 2.0
"""
import math, os, pickle, random, sys, time
import fitz
import numpy as np
from PIL import Image, ImageDraw

WORK, PDF = sys.argv[1], sys.argv[2]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "v", "antistyle.webp")
W, H, SS = 640, 906, 2                 # Bildgröße (Plakatformat), Überabtastung
FPS = 15
BG = (241, 241, 239); GROUND = (228, 227, 222); ACC = (217, 72, 43)
FOCUS = np.array([565560.0, 5929990.0])   # Reiherstiegviertel
random.seed(7)

# ── Gebäude ───────────────────────────────────────────────────────
d = pickle.load(open(os.path.join(WORK, "lod2_area6.pkl"), "rb"))
area = d["area"]; area = area.geoms[0] if area.geom_type == "MultiPolygon" else area
CENTER = np.array(area.centroid.coords[0]); RADIUS = math.sqrt(area.area / math.pi)

faces, kinds, bids = [], [], []
for bi, b in enumerate(d["bld"]):
    for k, f in b:
        if k == "g" or len(f) < 4: continue
        faces.append(np.asarray(f[:-1], float)); kinds.append(k); bids.append(bi)


def newell(p):
    n = np.zeros(3)
    q = np.roll(p, -1, 0)
    n[0] = np.sum((p[:, 1] - q[:, 1]) * (p[:, 2] + q[:, 2]))
    n[1] = np.sum((p[:, 2] - q[:, 2]) * (p[:, 0] + q[:, 0]))
    n[2] = np.sum((p[:, 0] - q[:, 0]) * (p[:, 1] + q[:, 1]))
    l = np.linalg.norm(n)
    return n / l if l else n


normals = np.array([newell(f) for f in faces])
roof = np.array([k == "r" for k in kinds])
if np.mean(normals[roof, 2] > 0) < 0.5:          # Ringrichtung prüfen: Dächer müssen nach oben zeigen
    normals = -normals
cent = np.array([f.mean(0) for f in faces])
zmin_b = {}
for f, bi in zip(faces, bids):
    zmin_b[bi] = min(zmin_b.get(bi, 1e9), f[:, 2].min())
Z0 = float(np.median(list(zmin_b.values())))

# Farben: Licht aus Nordwest, Dächer hell, Wände nach Ausrichtung
L = np.array([-0.55, 0.65, 0.52]); L /= np.linalg.norm(L)
def shade(n, k):
    lam = max(0.0, float(n @ L))
    if k == "r":
        v = 206 + 34 * lam; return (int(v), int(v - 2), int(v - 6))
    v = 104 + 78 * lam; return (int(v - 4), int(v), int(v + 5))
colors = [shade(n, k) for n, k in zip(normals, kinds)]

verts = np.vstack(faces); idx = np.cumsum([0] + [len(f) for f in faces])

# ── Plakat: Hintergrund und Graffiti-Ausschnitte ───────────────────
doc = fitz.open(PDF); page = doc[0]
PW, PH = page.rect.width, page.rect.height
sc = W / PW
info = page.get_image_info(xrefs=True)
smasks = {x[0]: x[1] for x in page.get_images(full=True)}


BACK = {0, 1, 2, 3, 4, 5, 15, 45}
fly = []
for k, im in enumerate(info):
    x0, y0, x1, y1 = im["bbox"]; t = im["transform"]
    rot = abs(t[1]) > 1e-3 or abs(t[2]) > 1e-3 or t[0] < 0 or t[3] < 0
    if k in BACK or rot or (x1 - x0) * (y1 - y0) < 5000: continue
    fly.append(k)
fly_x = {info[k]["xref"] for k in fly}
all_x = {i["xref"] for i in info}


def render(keep, clip=None, zoom=1.0, alpha=False):
    """Plakat rendern, nur mit den Bildern in keep (MuPDF übernimmt Masken und Beschneidungspfade)."""
    dd = fitz.open(PDF); pg = dd[0]
    for x in all_x - keep: pg.delete_image(x)
    pix = pg.get_pixmap(matrix=fitz.Matrix(zoom, zoom), clip=clip, alpha=alpha)
    mode = "RGBA" if alpha else "RGB"
    return Image.frombytes(mode, (pix.width, pix.height), pix.samples)


# Hintergrund = Plakat ohne die fliegenden Stücke
z = 1.5 * W / PW
plate = render(all_x - fly_x, zoom=z).resize((W, H), Image.LANCZOS).convert("RGBA")
poster = render(all_x, zoom=z).resize((W, H), Image.LANCZOS).convert("RGBA")
empty = {}
pieces = []
for k in fly:
    x0, y0, x1, y1 = info[k]["bbox"]
    r = fitz.Rect(max(0, x0), max(0, y0), min(PW, x1), min(PH, y1))
    zz = min(1.6, 700 / max(r.width, r.height))
    a = np.asarray(render({info[k]["xref"]}, clip=r, zoom=zz, alpha=True)).astype(float)
    if zz not in empty:
        empty[zz] = None
    e = np.asarray(render(set(), clip=r, zoom=zz, alpha=True)).astype(float)
    diff = np.abs(a[..., :3] - e[..., :3]).sum(-1) + np.abs(a[..., 3] - e[..., 3])
    al = np.clip(diff / 40, 0, 1) * 255
    img = Image.fromarray(np.dstack([a[..., :3], al]).astype(np.uint8), "RGBA")
    pieces.append({"k": k, "img": img, "dst": np.array([[r.x0, r.y0], [r.x1, r.y0], [r.x0, r.y1]]) * sc})
print(len(pieces), "Graffitis fliegen", flush=True)

# ── Kamera ─────────────────────────────────────────────────────────
PHI = math.radians(38)
def proj(p, cam):
    cx, cy, k, th = cam
    dx, dy = p[..., 0] - cx, p[..., 1] - cy
    a = math.cos(th) * dx - math.sin(th) * dy
    b = math.sin(th) * dx + math.cos(th) * dy
    zz = p[..., 2] - Z0
    sx = W / 2 + a * k
    sy = H * 0.52 - (b * math.sin(PHI) + zz * math.cos(PHI)) * k
    depth = b * math.cos(PHI) - zz * math.sin(PHI)
    return sx, sy, depth


def visible(n, th):
    nb = math.sin(th) * n[0] + math.cos(th) * n[1]
    return nb * math.cos(PHI) - n[2] * math.sin(PHI) < 0


ease = lambda t: 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, t)))
lerp = lambda a, b, t: a + (b - a) * t

N_CLOSE, N_PULL, N_LAND, N_HOLD = 34, 34, 30, 34
NF = N_CLOSE + N_PULL + N_LAND + N_HOLD
TH0, TH1 = math.radians(28), math.radians(52)
K0, K1 = W / 165, W / (2.35 * RADIUS)
def camera(f):
    if f < N_CLOSE:
        t = f / N_CLOSE
        return (FOCUS[0], FOCUS[1], lerp(K0, K0 * 1.12, t), lerp(TH0, TH0 + math.radians(6), t))
    t = ease((f - N_CLOSE) / (N_PULL + N_LAND * 0.6))
    c = lerp(FOCUS, CENTER, t)
    k = math.exp(lerp(math.log(K0 * 1.12), math.log(K1), t))
    return (c[0], c[1], k, lerp(TH0 + math.radians(6), TH1, t))


# ── Wände für die Graffitis (im Startbild sichtbar, nah am Fokus) ──
cam0 = camera(N_CLOSE - 1)
cand = []
for i, (f, k, n) in enumerate(zip(faces, kinds, normals)):
    if k != "w" or abs(n[2]) > 0.1 or not visible(n, cam0[3]): continue
    if np.linalg.norm(cent[i][:2] - FOCUS) > 110: continue
    u = np.array([-n[1], n[0], 0.0]); u /= np.linalg.norm(u)
    t = (f - f[0]) @ u
    Lw, Hw = t.max() - t.min(), f[:, 2].max() - f[:, 2].min()
    if Lw < 7 or Hw < 4: continue
    sx, sy, _ = proj(cent[i], cam0)
    if not (20 < sx < W - 20 and 40 < sy < H - 40): continue
    cand.append((i, u, t.min(), Lw, Hw))
random.shuffle(cand)
used_b, walls = set(), []
for c in sorted(cand, key=lambda c: -c[3]):          # lange Wände zuerst, höchstens zwei je Gebäude
    if sum(1 for w in walls if bids[w[0]] == bids[c[0]]) >= 2: continue
    walls.append(c)
print(len(cand), "Wände möglich,", len(walls), "Gebäude", flush=True)

pieces.sort(key=lambda p: -p["img"].width * p["img"].height)
for j, p in enumerate(pieces):
    i, u, tmin, Lw, Hw = walls[j % len(walls)]
    f, n = faces[i], normals[i]
    iw, ih = p["img"].size; asp = iw / ih
    w = min(0.9 * Lw, 18.0); h = w / asp
    if h > 0.8 * Hw: h = 0.8 * Hw; w = h * asp
    base = f[np.argmin(f[:, 2])].copy(); zb = f[:, 2].min() + 0.5
    o = f[0] - u * ((f[0] - f[0]) @ u)
    s0 = tmin + (Lw - w) / 2
    P = lambda s, zz: np.array([*(f[0][:2] + u[:2] * s + n[:2] * 0.2), zz])
    tl, tr, bl = P(s0, zb + h), P(s0 + w, zb + h), P(s0, zb)
    sx, _, _ = proj(np.array([tl, tr]), cam0)
    if sx[1] < sx[0]:                                  # Bild nicht spiegeln
        tl, tr, bl = P(s0 + w, zb + h), P(s0, zb + h), P(s0 + w, zb)
    p.update(wall=np.array([tl, tr, bl]), face=i,
             t_on=random.uniform(0, N_CLOSE * 0.6),
             t_off=N_CLOSE + random.uniform(0, N_PULL * 0.8))


def paste_quad(canvas, img, q, alpha=1.0):
    """img so verzerren, dass (0,0),(w,0),(0,h) auf q[0],q[1],q[2] liegen."""
    (x0, y0), (x1, y1), (x2, y2) = q
    xs = [x0, x1, x2, x1 + x2 - x0]; ys = [y0, y1, y2, y1 + y2 - y0]
    bx0, by0 = math.floor(min(xs)), math.floor(min(ys)); bx1, by1 = math.ceil(max(xs)), math.ceil(max(ys))
    if bx1 <= 0 or by1 <= 0 or bx0 >= canvas.width or by0 >= canvas.height or bx1 - bx0 < 1 or by1 - by0 < 1: return
    iw, ih = img.size
    M = np.array([[(x1 - x0) / iw, (x2 - x0) / ih], [(y1 - y0) / iw, (y2 - y0) / ih]])
    if abs(np.linalg.det(M)) < 1e-9: return
    Mi = np.linalg.inv(M)
    off = Mi @ np.array([bx0 - x0, by0 - y0])
    data = (Mi[0, 0], Mi[0, 1], off[0], Mi[1, 0], Mi[1, 1], off[1])
    warped = img.transform((bx1 - bx0, by1 - by0), Image.AFFINE, data, Image.BILINEAR)
    if alpha < 1:
        a = warped.getchannel("A").point(lambda v: int(v * alpha)); warped.putalpha(a)
    canvas.alpha_composite(warped, (bx0, by0)) if bx0 >= 0 and by0 >= 0 else canvas.paste(warped, (bx0, by0), warped)


# ── Bilder rendern ─────────────────────────────────────────────────
ring = np.array(area.exterior.coords)
frames = []
t0 = time.time()
for fno in range(NF):
    cam = camera(min(fno, N_CLOSE + N_PULL + N_LAND))
    model_a = 1 - ease((fno - (N_CLOSE + N_PULL)) / (N_LAND * 0.8))
    frame = None
    if model_a > 0.01:
        big = Image.new("RGBA", (W * SS, H * SS), BG + (255,))
        dr = ImageDraw.Draw(big)
        sx, sy, dp = proj(verts, cam); sx *= SS; sy *= SS
        gx, gy, _ = proj(np.c_[ring, np.full(len(ring), Z0)], cam)
        dr.polygon(list(zip(gx * SS, gy * SS)), fill=GROUND)
        fd = np.add.reduceat(dp, idx[:-1]) / np.diff(idx)
        fx0 = np.minimum.reduceat(sx, idx[:-1]); fx1 = np.maximum.reduceat(sx, idx[:-1])
        fy0 = np.minimum.reduceat(sy, idx[:-1]); fy1 = np.maximum.reduceat(sy, idx[:-1])
        on = (fx1 > 0) & (fx0 < W * SS) & (fy1 > 0) & (fy0 < H * SS)
        wall_items = {}
        for p in pieces:
            if fno < p["t_off"]: wall_items.setdefault(p["face"], []).append(p)
        order = np.argsort(-fd)
        th = cam[3]
        for i in order:
            if not on[i]: continue
            n = normals[i]
            if kinds[i] == "w" and not visible(n, th): continue
            a, b = idx[i], idx[i + 1]
            pts = list(zip(sx[a:b], sy[a:b]))
            dr.polygon(pts, fill=colors[i])
            if kinds[i] == "w" and (fx1[i] - fx0[i]) * (fy1[i] - fy0[i]) > 30 * SS * SS:
                dr.line(pts + [pts[0]], fill=tuple(c - 18 for c in colors[i]), width=1)
            for p in wall_items.get(i, ()):
                a_on = min(1, max(0, (fno - p["t_on"]) / 6))
                if a_on <= 0: continue
                qx, qy, _ = proj(p["wall"], cam)
                paste_quad(big, p["img"], np.c_[qx * SS, qy * SS], a_on)
                dr = ImageDraw.Draw(big)
        # Kreis des Ausschnitts gestrichelt, wie auf der Karte der Website
        pts = list(zip(gx * SS, gy * SS)); tot = 0
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            seg = math.hypot(bx - ax, by - ay)
            if int(tot / (9 * SS)) % 2 == 0: dr.line([(ax, ay), (bx, by)], fill=ACC, width=2 * SS)
            tot += seg
        frame = big.resize((W, H), Image.LANCZOS)
    plate_a = ease((fno - (N_CLOSE + N_PULL * 0.7)) / (N_LAND * 0.9))
    if frame is None:
        frame = plate.copy()
    elif plate_a > 0:
        frame = Image.blend(frame, plate, plate_a)
    # Fliegende Graffitis (in Plakat-Reihenfolge, damit die Schichtung stimmt)
    for p in sorted(pieces, key=lambda p: p["k"]):
        if fno < p["t_off"]: continue
        t = ease((fno - p["t_off"]) / 26)
        qx, qy, _ = proj(p["wall"], cam)
        src = np.c_[qx, qy]
        q = src + (p["dst"] - src) * t
        paste_quad(frame, p["img"], q)
    hold = (fno - (N_CLOSE + N_PULL + N_LAND)) / 6
    if hold > 0:
        frame = Image.blend(frame, poster, min(1, hold))
    frames.append(frame.convert("RGB"))
    if fno % 10 == 0: print("Bild", fno, f"{time.time() - t0:.0f}s", flush=True)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
durs = [1000 // FPS] * NF; durs[-1] = 1200
frames[0].save(OUT, save_all=True, append_images=frames[1:], duration=durs, loop=0, quality=72, method=4)
frames[N_CLOSE - 1].save(os.path.join(WORK, "anim_close.png")); frames[N_CLOSE + N_PULL - 4].save(os.path.join(WORK, "anim_mid.png"))
frames[N_CLOSE + N_PULL + 12].save(os.path.join(WORK, "anim_land.png")); frames[-1].save(os.path.join(WORK, "anim_end.png"))
print("fertig", OUT, os.path.getsize(OUT) // 1024, "KB")
