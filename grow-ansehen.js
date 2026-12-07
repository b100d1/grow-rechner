/* GROW-RECHNER – geteilten Grow ansehen (grow-ansehen.html / en/shared-grow.html)
   Liest den Grow aus dem Link (#g=…), nichts wird gespeichert oder an einen Server geschickt. */
(async function () {
  "use strict";
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const sicher = s => String(s ?? "").replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const zahl = (w, s = 1) => w == null ? "–" : Number(w).toLocaleString(EN ? "en-US" : "de-DE", { maximumFractionDigits: s });
  const MESS = [[1, t("Temperatur", "Temperature"), "°C", 1, "temp"], [2, t("Luftfeuchte", "Humidity"), "%", 0, "rf"], [3, "VPD", "kPa", 2, "vpd"], [4, "EC", "mS/cm", 2, "ec"], [5, "pH", "", 1, "ph"], [6, "PPFD", "µmol", 0, "ppfd"], [7, t("Wasser", "Water"), "l", 1, "wasser"]];
  const ARTEN = { sorte: t("Sorte / Samen", "Strain / seeds"), pheno: t("Ausgewählter Pheno", "Selected pheno"), mutter: t("Mutterpflanze", "Mother plant"), kreuzung: t("Eigene Kreuzung", "Own cross") };
  const MEDIEN = { erde: t("Erde", "Soil"), coco: "Coco", hydro: "Hydro / DWC", living: "Living Soil" };

  let d;
  try {
    const code = (location.hash.match(/[#&]g=([^&]+)/) || [])[1];
    if (!code) throw new Error("leer");
    d = await GrowTeilen.entpacken(code);
  } catch (e) {
    $("fehler").hidden = false; $("inhalt").hidden = true; return;
  }
  const datumVon = tag => { const x = new Date(d.s); x.setDate(x.getDate() + tag); return x; };
  const kurz = dt => dt.toLocaleDateString(EN ? "en-GB" : "de-DE", { day: "numeric", month: "short" });
  const phase = tag => d.b != null && tag >= d.b ? "bluete" : "veg";
  const letzter = d.e[d.e.length - 1];
  const tag = letzter ? letzter[0] : 0;

  // Kopf
  document.title = `${d.n} | ${t("Geteilter Grow", "Shared grow")}`;
  $("titel").textContent = d.n;
  $("unter").textContent = [d.g, MEDIEN[d.m], t(`Start ${kurz(datumVon(0))}`, `started ${kurz(datumVon(0))}`)].filter(Boolean).join(" · ");
  $("stand").textContent = letzter ? t(`Tag ${tag + 1} · ${phase(tag) === "bluete" ? `Blüte, Tag ${tag - d.b + 1}` : "Wachstum"} · letzter Eintrag ${kurz(datumVon(tag))}`,
    `Day ${tag + 1} · ${phase(tag) === "bluete" ? `flower, day ${tag - d.b + 1}` : "veg"} · last entry ${kurz(datumVon(tag))}`) : "";
  if (d.no) { $("notiz").textContent = d.no; $("notiz").hidden = false; }

  // Letzte Werte
  const werte = letzter ? MESS.filter(m => letzter[m[0]] != null) : [];
  $("werte").innerHTML = werte.map(m => `<div class="kennzahl"><b>${zahl(letzter[m[0]], m[3])}${m[2] ? ` <small>${m[2]}</small>` : ""}</b><small>${m[1]}</small></div>`).join("")
    || `<p class="ideal">${t("Noch keine Messwerte.", "No measurements yet.")}</p>`;

  // Verlauf
  const vorhanden = MESS.filter(m => d.e.some(e => e[m[0]] != null));
  let aktiv = (vorhanden.find(m => m[4] === "vpd") || vorhanden[0] || [])[0];
  function kurve() {
    const m = MESS.find(x => x[0] === aktiv); if (!m) { $("verlaufKarte").hidden = true; return; }
    document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("aktiv", +b.dataset.k === aktiv));
    const p = d.e.filter(e => e[m[0]] != null).map(e => ({ x: e[0], y: e[m[0]] }));
    const ziel = ph => d.z && d.z[ph] && d.z[ph][m[4]] && d.z[ph][m[4]][0] != null && d.z[ph][m[4]][1] != null ? d.z[ph][m[4]] : null;
    const zv = ziel("veg"), zb = ziel("bluete");
    const ys = [...p.map(q => q.y), ...(zv || []), ...(zb || [])];
    let a = Math.min(...ys), b = Math.max(...ys); if (a === b) { a -= 1; b += 1; }
    const pad = (b - a) * 0.12; a -= pad; b += pad;
    const xmin = Math.min(0, ...p.map(q => q.x)), xmax = Math.max(7, ...p.map(q => q.x));
    const B = 420, H = 240, L = 40, R = 10, O = 14, U = 28;
    const X = v => L + (v - xmin) / (xmax - xmin || 1) * (B - L - R), Y = v => O + (1 - (v - a) / (b - a)) * (H - O - U);
    const bs = d.b != null ? d.b : xmax + 1;
    let s = "";
    if (zv) s += `<rect x="${X(Math.max(xmin, 0))}" y="${Y(zv[1])}" width="${Math.max(0, X(Math.min(bs, xmax)) - X(Math.max(xmin, 0)))}" height="${Y(zv[0]) - Y(zv[1])}" class="tb-band"/>`;
    if (zb && d.b != null) s += `<rect x="${X(bs)}" y="${Y(zb[1])}" width="${Math.max(0, X(xmax) - X(bs))}" height="${Y(zb[0]) - Y(zb[1])}" class="tb-band"/>`;
    if (d.b != null && d.b <= xmax) s += `<line x1="${X(bs)}" x2="${X(bs)}" y1="${O}" y2="${H - U}" class="tb-blueteline"/><text x="${X(bs) + 4}" y="${O + 10}" class="tb-achse">${t("Blüte", "Flower")}</text>`;
    for (let i = 0; i <= 4; i++) { const v = a + (b - a) * i / 4; s += `<line x1="${L}" x2="${B - R}" y1="${Y(v)}" y2="${Y(v)}" class="tb-gitter"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" class="tb-achse">${zahl(v, m[3])}</text>`; }
    const schritt = xmax - xmin > 120 ? 28 : xmax - xmin > 50 ? 14 : 7;
    for (let v = Math.ceil(xmin / schritt) * schritt; v <= xmax; v += schritt) s += `<text x="${X(v)}" y="${H - 10}" text-anchor="middle" class="tb-achse">${t("Tag", "Day")} ${v + 1}</text>`;
    s += `<polyline points="${p.map(q => `${X(q.x).toFixed(1)},${Y(q.y).toFixed(1)}`).join(" ")}" class="tb-linie1"/>` + p.map(q => `<circle cx="${X(q.x).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="3.5" class="tb-linie1-punkt"><title>${kurz(datumVon(q.x))}: ${zahl(q.y, m[3])} ${m[2]}</title></circle>`).join("");
    $("kurve").innerHTML = `<svg viewBox="0 0 ${B} ${H}" role="img" aria-label="${sicher(m[1])}">${s}</svg>${zv || zb ? `<p class="tb-legende"><span class="tb-lb"></span>${t("Zielbereich des Growers", "grower's target range")}</p>` : ""}`;
  }
  if (vorhanden.length) {
    $("tabs").innerHTML = vorhanden.map(m => `<button type="button" data-k="${m[0]}">${m[1]}</button>`).join("");
    $("tabs").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) { aktiv = +b.dataset.k; kurve(); } });
    kurve();
  } else $("verlaufKarte").hidden = true;

  // Einträge
  $("anzahl").textContent = d.e.length;
  $("liste").innerHTML = d.e.slice().reverse().map(e => {
    const w = MESS.filter(m => e[m[0]] != null).map(m => `<span class="tb-wert"><small>${m[1]}</small>${zahl(e[m[0]], m[3])}${m[2] ? " " + m[2] : ""}</span>`).join("");
    return `<div class="tb-eintrag"><div class="tb-kopf"><b>${kurz(datumVon(e[0]))}</b><span>${t("Tag", "Day")} ${e[0] + 1} · ${phase(e[0]) === "bluete" ? t("Blüte", "Flower") : t("Wachstum", "Veg")}</span></div>
      ${w ? `<div class="tb-werte">${w}</div>` : ""}${e[8] ? `<p class="tb-notiz">${sicher(e[8])}</p>` : ""}</div>`;
  }).join("") || `<p class="ideal">${t("Keine Einträge.", "No entries.")}</p>`;

  // Stammbaum
  if (d.a && d.a.length > 1 && window.Stammbaum) {
    const info = id => {
      const x = d.a[+id]; if (!x) return null;
      const [n, art, m, v, gen, herkunft] = x;
      const land = /^(Landrasse|Landrace)/.test(herkunft || "");
      const el = m >= 0 && m === v ? [[String(m), "♀×♂"]] : m >= 0 && v >= 0 ? [[String(m), "♀"], [String(v), "♂"]] : m >= 0 ? [[String(m), ""]] : v >= 0 ? [[String(v), ""]] : [];
      return { name: n, sub: [ARTEN[art] || "", gen, land ? "" : herkunft].filter(Boolean).join(" · "), farbe: land ? "landrasse" : art, eltern: el };
    };
    Stammbaum.zeichnen($("stammbaum"), "0", info);
    $("stammKarte").hidden = false;
  }
})();
