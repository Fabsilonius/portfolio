// Kleine Weltkarte für Projekte im Ausland (geo.locator; statt Schwarzplan in der Projektansicht):
// Meer im Wasserton des Schwarzplans, Land hell, Orte als rote Pins mit schlichter Beschriftung.
(function () {
  const ACC = "#d9482b", SEA = "rgb(196,209,217)", LAND = "#fafaf8", INK = "#2b2b2b";

  function pin(ctx, cx, cy, u) {
    const r = 6 * u, hy = cy - 2.6 * r, a = Math.acos(r / (cy - hy));
    ctx.fillStyle = "rgba(0,0,0,.18)";
    ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.55, r * 0.22, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, hy, r, Math.PI / 2 + a, Math.PI / 2 - a + 2 * Math.PI, false);
    ctx.closePath(); ctx.fillStyle = ACC; ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.2 * u; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx, hy, r * 0.38, 0, 7); ctx.fill();
  }

  window.Locator = function (cv, places, lang) {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const ctx = cv.getContext("2d");
    ctx.scale(dpr, dpr);
    const u = Math.max(1, W / 360);

    // Ausschnitt: Mitte der Orte, mindestens ~40° hoch, damit der Kontinent lesbar bleibt
    const lats = places.map(p => p.lat), lons = places.map(p => p.lon);
    const lat0 = (Math.min(...lats) + Math.max(...lats)) / 2, lon0 = (Math.min(...lons) + Math.max(...lons)) / 2;
    const cs = Math.cos(lat0 * Math.PI / 180);
    const spanLat = Math.max(40, (Math.max(...lats) - Math.min(...lats)) * 2.2);
    const spanLon = Math.max(spanLat * W / H / cs, (Math.max(...lons) - Math.min(...lons)) * 1.6);
    const k = Math.min(W / (spanLon * cs), H / spanLat);
    const X = lon => W / 2 + (lon - lon0) * cs * k, Y = lat => H / 2 - (lat - lat0) * k;

    ctx.fillStyle = SEA; ctx.fillRect(0, 0, W, H);
    ctx.beginPath();
    for (const ring of window.WORLD || []) {
      ring.forEach(([lo, la], i) => (i ? ctx.lineTo(X(lo), Y(la)) : ctx.moveTo(X(lo), Y(la))));
      ctx.closePath();
    }
    ctx.fillStyle = LAND; ctx.fill();

    // Äquator als feine Orientierung
    ctx.strokeStyle = "rgba(43,43,43,.18)"; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(W, Y(0)); ctx.stroke(); ctx.setLineDash([]);

    ctx.font = `${10.5 * u}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textBaseline = "middle";
    for (const p of places) {
      const x = X(p.lon), y = Y(p.lat);
      pin(ctx, x, y, u);
      const name = (p[lang] || p.de).split(" · ")[0];
      const left = x > W * 0.6;
      ctx.textAlign = left ? "right" : "left";
      const tx = x + (left ? -11 : 11) * u, ty = y - 15 * u;
      ctx.lineWidth = 3 * u; ctx.strokeStyle = LAND; ctx.lineJoin = "round";
      ctx.strokeText(name, tx, ty);
      ctx.fillStyle = INK; ctx.fillText(name, tx, ty);
    }
  };
})();
