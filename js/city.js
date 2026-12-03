// Hamburg als Schwarzplan mit Gewässern, von oben.
// Vorgerenderte Bilder (tools/build_plan.py): eine Gesamtansicht und schärfere
// Ausschnitte rund um die Projektorte. Die Kamera skaliert nur Bilder – das bleibt flüssig.
// Projektorte leuchten orange auf; Orte außerhalb Hamburgs: Pfeil in echter Richtung.
(function () {
  const HH = window.HH;
  const HOME = { lat: 53.5503, lon: 9.993 };
  const ACC = "#d9482b";
  const BASE = "assets/city/";

  // ── Bilder laden: erst Gesamtansicht, dann Ausschnitte ─────────
  const cities = new Set();
  const redraw = () => cities.forEach(c => (c.cv.isConnected || c === mainCity ? c.draw() : cities.delete(c)));
  let mainCity = null;
  const layers = HH ? HH.layers.map(l => ({ ...l, water: null, bld: null })) : [];
  function load(src) {
    return new Promise(res => {
      const i = new Image();
      // vorab dekodieren, sonst ruckelt der erste Flug
      i.onload = () => (i.decode ? i.decode().then(() => res(i), () => res(i)) : res(i)); i.onerror = () => res(null);
      i.src = BASE + src;
    });
  }
  async function loadLayer(l) {
    [l.water, l.bld] = await Promise.all([load(`water_${l.name}.png`), load(`bld_${l.name}.png`)]);
    redraw();
  }
  if (layers.length) loadLayer(layers[0]).then(() => Promise.all(layers.slice(1).map(loadLayer)));

  // ── Hilfen ────────────────────────────────────────────────────
  function bearing(a, b) {
    const r = Math.PI / 180, f1 = a.lat * r, f2 = b.lat * r, dl = (b.lon - a.lon) * r;
    return Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl));
  }
  function distKm(a, b) {
    const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  }
  const fmtKm = km => (km < 100 ? Math.round(km) : Math.round(km / 50) * 50).toLocaleString("de-DE") + " km";
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

  // Projekt → was aufleuchtet
  const focusCache = new Map();
  function focusOf(p) {
    if (!p || !p.geo || !HH) return null;
    if (focusCache.has(p.id)) return focusCache.get(p.id);
    const g = p.geo, A = HH.areas;
    // pins: Orte nur als Pin markieren; sehr kleine Flächen (unter 120 m) ebenfalls
    const isPoint = a => Math.max(a.bbox[2] - a.bbox[0], a.bbox[3] - a.bbox[1]) < 120;
    const pick = ks => (ks || []).filter(k => A[k]).map(k => A[k]);
    const areas = pick(g.areas), pins = pick(g.pins);
    const sel = areas.concat(pins);
    const solid = areas.filter(a => !isPoint(a)), points = pins.concat(areas.filter(isPoint));
    const dashed = (g.dashed || []).filter(k => A[k]).map(k => A[k]);
    const far = (g.far || []).map(k => (window.FAR || {})[k]).filter(Boolean);
    const all = sel.concat(dashed);
    const f = { solid, points, dashed, far, all, whole: dashed.includes(A.hamburg), label: p.place };
    focusCache.set(p.id, f);
    return f;
  }

  class City {
    constructor(canvas, opts = {}) {
      this.cv = canvas;
      this.ctx = canvas.getContext("2d");
      this.opts = opts;
      this.focus = opts.static ? focusOf(opts.project) : null;
      this.fade = this.focus ? 1 : 0;
      this.off = document.createElement("canvas");   // für die orange Einfärbung
      cities.add(this);
      if (!opts.static) mainCity = this;
      this.resize();
    }

    resize() {
      if (!HH) return;
      const r = this.cv.getBoundingClientRect();
      this.W = this.cv.clientWidth || r.width || 300; this.H = this.cv.clientHeight || r.height || 200;
      // Bildpuffer an die tatsächliche Anzeigegröße anpassen (die Fläche wird skaliert dargestellt)
      const dpr = Math.min(2, (window.devicePixelRatio || 1) * (this.shown || 1), 3200 / Math.max(this.W, this.H));
      this.dpr = dpr;
      for (const c of [this.cv, this.off]) { c.width = Math.round(this.W * dpr); c.height = Math.round(this.H * dpr); }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.u = Math.max(1, this.W / 800);   // Strich-/Schrifteinheit, wächst mit der Fläche
      this.home = this.camFit(HH.areas.hamburg.rings.flat(), 1.08);
      this.cam = this.camFor(this.focus);
      this.draw();
    }

    // von app.js: mit welchem Faktor die Fläche gerade angezeigt wird
    setShown(s) {
      const v = Math.min(1, Math.max(0.15, s));
      if (this.shown && Math.abs(Math.log(v / this.shown)) < 0.35) return;
      this.shown = v;
      clearTimeout(this._rs);
      this._rs = setTimeout(() => this.resize(), 150);
    }

    camFit(pts, pad, kmax) {
      let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
      for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
      let k = Math.min(this.W / ((c - a) * pad), this.H / ((d - b) * pad));
      if (kmax) k = Math.min(k, kmax);
      return { x: (a + c) / 2, y: (b + d) / 2, k };
    }
    camFor(f) {
      if (!f || !f.all.length || f.whole) return this.home;
      // mindestens 2,4 km Ausschnitt, damit kleine Orte Umgebung zeigen
      return this.camFit(f.all.flatMap(a => a.rings.flat()), 1.5, this.W / 2400);
    }

    sx(x, cam = this.cam) { return this.W / 2 + (x - cam.x) * cam.k; }
    sy(y, cam = this.cam) { return this.H / 2 - (y - cam.y) * cam.k; }

    path(ctx, rings) {
      ctx.beginPath();
      for (const r of rings) r.forEach(([x, y], i) => (i ? ctx.lineTo(this.sx(x), this.sy(y)) : ctx.moveTo(this.sx(x), this.sy(y))));
    }

    // Ebenen: Gesamtansicht, darüber schärfere Ausschnitte (überblendet, sobald sie gebraucht werden)
    drawLayers(ctx, kinds, clipRect) {
      const cam = this.cam, k = cam.k;
      layers.forEach((l, i) => {
        if (!l.bld) return;
        const x = this.sx(l.x0), y = this.sy(l.y1), w = l.w * k, h = l.h * k;
        if (x > this.W || y > this.H || x + w < 0 || y + h < 0) return;
        const a = i === 0 ? 1 : smooth(1.1, 2.2, k * layers[0].res);
        if (a <= 0) return;
        ctx.save();
        if (i > 0) {
          ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
          ctx.globalAlpha = a;
          ctx.globalCompositeOperation = "destination-out";
          ctx.fillRect(x, y, w, h);
          ctx.globalCompositeOperation = "source-over";
        }
        for (const kind of kinds) if (l[kind]) ctx.drawImage(l[kind], x, y, w, h);
        ctx.restore();
      });
    }

    draw() {
      if (!HH || !this.cam) return;
      const ctx = this.ctx, W = this.W, H = this.H, u = this.u;
      ctx.imageSmoothingQuality = this.moving ? "low" : "high";
      ctx.clearRect(0, 0, W, H);

      this.drawLayers(ctx, ["water", "bld"]);

      // Stadtgrenze, fein
      this.path(ctx, HH.areas.hamburg.rings);
      ctx.strokeStyle = "rgba(61,66,72,.35)"; ctx.lineWidth = 0.8 * u; ctx.stroke();

      const f = this.focus, a = this.fade;
      if (f && a > 0) {
        // Gebäude im Projektgebiet orange einfärben (nur innerhalb der Fläche gezeichnet)
        if (f.solid.length) {
          const o = this.off.getContext("2d");
          o.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
          o.imageSmoothingQuality = ctx.imageSmoothingQuality;
          o.clearRect(0, 0, W, H);
          o.save();
          this.path(o, f.solid.flatMap(s => s.rings)); o.clip();
          this.drawLayers(o, ["bld"]);
          o.globalCompositeOperation = "source-in";
          o.fillStyle = ACC; o.fillRect(0, 0, W, H);
          o.restore();
          ctx.save(); ctx.globalAlpha = a;
          this.path(ctx, f.solid.flatMap(s => s.rings)); ctx.fillStyle = "rgba(217,72,43,.12)"; ctx.fill();
          ctx.drawImage(this.off, 0, 0, W, H);
          ctx.restore();
        }
      }

      if (f && a > 0) {
        ctx.globalAlpha = a;
        ctx.strokeStyle = ACC;
        for (const s of f.solid) { this.path(ctx, s.rings); ctx.lineWidth = 1.4 * u; ctx.stroke(); }
        ctx.setLineDash([7 * u, 6 * u]);
        for (const s of f.dashed) { this.path(ctx, s.rings); ctx.lineWidth = 1.6 * u; ctx.stroke(); }
        ctx.setLineDash([]);
        this.drawPins(ctx, f);
        this.drawFar(ctx, f);   // Beschriftung nur für Orte außerhalb Hamburgs
        ctx.globalAlpha = 1;
      }
    }

    // kleiner roter Kartenpin, Spitze auf dem Ort
    drawPins(ctx, f) {
      const u = this.u;
      for (const s of f.points.concat(f.solid)) {
        const [x0, y0, x1, y1] = s.bbox;
        if (!f.points.includes(s) && (x1 - x0) * this.cam.k > 18 * u) continue;
        const cx = this.sx((x0 + x1) / 2), cy = this.sy((y0 + y1) / 2);
        const r = 7 * u, hy = cy - 2.6 * r;            // Kopf über der Spitze
        ctx.fillStyle = "rgba(0,0,0,.18)";
        ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.55, r * 0.22, 0, 0, 7); ctx.fill();
        const a = Math.acos(r / (cy - hy));             // Tangenten von der Spitze an den Kopf
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, hy, r, Math.PI / 2 + a, Math.PI / 2 - a + 2 * Math.PI, false);
        ctx.closePath();
        ctx.fillStyle = ACC; ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.2 * u; ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx, hy, r * 0.38, 0, 7); ctx.fill();
      }
    }

    tag(ctx, x, y, text) {
      const fs = Math.max(11, this.W / 75), pd = fs * 0.6;
      ctx.font = `${fs}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      const tw = ctx.measureText(text).width;
      const bx = Math.min(Math.max(x - tw / 2 - pd, 6), this.W - tw - 2 * pd - 6);
      const by = Math.min(Math.max(y, fs + 4), this.H - fs);
      ctx.fillStyle = "#fff"; ctx.fillRect(bx, by - fs, tw + 2 * pd, fs * 1.8);
      ctx.strokeStyle = ACC; ctx.lineWidth = 0.8 * this.u; ctx.strokeRect(bx, by - fs, tw + 2 * pd, fs * 1.8);
      ctx.fillStyle = ACC; ctx.fillText(text, bx + pd, by + fs * 0.32);
    }

    // Orte außerhalb Hamburgs: Pfeil vom Rathaus in Richtung Ziel, bis an den Rand
    drawFar(ctx, f) {
      if (!f.far.length) return;
      const u = this.u, hx = this.sx(0), hy = this.sy(0);
      const lang = document.documentElement.lang === "en" ? "en" : "de";
      for (const pl of f.far) {
        const b = bearing(HOME, pl), dx = Math.sin(b), dy = -Math.cos(b);
        const pad = Math.max(36, this.W * 0.07);
        const tx = dx > 0 ? (this.W - pad - hx) / dx : dx < 0 ? (pad - hx) / dx : Infinity;
        const ty = dy > 0 ? (this.H - pad - hy) / dy : dy < 0 ? (pad - hy) / dy : Infinity;
        const len = Math.min(tx, ty), ex = hx + dx * len, ey = hy + dy * len;
        ctx.strokeStyle = ACC; ctx.lineWidth = 1.5 * u; ctx.setLineDash([6 * u, 5 * u]);
        ctx.beginPath(); ctx.moveTo(hx + dx * 10, hy + dy * 10); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
        const ah = Math.max(8, this.W / 100);
        ctx.fillStyle = ACC; ctx.beginPath();
        ctx.moveTo(ex + dx * ah, ey + dy * ah);
        ctx.lineTo(ex - dy * ah * 0.55, ey + dx * ah * 0.55);
        ctx.lineTo(ex + dy * ah * 0.55, ey - dx * ah * 0.55); ctx.fill();
        ctx.beginPath(); ctx.arc(hx, hy, 4 * u, 0, 7); ctx.fill();
        const off = (Math.abs(dy) > 0.6 ? (dy > 0 ? -22 : 26) : -20) * u;
        this.tag(ctx, ex - dx * 20 * u, ey + off, `${pl[lang] || pl.de} · ${fmtKm(distKm(HOME, pl))}`);
      }
    }

    // ── Bewegung ──
    fly(p) {
      const f = focusOf(p);
      if (!this.cam) { this.focus = f; this.fade = f ? 1 : 0; return; }
      const from = { ...this.cam }, to = this.camFor(f);
      const prev = this.focus;
      cancelAnimationFrame(this.raf);
      const t0 = performance.now(), dur = 900;
      // bei weiten Wegen zwischendurch herauszoomen
      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      const kMid = Math.min(from.k, to.k, this.W / (dist * 1.4 || 1));
      const lk0 = Math.log(from.k), lk1 = Math.log(to.k), dip = Math.max(0, Math.min(lk0, lk1) - Math.log(kMid));
      const sw = prev && prev !== f ? 0.3 : 0, fade0 = this.fade;
      const step = now => {
        const t = Math.min(1, (now - t0) / dur), e = ease(t);
        this.cam = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e,
          k: Math.exp(lk0 + (lk1 - lk0) * e - dip * Math.sin(Math.PI * e)) };
        if (sw && t < sw) { this.focus = prev; this.fade = fade0 * (1 - t / sw); }
        else { this.focus = f; this.fade = f ? smooth(sw, 1, t) : 0; }
        this.moving = t < 1;
        this.draw();
        if (t < 1) this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }
  }

  window.City = City;
})();
