/* GROW-RECHNER – grafischer Stammbaum (SVG)
   Pflanze links, Vorfahren nach rechts aufgefächert, eine Spalte pro Generation.
   Genutzt im Grow-Tagebuch und auf den Sortenseiten (sorte-*.html / en/strain-*.html).
   API: Stammbaum.zeichnen(el, wurzelId, info, { liste, titel })
        info(id) → { name, sub, farbe, eltern: [[id, rolle], …], attrs: {…} | href }
   Auto-Start: <div data-stammbaum-sorte="gelato"> nutzt window.SORTEN (sorten-daten.js). */
(function () {
  "use strict";
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const FARBEN = { landrasse: "#9a7b45", sorte: "#3f8a5f", pheno: "#c49a1c", mutter: "#14897f", kreuzung: "#9457b0", zw: "#8d9b92" };
  const ROLLEN = { "♀": "#cf5f93", "♂": "#3f7fc4", "♀×♂": "#9457b0" };
  const W = 172, H = 50, GX = 54, GY = 12, KOPF = 34, RAND = 14;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const kuerzen = (s, n) => { if (s.length > n) s = s.replace(/\s*\([^)]*\)$/, ""); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
  const generation = n => n === 0 ? t("Pflanze", "Plant") : n === 1 ? t("Eltern", "Parents") : n === 2 ? t("Großeltern", "Grandparents")
    : n === 3 ? t("Urgroßeltern", "Great-grandparents") : n === 4 ? t("Ururgroßeltern", "2× great-grandparents") : t(`${n}. Generation`, `${n - 2}× great-grandparents`);

  function anordnen(wurzel, info) {
    const schon = new Set(), knoten = [], linien = [];
    let platz = 0;
    (function gehe(id, tiefe, pfad, rolle) {
      const x = info(id);
      if (!x) return null;
      const doppelt = schon.has(id) || pfad.has(id);
      schon.add(id);
      const n = { id, x, tiefe, doppelt, rolle };
      knoten.push(n);
      const el = doppelt || tiefe > 12 ? [] : x.eltern;
      const p2 = new Set(pfad).add(id);
      const kinder = el.map(([e, r]) => gehe(e, tiefe + 1, p2, r)).filter(Boolean);
      if (kinder.length) { n.y = (kinder[0].y + kinder[kinder.length - 1].y) / 2; kinder.forEach(k => linien.push([n, k])); }
      else n.y = platz++;
      return n;
    })(wurzel, 0, new Set(), "");
    const tiefe = Math.max(...knoten.map(n => n.tiefe));
    return { knoten, linien, tiefe, zeilen: Math.max(platz, 1) };
  }

  function farben() {
    const cs = getComputedStyle(document.documentElement);
    const v = (n, d) => (cs.getPropertyValue(n) || "").trim() || d;
    return { card: v("--card", "#fff"), text: v("--text", "#1c2a1e"), muted: v("--muted", "#5c6b5f"), border: v("--border", "#d9e0d6"), accent: v("--accent", "#2f5e3b"), bg: v("--bg", "#f3efe6") };
  }

  function svg(wurzel, info, opt = {}) {
    const L = anordnen(wurzel, info), F = farben();
    const px = n => RAND + n.tiefe * (W + GX), py = n => RAND + KOPF + n.y * (H + GY);
    const breite = RAND * 2 + (L.tiefe + 1) * W + L.tiefe * GX;
    const hoehe = RAND * 2 + KOPF + L.zeilen * (H + GY) - GY + (opt.fuss ? 30 : 0);
    const font = `font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"`;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" class="sbv" viewBox="0 0 ${breite} ${hoehe}" width="${breite}" height="${hoehe}" ${font} role="img" aria-label="${esc(t("Stammbaum von ", "Family tree of ") + info(wurzel).name)}">`;
    if (opt.hintergrund) s += `<rect width="100%" height="100%" fill="${F.bg}"/>`;
    for (let g = 0; g <= L.tiefe; g++)
      s += `<text x="${RAND + g * (W + GX) + 4}" y="${RAND + 14}" font-size="11" font-weight="700" letter-spacing=".06em" fill="${F.muted}">${esc(generation(g).toUpperCase())}</text>`;
    // Verbindungen
    L.linien.forEach(([a, b]) => {
      const x1 = px(a) + W, y1 = py(a) + H / 2, x2 = px(b), y2 = py(b) + H / 2, m = (x1 + x2) / 2;
      const f = FARBEN[b.x.farbe] || F.border;
      s += `<path class="sbv-linie" style="--v:${b.tiefe}" d="M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2 - 2} ${y2}" fill="none" stroke="${f}" stroke-opacity=".55" stroke-width="2.2" pathLength="1"/>`;
      if (b.rolle && ROLLEN[b.rolle]) {
        const bx = x2 - 15;
        s += `<g class="sbv-rolle" style="--v:${b.tiefe}"><circle cx="${bx}" cy="${y2}" r="${b.rolle.length > 1 ? 13 : 9}" fill="${ROLLEN[b.rolle]}"/><text x="${bx}" y="${y2 + 4}" font-size="${b.rolle.length > 1 ? 9.5 : 12}" font-weight="700" text-anchor="middle" fill="#fff">${b.rolle}</text></g>`;
      }
    });
    // Knoten
    L.knoten.forEach(n => {
      const x = px(n), y = py(n), wurzelK = n.tiefe === 0, f = FARBEN[n.x.farbe] || F.border;
      const fuell = wurzelK ? F.accent : F.card, schrift = wurzelK ? F.bg : F.text, klein = wurzelK ? F.bg : F.muted;
      const sub = n.doppelt ? t("siehe oben", "see above") + (n.x.sub ? " · " + n.x.sub.split(" · ")[0] : "") : n.x.sub || "";
      const attrs = n.x.attrs ? Object.entries(n.x.attrs).map(([k, v]) => ` ${k}="${esc(v)}"`).join("") : "";
      let k = `<g class="sbv-knoten${n.doppelt ? " sbv-doppelt" : ""}" style="--v:${n.tiefe}"${attrs}><title>${esc(n.x.name)}${n.x.sub ? " – " + esc(n.x.sub) : ""}</title>`
        + `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="11" fill="${fuell}" stroke="${wurzelK ? F.accent : f}" stroke-width="${wurzelK ? 2 : 1.6}"${n.doppelt ? ` stroke-dasharray="5 4" fill-opacity=".6"` : ""}/>`
        + (wurzelK ? "" : `<rect x="${x + 6}" y="${y + 9}" width="4" height="${H - 18}" rx="2" fill="${f}"/>`)
        + `<text x="${x + 17}" y="${y + 21}" font-size="13.5" font-weight="700" fill="${schrift}">${esc(kuerzen(n.x.name, 21))}</text>`
        + `<text x="${x + 17}" y="${y + 37}" font-size="10.5" fill="${klein}"${wurzelK ? ' fill-opacity=".85"' : ""}>${esc(kuerzen(sub, 29))}</text></g>`;
      if (n.x.href && !wurzelK) k = `<a href="${esc(n.x.href)}">${k}</a>`;
      s += k;
    });
    if (opt.titel) s += `<text x="${RAND + 4}" y="${hoehe - RAND}" font-size="13" font-weight="700" fill="${F.text}">${esc(opt.titel)}</text>`;
    if (opt.fuss) s += `<text x="${breite - RAND}" y="${hoehe - RAND}" font-size="12" font-weight="700" text-anchor="end" fill="${F.accent}">${esc(opt.fuss)}</text>`;
    return s + "</svg>";
  }

  function legende() {
    const e = [["landrasse", t("Landrasse", "Landrace")], ["sorte", t("Sorte", "Strain")], ["pheno", t("Pheno", "Pheno")], ["mutter", t("Mutterpflanze", "Mother")], ["kreuzung", t("Kreuzung", "Cross")]];
    return e.map(([k, n]) => `<span><i style="background:${FARBEN[k]}"></i>${n}</span>`).join("")
      + `<span><b style="background:${ROLLEN["♀"]}">♀</b>${t("Mutter", "Mother")}</span><span><b style="background:${ROLLEN["♂"]}">♂</b>${t("Vater", "Father")}</span>`;
  }

  let ansicht = "baum";
  try { ansicht = localStorage.getItem("grow-rechner:baumansicht") || "baum"; } catch (e) {}

  function bildSpeichern(wurzel, info, knopf) {
    const name = info(wurzel).name;
    const s = svg(wurzel, info, { hintergrund: true, fuss: "grow-rechner.com", titel: t("Stammbaum: ", "Family tree: ") + name });
    const img = new Image(), url = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" }));
    img.onload = () => {
      const c = document.createElement("canvas"), z = 2;
      c.width = img.width * z; c.height = img.height * z;
      const g = c.getContext("2d"); g.scale(z, z); g.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      c.toBlob(async b => {
        const datei = new File([b], `stammbaum-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [datei] })) { try { await navigator.share({ files: [datei], title: t("Stammbaum ", "Family tree ") + name }); return; } catch (e) { if (e.name === "AbortError") return; } }
        const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = datei.name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        if (knopf) { const alt = knopf.textContent; knopf.textContent = t("✓ Gespeichert", "✓ Saved"); setTimeout(() => (knopf.textContent = alt), 2000); }
      }, "image/png");
    };
    img.src = url;
  }

  function zeichnen(el, wurzel, info, opt = {}) {
    if (!info(wurzel)) { el.innerHTML = ""; return; }
    const liste = opt.liste || "";
    el.innerHTML = `<div class="sbv-leiste"><div class="sbv-umschalter" role="group" aria-label="${t("Ansicht", "View")}">`
      + `<button type="button" data-ansicht="baum" aria-pressed="${ansicht === "baum"}">${t("Baum", "Tree")}</button>`
      + (liste ? `<button type="button" data-ansicht="liste" aria-pressed="${ansicht === "liste"}">${t("Liste", "List")}</button>` : "")
      + `</div><span class="sbv-zoom"><button type="button" data-zoom="-1" aria-label="${t("Verkleinern", "Zoom out")}">−</button><button type="button" data-zoom="1" aria-label="${t("Vergrößern", "Zoom in")}">+</button></span><button type="button" class="sbv-bild">${t("📷 Als Bild speichern", "📷 Save as image")}</button></div>`
      + `<div class="sbv-flaeche"${ansicht === "liste" && liste ? " hidden" : ""}>${svg(wurzel, info)}</div>`
      + (liste ? `<div class="sbv-liste"${ansicht === "liste" ? "" : " hidden"}>${liste}</div>` : "")
      + `<div class="sbv-legende">${legende()}</div>`;
    el.querySelectorAll("[data-ansicht]").forEach(b => b.addEventListener("click", ev => {
      ev.stopPropagation();
      ansicht = b.dataset.ansicht;
      try { localStorage.setItem("grow-rechner:baumansicht", ansicht); } catch (e) {}
      el.querySelectorAll("[data-ansicht]").forEach(x => x.setAttribute("aria-pressed", x === b));
      el.querySelector(".sbv-flaeche").hidden = ansicht !== "baum";
      const l = el.querySelector(".sbv-liste"); if (l) l.hidden = ansicht !== "liste";
    }));
    const fl = el.querySelector(".sbv-flaeche"), sv = fl.querySelector("svg");
    const W0 = +sv.getAttribute("width"), H0 = +sv.getAttribute("height");
    let zoom = Math.min(1, Math.max(.7, (fl.clientWidth || 340) / W0));
    const setzen = (z, mitte) => {
      const cx = fl.scrollLeft + fl.clientWidth / 2, cy = fl.scrollTop + fl.clientHeight / 2, alt = zoom;
      zoom = Math.min(1.6, Math.max(.4, z));
      sv.setAttribute("width", Math.round(W0 * zoom)); sv.setAttribute("height", Math.round(H0 * zoom));
      if (mitte) { fl.scrollLeft = cx * zoom / alt - fl.clientWidth / 2; fl.scrollTop = cy * zoom / alt - fl.clientHeight / 2; }
    };
    setzen(zoom);
    // Start: Pflanze (Wurzel) sichtbar
    const w = sv.querySelector(".sbv-knoten rect");
    if (w) fl.scrollTop = Math.max(0, (+w.getAttribute("y") + H / 2) * zoom - fl.clientHeight / 2);
    el.querySelectorAll("[data-zoom]").forEach(b => b.addEventListener("click", ev => { ev.stopPropagation(); setzen(zoom * (b.dataset.zoom > 0 ? 1.25 : .8), true); }));
    el.querySelector(".sbv-bild").addEventListener("click", ev => { ev.stopPropagation(); bildSpeichern(wurzel, info, ev.currentTarget); });
  }

  // Info-Funktion für Lexikon-Sorten (window.SORTEN)
  function lexInfo(linkFn) {
    const S = window.SORTEN || {};
    const ART = { L: t("Landrasse", "Landrace"), S: t("Sorte", "Strain"), P: t("Pheno / Schnitt", "Pheno / cut"), Z: t("Zwischenkreuzung", "Intermediate cross") };
    const FARBE = { L: "landrasse", S: "sorte", P: "pheno", Z: "zw" };
    return id => {
      const x = S[id]; if (!x) return null;
      const [n, k, m, v, , z] = x;
      const el = m && m === v ? [[m, "♀×♂"]] : m && v ? [[m, "♀"], [v, "♂"]] : m ? [[m, ""]] : v ? [[v, ""]] : [];
      return { name: n, sub: ART[k] + (z && k !== "Z" ? " · " + z : ""), farbe: FARBE[k], eltern: el, href: linkFn && k !== "Z" ? linkFn(id) : null };
    };
  }

  window.Stammbaum = { zeichnen, svg, lexInfo, FARBEN };

  document.querySelectorAll("[data-stammbaum-sorte]").forEach(el => {
    if (!window.SORTEN) return;
    zeichnen(el, el.dataset.stammbaumSorte, lexInfo(id => (EN ? "strain-" : "sorte-") + id + ".html"), { liste: el.innerHTML });
  });
})();
