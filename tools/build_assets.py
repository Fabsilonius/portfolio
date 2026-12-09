"""Erzeugt die Vorschaubilder der Website aus den Quelldateien in Google Drive.

Aufruf:
    PORTFOLIO_SRC="/Pfad/zu/Meine Ablage" python3 tools/build_assets.py

Schreibt nach assets/p/<projekt>/ und assets/manifest.js.
Von PDFs werden nur ausgewählte Seiten in geringer Auflösung gerendert
(Seitenvorschau, kein Volltext). Persönliche Angaben auf den Titelseiten der
Abschlussarbeiten werden geschwärzt. Fotos verlieren ihre EXIF-/GPS-Daten.
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile

import fitz  # PyMuPDF
from PIL import Image, ImageOps, ImageStat

SRC = os.environ.get("PORTFOLIO_SRC")
if not SRC:
    sys.exit("PORTFOLIO_SRC nicht gesetzt (Pfad zu 'Meine Ablage').")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "p")
P = os.path.join(SRC, "Portfolio")

BIG = 2200   # lange Kante der Vollansicht (Lightbox)
THUMB = 900  # lange Kante der Cards (Galerie + Canvas), scharf auch auf Retina

# Schwärzungen auf Titelseiten (Adresse, Mail, Matrikelnummer)
REDACT = {
    "ba": ["Kleiner Schippsee 7", "21073 Hamburg", "fabian.schlag@hcu-hamburg.de", "6057032"],
    "ma": ["390419"],
}

# ONLY=pro2 → nur dieses Projekt neu bauen, Rest des Manifests bleibt
ONLY = os.environ.get("ONLY")
MANIFEST = os.path.join(ROOT, "assets", "manifest.js")
manifest = {}
if ONLY and os.path.exists(MANIFEST):
    raw = open(MANIFEST).read()
    manifest = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
    manifest.pop(ONLY, None)


def skip(pid):
    return bool(ONLY) and pid != ONLY


def save(img, pid, name):
    d = os.path.join(OUT, pid)
    os.makedirs(d, exist_ok=True)
    img = img.convert("RGB")
    big = img.copy()
    big.thumbnail((BIG, BIG), Image.LANCZOS)
    big.save(os.path.join(d, name + ".jpg"), "JPEG", quality=80, optimize=True, progressive=True)
    th = img.copy()
    th.thumbnail((THUMB, THUMB), Image.LANCZOS)
    th.save(os.path.join(d, name + "_t.jpg"), "JPEG", quality=78, optimize=True, progressive=True)
    manifest.setdefault(pid, []).append({"src": f"assets/p/{pid}/{name}.jpg",
                                         "thumb": f"assets/p/{pid}/{name}_t.jpg",
                                         "w": big.width, "h": big.height})


def blank(img):
    s = ImageStat.Stat(img.convert("L").resize((64, 64)))
    return s.mean[0] > 246 and s.stddev[0] < 12


def render(page, long_edge=BIG * 1.25, redact=None):
    if redact:
        for term in redact:
            for r in page.search_for(term):
                page.add_redact_annot(r, fill=(1, 1, 1))
        page.apply_redactions()
    z = long_edge / max(page.rect.width, page.rect.height)
    pix = page.get_pixmap(matrix=fitz.Matrix(z, z), alpha=False)
    return Image.frombytes("RGB", (pix.width, pix.height), pix.samples)


def pdf_pages(pid, path, pages=None, n=8, prefix="s", redact_first=None):
    if skip(pid):
        return
    doc = fitz.open(path)
    auto = pages is None                    # nur automatisch gewählte Seiten auf Leere prüfen
    if auto:
        step = max(1, doc.page_count // n)
        pages = list(range(0, doc.page_count, step))
    k = 0
    for i in pages:
        if i >= doc.page_count:
            continue
        img = render(doc[i], redact=redact_first if i == 0 else None)
        if auto and i != 0 and blank(img):
            continue
        save(img, pid, f"{prefix}{k:02d}")
        k += 1
        if k >= n:
            break


def photo(pid, path, name):
    if skip(pid):
        return
    with tempfile.TemporaryDirectory() as t:
        src = path
        if path.lower().endswith(".heic"):
            src = os.path.join(t, "x.jpg")
            subprocess.run(["sips", "-s", "format", "jpeg", path, "--out", src],
                           check=True, capture_output=True)
        img = ImageOps.exif_transpose(Image.open(src))
        save(img, pid, name)  # neu kodiert, ohne EXIF/GPS


if ONLY:
    shutil.rmtree(os.path.join(OUT, ONLY), ignore_errors=True)
elif os.path.isdir(OUT):
    shutil.rmtree(OUT)

def pdf_crop(pid, path, page, rect, name, zoom=4):
    """Ausschnitt einer PDF-Seite (rect in PDF-Punkten) scharf rendern."""
    if skip(pid):
        return
    pg = fitz.open(path)[page]
    pix = pg.get_pixmap(matrix=fitz.Matrix(zoom, zoom), clip=fitz.Rect(*rect), alpha=False)
    save(Image.frombytes("RGB", (pix.width, pix.height), pix.samples), pid, name)


# Entwerfen
pdf_pages("pro1", f"{P}/Pro 1/Kopie von Plan_Pro1_Stegreif_Abgabe.pdf", pages=[0], n=1, prefix="plan")
# Seiten = Seitenzahlen im PDF (1-basiert), in der gewünschten Reihenfolge
pdf_pages("pro1", f"{P}/Pro 1/Kopie von Druck_Abschlussbericht_pro1.pdf",
          pages=[p - 1 for p in (1, 21, 27, 32, 18, 25)], n=6)
pdf_pages("pro3", f"{P}/Pro 3/Kopie von Broschüre_final.pdf",
          pages=[p - 1 for p in (1, 13, 12, 20, 26, 28, 25, 23)], n=8)

# Stadt entwickeln: Pro 2 (liegt in „Sonstiges“, freigegeben)
pro2 = f"{P}/Sonstiges/Pro 2"
pdf_pages("pro2", f"{pro2}/A1.pdf", pages=[1], n=1, prefix="a0")
pdf_pages("pro2", f"{pro2}/strategiekarte final final .pdf", pages=[0], n=1, prefix="b_strategie")
pdf_pages("pro2", f"{pro2}/Massnahmenkarte 20250802.pdf", pages=[0], n=1, prefix="c_massnahmen")
pdf_pages("pro2", f"{pro2}/A1.pdf", pages=[0], n=1, prefix="d_analyse")
pdf_pages("pro2", f"{pro2}/Kontextkarte.pdf", pages=[0], n=1, prefix="e_kontext")
pdf_pages("pro2", f"{pro2}/Mobilität_Ohne_Isochrone_Neu.pdf", pages=[0], n=1, prefix="f_mobil")
pdf_pages("pro2", f"{pro2}/Öffentlicher Raum_Neu.pdf", pages=[0], n=1, prefix="g_oeffraum")

# Räume lesen: nur die Space-Syntax-Karten (visuell stark, ohne Textplakate)
dichte = f"{P}/Dichte: Space-Syntax Analyse"
SYNTAX = [("Kopie von Ciudad_integration_hh_r3_neu.jpg", "Kopie von Rocinha_integration_R3.png"),
          ("Kopie von Ciudad_connectivity_neu.jpg", "Kopie von Rocinha_Connectivity.png"),
          ("Kopie von Ciudad_relativised_entropy_r3_neu.jpg", "Kopie von Rocinha_relaitve_entropy.png"),
          ("Kopie von Ciudad_harmonic_mean_depth_neu.jpg", "Kopie von Rocinha_harmonic_mean_depth.png"),
          ("Kopie von CDD_Node_Count_R3_neu.jpg", "Kopie von Rocinha_node_count.png")]
if not skip("ciudad"):
    for k, (c, r) in enumerate(SYNTAX):
        for city, folder, f in (("a", "Ciudad_pngs", c), ("b", "Rochinia_pngs", r)):
            im = Image.open(f"{dichte}/{folder}/{f}")
            if im.mode == "RGBA":                       # transparente Karten auf Schwarz
                bg = Image.new("RGB", im.size, (0, 0, 0)); bg.paste(im, mask=im.split()[3]); im = bg
            save(im, "ciudad", f"m{k}{city}")

# Stadt kartieren: Screenshot der 3D-Anwendung als Vorschau
c3d = f"{P}/Ciudad de Dios & Rocinha in 3D"
if os.path.isdir(c3d) and not skip("ciudad3d"):
    for f in sorted(os.listdir(c3d)):
        if f.lower().endswith((".png", ".jpg", ".jpeg")):
            save(Image.open(f"{c3d}/{f}"), "ciudad3d", "shot"); break


# BA-Kartierung: nur die Karten auf S. 24 und 25 der Bachelorarbeit
ba_pdf = f"{P}/Bachelor Arbeit/Kopie von Bachelorarbeit.pdf"
pdf_crop("ba-kartierung", ba_pdf, 24, (143, 95, 412, 336), "k0_gesamt")
pdf_crop("ba-kartierung", ba_pdf, 23, (30, 470, 258, 758), "k1_selbststaendig")
pdf_crop("ba-kartierung", ba_pdf, 23, (282, 467, 514, 758), "k2_migration")

# Forschen (nur Titelseite + zwei Seiten für den Stapel)
pdf_pages("ba", f"{P}/Bachelor Arbeit/Kopie von Bachelorarbeit.pdf", pages=[0, 3, 8], n=3,
          redact_first=REDACT["ba"])
pdf_pages("ma", f"{P}/Masterthesis/Kopie von Schlag_Fabian_390419_Masterthesis_SPM.pdf",
          pages=[0, 2, 60], n=3, redact_first=REDACT["ma"])

# Karten bauen
atlas = os.path.expanduser("~/portfolio-gruendach-atlas/docs/img/atlas.png")
if os.path.exists(atlas) and not skip("wga"):
    save(Image.open(atlas), "wga", "atlas")

# Stadt teilen: Vorschaubilder (Workbook-Illustration aus Drive; Website-Bilder in tools/thumbs)
THUMBS = os.path.join(ROOT, "tools", "thumbs")
for pid, src, crop in (("ourcluj-book", f"{P}/Stadt Teilen/Imagining_futures_Thumbnail.jpg", None),
                       ("youthdata", f"{THUMBS}/school-of-possibilities.webp", (330, 110, 1670, 830)),
                       ("wellbeing", f"{THUMBS}/ourcluj-systemmap.jpg", None)):
    if os.path.exists(src) and not skip(pid):
        im = Image.open(src).convert("RGB")
        save(im.crop(crop) if crop else im, pid, "vorschau")

# Anders sehen: New Urban Order (Plakat; die Animation liegt fest in assets/v/)
pdf_pages("new-urban-order", f"{P}/Sonstiges/NUO_Displaceability_Josef_Albers - Lukas Barnes, Fabian Schlag.pdf",
          pages=[0], n=1, prefix="plakat")

# Anders sehen
pdf_pages("antistyle", f"{P}/Subkulturen/Collage_Fabian_Schlag_SPM_Subkulturen_komprimiert.pdf",
          pages=[0], n=1, prefix="plakat")
# Ausschnitte aus der Broschüre (Seitenzahlen 1-basiert, Rechtecke in PDF-Punkten)
bro = f"{P}/Subkulturen/Broschüre_Subkulturen_12.2.2026.pdf"
pdf_pages("antistyle", bro, pages=[0], n=1, prefix="b0_titel")
pdf_crop("antistyle", bro, 1, (190, 318, 568, 508), "b1_dito")
pdf_crop("antistyle", bro, 2, (60, 525, 525, 790), "b2_zug")
pdf_crop("antistyle", bro, 5, (45, 305, 560, 515), "b3_wand")
pdf_pages("antistyle", bro, pages=[7], n=1, prefix="b4_sammelband")
pdf_pages("antistyle", bro, pages=[8], n=1, prefix="b5_sammelband")
pdf_crop("antistyle", bro, 9, (170, 80, 440, 740), "b6_tag")
sub = os.path.join(SRC, "Uni Projekt Subkulturen ")
if os.path.isdir(sub):
    jpgs = sorted(f for f in os.listdir(sub) if f.lower().endswith(".jpg"))
    for k, f in enumerate(jpgs[:: max(1, len(jpgs) // 4)][:4]):
        photo("antistyle", os.path.join(sub, f), f"foto{k:02d}")
pdf_pages("anima", f"{P}/Anima Urbis/Kopie von InterSpecies_InterSpacespdf.pdf",
          pages=[0, 2, 4, 6, 8, 12], n=6)

# Über mich
# Gibt es „Photos/Auswahl“, nur diese Fotos in der Reihenfolge ihrer Nummern (1, 2, …)
photos = f"{P}/Photos"
if os.path.isdir(f"{photos}/Auswahl"):
    photos = f"{photos}/Auswahl"
num = lambda f: (int(os.path.splitext(f)[0]) if os.path.splitext(f)[0].isdigit() else 10 ** 6, f)
seen = set()
k = 0
for f in ([] if skip("about") else sorted(os.listdir(photos), key=num)):
    fp = f"{photos}/{f}"
    if os.path.isdir(fp) or f.startswith("."):
        continue
    h = hashlib.md5(open(fp, "rb").read()).hexdigest()
    if h in seen:
        continue
    seen.add(h)
    photo("about", fp, f"foto{k:02d}")
    k += 1

with open(MANIFEST, "w") as fh:
    fh.write("// automatisch erzeugt von tools/build_assets.py\nwindow.ASSETS = ")
    json.dump(manifest, fh, indent=1)
    fh.write(";\n")

for pid, items in manifest.items():
    print(f"{pid:10s} {len(items)} Bilder")
