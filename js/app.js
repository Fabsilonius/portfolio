(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "style") el.style.cssText = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "html") el.innerHTML = v;
      else el.setAttribute(k, v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid));
    return el;
  };

  const ASSETS = window.ASSETS || {};
  const CATS = window.CATEGORIES, PROJECTS = window.PROJECTS, SITE = window.SITE, COLLAB = window.COLLAB;
  let lang = localStorage.getItem("lang") || ((navigator.language || "de").startsWith("de") ? "de" : "en");

  const UI = {
    de: {
      hint: "Ziehen zum Bewegen · ⌘/Strg + Scrollen zum Zoomen · Esc zurück",
      hintTouch: "Wischen zum Bewegen · zwei Finger zum Zoomen",
      overview: "Übersicht", index: "Index", about: "Über mich", contact: "Kontakt",
      projects: n => n === 1 ? "1 Projekt" : `${n} Projekte`,
      images: n => n === 1 ? "1 Bild" : `${n} Bilder`,
      overviewCard: "Überblick",
      onRequest: "Volltext auf Anfrage", request: "Vollzugriff anfragen",
      pagePreview: "Seitenvorschau", animation: "Animation", role: "Rolle", page: "Seite", open: "öffnen",
      placeholder: "Platzhalter · Material folgt", linkMissing: "Link folgt",
      app: "Anwendung", back: "Zurück", team: "Team", place: "Ort", format: "Format", year: "Jahr",
      stations: "Stationen", languages: "Sprachen",
      contactTitle: "Kontakt",
      contactText: "Fragen, Projekte, Vollzugriff auf Arbeiten – schreib mir.",
      imprint: "Impressum", privacy: "Datenschutz",
      requestSubject: t => `Anfrage Vollzugriff: ${t}`
    },
    en: {
      hint: "Drag to move · ⌘/Ctrl + scroll to zoom · Esc to go back",
      hintTouch: "Swipe to move · pinch to zoom",
      overview: "Overview", index: "Index", about: "About", contact: "Contact",
      projects: n => n === 1 ? "1 project" : `${n} projects`,
      images: n => n === 1 ? "1 image" : `${n} images`,
      overviewCard: "Overview",
      onRequest: "Full text on request", request: "Request full access",
      pagePreview: "Page preview", animation: "Animation", role: "Role", page: "Page", open: "open",
      placeholder: "Placeholder · material to follow", linkMissing: "Link to follow",
      app: "Application", back: "Back", team: "Team", place: "Place", format: "Format", year: "Year",
      stations: "Stations", languages: "Languages",
      contactTitle: "Contact",
      contactText: "Questions, projects, full access to my work – get in touch.",
      imprint: "Legal notice", privacy: "Privacy",
      requestSubject: t => `Request for full access: ${t}`
    }
  };
  const t = k => UI[lang][k];
  const L = v => (v && typeof v === "object" && !Array.isArray(v) ? (v[lang] ?? v.de) : v);
  const cat = id => CATS.find(c => c.id === id);
  const projectsOf = id => PROJECTS.filter(p => p.cat === id);
  const imgs = p => ASSETS[p.id] || [];
  const mailto = subj => `mailto:${SITE.contact.mail}?subject=${encodeURIComponent(subj)}`;

  // ── Canvas ─────────────────────────────────────────────────────
  const viewport = $("#viewport"), world = $("#world");
  const view = { s: 0.3, x: 0, y: 0 };
  let anim = null, city = null;

  function apply() {
    world.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.s})`;
    const g = 40 * view.s, fine = g < 16 ? g * 5 : g;
    viewport.style.backgroundSize = `${fine}px ${fine}px, ${fine}px ${fine}px, ${g * 5}px ${g * 5}px, ${g * 5}px ${g * 5}px`;
    viewport.style.backgroundPosition = `${view.x}px ${view.y}px`;
    document.body.classList.toggle("zoomed-out", view.s < 0.42);
    city && city.setShown && city.setShown(view.s);
    drawNav();
  }

  function animateTo(target, dur = 750) {
    touched = true;
    cancelAnimationFrame(anim);
    const from = { ...view }, t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      // Zoom logarithmisch interpolieren
      const s = Math.exp(Math.log(from.s) + (Math.log(target.s) - Math.log(from.s)) * e);
      // Bildschirmmitte zeigt Weltpunkt c
      const cf = { x: (innerWidth / 2 - from.x) / from.s, y: (innerHeight / 2 - from.y) / from.s };
      const ct = { x: (innerWidth / 2 - target.x) / target.s, y: (innerHeight / 2 - target.y) / target.s };
      const cx = cf.x + (ct.x - cf.x) * e, cy = cf.y + (ct.y - cf.y) * e;
      view.s = s; view.x = innerWidth / 2 - cx * s; view.y = innerHeight / 2 - cy * s;
      apply();
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }

  function fitRect(r, pad = 0.86) {
    const s = Math.min(innerWidth / r.w, (innerHeight - 90) / r.h) * pad;
    return { s, x: innerWidth / 2 - (r.x + r.w / 2) * s, y: innerHeight / 2 + 10 - (r.y + r.h / 2) * s };
  }
  function worldBounds() {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const el of world.children) {
      const x = el.offsetLeft - el.offsetWidth / 2, y = el.offsetTop - el.offsetHeight / 2;
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + el.offsetWidth); y1 = Math.max(y1, y + el.offsetHeight);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function elRect(el) { return { x: el.offsetLeft - el.offsetWidth / 2, y: el.offsetTop - el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight }; }
  const overview = (dur) => animateTo(fitRect(worldBounds(), 0.94), dur);
  const zoomToCluster = id => { const el = $(`.cluster[data-cat="${id}"]`); if (el) animateTo(fitRect(elRect(el), 0.8)); };

  function zoomAt(f, cx, cy) {
    touched = true;
    const s = Math.max(0.08, Math.min(2.5, view.s * f));
    const k = s / view.s;
    view.x = cx - (cx - view.x) * k; view.y = cy - (cy - view.y) * k; view.s = s;
    apply();
  }

  // Positionen: Cluster auf einer Ellipse um das Stadtmodell.
  // Start so versetzt, dass die ersten beiden symmetrisch oben stehen.
  const RX = 1800, RY = 1250;
  const angle = i => -Math.PI / 2 - Math.PI / CATS.length + i * (2 * Math.PI / CATS.length);

  function stackEl(p) {
    const im = imgs(p);
    const isThesis = p.type === "thesis";
    const cards = [];
    const n = Math.max(1, Math.min(3, im.length || (p.placeholders ? 2 : 1)));
    for (let i = n - 1; i >= 0; i--) {
      const a = im[i];
      const face = a
        ? h("img", { src: a.thumb, alt: "", loading: "lazy", draggable: "false" })
        : h("div", { class: "ph" }, h("span", { class: "chip" }, p.type === "app" ? (p.links?.[0]?.url ? new URL(p.links[0].url).hostname : t("app")) : "tba"));
      cards.push(h("div", { class: `card k${i}${isThesis ? " offset" : ""}` }, face));
    }
    const count = p.type === "app" ? (p.links?.[0]?.url ? new URL(p.links[0].url).hostname : t("linkMissing")) : (im.length ? t("images")(im.length) : t("placeholder"));
    return h("button", {
      class: `stack type-${p.type}`, "data-id": p.id,
      onmouseenter: () => city && city.fly(p),
      onfocus: () => city && city.fly(p),
      onmouseleave: () => city && city.fly(null),
      onclick: e => {
        if (moved) return;
        if (view.s < 0.42) { zoomToCluster(p.cat); return; }
        go(`#/p/${p.id}`);
      }
    },
      h("div", { class: "cards" }, cards),
      h("div", { class: "cap" },
        h("div", { class: "cap-t" }, p.title),
        h("div", { class: "cap-m mono" }, [p.year, L(p.format)].filter(Boolean).join(" · ")),
        h("div", { class: "cap-c mono" }, p.type === "thesis" ? t("onRequest") : count))
    );
  }

  function buildCanvas() {
    world.innerHTML = "";
    // Mitte: nur das Stadtmodell
    const cv = h("canvas", { class: "city-cv" });
    world.append(h("div", { class: "center", style: "left:0;top:0" }, cv,
      h("div", { class: "mono credit" }, (window.HH && window.HH.credit) || "")));
    CATS.forEach((c, i) => {
      const a = angle(i);
      const x = Math.cos(a) * RX, y = Math.sin(a) * RY;
      const ps = projectsOf(c.id);
      world.append(h("section", { class: `cluster${i < 2 ? " lead" : ""}`, "data-cat": c.id, style: `left:${x}px;top:${y}px` },
        h("header", { onclick: () => { if (!moved) zoomToCluster(c.id); } },
          h("div", { class: "mono idx" }, `0${i + 1} · ${t("projects")(ps.length)}`),
          h("h2", {}, L(c)),
          h("div", { class: "mono sub" }, (lang === "de" ? c.en : c.de).toUpperCase()),
          h("p", { class: "lede" }, L(c.lede))),
        h("div", { class: "stacks" }, ps.map(stackEl))));
    });
    city = new window.City(cv);
  }

  // Bewegen & Zoomen
  let drag = null, moved = false, touched = false;
  const pointers = new Map();
  viewport.addEventListener("pointerdown", e => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
    moved = false; cancelAnimationFrame(anim);
  });
  window.addEventListener("pointermove", e => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const other = [...pointers.entries()].find(([id]) => id !== e.pointerId)[1];
      const d0 = Math.hypot(prev.x - other.x, prev.y - other.y), d1 = Math.hypot(a.x - b.x, a.y - b.y);
      if (d0 > 0) zoomAt(d1 / d0, (a.x + b.x) / 2, (a.y + b.y) / 2);
      moved = true; return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) { moved = true; viewport.classList.add("dragging"); }
    if (moved) { touched = true; view.x = drag.vx + dx; view.y = drag.vy + dy; apply(); }
  });
  const up = e => {
    pointers.delete(e.pointerId);
    if (pointers.size === 0) { drag = null; viewport.classList.remove("dragging"); setTimeout(() => (moved = false), 0); }
  };
  window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  viewport.addEventListener("wheel", e => {
    e.preventDefault(); cancelAnimationFrame(anim);
    const mouseWheel = e.deltaMode === 1 || (e.deltaX === 0 && Math.abs(e.deltaY) >= 50 && Number.isInteger(e.deltaY));
    if (e.ctrlKey || e.metaKey || mouseWheel) zoomAt(Math.exp(-e.deltaY * (mouseWheel ? 0.0015 : 0.01)), e.clientX, e.clientY);
    else { view.x -= e.deltaX; view.y -= e.deltaY; apply(); }
  }, { passive: false });

  // Navigator (Minikarte)
  const nav = $("#nav-map");
  function drawNav() {
    if (!nav) return;
    const ctx = nav.getContext("2d"), W = nav.width, H = nav.height;
    const b = { x: -RX - 700, y: -RY - 520, w: 2 * RX + 1400, h: 2 * RY + 1040 };
    const k = Math.min(W / b.w, H / b.h);
    const ox = (W - b.w * k) / 2 - b.x * k, oy = (H - b.h * k) / 2 - b.y * k;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#d6d6d2";
    ctx.fillRect(ox - 650 * k, oy - 400 * k, 1300 * k, 800 * k);
    CATS.forEach((c, i) => {
      const a = angle(i);
      const x = ox + Math.cos(a) * RX * k, y = oy + Math.sin(a) * RY * k;
      const n = Math.max(1, projectsOf(c.id).length);
      ctx.fillStyle = "#bdbdb8";
      ctx.fillRect(x - n * 140 * k, y - 160 * k, n * 280 * k, 420 * k);
    });
    // sichtbarer Ausschnitt
    const vx = -view.x / view.s, vy = -view.y / view.s, vw = innerWidth / view.s, vh = innerHeight / view.s;
    ctx.strokeStyle = "#d9482b"; ctx.lineWidth = 1.5;
    ctx.strokeRect(ox + vx * k, oy + vy * k, vw * k, vh * k);
    nav._map = { k, ox, oy };
  }
  nav?.addEventListener("click", e => {
    const r = nav.getBoundingClientRect(), m = nav._map;
    const wx = ((e.clientX - r.left) * (nav.width / r.width) - m.ox) / m.k;
    const wy = ((e.clientY - r.top) * (nav.height / r.height) - m.oy) / m.k;
    const s = Math.max(view.s, 0.45);
    animateTo({ s, x: innerWidth / 2 - wx * s, y: innerHeight / 2 - wy * s });
  });

  // ── Ebene 2: Projekt ───────────────────────────────────────────
  const layer = $("#project"), gallery = $("#gallery"), crumbs = $("#crumbs");

  // Text: String oder Liste von Absätzen; [Text](URL) wird zum Link
  function richText(v) {
    const paras = Array.isArray(v) ? v : [v];
    return paras.map(par => {
      const p = h("p", { class: "text" });
      let last = 0;
      for (const m of par.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g)) {
        p.append(par.slice(last, m.index), h("a", { href: m[2], target: "_blank", rel: "noopener" }, m[1]));
        last = m.index + m[0].length;
      }
      p.append(par.slice(last));
      return p;
    });
  }

  function metaRow(k, v) { return v ? h("div", { class: "row" }, h("span", { class: "mono k" }, k), h("span", {}, v)) : null; }

  function overviewCard(p) {
    const c = cat(p.cat);
    const mini = h("canvas", { class: "mini-city" });
    const cta = [];
    if (p.type === "pdf" || p.type === "thesis") cta.push(h("a", { class: "btn", href: mailto(t("requestSubject")(p.title)) }, t("request"), " →"));
    (p.links || []).forEach(l => cta.push(l.url
      ? h("a", { class: "btn" + (p.type === "app" ? " solid" : ""), href: l.url, target: "_blank", rel: "noopener" }, L(l.label), " ↗")
      : h("span", { class: "btn ghost" }, L(l.label), " · ", t("linkMissing"))));
    const card = h("article", { class: "gcard overview" + (p.type === "about" ? " about" : "") },
      h("div", { class: "mono chipline" }, h("span", { class: "chip acc" }, t("overviewCard")), h("span", {}, (c ? L(c) : p.cat === "mitgewirkt" ? L(COLLAB.title) : t("about")).toUpperCase())),
      h("h2", {}, p.title),
      p.sub ? h("p", { class: "sub" }, L(p.sub)) : null,
      richText(L(p.text)),
      p.type === "about" ? h("p", { class: "mono based" }, "Based in Hamburg",
        h("span", {}, "·"), h("a", { href: SITE.contact.linkedin, target: "_blank", rel: "noopener" }, "LinkedIn ↗"),
        h("span", {}, "·"), h("a", { href: `mailto:${SITE.contact.mail}` }, SITE.contact.mail))
      : h("div", { class: "meta" },
        metaRow(t("year"), p.year), metaRow(t("place"), p.place), metaRow(t("format"), L(p.format)), metaRow(t("team"), p.team), metaRow(t("role"), L(p.role))),
      cta.length ? h("div", { class: "cta" }, cta) : null,
      p.type === "about" ? null : h("figure", { class: "mini" + (p.geo?.locator ? " world" : "") }, mini));
    // Orte im Ausland (Südamerika, Cluj): kleine Karte statt Hamburger Schwarzplan
    if (p.geo?.locator) requestAnimationFrame(() => window.Locator(mini, p.geo.far.map(id => window.FAR[id]), lang));
    else if (p.type !== "about") requestAnimationFrame(() => new window.City(mini, { static: true, project: p }));
    return card;
  }

  // Über mich: Foto mit Titel, der zur Quelle verlinkt
  function photoCard(p, a, i) {
    const ph = (p.photos || [])[i];
    return h("figure", { class: "gcard img photo" },
      h("button", { onclick: () => lightbox(p, i) }, h("img", { src: a.thumb, "data-full": a.src, alt: ph ? L(ph) : "", loading: "lazy" })),
      ph ? h("figcaption", {}, ph.url ? h("a", { href: ph.url, target: "_blank", rel: "noopener" }, L(ph), " ↗") : L(ph)) : null);
  }

  // Text erscheint, als würde er schnell getippt; Platz ist von Anfang an reserviert
  function typeIn(root) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = [];
    root.querySelectorAll("p.text").forEach(par => {
      const w = document.createTreeWalker(par, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) if (n.data.length) nodes.push(n);
    });
    const parts = nodes.map(n => {
      const rest = h("span", { class: "untyped" }, n.data);
      const full = n.data; n.data = ""; n.after(rest);
      return { n, rest, full };
    });
    const caret = h("span", { class: "caret" });
    const total = parts.reduce((a, x) => a + x.full.length, 0);
    const dur = Math.min(3200, total * 1.6), t0 = performance.now();
    let k = 0, done = 0;
    const step = now => {
      if (!root.isConnected) return;
      let n = Math.min(total, Math.round((now - t0) / dur * total));
      while (k < parts.length) {
        const x = parts[k], m = Math.min(x.full.length, n - done);
        x.n.data = x.full.slice(0, m); x.rest.textContent = x.full.slice(m);
        x.rest.before(caret);
        if (m < x.full.length) break;
        x.rest.remove(); done += x.full.length; k++;
      }
      if (k < parts.length) requestAnimationFrame(step);
      else setTimeout(() => caret.remove(), 900);
    };
    requestAnimationFrame(step);
  }

  function imageCard(p, a, i) {
    if (p.type === "about") return photoCard(p, a, i);
    const isPage = p.type === "pdf", cap = p.captions?.[i];
    const label = cap ? L(cap) : isPage ? `${i + 1} / ${imgs(p).length}` : p.title;
    return h("button", { class: "gcard img", style: `aspect-ratio:${a.w}/${a.h}`, onclick: () => lightbox(p, i) },
      h("img", { src: a.thumb, "data-full": a.src, alt: `${p.title} – ${label}`, loading: "lazy" }),
      p.type === "about" ? null : h("footer", {}, h("span", {}, label), h("span", { class: "mono" }, isPage ? t("pagePreview") : `${i + 1} / ${imgs(p).length}`)));
  }

  // Animation in Endlosschleife: animiertes Bild (WebP/GIF) oder stummes Video
  function animCard(p) {
    const label = `${p.title} – ${t("animation")}`;
    let el;
    if (/\.(webp|gif)$/i.test(p.anim)) el = h("img", { src: p.anim, alt: label, loading: "lazy" });
    else {
      el = h("video", { src: p.anim, autoplay: "", loop: "", playsinline: "", preload: "auto", "aria-label": label });
      el.muted = true;                     // erst stumm darf das Video von selbst starten
    }
    return h("figure", { class: "gcard img video" }, el,
      h("footer", {}, h("span", {}, t("animation")), h("span", { class: "mono" }, p.animCredit || "Loop")));
  }

  // Über mich: Block „Mitgewirkt“ mit kompakten Karten
  function collabBlock() {
    return h("section", { class: "collab" },
      h("div", { class: "collab-head" },
        h("h3", {}, L(COLLAB.title)), h("span", { class: "mono" }, L(COLLAB.sub))),
      h("p", {}, L(COLLAB.lede)),
      h("div", { class: "collab-grid" }, projectsOf("mitgewirkt").map(p => {
        const a = imgs(p)[0];
        return h("a", { class: "collab-card", href: `#/p/${p.id}` },
          a ? h("img", { src: a.thumb, alt: "", loading: "lazy" }) : h("div", { class: "ph" }),
          h("div", { class: "t" }, p.title),
          h("div", { class: "mono m" }, [L(p.sub), p.year].filter(x => x && !/^\[/.test(x)).join(" · ")));
      })));
  }

  function thesisCard(p) {
    const im = imgs(p);
    return h("div", { class: "gcard thesis-stack" },
      h("div", { class: "pages" }, im.slice(0, 3).reverse().map((a, i, arr) =>
        h("img", { src: a.src, alt: "", class: `pg p${arr.length - 1 - i}` }))),
      h("footer", {}, h("span", {}, p.title), h("span", { class: "mono" }, t("onRequest"))));
  }

  function linkCard(p, l) {
    const host = l.url ? new URL(l.url).hostname + new URL(l.url).pathname.replace(/\/$/, "") : t("linkMissing");
    const shot = imgs(p)[0];
    const inner = [
      h("div", { class: "browser mono" }, h("i"), h("i"), h("i"), h("span", {}, host)),
      shot ? h("img", { src: shot.src, alt: "" }) : h("div", { class: "ph big" }, h("span", { class: "chip" }, L(l.label))),
      h("footer", {}, h("span", {}, L(l.label), l.url ? " ↗" : ""), h("span", { class: "mono" }, t("app")))
    ];
    return l.url
      ? h("a", { class: "gcard link", href: l.url, target: "_blank", rel: "noopener" }, inner)
      : h("div", { class: "gcard link disabled" }, inner);
  }

  function placeholderCard(i) {
    return h("div", { class: "gcard placeholder", style: `aspect-ratio:${i % 2 ? "4/3" : "3/4"}` },
      h("div", { class: "ph" }, h("span", { class: "chip" }, t("placeholder"))));
  }

  function openProject(id) {
    const p = PROJECTS.find(x => x.id === id);
    if (!p) return closeProject();
    const c = cat(p.cat);
    crumbs.innerHTML = "";
    crumbs.append(...[
      h("a", { href: "#/", onclick: e => { e.preventDefault(); go("#/"); } }, t("overview")), h("span", {}, "/"),
      ...(c ? [h("a", { href: "#/", onclick: e => { e.preventDefault(); go("#/"); setTimeout(() => zoomToCluster(p.cat), 50); } }, L(c)), h("span", {}, "/")]
        : p.cat === "mitgewirkt" ? [h("a", { href: "#/p/about" }, t("about")), h("span", {}, "/")] : []),
      h("b", {}, p.type === "about" ? t("about") : p.title)]);
    gallery.innerHTML = "";
    gallery.append(overviewCard(p));
    const im = imgs(p);
    if (p.type === "thesis") gallery.append(thesisCard(p));
    else if (p.type === "app") {
      (p.links || []).forEach(l => gallery.append(linkCard(p, l)));
      im.slice(1).forEach((a, i) => gallery.append(imageCard(p, a, i + 1)));
    } else im.forEach((a, i) => {
      gallery.append(imageCard(p, a, i));
      if (i === 0 && p.anim) gallery.append(animCard(p));   // Animation direkt nach dem ersten Bild
    });
    for (let i = 0; i < (p.placeholders || 0); i++) gallery.append(placeholderCard(i));
    layer.hidden = false;
    if (p.type === "about") { gallery.append(collabBlock()); typeIn(gallery.firstChild); }
    document.body.classList.add("in-project");
    layer.scrollTop = 0;
    document.title = p.type === "about" ? `${t("about")} – ${SITE.name}` : `${p.title} – ${SITE.name}`;
    $("#back").focus({ preventScroll: true });
  }
  function closeProject() {
    layer.hidden = true;
    document.body.classList.remove("in-project");
    document.title = `${SITE.name} – Portfolio`;
  }

  // Lightbox
  const lb = $("#lightbox");
  let lbState = null;
  function lightbox(p, i) {
    const im = imgs(p);
    lbState = { p, i, im };
    lb.hidden = false; showLb();
  }
  function showLb() {
    const { p, i, im } = lbState;
    const a = im[i];
    $("#lb-img").src = a.src;
    const ph = p.type === "about" && (p.photos || [])[i];
    const cap = ph || p.captions?.[i];
    $("#lb-cap").textContent = (cap ? `${p.title} · ${L(cap)}` : p.title) + ` · ${i + 1}/${im.length}` + (p.type === "pdf" ? ` · ${t("pagePreview")} – ${t("onRequest")}` : "");
  }
  const lbMove = d => { if (!lbState) return; lbState.i = (lbState.i + d + lbState.im.length) % lbState.im.length; showLb(); };
  $("#lb-prev").onclick = () => lbMove(-1);
  $("#lb-next").onclick = () => lbMove(1);
  $("#lb-close").onclick = () => { lb.hidden = true; lbState = null; };
  lb.addEventListener("click", e => { if (e.target === lb) { lb.hidden = true; lbState = null; } });

  // Index (Liste aller Projekte)
  const idx = $("#index");
  function buildIndex() {
    const list = $("#index-list");
    list.innerHTML = "";
    CATS.forEach((c, i) => {
      list.append(h("section", {},
        h("h3", {}, h("span", { class: "mono" }, `0${i + 1}`), L(c)),
        h("ul", {}, projectsOf(c.id).map(p => h("li", {},
          h("a", { href: `#/p/${p.id}`, onclick: () => { idx.hidden = true; } },
            h("span", {}, p.title), h("span", { class: "mono" }, [p.year, p.place].filter(Boolean).join(" · "))))))));
    });
    list.append(h("section", {},
      h("h3", {}, h("span", { class: "mono" }, "+"), L(COLLAB.title)),
      h("ul", {}, projectsOf("mitgewirkt").map(p => h("li", {},
        h("a", { href: `#/p/${p.id}`, onclick: () => { idx.hidden = true; } },
          h("span", {}, p.title), h("span", { class: "mono" }, [p.year, p.place].filter(Boolean).join(" · "))))))));
  }

  // Kontakt
  function buildContact() {
    const el = $("#contact-body");
    el.innerHTML = "";
    el.append(
      h("p", {}, UI.de.contactText), h("p", { class: "en" }, UI.en.contactText),
      h("a", { class: "big", href: `mailto:${SITE.contact.mail}` }, SITE.contact.mail),
      h("div", { class: "mono links" },
        h("a", { href: SITE.contact.linkedin, target: "_blank", rel: "noopener" }, "LinkedIn ↗"),
        h("span", {}, SITE.contact.city)),
      h("div", { class: "mono legal" },
        h("a", { href: "#", onclick: e => e.preventDefault() }, `${UI.de.imprint} / ${UI.en.imprint}`),
        h("a", { href: "#", onclick: e => e.preventDefault() }, `${UI.de.privacy} / ${UI.en.privacy}`)));
  }

  // ── Routing, Sprache, Tasten ───────────────────────────────────
  function go(hash) { if (location.hash !== hash) location.hash = hash; else route(); }
  function route() {
    const m = location.hash.match(/^#\/p\/([\w-]+)/);
    if (m) openProject(m[1]); else closeProject();
  }
  window.addEventListener("hashchange", route);

  function setLang(l) {
    lang = l; localStorage.setItem("lang", l);
    document.documentElement.lang = l;
    document.querySelectorAll("[data-i18n]").forEach(el => (el.textContent = t(el.dataset.i18n)));
    $("#lang").textContent = l === "de" ? "EN" : "DE";
    $("#hint").textContent = matchMedia("(pointer: coarse)").matches ? t("hintTouch") : t("hint");
    const keep = { ...view };
    buildCanvas(); buildIndex(); buildContact();
    Object.assign(view, keep); apply();
    route();
  }
  $("#lang").onclick = () => setLang(lang === "de" ? "en" : "de");
  $("#btn-overview").onclick = () => { go("#/"); overview(); };
  $("#btn-index").onclick = () => { idx.hidden = false; };
  $("#index-close").onclick = () => { idx.hidden = true; };
  $("#btn-about").onclick = () => go("#/p/about");
  $("#btn-contact").onclick = () => { $("#contact").hidden = !$("#contact").hidden; };
  $("#contact-close").onclick = () => { $("#contact").hidden = true; };
  $("#back").onclick = () => { go("#/"); };
  $("#zoom-in").onclick = () => zoomAt(1.4, innerWidth / 2, innerHeight / 2);
  $("#zoom-out").onclick = () => zoomAt(1 / 1.4, innerWidth / 2, innerHeight / 2);

  window.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (!lb.hidden) { lb.hidden = true; lbState = null; }
      else if (!$("#contact").hidden) $("#contact").hidden = true;
      else if (!idx.hidden) idx.hidden = true;
      else if (!layer.hidden) go("#/");
      else overview();
    }
    if (!lb.hidden && e.key === "ArrowRight") lbMove(1);
    if (!lb.hidden && e.key === "ArrowLeft") lbMove(-1);
  });
  window.addEventListener("resize", () => {
    city && city.resize();
    if (!touched) Object.assign(view, fitRect(worldBounds(), 0.94));
    apply();
  });

  setLang(lang);
  requestAnimationFrame(() => {
    const r = worldBounds();
    Object.assign(view, fitRect(r, 0.94)); apply();
  });
})();
