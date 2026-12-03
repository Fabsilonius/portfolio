// Hamburg als grob angedeutetes Blockmodell in Schrägansicht.
// Daten: ALKIS-Gebäude (Grundfläche, Geschosse) und Nutzung des LGV, aufbereitet
// von tools/build_city.py. Gesamtansicht aus 100-m-Blöcken (einmal vorgerendert),
// rund um die Projektorte Einzelgebäude. Orte außerhalb Hamburgs: Pfeil vom Rand.
(function () {
  const HH = window.HH;
  const TH = 0.38, CS = Math.cos(TH), SN = Math.sin(TH);
  const T = 0.5;            // Neigung: Tiefe wird gestaucht
  // Höhen überhöht: je weiter weg, desto stärker, damit die Stadt als Relief lesbar bleibt
  const veOf = k => Math.min(7, 1.15 * Math.pow(k, -0.47));
  const HOME = { lat: 53.5503, lon: 9.993 };
  const COL = {
    top: "#f4f4f1", left: "#d3d3ce", right: "#bebeb8", line: "rgba(60,60,60,.32)",
    roofA: "#ebe9e4", roofB: "#d6d3cc", water: "#d6dee2", green: "#eaece5", edge: "rgba(90,90,90,.28)",
    acc: "#d9482b", accTop: "#f6d5cc", accL: "#eab3a5", accR: "#df9a89", accFill: "rgba(217,72,43,.10)"
  };
  const rot = (x, y) => [x * CS - y * SN, x * SN + y * CS];

  // Ecken eines Quadrats (Halbseite 1) als Bildschirmversatz
  const CORN = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => { const [rx, ry] = rot(x, y); return [rx, -ry * T]; });
  // sichtbare Wände: Außennormale zeigt zum Betrachter (ry < 0)
  const SIDES = [[0, 1, 0, -1], [1, 2, 1, 0], [2, 3, 0, 1], [3, 0, -1, 0]]
    .map(([i, j, nx, ny]) => { const [rx, ry] = rot(nx, ny); return { i, j, vis: ry < 0, left: rx < 0 }; })
    .filter(s => s.vis);

  // ── Daten einmal laden ─────────────────────────────────────────
  let D = null;
  const waiting = [];
  const onData = cb => (D ? cb() : waiting.push(cb));
  if (HH) {
    const base = "assets/city/";
    Promise.all([
      fetch(base + "blocks.bin").then(r => r.arrayBuffer()),
      fetch(base + "bld.bin").then(r => r.arrayBuffer()),
      new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = base + "ground.png"; })
    ]).then(([bb, db, img]) => { D = parse(bb, db, img); waiting.splice(0).forEach(f => f()); })
      .catch(e => console.warn("Stadtmodell nicht geladen:", e));
  }

  function parse(bb, db, img) {
    // 100-m-Blöcke
    const [n, bx0, by0, size] = new Int32Array(bb, 0, 4);
    const ix = new Uint16Array(bb, 16, n), iy = new Uint16Array(bb, 16 + 2 * n, n);
    const cov = new Uint8Array(bb, 16 + 4 * n, n), bh = new Uint8Array(bb, 16 + 5 * n, n);
    const blocks = [];
    for (let i = 0; i < n; i++) {
      const x = bx0 + (ix[i] + 0.5) * size, y = by0 + (iy[i] + 0.5) * size;
      const [rx, ry] = rot(x, y);
      blocks.push({ x, y, rx, ry, a: Math.max(10, size * Math.sqrt(cov[i] / 255) * 0.47), h: bh[i] });
    }
    blocks.sort((p, q) => q.ry - p.ry);

    // Einzelgebäude, von hinten nach vorn sortiert
    const m = new Int32Array(db, 0, 1)[0];
    const qx = new Int16Array(db, 4, m), qy = new Int16Array(db, 4 + 2 * m, m);
    const sd = new Uint8Array(db, 4 + 4 * m, m), fl = new Uint8Array(db, 4 + 5 * m, m);
    const RY0 = new Float32Array(m);
    for (let i = 0; i < m; i++) RY0[i] = qx[i] * 2 * SN + qy[i] * 2 * CS;
    const idx = Array.from({ length: m }, (_, i) => i).sort((a, b) => RY0[b] - RY0[a]);
    const B = { n: m, x: new Float32Array(m), y: new Float32Array(m), rx: new Float32Array(m), ry: new Float32Array(m),
      a: new Float32Array(m), h: new Float32Array(m), gable: new Uint8Array(m) };
    idx.forEach((j, i) => {
      const x = qx[j] * 2, y = qy[j] * 2, [rx, ry] = rot(x, y);
      B.x[i] = x; B.y[i] = y; B.rx[i] = rx; B.ry[i] = ry;
      B.a[i] = sd[j] / 2 * 0.92; B.h[i] = fl[j] * 3 + 1;
      B.gable[i] = fl[j] <= 2 && sd[j] < 18 ? 1 : 0;
    });

    // Wasser/Grün als Zeilenläufe
    const G = HH.ground, c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const g2 = c.getContext("2d"); g2.drawImage(img, 0, 0);
    const px = g2.getImageData(0, 0, img.width, img.height).data;
    const runs = [];
    for (let r = 0; r < img.height; r++) {
      let c0 = -1, cl = 0;
      for (let q = 0; q <= img.width; q++) {
        const v = q < img.width ? Math.round(px[(r * img.width + q) * 4] / 100) : 0;
        if (v !== cl) {
          if (cl) runs.push(G.x0 + c0 * G.res, G.x0 + q * G.res, G.y1 - r * G.res, cl);
          c0 = q; cl = v;
        }
      }
    }
    return { blocks, B, runs: new Float32Array(runs), res: G.res };
  }

  // ── Geometrie-Hilfen ──────────────────────────────────────────
  function inRings(rings, x, y) {
    let inside = false;
    for (const r of rings) {
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
        const [xi, yi] = r[i], [xj, yj] = r[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
    }
    return inside;
  }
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

  // Projektorte → was leuchtet
  const focusCache = new Map();
  function focusOf(p) {
    if (!p || !p.geo || !HH) return null;
    if (focusCache.has(p.id)) return focusCache.get(p.id);
    const g = p.geo, A = HH.areas;
    const solid = (g.areas || []).filter(k => A[k]).map(k => A[k]);
    const dashed = (g.dashed || []).filter(k => A[k]).map(k => A[k]);
    const far = (g.far || []).map(k => (window.FAR || {})[k]).filter(Boolean);
    let bb = null;
    for (const a of solid.concat(dashed)) {
      const [x0, y0, x1, y1] = a.bbox;
      bb = bb ? [Math.min(bb[0], x0), Math.min(bb[1], y0), Math.max(bb[2], x1), Math.max(bb[3], y1)] : [x0, y0, x1, y1];
    }
    const f = { solid, dashed, far, bb, whole: dashed.includes(A.hamburg), label: p.place };
    focusCache.set(p.id, f);
    return f;
  }
  function litFor(f) {
    if (f._lit || !D) return f._lit;
    const B = D.B, lit = new Uint8Array(B.n), blit = new Uint8Array(D.blocks.length);
    for (const a of f.solid) {
      const [x0, y0, x1, y1] = a.bbox;
      for (let i = 0; i < B.n; i++) {
        const x = B.x[i], y = B.y[i];
        if (x >= x0 && x <= x1 && y >= y0 && y <= y1 && inRings(a.rings, x, y)) lit[i] = 1;
      }
      D.blocks.forEach((b, i) => { if (b.x >= x0 && b.x <= x1 && b.y >= y0 && b.y <= y1 && inRings(a.rings, b.x, b.y)) blit[i] = 1; });
    }
    return (f._lit = { lit, blit });
  }

  class City {
    constructor(canvas, opts = {}) {
      this.cv = canvas;
      this.ctx = canvas.getContext("2d");
      this.opts = opts;
      this.focus = opts.static ? focusOf(opts.project) : null;
      this.fade = this.focus ? 1 : 0;
      this.resize();
      onData(() => { this.buildCache(); this.cam = this.camFor(this.focus); this.draw(); });
    }

    resize() {
      if (!HH) return;
      const r = this.cv.getBoundingClientRect();
      this.W = this.cv.clientWidth || r.width || 300; this.H = this.cv.clientHeight || r.height || 200;
      // Bildpuffer begrenzen (große Hauptfläche wird ohnehin verkleinert angezeigt)
      const dpr = Math.min(2, window.devicePixelRatio || 1, 3200 / Math.max(this.W, this.H));
      this.cv.width = Math.round(this.W * dpr); this.cv.height = Math.round(this.H * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.u = Math.max(1, this.W / 800);   // Strich-/Schrifteinheit, wächst mit der Fläche
      this.home = this.camHome();
      if (D) { this.buildCache(); this.cam = this.camFor(this.focus); this.draw(); }
    }

    // Kamera: Mittelpunkt in gedrehten Koordinaten + Maßstab k (px pro m)
    camFit(pts, pad, kmax) {
      let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
      for (const [x, y] of pts) {
        const [rx, ry] = rot(x, y);
        a = Math.min(a, rx); b = Math.min(b, ry); c = Math.max(c, rx); d = Math.max(d, ry);
      }
      let k = Math.min(this.W / ((c - a) * pad), this.H / ((d - b) * T * pad));
      if (kmax) k = Math.min(k, kmax);
      return { rx: (a + c) / 2, ry: (b + d) / 2, k, ve: veOf(k) };
    }
    camHome() {
      return this.camFit(HH.areas.hamburg.rings.flat(), 1.1);
    }
    camFor(f) {
      if (!f || !f.bb || f.whole) return this.home;
      const pts = f.solid.concat(f.dashed).flatMap(a => a.rings.flat());
      // mindestens 2,4 km Ausschnitt, damit kleine Orte Umgebung zeigen
      return this.camFit(pts, 1.5, this.W / 2400);
    }

    // Projektion
    sx(rx, cam = this.cam) { return this.W / 2 + (rx - cam.rx) * cam.k; }
    sy(ry, z, cam = this.cam) { return this.H / 2 - (ry - cam.ry) * cam.k * T - z * cam.k * cam.ve; }
    pt(x, y, z = 0, cam = this.cam) { const [rx, ry] = rot(x, y); return [this.sx(rx, cam), this.sy(ry, z, cam)]; }

    // Gesamtansicht einmal vorrendern
    buildCache() {
      const scale = Math.min(2.4, 3800 / Math.max(this.W, this.H));
      const c = document.createElement("canvas");
      c.width = Math.round(this.W * scale); c.height = Math.round(this.H * scale);
      const ctx = c.getContext("2d");
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const cam = this.home;
      this.drawGround(ctx, cam, null);
      this.drawOutline(ctx, cam, HH.areas.hamburg.rings, COL.edge, 0.8);
      this.drawBlocks(ctx, cam);
      this.cache = { c, cam, scale };
    }

    drawGround(ctx, cam, bb) {
      const R = D.runs, k = cam.k, res = D.res;
      const ux = CS * k, uy = -SN * k * T, vx = -SN * k, vy = -CS * k * T;
      for (const cls of [1, 2]) {
        ctx.beginPath();
        for (let i = 0; i < R.length; i += 4) {
          if (R[i + 3] !== cls) continue;
          const x0 = R[i], x1 = R[i + 1], y1 = R[i + 2], y0 = y1 - res;
          if (bb && (x1 < bb[0] || x0 > bb[2] || y1 < bb[1] || y0 > bb[3])) continue;
          const [rx, ry] = rot(x0, y0);
          const ox = this.sx(rx, cam), oy = this.sy(ry, 0, cam), w = x1 - x0;
          ctx.moveTo(ox, oy);
          ctx.lineTo(ox + ux * w, oy + uy * w);
          ctx.lineTo(ox + ux * w + vx * res, oy + uy * w + vy * res);
          ctx.lineTo(ox + vx * res, oy + vy * res);
        }
        ctx.fillStyle = cls === 1 ? COL.water : COL.green;
        ctx.fill();
      }
    }

    drawOutline(ctx, cam, rings, color, width, dash, fill) {
      ctx.beginPath();
      for (const r of rings) r.forEach(([x, y], i) => {
        const [X, Y] = this.pt(x, y, 0, cam);
        i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
      });
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (width) { ctx.setLineDash(dash || []); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); ctx.setLineDash([]); }
    }

    // Quader gebündelt zu je `chunk` Stück pro Pfad; Reihenfolge von hinten nach vorn
    boxes(ctx, cam, list, chunk, outline) {
      const k = cam.k;
      const paths = () => ({ L: new Path2D(), R: new Path2D(), T: new Path2D(), aL: new Path2D(), aR: new Path2D(), aT: new Path2D(), any: 0 });
      let P = paths(), cnt = 0;
      const flush = () => {
        if (!cnt) return;
        ctx.fillStyle = COL.left; ctx.fill(P.L); ctx.fillStyle = COL.right; ctx.fill(P.R);
        if (P.any) { ctx.fillStyle = COL.accL; ctx.fill(P.aL); ctx.fillStyle = COL.accR; ctx.fill(P.aR); }
        ctx.fillStyle = COL.top; ctx.fill(P.T);
        if (P.any) { ctx.fillStyle = COL.accTop; ctx.fill(P.aT); }
        if (outline) {
          ctx.lineWidth = 0.5; ctx.strokeStyle = COL.line;
          ctx.stroke(P.T); ctx.stroke(P.L); ctx.stroke(P.R);
          if (P.any) { ctx.strokeStyle = COL.acc; ctx.stroke(P.aT); ctx.stroke(P.aL); ctx.stroke(P.aR); }
        }
        P = paths(); cnt = 0;
      };
      list((rx, ry, a, h, lit) => {
        const bx = this.sx(rx, cam), by = this.sy(ry, 0, cam), dz = h * k * cam.ve, s = a * k;
        const X = [], Y = [];
        for (let i = 0; i < 4; i++) { X.push(bx + CORN[i][0] * s); Y.push(by + CORN[i][1] * s); }
        if (lit) P.any = 1;
        for (const f of SIDES) {
          const p = f.left ? (lit ? P.aL : P.L) : (lit ? P.aR : P.R);
          p.moveTo(X[f.i], Y[f.i]); p.lineTo(X[f.j], Y[f.j]); p.lineTo(X[f.j], Y[f.j] - dz); p.lineTo(X[f.i], Y[f.i] - dz); p.closePath();
        }
        const t = lit ? P.aT : P.T;
        t.moveTo(X[0], Y[0] - dz); for (let i = 1; i < 4; i++) t.lineTo(X[i], Y[i] - dz); t.closePath();
        if (++cnt >= chunk) flush();
      });
      flush();
    }

    drawBlocks(ctx, cam, only) {
      const bl = D.blocks;
      this.boxes(ctx, cam, emit => bl.forEach((b, i) => { if (!only || only[i]) emit(b.rx, b.ry, b.a, b.h, only ? 1 : 0); }), 400, false);
    }

    // Einzelgebäude im Ausschnitt
    drawBuildings(ctx, cam, lit) {
      const B = D.B, k = cam.k, W = this.W, H = this.H, m = 60;
      const vis = [];
      for (let i = 0; i < B.n; i++) {
        const X = this.sx(B.rx[i], cam), Y = this.sy(B.ry[i], 0, cam);
        if (X < -m || X > W + m || Y < -m || Y > H + m + B.h[i] * k * cam.ve) continue;
        vis.push(i);
      }
      if (k < 0.9) {
        this.boxes(ctx, cam, emit => vis.forEach(i => emit(B.rx[i], B.ry[i], B.a[i], B.h[i], lit ? lit[i] : 0)), k > 0.4 ? 30 : 200, k > 0.45);
        return;
      }
      // nah: einzeln, mit Satteldächern
      ctx.lineWidth = 0.6; ctx.lineJoin = "round";
      const quad = (pts, fill) => {
        ctx.beginPath(); pts.forEach(([x, y], q) => (q ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      };
      for (const i of vis) {
        const L = lit && lit[i];
        const bx = this.sx(B.rx[i], cam), by = this.sy(B.ry[i], 0, cam), dz = B.h[i] * k * cam.ve, s = B.a[i] * k;
        const X = [], Y = [];
        for (let q = 0; q < 4; q++) { X.push(bx + CORN[q][0] * s); Y.push(by + CORN[q][1] * s); }
        ctx.strokeStyle = L ? COL.acc : COL.line;
        const wall = f => (f.left ? (L ? COL.accL : COL.left) : (L ? COL.accR : COL.right));
        for (const f of SIDES) quad([[X[f.i], Y[f.i]], [X[f.j], Y[f.j]], [X[f.j], Y[f.j] - dz], [X[f.i], Y[f.i] - dz]], wall(f));
        const top = q => [X[q], Y[q] - dz];
        if (B.gable[i]) {
          // First entlang der x-Achse: Mitte West (Ecken 3–0) bis Mitte Ost (1–2)
          const rh = s * 0.45 * Math.min(cam.ve, 2);
          const mw = [(X[0] + X[3]) / 2, (Y[0] + Y[3]) / 2 - dz - rh], me = [(X[1] + X[2]) / 2, (Y[1] + Y[2]) / 2 - dz - rh];
          for (const f of SIDES) if (f.i === 3 || f.i === 1) quad([top(f.i), top(f.j), f.i === 3 ? mw : me], wall(f));
          quad([top(3), top(2), me, mw], L ? COL.accR : COL.roofB);
          quad([top(0), top(1), me, mw], L ? COL.accTop : COL.roofA);
        } else quad([top(0), top(1), top(2), top(3)], L ? COL.accTop : COL.top);
      }
    }

    // ── Bild zusammensetzen ──
    draw() {
      if (!D || !this.cache || !this.cam) return;
      const ctx = this.ctx, cam = this.cam, W = this.W, H = this.H, C = this.cache;
      ctx.clearRect(0, 0, W, H);
      // vorgerenderte Gesamtansicht, affin auf die Kamera gelegt
      const K0 = C.cam.k * C.scale, s = cam.k / K0;
      const dx = W / 2 + (C.cam.rx - cam.rx) * cam.k - (C.c.width / 2) * s;
      const dy = H / 2 - cam.k * ((C.c.height / 2) / K0 + (C.cam.ry - cam.ry) * T);
      ctx.drawImage(C.c, dx, dy, C.c.width * s, C.c.height * s);

      const f = this.focus, a = this.fade;
      const lit = f && a > 0 ? litFor(f) : null;
      const detail = smooth(0.1, 0.16, cam.k);
      if (detail > 0) {
        ctx.save();
        ctx.beginPath();
        for (const r of HH.detail) r.forEach(([x, y], i) => { const [X, Y] = this.pt(x, y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
        ctx.clip();
        ctx.globalAlpha = detail;
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = "source-over";
        this.drawGround(ctx, cam, this.viewBB());
        if (f && a > 0) for (const ar of f.solid) this.drawOutline(ctx, cam, ar.rings, null, 0, null, `rgba(217,72,43,${0.1 * a})`);
        this.drawBuildings(ctx, cam, lit && a > 0.5 ? lit.lit : null);
        ctx.restore();
      }
      // weiche Ränder, damit beim Hineinzoomen kein hartes Rechteck entsteht
      ctx.save();
      ctx.globalCompositeOperation = "destination-in";
      for (const [gx, gy] of [[W, 0], [0, H]]) {
        const g = ctx.createLinearGradient(0, 0, gx, gy);
        g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.05, "#000"); g.addColorStop(0.95, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
      if (f && a > 0) {
        if (detail < 1 && lit) {
          ctx.save(); ctx.globalAlpha = a * (1 - detail);
          for (const ar of f.solid) this.drawOutline(ctx, cam, ar.rings, null, 0, null, COL.accFill);
          this.drawBlocks(ctx, { ...cam, ve: C.cam.ve }, lit.blit);   // leuchtende Blöcke über der Gesamtansicht
          ctx.restore();
        }
        ctx.globalAlpha = a;
        const u = this.u;
        for (const ar of f.solid) this.drawOutline(ctx, cam, ar.rings, COL.acc, 1.4 * u);
        for (const ar of f.dashed) this.drawOutline(ctx, cam, ar.rings, COL.acc, 1.6 * u, [7 * u, 6 * u]);
        this.drawPins(ctx, f);
        this.drawFar(ctx, f);
        this.drawLabel(ctx, f);
        ctx.globalAlpha = 1;
      }
    }

    viewBB() {
      // Weltausdehnung des Ausschnitts (zum Aussortieren)
      const cam = this.cam, w = this.W / cam.k, h = this.H / cam.k / T;
      const pts = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([dx, dy]) => {
        const rx = cam.rx + dx / 2, ry = cam.ry + dy / 2;
        return [rx * CS + ry * SN, -rx * SN + ry * CS];
      });
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      return [Math.min(...xs) - 300, Math.min(...ys) - 300, Math.max(...xs) + 300, Math.max(...ys) + 300];
    }

    drawPins(ctx, f) {
      for (const ar of f.solid) {
        const [x0, y0, x1, y1] = ar.bbox;
        const [ax, ay] = this.pt(x0, y0), [bx, by] = this.pt(x1, y1);
        const u = this.u;
        if (Math.hypot(ax - bx, ay - by) > 26 * u) continue;
        const [cx, cy] = this.pt((x0 + x1) / 2, (y0 + y1) / 2);
        ctx.strokeStyle = COL.acc; ctx.lineWidth = 1.2 * u;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 22 * u); ctx.stroke();
        ctx.fillStyle = COL.acc; ctx.beginPath(); ctx.arc(cx, cy - 25 * u, 3.6 * u, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx, cy, 5 * u, 2.5 * u, 0, 0, 7); ctx.fill();
      }
    }

    drawLabel(ctx, f) {
      if (!f.label || f.far.length || f.whole || !f.bb || this.opts.static) return;
      const [x0, y0, x1, y1] = f.bb;
      let top = Infinity;
      for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) top = Math.min(top, this.pt(x, y)[1]);
      const [cx] = this.pt((x0 + x1) / 2, (y0 + y1) / 2);
      this.tag(ctx, cx, Math.max(top - 40 * this.u, 28 * this.u), f.label);
    }

    tag(ctx, x, y, text) {
      const fs = Math.max(11, this.W / 75);
      ctx.font = `${fs}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      const tw = ctx.measureText(text).width;
      const pd = fs * 0.6;
      const bx = Math.min(Math.max(x - tw / 2 - pd, 6), this.W - tw - 2 * pd - 6);
      const by = Math.min(Math.max(y, fs + 4), this.H - fs);
      ctx.fillStyle = "#fff"; ctx.fillRect(bx, by - fs, tw + 2 * pd, fs * 1.8);
      ctx.strokeStyle = COL.acc; ctx.lineWidth = 0.8 * this.u; ctx.strokeRect(bx, by - fs, tw + 2 * pd, fs * 1.8);
      ctx.fillStyle = COL.acc; ctx.fillText(text, bx + pd, by + fs * 0.32);
    }

    // Orte außerhalb Hamburgs: Pfeil vom Zentrum Richtung Ziel, bis an den Bildrand
    drawFar(ctx, f) {
      if (!f.far.length) return;
      const [hx, hy] = this.pt(0, 0);
      const lang = document.documentElement.lang === "en" ? "en" : "de";
      for (const pl of f.far) {
        const b = bearing(HOME, pl);
        const [rx, ry] = rot(Math.sin(b), Math.cos(b));
        let dx = rx, dy = -ry * T; const l = Math.hypot(dx, dy); dx /= l; dy /= l;
        const pad = Math.max(36, this.W * 0.07);
        const tx = dx > 0 ? (this.W - pad - hx) / dx : dx < 0 ? (pad - hx) / dx : Infinity;
        const ty = dy > 0 ? (this.H - pad - hy) / dy : dy < 0 ? (pad - hy) / dy : Infinity;
        const len = Math.min(tx, ty);
        const ex = hx + dx * len, ey = hy + dy * len;
        const u = this.u;
        ctx.strokeStyle = COL.acc; ctx.lineWidth = 1.5 * u; ctx.setLineDash([6 * u, 5 * u]);
        ctx.beginPath(); ctx.moveTo(hx + dx * 10, hy + dy * 10); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
        const ah = Math.max(8, this.W / 100);
        ctx.fillStyle = COL.acc; ctx.beginPath();
        ctx.moveTo(ex + dx * ah, ey + dy * ah);
        ctx.lineTo(ex - dy * ah * 0.55, ey + dx * ah * 0.55);
        ctx.lineTo(ex + dy * ah * 0.55, ey - dx * ah * 0.55); ctx.fill();
        ctx.beginPath(); ctx.arc(hx, hy, 4 * u, 0, 7); ctx.fill();
        const name = pl[lang] || pl.de;
        const off = (Math.abs(dy) > 0.6 ? (dy > 0 ? -22 : 26) : -20) * u;
        this.tag(ctx, ex - dx * 20 * u, ey + off, `${name} · ${fmtKm(distKm(HOME, pl))}`);
      }
    }

    // ── Bewegung ──
    fly(p) {
      const f = focusOf(p);
      if (!D || !this.cam) { this.focus = f; this.fade = f ? 1 : 0; return; }
      const from = { ...this.cam }, to = this.camFor(f);
      const prev = this.focus;
      cancelAnimationFrame(this.raf);
      const t0 = performance.now(), dur = 950;
      // bei weiten Wegen zwischendurch herauszoomen
      const dist = Math.hypot(to.rx - from.rx, to.ry - from.ry);
      const kMid = Math.min(from.k, to.k, this.W / (dist * 1.4 || 1));
      const lk0 = Math.log(from.k), lk1 = Math.log(to.k), dip = Math.max(0, Math.min(lk0, lk1) - Math.log(kMid));
      const sw = prev && prev !== f ? 0.3 : 0;
      const fade0 = this.fade;
      const step = now => {
        const t = Math.min(1, (now - t0) / dur), e = ease(t);
        this.cam = { rx: from.rx + (to.rx - from.rx) * e, ry: from.ry + (to.ry - from.ry) * e,
          k: Math.exp(lk0 + (lk1 - lk0) * e - dip * Math.sin(Math.PI * e)) };
        this.cam.ve = veOf(this.cam.k);
        if (sw && t < sw) { this.focus = prev; this.fade = fade0 * (1 - t / sw); }
        else { this.focus = f; this.fade = f ? smooth(sw, 1, t) : 0; }
        this.draw();
        if (t < 1) this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }
  }

  window.City = City;
})();
