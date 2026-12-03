// Grob angedeutetes LoD2-Stadtmodell in isometrischer Ansicht.
// Prozedural erzeugt (fester Seed), damit alle Ansichten dieselbe Stadt zeigen.
(function () {
  const N = 48;               // Raster in Zellen
  const C = Math.cos(Math.PI / 6), S = 0.5;
  const FLOOR = 0.42;         // Geschosshöhe in Zellen

  function rng(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  function riverY(x) { return 0.55 * x + 14 + 3 * Math.sin(x / 6); }
  function isWater(x, y) { return Math.abs(y - riverY(x)) < 2.4; }

  // Stadt einmal erzeugen
  const R = rng(7);
  const buildings = [];
  const water = [];
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) if (isWater(x + 0.5, y + 0.5)) water.push([x, y]);

  const BLOCK = 6;
  for (let bx = 0; bx < N; bx += BLOCK) {
    for (let by = 0; by < N; by += BLOCK) {
      const x0 = bx + 1, y0 = by + 1, size = BLOCK - 1;
      const kind = R();
      if (kind < 0.08) continue; // Park / Platz
      // Blockrand oder Einzelbauten
      const parts = [];
      if (kind < 0.55) {
        // Blockrandbebauung aus Riegeln
        const d = 1.6;
        parts.push([x0, y0, size, d], [x0, y0 + size - d, size, d], [x0, y0 + d, d, size - 2 * d], [x0 + size - d, y0 + d, d, size - 2 * d]);
      } else if (kind < 0.85) {
        // Zeilen
        for (let i = 0; i < 3; i++) parts.push([x0, y0 + i * 1.75, size, 1.15]);
      } else {
        // Solitäre
        parts.push([x0 + 0.5, y0 + 0.5, 2, 2], [x0 + 3, y0 + 0.7, 1.6, 1.6], [x0 + 0.8, y0 + 3.2, 1.6, 1.4], [x0 + 3, y0 + 3, 1.6, 1.6]);
      }
      for (const [x, y, w, d] of parts) {
        // Riegel in Häuser teilen
        const long = w >= d;
        const len = long ? w : d;
        let pos = 0;
        while (pos < len - 0.2) {
          const seg = Math.min(len - pos, 1 + R() * 2.4);
          const px = long ? x + pos : x, py = long ? y : y + pos;
          const pw = long ? seg - 0.08 : w, pd = long ? d : seg - 0.08;
          pos += seg;
          if (isWater(px + pw / 2, py + pd / 2) || isWater(px, py) || isWater(px + pw, py + pd)) continue;
          const tall = R() < 0.06;
          const floors = tall ? 7 + Math.floor(R() * 8) : 2 + Math.floor(R() * 4);
          const gable = !tall && R() < 0.45;
          const green = !gable && R() < 0.12;
          buildings.push({ x: px, y: py, w: pw, d: pd, h: floors * FLOOR, gable, green, ridgeX: pw >= pd });
        }
      }
    }
  }
  buildings.sort((a, b) => (a.x + a.w + a.y + a.d) - (b.x + b.w + b.y + b.d));

  const COL = {
    top: "#f7f7f5", left: "#dcdcd8", right: "#c9c9c4", line: "rgba(60,60,60,.35)",
    roofA: "#e9e7e2", roofB: "#d4d1ca", green: "#dfe6d6", water: "#e3e7e9", ground: "transparent",
    accent: "#d9482b", accentTop: "#f6d5cc", accentL: "#eab3a5", accentR: "#df9a89"
  };

  class City {
    constructor(canvas, opts = {}) {
      this.cv = canvas;
      this.ctx = canvas.getContext("2d");
      this.opts = opts;
      this.home = { x: N / 2, y: N / 2, z: 1 };
      this.cam = { ...this.home };
      this.target = null;
      this.focus = null;
      this.label = null;
      this.resize();
      if (opts.static && opts.loc) this.jump(opts.loc, opts.label);
      else this.draw();
    }
    resize() {
      const r = this.cv.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1) * (this.opts.scale || 1);
      this.W = this.cv.clientWidth || r.width; this.H = this.cv.clientHeight || r.height;
      this.cv.width = Math.round(this.W * dpr); this.cv.height = Math.round(this.H * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Grundmaßstab: ganze Stadt passt hinein
      this.unit = Math.min(this.W / (N * 2 * C), this.H / (N * 1.25)) * 0.98;
      this.draw();
    }
    // Weltkoordinate → Bildschirm
    p(x, y, z) {
      const u = this.unit * this.cam.z;
      const cx = (this.cam.x - this.cam.y) * C, cy = (this.cam.x + this.cam.y) * S;
      return [this.W / 2 + ((x - y) * C - cx) * u, this.H / 2 + ((x + y) * S - z - cy) * u];
    }
    poly(pts, fill) {
      const c = this.ctx;
      c.beginPath();
      pts.forEach(([x, y, z], i) => { const [sx, sy] = this.p(x, y, z); i ? c.lineTo(sx, sy) : c.moveTo(sx, sy); });
      c.closePath();
      c.fillStyle = fill; c.fill();
      c.stroke();
    }
    near(b) {
      if (!this.focus) return false;
      const dx = b.x + b.w / 2 - this.focus.x, dy = b.y + b.d / 2 - this.focus.y;
      return dx * dx + dy * dy < 5.5;
    }
    draw() {
      const c = this.ctx;
      c.clearRect(0, 0, this.W, this.H);
      c.lineWidth = 0.5; c.strokeStyle = COL.line; c.lineJoin = "round";
      // Wasser
      c.save(); c.strokeStyle = "transparent";
      for (const [x, y] of water) this.poly([[x, y, 0], [x + 1, y, 0], [x + 1, y + 1, 0], [x, y + 1, 0]], COL.water);
      c.restore();
      for (const b of buildings) {
        const hot = this.near(b);
        const { x, y, w, d, h } = b;
        // Seiten
        this.poly([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h], [x, y + d, h]], hot ? COL.accentL : COL.left);
        this.poly([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, h], [x + w, y, h]], hot ? COL.accentR : COL.right);
        if (!b.gable) {
          this.poly([[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]], hot ? COL.accentTop : (b.green ? COL.green : COL.top));
        } else {
          const r = Math.min(w, d) * 0.45;
          if (b.ridgeX) {
            const m = y + d / 2;
            this.poly([[x, y, h], [x + w, y, h], [x + w, m, h + r], [x, m, h + r]], hot ? COL.accentTop : COL.roofA);
            this.poly([[x, m, h + r], [x + w, m, h + r], [x + w, y + d, h], [x, y + d, h]], hot ? COL.accentL : COL.roofB);
            this.poly([[x + w, y, h], [x + w, y + d, h], [x + w, m, h + r]], hot ? COL.accentR : COL.right);
          } else {
            const m = x + w / 2;
            this.poly([[x, y, h], [m, y, h + r], [m, y + d, h + r], [x, y + d, h]], hot ? COL.accentTop : COL.roofA);
            this.poly([[m, y, h + r], [x + w, y, h], [x + w, y + d, h], [m, y + d, h + r]], hot ? COL.accentR : COL.roofB);
            this.poly([[x, y + d, h], [x + w, y + d, h], [m, y + d, h + r]], hot ? COL.accentL : COL.left);
          }
        }
      }
      // Markierung
      if (this.focus) {
        const [sx, sy] = this.p(this.focus.x, this.focus.y, 0);
        const top = sy - 70 * Math.min(1.4, this.cam.z / 2);
        c.strokeStyle = COL.accent; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx, top); c.stroke();
        c.fillStyle = COL.accent;
        c.beginPath(); c.arc(sx, sy, 3, 0, Math.PI * 2); c.fill();
        if (this.label) {
          c.font = "500 11px ui-monospace, 'SF Mono', Menlo, monospace";
          const tw = c.measureText(this.label).width;
          c.fillStyle = "#fff"; c.fillRect(sx + 6, top - 9, tw + 12, 18);
          c.strokeStyle = COL.accent; c.lineWidth = 0.8; c.strokeRect(sx + 6, top - 9, tw + 12, 18);
          c.fillStyle = COL.accent; c.fillText(this.label, sx + 12, top + 4);
        }
      }
    }
    jump(loc, label) {
      this.focus = loc; this.label = label || null;
      this.cam = loc ? { x: loc.x, y: loc.y, z: this.opts.zoom || 3.2 } : { ...this.home };
      this.draw();
    }
    fly(loc, label) {
      const from = { ...this.cam };
      const to = loc ? { x: loc.x, y: loc.y, z: this.opts.zoom || 3.2 } : { ...this.home };
      this.focus = loc; this.label = label || null;
      const t0 = performance.now(), dur = 900;
      cancelAnimationFrame(this.raf);
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        this.cam = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, z: from.z + (to.z - from.z) * e };
        this.draw();
        if (k < 1) this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }
  }
  window.City = City;
})();
