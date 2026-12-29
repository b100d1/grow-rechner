// ============================================================
// GROW-RECHNER – Grow-Tagebuch 2.0 (DE + EN)
// ============================================================
// Mehrere Grows, Zielwerte pro Genetik, Einträge mit Klima/EC/pH/PPFD und Foto,
// Verlaufskurven mit Zielband, Vergleich zweier Runs, Sicherung als Datei.
// Alles bleibt im Browser: Daten in localStorage, Fotos (verkleinert) in IndexedDB.
// Alte Einträge aus "Mein Grow" (grow-rechner:tagebuch) werden einmalig übernommen.
// ============================================================
(function () {
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const sicher = s => String(s ?? "").replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const zahl = (w, s = 1) => w == null || w === "" || isNaN(w) ? "" : Number(w).toLocaleString(EN ? "en-US" : "de-DE", { minimumFractionDigits: 0, maximumFractionDigits: s });
  const num = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isNaN(n) ? null : n; };
  const heuteISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const datum = iso => { const [j, m, d] = iso.split("-").map(Number); return new Date(j, m - 1, d); };
  const tageSeit = (start, iso) => Math.round((datum(iso) - datum(start)) / 86400000);
  const kurz = iso => datum(iso).toLocaleDateString(EN ? "en-GB" : "de-DE", { day: "numeric", month: "short" });
  const svp = tc => 0.6108 * Math.exp((17.27 * tc) / (tc + 237.3));
  const vpdBerechnen = (temp, rf, versatz) => temp == null || rf == null ? null : Math.max(0, svp(temp - (versatz ?? 2)) - svp(temp) * rf / 100);

  // ---------- Speicher ----------
  // Demo (tagebuch.html?demo, battle-demo.js): eigener Speicher, echte Daten bleiben unberührt
  const DEMO = !EN && /[?&]demo\b/.test(location.search);
  const KEY = DEMO ? "gr-demo:tagebuch2" : "grow-rechner:tagebuch2", ALT = "grow-rechner:tagebuch", AKTIV = DEMO ? "gr-demo:tagebuch2-aktiv" : "grow-rechner:tagebuch2-aktiv";
  let D;
  function laden() {
    try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; }
    if (!D || !Array.isArray(D.grows)) D = { v: 1, grows: [], eintraege: [], ziele: {} };
    D.ziele = D.ziele || {};
    D.eintraege = Array.isArray(D.eintraege) ? D.eintraege : [];
    D.grows.forEach(g => { g.genetik = String(g.genetik || ""); g.name = String(g.name || "Grow"); g.start = g.start || heuteISO(); });   // robust gegen unvollständige Daten
    D.genetiken = Array.isArray(D.genetiken) ? D.genetiken : [];
    // Einmalige Übernahme aus dem alten Tagebuch
    if (!D.grows.length && !DEMO) {
      let alt = [];
      try { alt = JSON.parse(localStorage.getItem(ALT) || "[]"); } catch (e) {}
      if (alt.length) {
        const g = neuerGrow(t("Mein Grow (übernommen)", "My grow (imported)"));
        g.start = alt.map(e => e.datum).sort()[0];
        D.grows.push(g);
        alt.forEach(e => D.eintraege.push({ id: String(e.id), grow: g.id, datum: e.datum, wasser: num(e.wasser), ec: num(e.ec), ph: num(e.ph), notiz: e.text || "" }));
        speichern();
      }
    }
  }
  function speichern() {
    try { localStorage.setItem(KEY, JSON.stringify(D)); return true; }
    catch (e) { alert(t("Speichern nicht möglich. Ist der Browser-Speicher gesperrt oder voll?", "Could not save. Is browser storage blocked or full?")); return false; }
  }
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function neuerGrow(name) {
    return { id: id(), name: name || t("Neuer Grow", "New grow"), genetik: "", medium: "erde", start: heuteISO(), bluete: null, notiz: "" };
  }

  // ---------- Fotos in IndexedDB ----------
  let dbVersprechen = null;
  function db() {
    if (dbVersprechen) return dbVersprechen;
    dbVersprechen = new Promise((ok, fehler) => {
      if (!window.indexedDB) return fehler(new Error("kein IndexedDB"));
      const r = indexedDB.open(DEMO ? "grow-rechner-demo-fotos" : "grow-rechner-fotos", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("fotos");
      r.onsuccess = () => ok(r.result);
      r.onerror = () => fehler(r.error);
    });
    return dbVersprechen;
  }
  async function fotoSpeichern(key, blob) {
    const d = await db();
    return new Promise((ok, f) => { const tx = d.transaction("fotos", "readwrite"); tx.objectStore("fotos").put(blob, key); tx.oncomplete = ok; tx.onerror = () => f(tx.error); });
  }
  async function fotoLaden(key) {
    const d = await db();
    return new Promise(ok => { const r = d.transaction("fotos").objectStore("fotos").get(key); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); });
  }
  async function fotoLoeschen(key) {
    try { const d = await db(); d.transaction("fotos", "readwrite").objectStore("fotos").delete(key); } catch (e) {}
  }
  function verkleinern(datei) {
    return new Promise((ok, f) => {
      const img = new Image();
      img.onload = () => {
        const max = 1200, s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(b => b ? ok(b) : f(new Error("Bild")), "image/jpeg", 0.8);
        URL.revokeObjectURL(img.src);
      };
      img.onerror = f;
      img.src = URL.createObjectURL(datei);
    });
  }

  // ---------- Hilfen ----------
  let aktiv = null;
  const grow = () => D.grows.find(g => g.id === aktiv) || null;
  const eintraegeVon = gid => D.eintraege.filter(e => e.grow === gid).sort((a, b) => a.datum.localeCompare(b.datum) || a.id.localeCompare(b.id));
  const phaseVon = (g, iso) => g.bluete != null && tageSeit(g.start, iso) >= g.bluete ? "bluete" : "veg";
  const MESS = [
    { k: "temp", name: t("Temperatur", "Temperature"), e: "°C", s: 1 },
    { k: "rf", name: t("Luftfeuchte", "Humidity"), e: "%", s: 0 },
    { k: "vpd", name: "VPD", e: "kPa", s: 2 },
    { k: "ec", name: "EC", e: "mS/cm", s: 2 },
    { k: "ph", name: "pH", e: "", s: 1 },
    { k: "ppfd", name: "PPFD", e: "µmol", s: 0 },
    { k: "wasser", name: t("Wasser", "Water"), e: "l", s: 1 }
  ];
  const ZIELFELDER = ["ec", "ph", "vpd", "ppfd", "temp", "rf"];
  const zielVon = (g, phase, k) => {
    const z = g && g.genetik && D.ziele[g.genetik.trim().toLowerCase()], b = z && z[phase] && z[phase][k];
    return b && b[0] != null && b[1] != null ? b : null;   // nur vollständige Bereiche (von–bis) zählen
  };
  const pruefen = (g, e, k) => {
    const z = zielVon(g, phaseVon(g, e.datum), k), w = k === "vpd" ? e.vpd : e[k];
    if (!z || w == null) return "";
    return w < z[0] ? "tief" : w > z[1] ? "hoch" : "ok";
  };

  // ---------- Anzeige ----------
  function alles() {
    setTimeout(() => document.dispatchEvent(new CustomEvent("tagebuch:neu")), 0);
    genetikZeichnen();
    const g = grow();
    // Grow-Auswahl
    $("growListe").innerHTML = D.grows.map(x => `<button type="button" class="tb-chip${x.id === aktiv ? " aktiv" : ""}" data-grow="${x.id}">${sicher(x.name)}${x.genetik ? ` <small>${sicher(x.genetik)}</small>` : ""}</button>`).join("") +
      `<button type="button" class="tb-chip tb-neu" id="growNeu">+ ${t("Neuer Grow", "New grow")}</button>`;
    $("growNeu").onclick = () => { const n = neuerGrow(); D.grows.push(n); aktiv = n.id; speichern(); merkeAktiv(); alles(); $("gName").focus(); $("gName").select(); };
    $("leer").hidden = !!g;
    document.querySelectorAll(".nur-grow").forEach(el => el.hidden = !g);
    if (!g) return;
    // Grow-Formular
    $("gName").value = g.name; $("gGenetik").value = g.genetik; $("gMedium").value = g.medium; $("gStart").value = g.start;
    $("gBluete").value = g.bluete != null ? g.bluete + 1 : ""; $("gNotiz").value = g.notiz || ""; $("gErtrag").value = g.ertrag != null ? g.ertrag : "";
    const tag = tageSeit(g.start, heuteISO());
    $("growStand").textContent = tag >= 0
      ? t(`Tag ${tag + 1} · ${phaseVon(g, heuteISO()) === "bluete" ? `Blüte, Tag ${tag - g.bluete + 1}` : "Wachstum"}`, `Day ${tag + 1} · ${phaseVon(g, heuteISO()) === "bluete" ? `flower, day ${tag - g.bluete + 1}` : "veg"}`)
      : t(`Start in ${-tag} Tagen`, `Starts in ${-tag} days`);
    zieleZeichnen(g);
    $("eDatum").value = $("eDatum").value || heuteISO();
    liveCheck();
    vergleichAuswahl();
    kurveZeichnen();
    listeZeichnen();
  }

  function zieleZeichnen(g) {
    const name = g.genetik.trim();
    $("zielTitel").textContent = name ? t(`Zielwerte für „${name}“`, `Targets for “${name}”`) : t("Zielwerte (erst Genetik eintragen)", "Targets (enter a strain first)");
    $("zielFelder").hidden = !name;
    if (!name) return;
    const z = D.ziele[name.toLowerCase()] || {};
    document.querySelectorAll("[data-ziel]").forEach(inp => {
      const [ph, k, i] = inp.dataset.ziel.split(".");
      inp.value = z[ph] && z[ph][k] ? z[ph][k][+i] : "";
    });
    const andere = D.grows.filter(x => x.id !== g.id && x.genetik.trim().toLowerCase() === name.toLowerCase()).length;
    $("zielInfo").textContent = andere ? t(`Gilt auch für ${andere} weitere${andere > 1 ? "" : "n"} Grow${andere > 1 ? "s" : ""} mit dieser Genetik.`, `Also used by ${andere} other grow${andere > 1 ? "s" : ""} with this strain.`) : t("Gilt für alle Grows mit dieser Genetik.", "Used by every grow with this strain.");
  }

  function liveCheck() {
    const g = grow(); if (!g) return;
    const e = { datum: $("eDatum").value || heuteISO(), temp: num($("eTemp").value), rf: num($("eRf").value), ec: num($("eEc").value), ph: num($("ePh").value), ppfd: num($("ePpfd").value) };
    e.vpd = vpdBerechnen(e.temp, e.rf, num($("eVersatz").value));
    $("eVpd").textContent = e.vpd != null ? `${zahl(e.vpd, 2)} kPa` : "–";
    const hinweise = ZIELFELDER.map(k => {
      const s = pruefen(g, e, k); if (!s || s === "ok") return "";
      const m = MESS.find(x => x.k === k), z = zielVon(g, phaseVon(g, e.datum), k);
      return `<li class="tb-${s}">${m.name} ${s === "hoch" ? t("über", "above") : t("unter", "below")} ${t("deinem Ziel", "your target")} (${zahl(z[0], m.s)}–${zahl(z[1], m.s)}${m.e ? " " + m.e : ""})</li>`;
    }).filter(Boolean);
    $("eCheck").innerHTML = hinweise.length ? `<ul>${hinweise.join("")}</ul>` : "";
    $("ePhase").textContent = phaseVon(g, e.datum) === "bluete" ? t("Blüte", "Flower") : t("Wachstum", "Veg");
  }

  // ---------- Kurve ----------
  let messgroesse = "vpd";
  function vergleichAuswahl() {
    const sel = $("vergleich"), alt = sel.value;
    sel.innerHTML = `<option value="">${t("– kein Vergleich –", "– no comparison –")}</option>` +
      D.grows.filter(x => x.id !== aktiv).map(x => `<option value="${x.id}">${sicher(x.name)}${x.genetik ? " · " + sicher(x.genetik) : ""}</option>`).join("");
    sel.value = [...sel.options].some(o => o.value === alt) ? alt : "";
  }
  function punkte(g, k) {
    return eintraegeVon(g.id).map(e => ({ x: tageSeit(g.start, e.datum), y: k === "vpd" ? e.vpd : e[k], d: e.datum })).filter(p => p.y != null && !isNaN(p.y));
  }
  // Zwei Grows nebeneinander: Eckdaten, Mittelwerte, Ertrag
  function kennzahlen(g) {
    const ein = eintraegeVon(g.id), w = k => ein.map(e => e[k]).filter(v => v != null && isFinite(v));
    const mittel = k => { const a = w(k); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null; };
    const letzter = ein.length ? tageSeit(g.start, ein[ein.length - 1].datum) + 1 : null;
    const vp = w("vpd"), wasser = w("wasser").reduce((x, y) => x + y, 0);
    return { tage: letzter, bluete: g.bluete != null ? g.bluete + 1 : null, blueteTage: g.bluete != null && letzter ? Math.max(0, letzter - g.bluete) : null,
      eintraege: ein.length, fotos: ein.filter(e => e.foto).length, temp: mittel("temp"), rf: mittel("rf"), vpd: mittel("vpd"),
      vpdZiel: vp.length ? Math.round(vp.filter(v => v >= 0.8 && v <= 1.6).length / vp.length * 100) : null, ec: mittel("ec"), ph: mittel("ph"),
      wasser: wasser || null, ertrag: g.ertrag != null ? g.ertrag : null, proTag: g.ertrag != null && letzter ? g.ertrag / letzter : null };
  }
  function vergleichTabelle(g, v) {
    const box = $("vergleichTabelle"); if (!box) return;
    if (!v) { box.innerHTML = ""; return; }
    const a = kennzahlen(g), b = kennzahlen(v);
    const z = (x, s, e) => x == null ? "–" : zahl(x, s) + (e || "");
    const zeilen = [
      [t("Dauer (Tage)", "Length (days)"), "tage", 0], [t("Blüte ab Tag", "Flower from day"), "bluete", 0], [t("Tage in Blüte", "Days in flower"), "blueteTage", 0],
      [t("Einträge", "Entries"), "eintraege", 0], [t("Fotos", "Photos"), "fotos", 0], [t("Ø Temperatur", "Avg temperature"), "temp", 1, " °C"], [t("Ø Luftfeuchte", "Avg humidity"), "rf", 0, " %"],
      [t("Ø VPD", "Avg VPD"), "vpd", 2, " kPa"], [t("VPD im Zielbereich", "VPD in range"), "vpdZiel", 0, " %"], [t("Ø EC", "Avg EC"), "ec", 2], [t("Ø pH", "Avg pH"), "ph", 1],
      [t("Wasser gesamt", "Water total"), "wasser", 1, " l"], [t("Ertrag (trocken)", "Yield (dry)"), "ertrag", 0, " g"], [t("Gramm pro Tag", "Grams per day"), "proTag", 2, " g"]];
    const besser = (k, x, y) => x == null || y == null || x === y ? "" : ((["ertrag", "proTag", "vpdZiel"].includes(k) ? x > y : (k === "tage" ? x < y : false)) ? " tb-besser" : "");
    box.innerHTML = `<table class="tb-vergleich"><thead><tr><th></th><th>${sicher(g.name)}</th><th>${sicher(v.name)}</th></tr></thead><tbody>${
      zeilen.map(([n, k, s, e]) => `<tr><td>${n}</td><td class="${besser(k, a[k], b[k])}">${z(a[k], s, e)}</td><td class="${besser(k, b[k], a[k])}">${z(b[k], s, e)}</td></tr>`).join("")}</tbody></table>` +
      (a.ertrag == null || b.ertrag == null ? `<p class="ideal" style="font-size:.85rem;margin:.4rem 0 0">${t("Tipp: Trag oben beim Grow den Ertrag ein, dann siehst du auch Gramm pro Tag.", "Tip: enter the yield in the grow details above to see grams per day too.")}</p>` : "");
  }
  window.TAGEBUCH_VERGLEICH = { kennzahlen };

  function kurveZeichnen() {
    const g = grow(), m = MESS.find(x => x.k === messgroesse);
    if (!g) return;   // noch kein Grow angelegt
    vergleichTabelle(g, D.grows.find(x => x.id === $("vergleich").value));
    document.querySelectorAll("#messTabs button").forEach(b => b.classList.toggle("aktiv", b.dataset.k === messgroesse));
    const v = D.grows.find(x => x.id === $("vergleich").value);
    const p1 = punkte(g, m.k), p2 = v ? punkte(v, m.k) : [];
    const alle = [...p1, ...p2];
    if (!alle.length) { $("kurve").innerHTML = `<p class="ideal">${t("Noch keine Werte für", "No values yet for")} ${m.name}.</p>`; return; }
    // Zielbänder (Wachstum / Blüte) einbeziehen
    const zv = zielVon(g, "veg", m.k), zb = zielVon(g, "bluete", m.k);
    const ys = [...alle.map(p => p.y), ...(zv || []), ...(zb || [])];
    let ymin = Math.min(...ys), ymax = Math.max(...ys);
    if (ymin === ymax) { ymin -= 1; ymax += 1; }
    const pad = (ymax - ymin) * 0.12; ymin -= pad; ymax += pad;
    const xmax = Math.max(7, ...alle.map(p => p.x)), xmin = Math.min(0, ...alle.map(p => p.x));
    const B = 420, H = 240, L = 40, R = 10, O = 14, U = 28;
    const X = x => L + (x - xmin) / (xmax - xmin || 1) * (B - L - R), Y = y => O + (1 - (y - ymin) / (ymax - ymin)) * (H - O - U);
    let svg = "";
    // Zielbänder
    const bs = g.bluete != null ? g.bluete : xmax + 1;
    if (zv) svg += `<rect x="${X(Math.max(xmin, 0))}" y="${Y(zv[1])}" width="${Math.max(0, X(Math.min(bs, xmax)) - X(Math.max(xmin, 0)))}" height="${Y(zv[0]) - Y(zv[1])}" class="tb-band"/>`;
    if (zb && g.bluete != null) svg += `<rect x="${X(bs)}" y="${Y(zb[1])}" width="${Math.max(0, X(xmax) - X(bs))}" height="${Y(zb[0]) - Y(zb[1])}" class="tb-band"/>`;
    if (g.bluete != null && g.bluete <= xmax) svg += `<line x1="${X(bs)}" x2="${X(bs)}" y1="${O}" y2="${H - U}" class="tb-blueteline"/><text x="${X(bs) + 4}" y="${O + 10}" class="tb-achse">${t("Blüte", "Flower")}</text>`;
    // Achsen
    for (let i = 0; i <= 4; i++) { const y = ymin + (ymax - ymin) * i / 4; svg += `<line x1="${L}" x2="${B - R}" y1="${Y(y)}" y2="${Y(y)}" class="tb-gitter"/><text x="${L - 6}" y="${Y(y) + 4}" text-anchor="end" class="tb-achse">${zahl(y, m.s)}</text>`; }
    const schritt = xmax - xmin > 120 ? 28 : xmax - xmin > 50 ? 14 : 7;
    for (let x = Math.ceil(xmin / schritt) * schritt; x <= xmax; x += schritt) svg += `<text x="${X(x)}" y="${H - 10}" text-anchor="middle" class="tb-achse">${t("Tag", "Day")} ${x + 1}</text>`;
    // Linien
    const linie = (p, cls) => p.length ? `<polyline points="${p.map(q => `${X(q.x).toFixed(1)},${Y(q.y).toFixed(1)}`).join(" ")}" class="${cls}"/>` + p.map(q => `<circle cx="${X(q.x).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="3.5" class="${cls}-punkt"><title>${kurz(q.d)}: ${zahl(q.y, m.s)} ${m.e}</title></circle>`).join("") : "";
    svg += linie(p2, "tb-linie2") + linie(p1, "tb-linie1");
    $("kurve").innerHTML = `<svg viewBox="0 0 ${B} ${H}" role="img" aria-label="${sicher(m.name)} ${t("im Verlauf", "over time")}">${svg}</svg>
      <p class="tb-legende"><span class="tb-l1"></span>${sicher(g.name)}${v ? `<span class="tb-l2"></span>${sicher(v.name)}` : ""}${zv || zb ? `<span class="tb-lb"></span>${t("dein Zielbereich", "your target range")}` : ""}</p>`;
  }

  // ---------- Liste ----------
  let pflanzeFilter = "";
  async function listeZeichnen() {
    const g = grow(), pfl = Array.isArray(g.pflanzen) ? g.pflanzen : [];
    if (pflanzeFilter && !pfl.some(p => p.id === pflanzeFilter)) pflanzeFilter = "";
    const liste = eintraegeVon(g.id).filter(e => !pflanzeFilter || !e.pflanze || e.pflanze === pflanzeFilter).reverse();
    const pname = id => { const p = pfl.find(x => x.id === id); return p ? p.name : ""; };
    $("anzahl").textContent = liste.length;
    if (!liste.length) { $("liste").innerHTML = `<p class="ideal">${t("Noch keine Einträge in diesem Grow.", "No entries in this grow yet.")}</p>`; return; }
    $("liste").innerHTML = liste.map(e => {
      const tag = tageSeit(g.start, e.datum);
      const werte = MESS.map(m => {
        const w = m.k === "vpd" ? e.vpd : e[m.k]; if (w == null) return "";
        const s = ZIELFELDER.includes(m.k) ? pruefen(g, e, m.k) : "";
        return `<span class="tb-wert${s ? " tb-" + s : ""}"><small>${m.name}</small>${zahl(w, m.s)}${m.e ? " " + m.e : ""}</span>`;
      }).join("");
      return `<div class="tb-eintrag" data-id="${e.id}">
        <div class="tb-kopf"><b>${kurz(e.datum)}</b><span>${t("Tag", "Day")} ${tag + 1} · ${phaseVon(g, e.datum) === "bluete" ? t("Blüte", "Flower") : t("Wachstum", "Veg")}${e.pflanze && pname(e.pflanze) ? ` · 🪴 ${sicher(pname(e.pflanze))}` : ""}</span>
          <button type="button" class="tb-x tb-bearb" data-bearbeiten="${e.id}" aria-label="${t("Eintrag ändern", "Edit entry")}" title="${t("Ändern", "Edit")}">✎</button><button type="button" class="tb-x" data-loeschen="${e.id}" aria-label="${t("Eintrag löschen", "Delete entry")}">✕</button></div>
        ${werte ? `<div class="tb-werte">${werte}</div>` : ""}
        ${e.notiz ? `<p class="tb-notiz">${sicher(e.notiz)}</p>` : ""}
        ${e.foto ? `<img class="tb-foto" data-foto="${e.foto}" alt="${t("Foto vom", "Photo from")} ${kurz(e.datum)}" loading="lazy">` : ""}
      </div>`;
    }).join("");
    for (const img of document.querySelectorAll("img[data-foto]")) {
      try { const b = await fotoLaden(img.dataset.foto); if (b) img.src = URL.createObjectURL(b); else img.remove(); } catch (x) { img.remove(); }
    }
  }

  // ---------- Ereignisse ----------
  function merkeAktiv() { try { localStorage.setItem(AKTIV, aktiv || ""); } catch (e) {} }
  $("growListe").addEventListener("click", e => { const b = e.target.closest("[data-grow]"); if (!b) return; aktiv = b.dataset.grow; merkeAktiv(); $("vergleich").value = ""; alles(); });
  [["gName", "name"], ["gGenetik", "genetik"], ["gMedium", "medium"], ["gStart", "start"], ["gBluete", "bluete"], ["gNotiz", "notiz"], ["gErtrag", "ertrag"]].forEach(([el, k]) =>
    $(el).addEventListener("change", () => {
      const g = grow(); if (!g) return;
      let w = $(el).value;
      if (k === "bluete") w = w === "" ? null : Math.max(0, Math.round(num(w) - 1));
      if (k === "ertrag") w = w === "" || num(w) == null ? null : Math.max(0, Math.round(num(w) * 10) / 10);
      if (k === "start" && !w) w = heuteISO();
      if (k === "name") w = w.trim().slice(0, 60) || t("Grow", "Grow");
      if (k === "genetik") w = w.trim().slice(0, 60);
      g[k] = w; speichern(); alles();
    }));
  $("gLoeschen").addEventListener("click", async () => {
    const g = grow(); if (!g) return;
    const n = eintraegeVon(g.id).length;
    if (!confirm(t(`„${g.name}“ mit ${n} Einträgen löschen? Das kann nicht rückgängig gemacht werden.`, `Delete “${g.name}” with ${n} entries? This cannot be undone.`))) return;
    for (const e of eintraegeVon(g.id)) if (e.foto) await fotoLoeschen(e.foto);
    D.eintraege = D.eintraege.filter(e => e.grow !== g.id); D.grows = D.grows.filter(x => x.id !== g.id);
    aktiv = D.grows.length ? D.grows[D.grows.length - 1].id : null; speichern(); merkeAktiv(); alles();
  });
  document.querySelectorAll("[data-ziel]").forEach(inp => inp.addEventListener("change", () => {
    const g = grow(); const name = g && g.genetik.trim().toLowerCase(); if (!name) return;
    const z = D.ziele[name] = D.ziele[name] || {};
    const [ph, k, i] = inp.dataset.ziel.split(".");
    z[ph] = z[ph] || {};
    const w = num(inp.value), paar = z[ph][k] || [null, null];
    paar[+i] = w;
    if (paar[0] == null && paar[1] == null) delete z[ph][k];
    else if (paar[0] != null && paar[1] != null) z[ph][k] = paar[0] <= paar[1] ? paar : [paar[1], paar[0]];
    else z[ph][k] = paar;
    speichern(); liveCheck(); kurveZeichnen(); listeZeichnen();
  }));
  ["eDatum", "eTemp", "eRf", "eVersatz", "eEc", "ePh", "ePpfd"].forEach(x => $(x).addEventListener("input", liveCheck));
  $("eFoto").addEventListener("change", () => { $("eFotoName").textContent = $("eFoto").files[0] ? $("eFoto").files[0].name : ""; });
  // ---------- Eintrag ändern ----------
  // ✎ in der Liste füllt das Formular mit dem Eintrag, „Änderung speichern“ ersetzt ihn (gleiche Kennung, Foto bleibt, außer es wird ein neues gewählt).
  let bearbeitenId = null;
  const FELDER = { eDatum: "datum", eTemp: "temp", eRf: "rf", eVersatz: "versatz", eEc: "ec", ePh: "ph", ePpfd: "ppfd", eWasser: "wasser", eNotiz: "notiz" };
  function bearbeitenStarten(eid) {
    const e = D.eintraege.find(x => x.id === eid); if (!e) return;
    bearbeitenId = eid;
    for (const [feld, k] of Object.entries(FELDER)) $(feld).value = e[k] == null ? (feld === "eVersatz" ? "2" : "") : String(e[k]);
    if ($("ePflanze")) $("ePflanze").value = e.pflanze || "";
    $("eFoto").value = ""; $("eFotoName").textContent = e.foto ? t("Foto bleibt. Neues Foto wählen, um es zu ersetzen.", "Photo stays. Choose a new photo to replace it.") : "";
    $("eSpeichern").textContent = t("✓ Änderung speichern", "✓ Save changes");
    if (!$("eAbbrechen")) { const b = document.createElement("button"); b.type = "button"; b.id = "eAbbrechen"; b.textContent = t("Abbrechen", "Cancel"); b.style.marginLeft = ".4rem"; b.addEventListener("click", bearbeitenEnde); $("eSpeichern").after(b); }
    $("eInfo").textContent = t(`Du änderst den Eintrag vom ${kurz(e.datum)}.`, `You're editing the entry from ${kurz(e.datum)}.`);
    liveCheck();
    $("eSpeichern").closest("section").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function bearbeitenEnde() {
    bearbeitenId = null;
    ["eTemp", "eRf", "eEc", "ePh", "ePpfd", "eWasser", "eNotiz"].forEach(x => $(x).value = "");
    $("eDatum").value = heuteISO(); $("eFoto").value = ""; $("eFotoName").textContent = "";
    $("eSpeichern").textContent = t("+ Eintrag speichern", "+ Save entry");
    if ($("eAbbrechen")) $("eAbbrechen").remove();
    $("eInfo").textContent = ""; liveCheck();
  }
  $("eSpeichern").addEventListener("click", async () => {
    const g = grow(); if (!g) return;
    const alt = bearbeitenId ? D.eintraege.find(x => x.id === bearbeitenId) : null;
    if (bearbeitenId && !alt) bearbeitenEnde();
    const e = { id: alt ? alt.id : id(), grow: alt ? alt.grow : g.id, datum: $("eDatum").value || heuteISO(), temp: num($("eTemp").value), rf: num($("eRf").value), versatz: num($("eVersatz").value) ?? 2,
      ec: num($("eEc").value), ph: num($("ePh").value), ppfd: num($("ePpfd").value), wasser: num($("eWasser").value), notiz: $("eNotiz").value.trim().slice(0, 2000) };
    if ($("ePflanze") && $("ePflanze").value) e.pflanze = $("ePflanze").value;   // einzelne Pflanze (tagebuch-extras.js)
    e.vpd = vpdBerechnen(e.temp, e.rf, e.versatz);
    const datei = $("eFoto").files[0];
    if (!["temp", "rf", "ec", "ph", "ppfd", "wasser"].some(k => e[k] != null) && !e.notiz && !datei && !(alt && alt.foto)) { $("eInfo").textContent = t("Bitte mindestens einen Wert, eine Notiz oder ein Foto eintragen.", "Please enter at least one value, a note or a photo."); return; }
    if (alt) { for (const k of Object.keys(alt)) if (!(k in e) && !["temp", "rf", "versatz", "ec", "ph", "ppfd", "wasser", "notiz", "vpd", "pflanze", "datum"].includes(k)) e[k] = alt[k]; }   // z. B. Foto, Ernte-Daten
    if (datei) {
      try { const b = await verkleinern(datei); e.foto = "f-" + e.id; await fotoSpeichern(e.foto, b); }
      catch (x) { $("eInfo").textContent = t("Foto konnte nicht gespeichert werden, der Eintrag schon.", "The photo could not be saved, the entry was."); if (alt && alt.foto) e.foto = alt.foto; else delete e.foto; }
    }
    e.erstellt = alt && alt.erstellt ? alt.erstellt : Date.now();   // Zeitstempel (Battle-Modus zeigt spätere Änderungen an)
    if (alt) e.geaendert = Date.now();
    if (alt) D.eintraege[D.eintraege.indexOf(alt)] = e; else D.eintraege.push(e);
    if (!speichern()) return;
    if (alt) { bearbeitenEnde(); $("eInfo").textContent = t("✓ Änderung gespeichert", "✓ Changes saved"); setTimeout(() => $("eInfo").textContent = "", 2500); kurveZeichnen(); listeZeichnen(); const z = document.querySelector(`.tb-eintrag[data-id="${e.id}"]`); if (z) z.scrollIntoView({ block: "center" }); return; }
    ["eTemp", "eRf", "eEc", "ePh", "ePpfd", "eWasser", "eNotiz"].forEach(x => $(x).value = "");
    $("eFoto").value = ""; $("eFotoName").textContent = "";
    $("eInfo").textContent = t("✓ Gespeichert", "✓ Saved"); setTimeout(() => $("eInfo").textContent = "", 2500);
    liveCheck(); kurveZeichnen(); listeZeichnen();
  });
  $("liste").addEventListener("click", async ev => {
    const bb = ev.target.closest("[data-bearbeiten]"); if (bb) { bearbeitenStarten(bb.dataset.bearbeiten); return; }
    const b = ev.target.closest("[data-loeschen]"); if (!b) return;
    if (!confirm(t("Diesen Eintrag löschen?", "Delete this entry?"))) return;
    const e = D.eintraege.find(x => x.id === b.dataset.loeschen);
    if (e && e.foto) await fotoLoeschen(e.foto);
    D.eintraege = D.eintraege.filter(x => x.id !== b.dataset.loeschen); speichern(); kurveZeichnen(); listeZeichnen();
  });
  $("messTabs").innerHTML = MESS.filter(m => m.k !== "wasser").map(m => `<button type="button" data-k="${m.k}">${m.name}</button>`).join("") + `<button type="button" data-k="wasser">${t("Wasser", "Water")}</button>`;
  $("messTabs").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (!b) return; messgroesse = b.dataset.k; kurveZeichnen(); });
  $("vergleich").addEventListener("change", kurveZeichnen);

  // ---------- Sicherung ----------
  const speichernAls = (inhalt, name, typ) => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([inhalt], { type: typ })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $("export").addEventListener("click", async () => {
    const mitFotos = $("exportFotos").checked, kopie = JSON.parse(JSON.stringify(D));
    kopie.quelle = "grow-rechner.com"; kopie.exportiert = new Date().toISOString();
    if (mitFotos) {
      kopie.fotos = {};
      for (const e of D.eintraege) if (e.foto) {
        const b = await fotoLaden(e.foto).catch(() => null);
        if (b) kopie.fotos[e.foto] = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
      }
    }
    speichernAls(JSON.stringify(kopie), `grow-tagebuch-${heuteISO()}.json`, "application/json");
  });
  $("csv").addEventListener("click", () => {
    const f = v => `"${String(v ?? "").replace(/"/g, '""')}"`, sep = EN ? "," : ";";
    const kopf = EN ? ["Grow", "Strain", "Date", "Day", "Stage", "Temp °C", "Humidity %", "VPD kPa", "EC", "pH", "PPFD", "Water l", "Note"]
                    : ["Grow", "Genetik", "Datum", "Tag", "Phase", "Temp °C", "Luftfeuchte %", "VPD kPa", "EC", "pH", "PPFD", "Wasser l", "Notiz"];
    const zeilen = D.grows.flatMap(g => eintraegeVon(g.id).map(e => [g.name, g.genetik, e.datum, tageSeit(g.start, e.datum) + 1, phaseVon(g, e.datum), e.temp, e.rf, e.vpd != null ? e.vpd.toFixed(2) : "", e.ec, e.ph, e.ppfd, e.wasser, e.notiz]));
    const fmt = v => typeof v === "number" && !EN ? String(v).replace(".", ",") : v;
    speichernAls("﻿" + [kopf, ...zeilen].map(z => z.map(v => f(fmt(v))).join(sep)).join("\r\n"), `grow-tagebuch-${heuteISO()}.csv`, "text/csv;charset=utf-8");
  });
  $("import").addEventListener("change", async () => {
    const datei = $("import").files[0]; if (!datei) return;
    try {
      const neu = JSON.parse(await datei.text());
      if (!neu || !Array.isArray(neu.grows) || !Array.isArray(neu.eintraege)) throw new Error("Format");
      if (!confirm(t(`Sicherung mit ${neu.grows.length} Grows und ${neu.eintraege.length} Einträgen laden? Grows mit gleicher Kennung werden ersetzt, alle anderen bleiben.`,
                     `Load backup with ${neu.grows.length} grows and ${neu.eintraege.length} entries? Grows with the same ID are replaced, all others stay.`))) return;
      // Jetzigen Stand vorher merken (Rückgängig auf der Seite Datensicherung, datensicherung.js)
      if (window.GR_SICHERUNG) { try { await window.GR_SICHERUNG.schnappschuss("vor-import"); } catch (x) {} }
      const ids = new Set(neu.grows.map(g => String(g.id)));
      D.grows = D.grows.filter(g => !ids.has(g.id)).concat(neu.grows.map(g => ({ ...neuerGrow(), ...g, id: String(g.id) })));
      D.eintraege = D.eintraege.filter(e => !ids.has(e.grow)).concat(neu.eintraege.map(e => ({ ...e, id: String(e.id), grow: String(e.grow) })));
      D.ziele = { ...D.ziele, ...(neu.ziele || {}) };
      if (Array.isArray(neu.genetiken)) { const gids = new Set(neu.genetiken.map(x => String(x.id))); D.genetiken = D.genetiken.filter(x => !gids.has(x.id)).concat(neu.genetiken.map(x => ({ ...x, id: String(x.id) }))); }
      for (const [k, url] of Object.entries(neu.fotos || {})) { try { await fotoSpeichern(k, await (await fetch(url)).blob()); } catch (x) {} }
      aktiv = D.grows[D.grows.length - 1]?.id || null;
      speichern(); merkeAktiv(); alles();
      alert(t("✓ Sicherung geladen.", "✓ Backup loaded."));
    } catch (x) { alert(t("Diese Datei ist keine gültige Tagebuch-Sicherung.", "This file is not a valid diary backup.")); }
    $("import").value = "";
  });


  // ============================================================
  // Messdaten vom Controller importieren (CSV, z. B. VIVOSUN GrowHub)
  // Erkennt Zeit-, Temperatur-, Luftfeuchte- und VPD-Spalten selbst, auch mehrere Sensoren
  // (z. B. "Built-in" und "Probe"). Daraus werden Tageswerte (Mittel, Min, Max) im aktiven Grow.
  // Erneuter Import ersetzt nur die importierten Tageswerte, eigene Einträge bleiben unverändert.
  // ============================================================
  let ctrl = null;
  function csvZeilen(text) {
    const zeilen = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(z => z.trim());
    const kopf = zeilen[0] || "";
    const sep = [";", "\t", ","].map(x => [x, kopf.split(x).length]).sort((a, b) => b[1] - a[1])[0][0];
    const teile = z => z.split(sep).map(x => x.trim().replace(/^"|"$/g, ""));
    return { kopf: teile(kopf), daten: zeilen.slice(1).map(teile) };
  }
  function ctrlDatum(roh) {
    const m = String(roh).match(/(\d{1,4})[.\/-](\d{1,2})[.\/-](\d{1,4})/);
    if (!m) return null;
    let [, a, b, c] = m.map(Number), j, mo, d;
    if (String(m[1]).length === 4) { j = a; mo = b; d = c; }              // 2026/10/06
    else if (String(m[0]).includes(".") || a > 12) { d = a; mo = b; j = c; } // 06.10.2026
    else { mo = a; d = b; j = c; }                                          // 10/06/2026
    if (j < 100) j += 2000;
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    return `${j}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }
  function ctrlLesen(text) {
    const { kopf, daten } = csvZeilen(text);
    const k = kopf.map(x => x.toLowerCase());
    const zeit = k.findIndex(x => /time|zeit|date|datum/.test(x));
    if (zeit < 0) return null;
    const praefix = (x, wort) => x.replace(wort, "").replace(/\(.*?\)/g, "").replace(/[^a-zäöü0-9]+/g, " ").trim();
    const sensoren = [];
    k.forEach((x, i) => {
      if (!/temp/.test(x)) return;
      const p = praefix(x, /temperature|temperatur|temp/);
      const rf = k.findIndex(y => /humid|feucht|\brh\b|\brf\b/.test(y) && praefix(y, /humidity|luftfeuchte|feuchte|humid|rh|rf/) === p);
      const vpd = k.findIndex(y => /vpd/.test(y) && praefix(y, /vpd/) === p);
      sensoren.push({ name: p || t("Sensor", "Sensor"), temp: i, rf, vpd, fahrenheit: /℉|°f|\(f\)/i.test(kopf[i]) });
    });
    if (!sensoren.length) return null;
    return { sensoren, daten, zeit };
  }
  function ctrlTage(sensor) {
    const tage = {};
    for (const z of ctrl.daten) {
      const tag = ctrlDatum(z[ctrl.zeit]); if (!tag) continue;
      let temp = num(z[sensor.temp]); const rf = sensor.rf >= 0 ? num(z[sensor.rf]) : null; const vpd = sensor.vpd >= 0 ? num(z[sensor.vpd]) : null;
      if (temp == null && rf == null) continue;
      if (temp != null && sensor.fahrenheit) temp = (temp - 32) * 5 / 9;
      const x = tage[tag] = tage[tag] || { temp: [], rf: [], vpd: [] };
      if (temp != null) x.temp.push(temp); if (rf != null) x.rf.push(rf); if (vpd != null) x.vpd.push(vpd);
    }
    return tage;
  }
  const mittel = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : null;
  const runden = (w, s) => w == null ? null : Math.round(w * 10 ** s) / 10 ** s;
  function ctrlVorschau() {
    const g = grow(); if (!ctrl || !g) return;
    const sensor = ctrl.sensoren[$("ctrlSensor").value] || ctrl.sensoren[0];
    const tage = Object.keys(ctrlTage(sensor)).sort();
    const passend = tage.filter(d => d >= g.start && d <= heuteISO());
    $("ctrlInfo").textContent = tage.length
      ? t(`${ctrl.daten.length} Messwerte an ${tage.length} Tagen (${kurz(tage[0])} bis ${kurz(tage[tage.length - 1])}). Ab dem Start von „${g.name}“ (${kurz(g.start)}) werden ${passend.length} Tage übernommen.`,
          `${ctrl.daten.length} readings on ${tage.length} days (${kurz(tage[0])} to ${kurz(tage[tage.length - 1])}). From the start of "${g.name}" (${kurz(g.start)}) ${passend.length} days will be imported.`)
      : t("In dieser Datei wurden keine Messwerte gefunden.", "No readings found in this file.");
    $("ctrlOk").disabled = !passend.length;
  }
  $("ctrlDatei").addEventListener("change", async () => {
    const datei = $("ctrlDatei").files[0]; if (!datei) return;
    ctrl = ctrlLesen(await datei.text());
    $("ctrlStatus").textContent = "";
    if (!ctrl) { $("ctrlVorschau").hidden = true; alert(t("In dieser Datei wurden keine Spalten für Zeit und Temperatur gefunden.", "No time and temperature columns were found in this file.")); return; }
    // Fühler im Zelt vorschlagen: "probe", "sensor", "zelt", "tent" vor dem eingebauten Sensor
    const vor = ctrl.sensoren.findIndex(x => /probe|zelt|tent|external|extern/.test(x.name));
    $("ctrlSensor").innerHTML = ctrl.sensoren.map((x, i) => `<option value="${i}"${i === (vor >= 0 ? vor : 0) ? " selected" : ""}>${sicher(x.name.replace(/\b\w/g, c => c.toUpperCase()))}</option>`).join("");
    $("ctrlSensorFeld").hidden = ctrl.sensoren.length < 2;
    $("ctrlVorschau").hidden = false;
    ctrlVorschau();
  });
  $("ctrlSensor").addEventListener("change", ctrlVorschau);
  $("ctrlOk").addEventListener("click", () => {
    const g = grow(); if (!ctrl || !g) return;
    const sensor = ctrl.sensoren[$("ctrlSensor").value] || ctrl.sensoren[0];
    const tage = ctrlTage(sensor);
    let neu = 0, aktualisiert = 0, ergaenzt = 0;
    for (const [tag, w] of Object.entries(tage)) {
      if (tag < g.start || tag > heuteISO()) continue;
      const temp = runden(mittel(w.temp), 1), rf = runden(mittel(w.rf), 0);
      const vpd = w.vpd.length ? runden(mittel(w.vpd), 2) : vpdBerechnen(temp, rf, 2);
      const spanne = (l, s, e) => l.length ? `${zahl(Math.min(...l), s)}–${zahl(Math.max(...l), s)} ${e}` : "";
      const notiz = "📥 " + t("Controller", "Controller") + ": " + [spanne(w.temp, 1, "°C"), spanne(w.rf, 0, "%")].filter(Boolean).join(", ");
      const alt = D.eintraege.find(e => e.grow === g.id && e.datum === tag && e.quelle === "controller");
      if (alt) { Object.assign(alt, { temp, rf, vpd, notiz }); aktualisiert++; continue; }
      // eigener Eintrag, der schon einmal ergänzt wurde: Werte und Controller-Zeile ersetzen
      const ergaenztAlt = D.eintraege.find(e => e.grow === g.id && e.datum === tag && e.ctrlErgaenzt);
      if (ergaenztAlt) { Object.assign(ergaenztAlt, { temp, rf, vpd }); ergaenztAlt.notiz = String(ergaenztAlt.notiz || "").split("\n").filter(z => !z.startsWith("📥 ")).concat(notiz).join("\n"); aktualisiert++; continue; }
      const eigen = D.eintraege.find(e => e.grow === g.id && e.datum === tag && e.temp == null && e.rf == null);
      if (eigen) { Object.assign(eigen, { temp, rf, vpd, ctrlErgaenzt: true }); eigen.notiz = [eigen.notiz, notiz].filter(Boolean).join("\n"); ergaenzt++; continue; }
      // eigener Eintrag mit eigenen Messwerten: nicht anfassen
      if (D.eintraege.some(e => e.grow === g.id && e.datum === tag && (e.temp != null || e.rf != null))) continue;
      D.eintraege.push({ id: id(), grow: g.id, datum: tag, temp, rf, vpd, versatz: 2, ec: null, ph: null, ppfd: null, wasser: null, notiz, quelle: "controller" });
      neu++;
    }
    if (!speichern()) return;
    $("ctrlStatus").textContent = t(`✓ ${neu} Tage neu, ${aktualisiert} aktualisiert, ${ergaenzt} eigene Einträge ergänzt`, `✓ ${neu} new days, ${aktualisiert} updated, ${ergaenzt} own entries completed`);
    $("ctrlDatei").value = "";
    alles();
  });

  // ============================================================
  // Genetik-Bibliothek & Stammbaum
  // Knoten: { id, name, art: sorte|pheno|mutter|kreuzung, mutter, vater, generation, herkunft, datum, notiz, stecklinge: [{datum, anzahl}] }
  // ============================================================
  const ARTEN = { sorte: t("Sorte / Samen", "Strain / seeds"), pheno: t("Ausgewählter Pheno", "Selected pheno"), mutter: t("Mutterpflanze", "Mother plant"), kreuzung: t("Eigene Kreuzung", "Own cross") };
  const GENERATIONEN = ["F1", "F2", "F3", "S1", "S2", "BX1", "BX2", "IBL"];
  let gewaehlt = null, bearbeiten = null;
  const knoten = gid => D.genetiken.find(x => x.id === gid) || null;
  const kinder = gid => D.genetiken.filter(x => x.mutter === gid || x.vater === gid);
  function nachfahren(gid, set = new Set()) { for (const k of kinder(gid)) if (!set.has(k.id)) { set.add(k.id); nachfahren(k.id, set); } return set; }
  const growsMit = name => D.grows.filter(g => name && g.genetik.trim().toLowerCase() === name.trim().toLowerCase());

  function auswahlOptionen(ausschluss, wert) {
    return `<option value="">${t("– keine / unbekannt –", "– none / unknown –")}</option>` + D.genetiken.filter(x => !ausschluss.has(x.id))
      .sort((a, b) => a.name.localeCompare(b.name)).map(x => `<option value="${x.id}"${x.id === wert ? " selected" : ""}>${sicher(x.name)} (${ARTEN[x.art]})</option>`).join("");
  }

  function genetikZeichnen() {
    // Datalist für das Genetik-Feld im Grow
    $("genetikListe").innerHTML = D.genetiken.map(x => `<option value="${sicher(x.name)}">`).join("");
    // Übersicht nach Art
    const gruppen = Object.keys(ARTEN).map(art => [art, D.genetiken.filter(x => x.art === art).sort((a, b) => a.name.localeCompare(b.name))]).filter(([, l]) => l.length);
    $("genListe").innerHTML = gruppen.length ? gruppen.map(([art, l]) => `<div class="gen-gruppe"><p class="gen-art">${ARTEN[art]}</p>${l.map(x =>
      `<button type="button" class="tb-chip${x.id === gewaehlt ? " aktiv" : ""}" data-gen="${x.id}">${sicher(x.name)}${x.generation ? ` <small>${x.generation}</small>` : ""}</button>`).join("")}</div>`).join("")
      : `<p class="ideal">${t("Noch keine Genetik angelegt. Leg zuerst deine Ausgangssorten an, dann Phenos, Mutterpflanzen und Kreuzungen.", "No strains yet. Start with your source strains, then phenos, mother plants and crosses.")}</p>`;
    formZeichnen();
    detailZeichnen();
  }

  function formZeichnen() {
    const x = bearbeiten ? knoten(bearbeiten) : null;
    $("genFormTitel").textContent = x ? t(`„${x.name}“ bearbeiten`, `Edit “${x.name}”`) : t("Neue Genetik", "New strain");
    const aus = x ? new Set([x.id, ...nachfahren(x.id)]) : new Set();   // keine Kreisläufe
    $("genName").value = x ? x.name : "";
    $("genArt").value = x ? x.art : "sorte";
    $("genMutter").innerHTML = auswahlOptionen(aus, x ? x.mutter : "");
    $("genVater").innerHTML = auswahlOptionen(aus, x ? x.vater : "");
    $("genGeneration").value = x ? (x.generation || "") : "";
    $("genHerkunft").value = x ? (x.herkunft || "") : "";
    $("genDatum").value = x ? (x.datum || "") : "";
    $("genNotiz").value = x ? (x.notiz || "") : "";
    $("genAbbrechen").hidden = !x;
    artAnpassen();
  }
  function artAnpassen() {
    const art = $("genArt").value;
    $("genMutterLabel").textContent = art === "kreuzung" ? t("Mutter (♀)", "Mother (♀)") : art === "sorte" ? t("Abstammung (optional)", "Parent (optional)") : t("Stammt ab von", "Comes from");
    $("genVaterFeld").hidden = art !== "kreuzung" && art !== "sorte";
    $("genGenerationFeld").hidden = art !== "kreuzung";
  }

  // Stammbaum als eingerückte Liste: Pflanze oben, darunter ihre Eltern, Großeltern … (bleibt bei jeder Tiefe lesbar)
  function elternRollen(m, v) {
    if (m && m === v) return [[m, "♀×♂"]];
    if (m && v) return [[m, "♀"], [v, "♂"]];
    return m ? [[m, t("aus", "from")]] : v ? [[v, t("aus", "from")]] : [];
  }
  function stammListe(wurzel, info) {
    const schon = new Set();
    const li = (nid, rolle, tiefe, pfad) => {
      const x = info(nid); if (!x) return "";
      const doppelt = schon.has(nid) || pfad.has(nid);
      schon.add(nid);
      const el = doppelt || tiefe > 12 ? [] : x.eltern;
      const p2 = new Set(pfad).add(nid);
      const unter = el.length ? `<ul>${el.map(([e, r]) => li(e, r, tiefe + 1, p2)).join("")}</ul>` : "";
      return `<li>${x.knoten(doppelt, tiefe, rolle ? `<i>${rolle}</i>` : "")}${unter}</li>`;
    };
    return `<ul class="sb-liste">${li(wurzel, "", 0, new Set())}</ul>`;
  }
  const SIEHE_OBEN = t("siehe oben", "see above");
  function baum(gid) {
    return stammListe(gid, nid => {
      const x = knoten(nid); if (!x) return null;
      return { eltern: elternRollen(x.mutter, x.vater), knoten: (doppelt, tiefe, r) =>
        `<button type="button" class="sb-knoten sb-${x.art}${tiefe === 0 ? " sb-aktiv" : ""}" data-gen="${x.id}"><b>${r}${sicher(x.name)}</b><small>${ARTEN[x.art]}${x.generation ? " · " + x.generation : ""}${doppelt ? " · " + SIEHE_OBEN : x.herkunft && tiefe < 3 ? " · " + sicher(x.herkunft) : ""}</small></button>` };
    });
  }

  function detailZeichnen() {
    const x = gewaehlt ? knoten(gewaehlt) : null;
    $("genDetail").hidden = !x;
    if (!x) return;
    $("genDetailName").textContent = x.name;
    $("genDetailInfo").textContent = [ARTEN[x.art], x.generation, x.herkunft, x.datum ? kurz(x.datum) : ""].filter(Boolean).join(" · ");
    $("genDetailNotiz").textContent = x.notiz || "";
    $("genLexZeile").hidden = !(x.lex && window.SORTEN && window.SORTEN[x.lex]);
    if (x.lex) $("genLexLink").href = (EN ? "strain-" : "sorte-") + x.lex + ".html";
    const tbInfo = nid => {
      const k = knoten(nid); if (!k) return null;
      const land = /^(Landrasse|Landrace)/.test(k.herkunft || "");
      return { name: k.name, sub: [ARTEN[k.art], k.generation, land ? "" : k.herkunft].filter(Boolean).join(" · "), farbe: land ? "landrasse" : k.art,
        eltern: elternRollen(k.mutter, k.vater).map(([e, r]) => [e, /^(aus|from)$/.test(r) ? "" : r]), attrs: { "data-gen": k.id } };
    };
    if (window.Stammbaum) Stammbaum.zeichnen($("stammbaum"), x.id, tbInfo, { liste: baum(x.id) }); else $("stammbaum").innerHTML = baum(x.id);
    const k = kinder(x.id);
    $("genKinder").innerHTML = k.length ? k.map(c => `<button type="button" class="tb-chip" data-gen="${c.id}">${sicher(c.name)}</button>`).join("") : `<span class="ideal">${t("noch keine", "none yet")}</span>`;
    const gr = growsMit(x.name);
    $("genGrows").innerHTML = gr.length ? gr.map(g => `<button type="button" class="tb-chip" data-grow-wahl="${g.id}">${sicher(g.name)} <small>${kurz(g.start)}</small></button>`).join("") : `<span class="ideal">${t("noch keine", "none yet")}</span>`;
    // Mutterpflanze: Steckling-Protokoll
    $("genMutterBox").hidden = x.art !== "mutter";
    if (x.art === "mutter") {
      const st = (x.stecklinge || []).slice().sort((a, b) => b.datum.localeCompare(a.datum));
      const summe = st.reduce((s, e) => s + (e.anzahl || 0), 0);
      $("stSumme").textContent = t(`${summe} Stecklinge insgesamt`, `${summe} cuttings in total`);
      $("stListe").innerHTML = st.map((e, i) => `<li>${kurz(e.datum)}: <b>${e.anzahl}</b> ${t("Stecklinge", "cuttings")}${e.notiz ? " · " + sicher(e.notiz) : ""}</li>`).join("");
      $("stDatum").value = $("stDatum").value || heuteISO();
    }
  }

  // Ereignisse Genetik
  $("genArt").addEventListener("change", artAnpassen);
  $("genAbbrechen").addEventListener("click", () => { bearbeiten = null; formZeichnen(); });
  $("genSpeichern").addEventListener("click", () => {
    const name = $("genName").value.trim().slice(0, 60);
    if (!name) { $("genInfo").textContent = t("Bitte einen Namen eingeben.", "Please enter a name."); return; }
    const art = $("genArt").value;
    const daten = { name, art, mutter: $("genMutter").value || null, vater: (art === "kreuzung" || art === "sorte") ? ($("genVater").value || null) : null,
      generation: art === "kreuzung" ? ($("genGeneration").value || "") : "", herkunft: $("genHerkunft").value.trim().slice(0, 80), datum: $("genDatum").value || "", notiz: $("genNotiz").value.trim().slice(0, 2000) };
    if (art === "kreuzung" && (!daten.mutter || !daten.vater)) { $("genInfo").textContent = t("Für eine Kreuzung bitte Mutter und Vater wählen.", "For a cross, pick mother and father."); return; }
    let x = bearbeiten ? knoten(bearbeiten) : null;
    if (x) {
      if (x.name !== name) D.grows.forEach(g => { if (g.genetik.trim().toLowerCase() === x.name.toLowerCase()) g.genetik = name; });   // Grows mit umbenennen
      Object.assign(x, daten);
    } else { x = { id: id(), stecklinge: [], ...daten }; D.genetiken.push(x); }
    speichern(); gewaehlt = x.id; bearbeiten = null;
    $("genInfo").textContent = t("✓ Gespeichert", "✓ Saved"); setTimeout(() => $("genInfo").textContent = "", 2500);
    alles();
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-gen]");
    if (b && b.closest("#genetikKarte")) { gewaehlt = b.dataset.gen; genetikZeichnen(); $("genDetail").scrollIntoView({ behavior: "smooth", block: "nearest" }); return; }
    const w = e.target.closest("[data-grow-wahl]");
    if (w) { aktiv = w.dataset.growWahl; merkeAktiv(); alles(); window.scrollTo({ top: 0, behavior: "smooth" }); }
  });
  $("genBearbeiten").addEventListener("click", () => { bearbeiten = gewaehlt; formZeichnen(); $("genForm").scrollIntoView({ behavior: "smooth", block: "start" }); $("genName").focus(); });
  $("genLoeschen").addEventListener("click", () => {
    const x = knoten(gewaehlt); if (!x) return;
    const k = kinder(x.id).length;
    if (!confirm(t(`„${x.name}“ löschen?${k ? ` ${k} Nachkommen verlieren damit diesen Elternteil.` : ""}`, `Delete “${x.name}”?${k ? ` ${k} descendants will lose this parent.` : ""}`))) return;
    D.genetiken.forEach(c => { if (c.mutter === x.id) c.mutter = null; if (c.vater === x.id) c.vater = null; });
    D.genetiken = D.genetiken.filter(c => c.id !== x.id); gewaehlt = null; speichern(); genetikZeichnen();
  });
  $("genNachkomme").addEventListener("click", () => {
    const x = knoten(gewaehlt); if (!x) return;
    bearbeiten = null; formZeichnen();
    $("genArt").value = x.art === "sorte" ? "pheno" : x.art === "pheno" ? "mutter" : "kreuzung";
    artAnpassen(); $("genMutter").value = x.id;
    $("genForm").scrollIntoView({ behavior: "smooth", block: "start" }); $("genName").focus();
  });
  $("stSpeichern").addEventListener("click", () => {
    const x = knoten(gewaehlt); if (!x) return;
    const anzahl = Math.round(num($("stAnzahl").value) || 0);
    if (anzahl <= 0) return;
    (x.stecklinge = x.stecklinge || []).push({ datum: $("stDatum").value || heuteISO(), anzahl, notiz: $("stNotiz").value.trim().slice(0, 200) });
    $("stAnzahl").value = ""; $("stNotiz").value = "";
    speichern(); detailZeichnen();
  });
  $("stGrow").addEventListener("click", () => {
    const x = knoten(gewaehlt); if (!x) return;
    const n = neuerGrow(t(`${x.name} – Steckling`, `${x.name} – clone`)); n.genetik = x.name;
    D.grows.push(n); aktiv = n.id; speichern(); merkeAktiv(); alles(); window.scrollTo({ top: 0, behavior: "smooth" });
  });


  // ---------- Sorten-Lexikon (sorten-daten.js) ----------
  const LEX = window.SORTEN || {};
  const LEX_ART = { L: t("Landrasse", "Landrace"), S: t("Sorte", "Strain"), P: t("Pheno / Schnitt", "Pheno / cut"), Z: t("Zwischenkreuzung", "Intermediate cross") };
  const LEX_STAND = { g: t("Abstammung weithin gesichert", "Lineage widely accepted"), z: t("Abstammung laut Züchter", "Lineage according to the breeder"), u: t("Abstammung umstritten / unklar", "Lineage disputed / unclear") };
  const lexSeite = lid => (EN ? "strain-" : "sorte-") + lid + ".html";
  let lexWahl = null;
  function lexBaum(lid) {
    return stammListe(lid, nid => {
      const x = LEX[nid]; if (!x) return null;
      const cls = { L: "sorte", S: "kreuzung", P: "pheno", Z: "sorte" }[x[1]];
      return { eltern: elternRollen(x[2], x[3]), knoten: (doppelt, tiefe, r) =>
        `<span class="sb-knoten sb-${cls}${tiefe === 0 ? " sb-aktiv" : ""}"><b>${r}${sicher(x[0])}</b><small>${LEX_ART[x[1]]}${doppelt ? " · " + SIEHE_OBEN : x[5] && x[1] !== "Z" && tiefe < 3 ? " · " + sicher(x[5]) : ""}</small></span>` };
    });
  }
  function lexZeigen(lid) {
    lexWahl = lid; const x = LEX[lid];
    $("lexVorschau").hidden = !x; if (!x) return;
    if (window.Stammbaum) Stammbaum.zeichnen($("lexBaum"), lid, Stammbaum.lexInfo(null), { liste: lexBaum(lid) }); else $("lexBaum").innerHTML = lexBaum(lid);
    $("lexInfo").textContent = [LEX_STAND[x[4]], x[5], x[6] ? t(`Blüte ca. ${x[6]} Wochen`, `flowering approx. ${x[6]} weeks`) : ""].filter(Boolean).join(" · ");
    $("lexLink").href = lexSeite(lid);
    const da = D.genetiken.some(g => g.lex === lid);
    $("lexUebernehmen").textContent = da ? t("✓ Schon in deiner Bibliothek – öffnen", "✓ Already in your library – open") : t("Stammbaum übernehmen", "Add family tree");
  }
  function lexTreffer() {
    const q = $("lexSuche").value.trim().toLowerCase();
    const ids = q.length < 2 ? [] : Object.keys(LEX).filter(i => LEX[i][1] !== "Z" && (LEX[i][0].toLowerCase().includes(q) || i.includes(q)))
      .sort((a, b) => LEX[a][0].toLowerCase().indexOf(q) - LEX[b][0].toLowerCase().indexOf(q) || LEX[a][0].localeCompare(LEX[b][0])).slice(0, 10);
    $("lexTreffer").innerHTML = ids.map(i => `<button type="button" class="tb-chip${i === lexWahl ? " aktiv" : ""}" data-lex="${i}">${sicher(LEX[i][0])}</button>`).join("")
      + (q.length >= 2 && !ids.length ? `<span class="ideal">${t("Nicht im Lexikon. Leg die Sorte unten selbst an.", "Not in the library. Add it yourself below.")}</span>` : "");
    if (ids.length === 1) lexZeigen(ids[0]); else if (!ids.includes(lexWahl)) { lexWahl = null; $("lexVorschau").hidden = true; }
  }
  function lexImport(lid) {
    const [n, k, m, v, st, z, b] = LEX[lid];
    const da = D.genetiken.find(g => g.lex === lid) || D.genetiken.find(g => g.name.trim().toLowerCase() === n.toLowerCase());
    if (da) { if (!da.lex) da.lex = lid; return da.id; }
    const mi = m ? lexImport(m) : null, vi = v && k !== "P" ? lexImport(v) : null;
    const x = { id: id(), name: n, art: k === "P" ? "pheno" : "sorte", mutter: mi, vater: vi, generation: "",
      herkunft: (k === "L" ? t("Landrasse", "Landrace") + (z ? " · " : "") : "") + (z || ""), datum: "",
      notiz: [LEX_STAND[st], b ? t(`Blüte ca. ${b} Wochen`, `Flowering approx. ${b} weeks`) : "", t("Aus dem Sorten-Lexikon übernommen.", "Added from the strain library.")].filter(Boolean).join(". "), stecklinge: [], lex: lid };
    D.genetiken.push(x); return x.id;
  }
  $("lexSuche").addEventListener("input", lexTreffer);
  $("lexTreffer").addEventListener("click", e => { const b = e.target.closest("[data-lex]"); if (b) { lexZeigen(b.dataset.lex); lexTreffer(); } });
  $("lexUebernehmen").addEventListener("click", () => {
    if (!lexWahl) return;
    const vorher = D.genetiken.length;
    gewaehlt = lexImport(lexWahl); speichern(); bearbeiten = null;
    const neu = D.genetiken.length - vorher;
    $("lexSuche").value = ""; $("lexTreffer").innerHTML = ""; $("lexVorschau").hidden = true; lexWahl = null;
    alles();
    $("genInfo").textContent = neu ? t(`✓ ${neu} Einträge übernommen`, `✓ ${neu} entries added`) : "";
    $("genDetail").scrollIntoView({ behavior: "smooth", block: "start" });
  });


  // ---------- Grow teilen (grow-teilen.js) ----------
  const tlInfo = txt => { $("tlInfo").textContent = txt; if (txt) setTimeout(() => { if ($("tlInfo").textContent === txt) $("tlInfo").textContent = ""; }, 3500); };
  const tlOptionen = () => ({ notizen: $("tlNotizen").checked, stammbaum: $("tlStamm").checked });
  $("tlLink").addEventListener("click", async () => {
    const g = grow(); if (!g || !window.GrowTeilen) return;
    if (!eintraegeVon(g.id).length) { tlInfo(t("Erst ein paar Einträge machen.", "Add a few entries first.")); return; }
    try {
      const code = await GrowTeilen.packen(GrowTeilen.ausTagebuch(D, g, tlOptionen()));
      const url = new URL(EN ? "shared-grow.html" : "grow-ansehen.html", location.href).href + "#g=" + code;
      $("tlUrl").value = url; $("tlOeffnen").href = url; $("tlErgebnis").hidden = false;
      if (navigator.share) { try { await navigator.share({ title: g.name, text: t("Mein Grow im Grow-Tagebuch", "My grow in the grow diary"), url }); return; } catch (e) {} }
      $("tlUrl").select();
    } catch (e) { tlInfo(t("Link konnte nicht erstellt werden.", "Could not create the link.")); }
  });
  $("tlKopieren").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("tlUrl").value); tlInfo(t("✓ Kopiert", "✓ Copied")); } catch (e) { $("tlUrl").select(); document.execCommand("copy"); tlInfo(t("✓ Kopiert", "✓ Copied")); }
  });
  $("tlBild").addEventListener("click", async () => {
    const g = grow(); if (!g || !window.GrowTeilen) return;
    tlInfo(t("Bild wird erstellt …", "Creating image …"));
    let foto = null;
    const mitFoto = eintraegeVon(g.id).filter(e => e.foto).pop();
    if (mitFoto) { try { foto = await fotoLaden(mitFoto.foto); } catch (e) {} }
    const blob = await GrowTeilen.bild(GrowTeilen.ausTagebuch(D, g, { notizen: false, stammbaum: true }), foto);
    const r = await GrowTeilen.teilenOderLaden(blob, `grow-${g.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "tagebuch"}.png`);
    tlInfo(r === "geladen" ? t("✓ Bild gespeichert", "✓ Image saved") : r === "geteilt" ? t("✓ Geteilt", "✓ Shared") : "");
  });

  // ---------- Start ----------
  laden();
  try { aktiv = localStorage.getItem(AKTIV); } catch (e) {}
  if (!D.grows.some(g => g.id === aktiv)) aktiv = D.grows.length ? D.grows[D.grows.length - 1].id : null;
  $("ersterGrow").addEventListener("click", () => { const n = neuerGrow(t("Mein erster Grow", "My first grow")); D.grows.push(n); aktiv = n.id; speichern(); merkeAktiv(); alles(); $("gName").focus(); $("gName").select(); });
  alles();
  // Aus dem Kreuzungs-Planer: #kreuzung=<mutter>,<vater>,<f1|f2|bx>
  if (/^#kreuzung=/.test(location.hash)) {
    const [km, kv, kg] = decodeURIComponent(location.hash.slice(10)).split(",");
    if (LEX[km] && LEX[kv]) {
      const kname = `${LEX[km][0]} × ${LEX[kv][0]}`, gen = kg === "f2" ? "F2" : kg === "bx" ? "BX1" : "F1";
      const da = D.genetiken.find(g => g.art === "kreuzung" && g.name === kname && g.generation === gen);
      if (da) gewaehlt = da.id;
      else if (confirm(t(`Kreuzung „${kname}“ (${gen}) im Tagebuch anlegen?`, `Add the cross "${kname}" (${gen}) to your diary?`))) {
        const mi = lexImport(km), vi = lexImport(kv);
        const x = { id: id(), name: kname, art: "kreuzung", mutter: mi, vater: vi, generation: gen, herkunft: t("Eigene Kreuzung", "Own cross"), datum: heuteISO(),
          notiz: t("Aus dem Kreuzungs-Planer übernommen.", "Added from the cross planner."), stecklinge: [] };
        D.genetiken.push(x); gewaehlt = x.id; speichern();
      }
      alles();
      setTimeout(() => { const el = $("genDetail") && !$("genDetail").hidden ? $("genDetail") : $("genetikKarte"); if (el) el.scrollIntoView({ block: "start" }); }, 50);
    }
  }
  // Schnittstelle für zeitraffer.js (nur lesen)
  // Eintrag von außen hinzufügen (z. B. Tageswerte vom Zeltwächter über den Fernblick), optional mit Foto
  async function eintragHinzufuegen(e, blob) {
    const g = grow(); if (!g) return false;
    const neu = { id: id(), grow: g.id, datum: heuteISO(), temp: null, rf: null, vpd: null, ec: null, ph: null, ppfd: null, wasser: null, notiz: "", erstellt: Date.now(), ...e };
    if (blob) { const key = "f" + neu.id; try { await fotoSpeichern(key, blob); neu.foto = key; } catch (x) {} }
    D.eintraege.push(neu); speichern(); alles();
    return true;
  }
  window.TAGEBUCH = { demo: DEMO, grow, eintraegeVon, fotoLaden, fotoSpeichern, fotoLoeschen, tageSeit, daten: () => D, eintragHinzufuegen, speichern, alles, pflanzeFilter: f => { pflanzeFilter = f || ""; listeZeichnen(); } };
  if (/^#sorte=/.test(location.hash)) {
    const lid = decodeURIComponent(location.hash.slice(7));
    if (LEX[lid]) { $("lexSuche").value = LEX[lid][0]; lexZeigen(lid); setTimeout(() => $("genetikKarte").scrollIntoView({ block: "start" }), 50); }
  }
})();
