// ============================================================
// GROW-RECHNER – Cockpit: „Im Zelt gerade“ (heute.html / en/today.html), DE + EN
// ============================================================
// Zeigt oben im Cockpit, was der Zeltwächter gerade misst:
//   • Temperatur, Luftfeuchte, VPD und Licht, jeweils mit „passt / zu hoch / zu niedrig“
//     passend zur Phase aus dem Grow-Guide (grow-rechner:guide, GROWGUIDE)
//   • das letzte Foto vom Wächter (Kamera 1 und, falls gekoppelt, Kamera 2)
//   • die letzte Meldung und (nur Profi) Min/Max der letzten 24 Stunden
// Quelle ist der Fernblick-Worker (fern-worker/): GET /lesen?id=… und /foto?id=…
// Die Kennung kommt von diesem Gerät: eigener Fernblick (grow-rechner:fernblick, wenn
// dieses Handy selbst der Wächter ist) oder zuletzt geöffneter Fernblick-Link
// (grow-rechner:fernblick-gemerkt). Ohne Kennung: Hinweis zum Verbinden (Link einfügen)
// und, falls vorhanden, die letzten Werte aus dem Tagebuch (grow-rechner:tagebuch2).
// Schreibt nur grow-rechner:fernblick-gemerkt (beim Verbinden). Aktualisiert sich jede Minute.
// ============================================================
(function () {
  "use strict";
  const platz = document.getElementById("ggPlatz");
  if (!platz) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const URL_FERN = window.FERN_URL || "https://grow-rechner-fern.grow-rechner-ki.workers.dev";
  const MERK = "grow-rechner:fernblick-gemerkt";
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const fmt = (n, s = 1) => Number(n).toLocaleString(EN ? "en-US" : "de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });
  const us = () => EN && typeof window.usEinheiten === "function" && window.usEinheiten();
  const grad = c => us() ? fmt(c * 9 / 5 + 32) + " °F" : fmt(c) + " °C";
  const uhr = ms => new Date(ms).toLocaleTimeString(EN ? "en-GB" : "de-DE", { hour: "2-digit", minute: "2-digit" });
  const sicher = s => String(s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const svp = tc => 0.6108 * Math.exp((17.27 * tc) / (tc + 237.3));
  const vpd = (temp, rh) => Math.max(0, svp(temp - 2) - svp(temp) * rh / 100);
  const FERNBLICK = EN ? "remote-view.html" : "fernblick.html";
  const WAECHTER = EN ? "tent-guard.html" : "zeltwaechter.html";
  const TAGEBUCH = EN ? "diary.html" : "tagebuch.html";

  // ---------- Phase aus dem Grow-Guide ----------
  const s = lies("grow-rechner:guide"), p = lies("grow-rechner:profil") || {};
  const heute = (() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); })();
  const tageZwischen = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  function phaseJetzt() {
    if (!s || !s.start) return null;
    if (s.beendet) return s.trocknung && !s.trocknung.aus ? "trocknen" : null;
    if (!s.an || !window.GROWGUIDE) return null;
    const tage = tageZwischen(s.start, heute);
    if (tage < 0) return null;
    try {
      return GROWGUIDE.tag({ tage, auto: s.auto, outdoor: !!s.outdoor, startDatum: s.start, bluete: s.bluete ? tageZwischen(s.start, s.bluete) : null, medium: s.medium, lang: EN ? "en" : "de" }).phase.k;
    } catch (e) { return null; }
  }
  const phase = phaseJetzt();
  const outdoor = (s && s.outdoor) || p.ort === "outdoor";

  // Zielbereiche je Phase: Temperatur Licht an / Licht aus, Luftfeuchte, VPD
  const ZIEL = {
    keimen:   { an: [22, 27], aus: [20, 25], rh: [60, 75], vpd: [0.4, 0.8] },
    keimling: { an: [22, 27], aus: [20, 25], rh: [60, 75], vpd: [0.4, 0.8] },
    wachstum: { an: [22, 28], aus: [18, 24], rh: [50, 70], vpd: [0.8, 1.2] },
    stretch:  { an: [21, 27], aus: [17, 23], rh: [45, 60], vpd: [1.0, 1.5] },
    bluete:   { an: [20, 27], aus: [17, 22], rh: [40, 55], vpd: [1.0, 1.5] },
    reife:    { an: [20, 26], aus: [16, 22], rh: [40, 50], vpd: [1.1, 1.6] },
    trocknen: { an: [15, 21], aus: [15, 21], rh: [52, 65], vpd: null },
  };
  const GRUND = { an: [18, 30], aus: [16, 26], rh: [40, 70], vpd: [0.6, 1.6] };
  const ziel = ZIEL[phase] || GRUND;
  const PHASENNAME = {
    keimen: t("zum Keimen", "for germination"), keimling: t("für Keimlinge", "for seedlings"), wachstum: t("im Wachstum", "in veg"),
    stretch: t("im Stretch", "in the stretch"), bluete: t("in der Blüte", "in flower"), reife: t("kurz vor der Ernte", "close to harvest"), trocknen: t("zum Trocknen", "for drying"),
  };
  // Einstufung: "ok" | "tief" | "hoch" (mit kleiner Toleranz, damit es nicht ständig rot wird)
  const stufe = (w, [min, max], tol) => w < min - tol ? "tief" : w > max + tol ? "hoch" : "ok";

  // Ein kurzer Rat für den wichtigsten Ausreißer (null = alles im Rahmen)
  function rat(temp, rh, v, licht) {
    const zt = licht === 0 ? ziel.aus : ziel.an;
    const st = stufe(temp, zt, 0.5), sr = stufe(rh, ziel.rh, 3);
    const wo = PHASENNAME[phase] || "";
    if (temp > 35) return ["rot", t("Viel zu heiß im Zelt! Abluft und Lampe sofort prüfen.", "Far too hot in the tent! Check exhaust and light right away.")];
    if (temp < 12) return ["rot", t("Viel zu kalt im Zelt! Heizung prüfen.", "Far too cold in the tent! Check the heating.")];
    if (sr === "hoch" && (phase === "bluete" || phase === "reife" || phase === "trocknen"))
      return ["rot", t(`Luftfeuchte ${wo} zu hoch, Schimmelgefahr. Abluft stärker stellen oder Entfeuchter an.`, `Humidity too high ${wo}, mould risk. Turn up the exhaust or switch on a dehumidifier.`)];
    if (st === "hoch") return ["gelb", t(`Etwas zu warm ${wo}. Abluft stärker stellen oder Lampe dimmen.`, `A bit too warm ${wo}. Turn up the exhaust or dim the light.`)];
    if (st === "tief") return ["gelb", t(`Etwas zu kalt ${wo}. Abluft drosseln oder eine kleine Heizung dazu.`, `A bit too cold ${wo}. Turn down the exhaust or add a small heater.`)];
    if (sr === "hoch") return ["gelb", t(`Luftfeuchte ${wo} etwas hoch. Abluft etwas stärker stellen.`, `Humidity a bit high ${wo}. Turn the exhaust up a little.`)];
    if (sr === "tief") return ["gelb", t(`Luft ${wo} etwas trocken. Luftbefeuchter oder ein nasses Handtuch ins Zelt.`, `Air a bit dry ${wo}. Use a humidifier or hang a wet towel in the tent.`)];
    if (ziel.vpd && v != null && licht !== 0) {
      const sv = stufe(v, ziel.vpd, 0.1);
      if (sv !== "ok") return ["gelb", sv === "hoch" ? t("VPD etwas hoch: Die Pflanze verdunstet viel. Luftfeuchte leicht anheben.", "VPD a bit high: the plant is losing a lot of water. Raise humidity slightly.")
                                                     : t("VPD etwas niedrig: Die Luft ist feucht für die Temperatur. Abluft leicht anheben.", "VPD a bit low: the air is humid for the temperature. Raise the exhaust slightly.")];
    }
    return null;
  }

  // ---------- Kennung finden ----------
  function kennung() {
    const eigen = lies("grow-rechner:fernblick");
    if (eigen && eigen.an && eigen.id) return eigen.id;
    const liste = lies(MERK);
    return Array.isArray(liste) && liste[0] ? String(liste[0]) : null;
  }
  let id = kennung();

  // ---------- Karte ----------
  const karte = document.createElement("section");
  karte.className = "card zj-karte";
  karte.id = "zeltJetzt";
  karte.hidden = true;
  platz.parentNode.insertBefore(karte, platz.nextSibling);

  const stil = document.createElement("style");
  stil.textContent = `.zj-kopf{display:flex;align-items:baseline;justify-content:space-between;gap:.6rem;flex-wrap:wrap;margin-bottom:.7rem}.zj-kopf h2{margin:0}
    .zj-stand{font-size:.85rem;color:var(--muted)}.zj-stand.alt{color:#e0a84f}
    .zj-werte{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:.5rem}
    .zj-wert{border:1px solid var(--border);border-radius:14px;padding:.6rem .75rem;display:flex;flex-direction:column;gap:.1rem}
    .zj-wert small{color:var(--muted);font-size:.8rem}.zj-wert b{font-size:1.45rem;line-height:1.2;font-variant-numeric:tabular-nums}
    .zj-wert em{font-style:normal;font-size:.8rem;font-weight:600}.zj-ok em{color:#9be15d}.zj-tief em,.zj-hoch em{color:#e0c04f}.zj-rot em{color:#e0704f}
    .zj-hoch,.zj-tief{border-color:#e0c04f66}.zj-rot{border-color:#e0704f88}
    .zj-rat{margin:.7rem 0 0;padding:.5rem .75rem;border-radius:12px;border-left:4px solid #e0c04f;background:#e0c04f14}.zj-rat.rot{border-color:#e0704f;background:#e0704f14}
    .zj-fotos{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.5rem;margin:.8rem 0 0}
    .zj-fotos figure{margin:0}.zj-fotos img{display:block;width:100%;border-radius:12px;background:#0003;aspect-ratio:4/3;object-fit:cover;cursor:zoom-in}
    .zj-fotos.gross{grid-template-columns:1fr}.zj-fotos.gross img{aspect-ratio:auto;object-fit:contain;cursor:zoom-out}
    .zj-fotos figcaption{font-size:.8rem;color:var(--muted);margin-top:.25rem}
    .zj-klein{font-size:.85rem;color:var(--muted);margin:.6rem 0 0}.zj-meldung{margin:.6rem 0 0;font-size:.9rem}
    .zj-fuss{display:flex;gap:.6rem 1rem;flex-wrap:wrap;align-items:center;margin:.8rem 0 0;font-size:.9rem}
    .zj-tb{font:inherit;font-weight:600;padding:.45rem .9rem;border-radius:999px;border:1px solid var(--accent);background:none;color:var(--accent);cursor:pointer}.zj-tb:disabled{opacity:.5}
    .zj-kurve{margin:.8rem 0 0}.zj-kurve small{display:flex;gap:.8rem;flex-wrap:wrap;font-size:.78rem}
    .zj-vergleich h3{margin:1rem 0 0;font-size:1rem}
    .zj-verbinden{display:flex;gap:.4rem;flex-wrap:wrap;margin:.6rem 0 0}.zj-verbinden input{flex:1 1 220px;min-width:0}`;
  document.head.appendChild(stil);

  function kachel(name, wert, st, text) {
    return `<div class="zj-wert zj-${st}"><small>${name}</small><b>${wert}</b>${text ? `<em>${text}</em>` : ""}</div>`;
  }
  const STUFE_TEXT = { ok: t("passt", "good"), tief: t("zu niedrig", "too low"), hoch: t("zu hoch", "too high") };
  const TEMP_TEXT = { ok: t("passt", "good"), tief: t("zu kalt", "too cold"), hoch: t("zu warm", "too warm") };

  function werteHtml(temp, rh, licht) {
    const v = vpd(temp, rh);
    const zt = licht === 0 ? ziel.aus : ziel.an;
    const st = temp > 35 || temp < 12 ? "rot" : stufe(temp, zt, 0.5);
    const sr = stufe(rh, ziel.rh, 3);
    const srAnzeige = sr === "hoch" && (phase === "bluete" || phase === "reife" || phase === "trocknen") ? "rot" : sr;
    let h = kachel("🌡️ " + t("Temperatur", "Temperature"), grad(temp), st, st === "rot" ? (temp > 35 ? t("viel zu heiß", "far too hot") : t("viel zu kalt", "far too cold")) : TEMP_TEXT[st]);
    h += kachel("💧 " + t("Luftfeuchte", "Humidity"), fmt(rh, 0) + " %", srAnzeige, STUFE_TEXT[sr]);
    if (ziel.vpd) {
      const sv = licht === 0 ? null : stufe(v, ziel.vpd, 0.1);
      h += kachel("🍃 VPD", fmt(v, 2) + " kPa", sv || "ok", sv ? STUFE_TEXT[sv] : t("Nacht", "night"));
    }
    return h;
  }

  // ---------- Mit Wächter-Daten ----------
  let fotoGross = false;
  function zeigen(d) {
    const w = d.werte || [], jetzt = d.jetzt || Date.now();
    const letzt = w[w.length - 1];
    const mitKlima = [...w].reverse().find(x => x.temp != null && x.rh != null);
    const licht = letzt && letzt.licht != null ? letzt.licht : null;
    if (mitKlima) { // für die Status-Karte im Cockpit (cockpit-pflanze.js)
      window.ZELT_LIVE = { temp: mitKlima.temp, rh: mitKlima.rh, licht, zeit: mitKlima.t };
      document.dispatchEvent(new CustomEvent("zelt:live", { detail: window.ZELT_LIVE }));
    }

    let stand;
    if (!letzt) stand = `<span class="zj-stand alt">⏳ ${d.da === false ? t("Noch keine Werte. Läuft der Zeltwächter mit Fernblick?", "No readings yet. Is the tent guard running with remote view?") : t("Seit 24 Stunden keine Werte.", "No readings for 24 hours.")}</span>`;
    else {
      const min = Math.round((jetzt - letzt.t) / 60e3);
      stand = min > 15
        ? `<span class="zj-stand alt">⚠️ ${t(`Wächter sendet seit ${min > 90 ? Math.round(min / 60) + " Std." : min + " Min."} nicht (WLAN, Akku, Strom?)`, `Guard silent for ${min > 90 ? Math.round(min / 60) + " h" : min + " min"} (Wi-Fi, battery, power?)`)}</span>`
        : `<span class="zj-stand">🟢 ${t("Live", "Live")} · ${min <= 0 ? t("gerade eben", "just now") : t(`vor ${min} Min.`, `${min} min ago`)}</span>`;
    }

    let h = `<div class="zj-kopf"><h2>📡 ${t("Im Zelt gerade", "In the tent now")}</h2>${stand}</div>`;
    h += `<div class="zj-werte">`;
    if (mitKlima) h += werteHtml(mitKlima.temp, mitKlima.rh, licht);
    const lc = lichtCheck(w);
    const lux = letzt && letzt.lux != null ? " · " + Math.round(letzt.lux).toLocaleString(EN ? "en-GB" : "de-DE") + " lx" : "";   // nur von der Zeltwächter-Box
    h += kachel("💡 " + t("Licht", "Light"), licht == null ? "–" : (licht ? t("an", "on") : t("aus", "off")) + lux, lc ? "hoch" : "ok", lichtStunden(w));
    h += `</div>`;
    if (mitKlima) { const r = rat(mitKlima.temp, mitKlima.rh, vpd(mitKlima.temp, mitKlima.rh), licht); if (r) h += `<p class="zj-rat ${r[0] === "rot" ? "rot" : ""}">${r[1]}</p>`; }
    else if (letzt) h += `<p class="zj-klein">${t("Temperatur und Luftfeuchte kommen, sobald am Wächter ein Bluetooth-Klima-Sensor verbunden ist.", "Temperature and humidity appear once a Bluetooth climate sensor is connected to the guard.")} <a href="${WAECHTER}">${t("So geht's", "How to")}</a></p>`;
    if (lc) h += `<p class="zj-rat">${lc}</p>`;
    h += kurve(w, jetzt);

    // Fotos
    const fotos = [];
    if (d.foto) fotos.push([URL_FERN + "/foto?id=" + id + "&t=" + d.foto, d.foto, 1]);
    if (d.foto2) fotos.push([URL_FERN + "/foto?id=" + id + "&n=2&t=" + d.foto2, d.foto2, 2]);
    if (fotos.length) {
      h += `<div class="zj-fotos${fotoGross ? " gross" : ""}">${fotos.map(([src, zeit, n]) => `<figure><img src="${src}" alt="${t("Letztes Foto vom Zeltwächter", "Latest photo from the tent guard")}" loading="lazy" width="480" height="360"><figcaption>📷 ${fotos.length > 1 ? t(`Kamera ${n}, `, `Camera ${n}, `) : ""}${t("Foto von", "Photo from")} ${tagUhr(zeit, jetzt)}</figcaption></figure>`).join("")}</div>`;
      h += `<div class="zj-vergleich" hidden></div>`;
    } else if (letzt) h += `<p class="zj-klein">📷 ${t("Noch kein Foto. Am Wächter unter Fernblick „Foto mitschicken“ einschalten.", "No photo yet. On the guard, switch on “Send a photo” under remote view.")}</p>`;

    // Profi: 24 Stunden und letzte Meldung
    const k = w.filter(x => x.temp != null && x.rh != null);
    if (k.length >= 2) {
      const mm = f => [Math.min(...k.map(f)), Math.max(...k.map(f))];
      const [t0, t1] = mm(x => x.temp), [r0, r1] = mm(x => x.rh);
      h += `<p class="zj-klein" data-profi>${t("Letzte 24 Std.:", "Last 24 h:")} ${grad(t0)} ${t("bis", "to")} ${grad(t1)} · ${fmt(r0, 0)} ${t("bis", "to")} ${fmt(r1, 0)} %</p>`;
    }
    const m = (d.meldungen || []).find(x => jetzt - x.t < 864e5);
    if (m) h += `<p class="zj-meldung">🔔 <span class="zj-stand">${tagUhr(m.t, jetzt)}</span> ${sicher(m.text)}</p>`;

    h += `<div class="zj-fuss">${mitKlima || d.foto ? `<button type="button" class="zj-tb">📝 ${t("Ins Tagebuch übernehmen", "Save to diary")}</button>` : ""}<a href="${FERNBLICK}#${id}">${t("Verlauf und „Frag dein Zelt“", "History and “Ask your tent”")} →</a><a href="${WAECHTER}">${t("Zeltwächter", "Tent guard")}</a></div>`;
    karte.innerHTML = h;
    karte.hidden = false;
    const box = karte.querySelector(".zj-fotos");
    if (box) box.addEventListener("click", e => { if (e.target.tagName === "IMG") { fotoGross = !fotoGross; box.classList.toggle("gross", fotoGross); } });
    const tb = karte.querySelector(".zj-tb");
    if (tb) tb.addEventListener("click", () => insTagebuch(d, mitKlima, licht));
    if (tbInfo) karte.querySelector(".zj-fuss").insertAdjacentHTML("afterend", `<p class="zj-klein zj-tbinfo">${tbInfo}</p>`);
    vergleich(d, licht);
  }

  // ---------- 24-Stunden-Kurve (nur Profi) ----------
  function kurve(w, jetzt) {
    const k = w.filter(x => x.temp != null && x.rh != null);
    if (k.length < 6) return "";
    const W = 600, H = 120, O = 8, U = 20, von = jetzt - 864e5;
    const x = tt => ((tt - von) / 864e5 * W).toFixed(1);
    const tMin = Math.min(...k.map(p => p.temp)) - 0.5, tMax = Math.max(...k.map(p => p.temp)) + 0.5;
    const yT = v => (O + (1 - (v - tMin) / (tMax - tMin)) * (H - O - U)).toFixed(1), yR = v => (O + (1 - v / 100) * (H - O - U)).toFixed(1);
    let svg = "", start = null;
    w.forEach((p, i) => {
      if (p.licht === 1 && start === null) start = p.t;
      if (start !== null && (p.licht !== 1 || i === w.length - 1)) { svg += `<rect x="${x(start)}" y="${O}" width="${Math.max(2, x(p.t) - x(start))}" height="${H - O - U}" fill="#f1c36b" opacity=".13"/>`; start = null; }
    });
    svg += `<path d="${k.map((p, i) => (i ? "L" : "M") + x(p.t) + " " + yT(p.temp)).join(" ")}" fill="none" stroke="#e0894f" stroke-width="2.5"/>`;
    svg += `<path d="${k.map((p, i) => (i ? "L" : "M") + x(p.t) + " " + yR(p.rh)).join(" ")}" fill="none" stroke="#5aa0f0" stroke-width="2.5"/>`;
    [0, 6, 12, 18, 24].forEach(hh => { const tt = von + hh * 3600e3; svg += `<text x="${Math.min(W - 18, Math.max(18, x(tt)))}" y="${H - 4}" font-size="13" text-anchor="middle" fill="currentColor" opacity=".55">${uhr(tt)}</text>`; });
    return `<div class="zj-kurve" data-profi><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${t("Temperatur und Luftfeuchte der letzten 24 Stunden", "Temperature and humidity over the last 24 hours")}">${svg}</svg>
      <small><span style="color:#e0894f">━ ${t("Temperatur", "Temperature")}</span> <span style="color:#5aa0f0">━ ${t("Luftfeuchte", "Humidity")}</span> <span style="color:#f1c36b">▮ ${t("Licht an", "Light on")}</span></small></div>`;
  }

  // ---------- Licht-Check: passen die Lichtstunden zur Phase? ----------
  function lichtStundenZahl(w) {
    if (w.length < 2 || w[w.length - 1].t - w[0].t < 20 * 3600e3 || w.every(p => p.licht == null)) return null;
    let min = 0; for (let i = 1; i < w.length; i++) if (w[i - 1].licht === 1) min += Math.min(30, (w[i].t - w[i - 1].t) / 60e3);
    return min / 60;
  }
  function lichtCheck(w) {
    const h = lichtStundenZahl(w);
    if (h == null || !phase || outdoor || phase === "trocknen") return null;
    const std = n => fmt(n, 0);
    if (s && s.auto) {
      if (h < 15) return t(`Licht war nur ${std(h)} Std. an. Autoflowers wachsen am besten mit 18 bis 20 Std. Zeitschaltuhr prüfen.`, `Light was only on for ${std(h)} h. Autoflowers do best with 18 to 20 h. Check the timer.`);
      return null;
    }
    if (phase === "stretch" || phase === "bluete" || phase === "reife") {
      if (h > 12.75) return t(`Licht war ${std(h)} Std. an. In der Blüte sollen es 12 Std. sein, sonst blüht sie schlechter. Zeitschaltuhr prüfen.`, `Light was on for ${std(h)} h. In flower it should be 12 h, otherwise flowering suffers. Check the timer.`);
      if (h < 10.5) return t(`Licht war nur ${std(h)} Std. an. In der Blüte sind 12 Std. richtig. Zeitschaltuhr prüfen.`, `Light was only on for ${std(h)} h. 12 h is right in flower. Check the timer.`);
    } else if (phase === "wachstum" || phase === "keimling") {
      if (h < 15) return t(`Licht war nur ${std(h)} Std. an. Im Wachstum braucht sie 18 Std., sonst fängt sie zu früh an zu blühen.`, `Light was only on for ${std(h)} h. In veg she needs 18 h, otherwise she may start flowering too early.`);
    }
    return null;
  }

  // ---------- Ins Tagebuch übernehmen (gleiche Datenstruktur wie tagebuch.js) ----------
  let tbInfo = "";
  function fotoDb() {
    return new Promise((ok, nein) => {
      if (!window.indexedDB) return nein(new Error("idb"));
      const r = indexedDB.open("grow-rechner-fotos", 1);
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains("fotos")) r.result.createObjectStore("fotos"); };
      r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error);
    });
  }
  async function insTagebuch(d, k, licht) {
    const knopf = karte.querySelector(".zj-tb"); if (knopf) knopf.disabled = true;
    const D = lies("grow-rechner:tagebuch2");
    let aktiv = null; try { aktiv = localStorage.getItem("grow-rechner:tagebuch2-aktiv"); } catch (e) {}
    const g = D && Array.isArray(D.grows) ? (D.grows.find(x => x.id === aktiv) || D.grows[D.grows.length - 1]) : null;
    if (!g) { tbInfo = t(`Du hast noch keinen Grow im <a href="${TAGEBUCH}">Tagebuch</a>. Leg dort zuerst einen an.`, `You have no grow in the <a href="${TAGEBUCH}">diary</a> yet. Create one there first.`); zeigen(d); return; }
    D.eintraege = Array.isArray(D.eintraege) ? D.eintraege : [];
    const eid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const temp = k ? Math.round(k.temp * 10) / 10 : null, rf = k ? Math.round(k.rh) : null;
    const e = { id: eid, grow: g.id, datum: heute, temp, rf, vpd: k ? vpd(temp, rf) : null, versatz: 2, ec: null, ph: null, ppfd: null, wasser: null,
      notiz: t("📡 Vom Zeltwächter", "📡 From the tent guard") + (licht != null ? (licht ? t(", Licht an", ", light on") : t(", Licht aus", ", light off")) : "") + (k ? `, ${uhr(k.t)}` : ""), quelle: "waechter" };
    if (d.foto) {
      try {
        const blob = await (await fetch(URL_FERN + "/foto?id=" + id + "&t=" + d.foto)).blob();
        if (blob && blob.size > 500) { const db = await fotoDb(); await new Promise((ok, f) => { const tx = db.transaction("fotos", "readwrite"); tx.objectStore("fotos").put(blob, "f-" + eid); tx.oncomplete = ok; tx.onerror = () => f(tx.error); }); e.foto = "f-" + eid; }
      } catch (err) {}
    }
    D.eintraege.push(e);
    try { localStorage.setItem("grow-rechner:tagebuch2", JSON.stringify(D)); }
    catch (err) { tbInfo = t("Speichern nicht möglich. Ist der Speicher voll?", "Could not save. Is storage full?"); zeigen(d); return; }
    tbInfo = t(`✅ Bei „${sicher(g.name)}“ gespeichert${e.foto ? ", mit Foto" : ""}. <a href="${TAGEBUCH}">Ansehen →</a>`, `✅ Saved to “${sicher(g.name)}”${e.foto ? " with photo" : ""}. <a href="${TAGEBUCH}">View →</a>`);
    zeigen(d);
  }

  // ---------- Wachstum im Vergleich: ein Foto pro Tag auf diesem Gerät, daneben das von vor einer Woche ----------
  const ARCHIV_TAGE = 60;
  let archivDb = null, vergleichUrl = null, vergleichTag = null;
  function archiv() {
    if (archivDb) return archivDb;
    archivDb = new Promise((ok, nein) => {
      if (!window.indexedDB) return nein(new Error("idb"));
      const r = indexedDB.open("grow-rechner-zeltfotos", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("tage", { keyPath: "tag" });
      r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error);
    });
    return archivDb;
  }
  const isoVon = ms => { const x = new Date(ms); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  async function vergleich(d, licht) {
    const platzV = karte.querySelector(".zj-vergleich");
    if (!platzV || !d.foto) return;
    try {
      const db = await archiv();
      const alle = await new Promise(ok => { const r = db.transaction("tage").objectStore("tage").getAll(); r.onsuccess = () => ok(r.result || []); r.onerror = () => ok([]); });
      // heutiges Foto merken (eins pro Tag, gern das erste ab 10 Uhr bei Licht an, damit die Bilder vergleichbar sind)
      const tag = isoVon(d.foto), heutiges = alle.find(x => x.tag === tag), stunde = new Date(d.foto).getHours();
      if (!heutiges || (heutiges.stunde < 10 && stunde >= 10)) {
        const blob = await (await fetch(URL_FERN + "/foto?id=" + id + "&t=" + d.foto)).blob();
        if (blob && blob.size > 500) {
          const tx = db.transaction("tage", "readwrite"), st = tx.objectStore("tage");
          st.put({ tag, t: d.foto, stunde, blob });
          alle.filter(x => tageZwischen(x.tag, heute) > ARCHIV_TAGE).forEach(x => st.delete(x.tag));
        }
      }
      // das Foto von vor etwa einer Woche (5 bis 9 Tage, am liebsten genau 7)
      const kandidaten = alle.map(x => ({ x, n: tageZwischen(x.tag, tag) })).filter(o => o.n >= 5 && o.n <= 9).sort((a, b) => Math.abs(a.n - 7) - Math.abs(b.n - 7));
      if (!kandidaten.length) return;
      const alt = kandidaten[0];
      if (vergleichTag !== alt.x.tag) { if (vergleichUrl) URL.revokeObjectURL(vergleichUrl); vergleichUrl = URL.createObjectURL(alt.x.blob); vergleichTag = alt.x.tag; }
      platzV.innerHTML = `<h3>🌱 ${t("Wachstum im Vergleich", "Growth comparison")}</h3><div class="zj-fotos"><figure><img src="${vergleichUrl}" alt="${t("Foto von vor einer Woche", "Photo from a week ago")}"><figcaption>${t(`vor ${alt.n} Tagen`, `${alt.n} days ago`)}</figcaption></figure><figure><img src="${URL_FERN}/foto?id=${id}&t=${d.foto}" alt="${t("Foto von jetzt", "Photo from now")}"><figcaption>${t("jetzt", "now")}</figcaption></figure></div>`;
      platzV.hidden = false;
    } catch (e) {}
  }
  function tagUhr(ms, jetzt) {
    const d = new Date(ms), heuteStr = new Date(jetzt).toDateString();
    if (d.toDateString() === heuteStr) return uhr(ms);
    if (d.toDateString() === new Date(jetzt - 864e5).toDateString()) return t("gestern ", "yesterday ") + uhr(ms);
    return d.toLocaleDateString(EN ? "en-GB" : "de-DE", { day: "2-digit", month: "2-digit" }) + " " + uhr(ms);
  }
  function lichtStunden(w) {
    if (w.length < 2 || w[w.length - 1].t - w[0].t < 20 * 3600e3) return "";
    let min = 0; for (let i = 1; i < w.length; i++) if (w[i - 1].licht === 1) min += Math.min(30, (w[i].t - w[i - 1].t) / 60e3);
    return t(`${Math.round(min / 60)} Std. an in 24 Std.`, `${Math.round(min / 60)} h on in 24 h`);
  }

  async function laden() {
    if (!id) return;
    try {
      const r = await fetch(URL_FERN + "/lesen?id=" + id, { cache: "no-store" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.fehler || r.status);
      zeigen(d);
    } catch (e) {
      if (karte.hidden || !karte.querySelector(".zj-werte")) {
        karte.innerHTML = `<div class="zj-kopf"><h2>📡 ${t("Im Zelt gerade", "In the tent now")}</h2><span class="zj-stand alt">${t("Werte gerade nicht erreichbar. Neuer Versuch in einer Minute.", "Readings not reachable right now. Retrying in a minute.")}</span></div>`;
        karte.hidden = false;
      }
    }
  }

  // ---------- Ohne Wächter-Verbindung ----------
  function tagebuchLetzter() {
    const D = lies("grow-rechner:tagebuch2");
    if (!D || !Array.isArray(D.eintraege)) return null;
    const mit = D.eintraege.filter(e => e && e.temp != null && e.rf != null && e.datum).sort((a, b) => String(a.datum).localeCompare(String(b.datum)));
    const e = mit[mit.length - 1];
    return e && tageZwischen(e.datum, heute) <= 7 ? e : null;
  }
  function ohneWaechter() {
    if (outdoor) return;
    const e = tagebuchLetzter();
    // Einfach-Modus bleibt ruhig: nur zeigen, wenn es Tagebuch-Werte gibt oder ein Wächter geplant ist
    const sichtbar = e || p.waechter;
    if (!sichtbar && !(s && s.an)) return;
    let h = `<div class="zj-kopf"><h2>📡 ${e ? t("Zuletzt im Zelt gemessen", "Last tent reading") : t("Zeltwerte hier sehen", "See tent readings here")}</h2>${e ? `<span class="zj-stand">${t("aus dem Tagebuch", "from your diary")}, ${new Date(e.datum + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "de-DE", { day: "2-digit", month: "2-digit" })}</span>` : ""}</div>`;
    if (e) {
      h += `<div class="zj-werte">${werteHtml(e.temp, e.rf, 1)}</div>`;
      const r = rat(e.temp, e.rf, vpd(e.temp, e.rf), 1); if (r) h += `<p class="zj-rat ${r[0] === "rot" ? "rot" : ""}">${r[1]}</p>`;
    }
    h += `<p class="zj-klein">${t("Live-Werte und das letzte Foto aus dem Zelt erscheinen hier, wenn ein altes Handy als Zeltwächter mit eingeschaltetem Fernblick läuft. Öffne den Fernblick-Link einmal auf diesem Handy oder füge ihn hier ein:", "Live readings and the latest photo from your tent show up here when an old phone runs as tent guard with remote view on. Open the remote view link once on this phone or paste it here:")}</p>
      <form class="zj-verbinden"><input type="text" inputmode="url" autocomplete="off" placeholder="${t("Fernblick-Link einfügen", "Paste remote view link")}" aria-label="${t("Fernblick-Link", "Remote view link")}"><button type="submit" class="btn">${t("Verbinden", "Connect")}</button></form>
      <p class="zj-klein zj-info" aria-live="polite"></p>
      <div class="zj-fuss"><a href="${WAECHTER}">${t("Zeltwächter einrichten", "Set up tent guard")} →</a>${e ? `<a href="${TAGEBUCH}">${t("Werte eintragen", "Log readings")}</a>` : ""}</div>`;
    karte.innerHTML = h;
    karte.hidden = false;
    if (!sichtbar) karte.dataset.profi = "";
    karte.querySelector(".zj-verbinden").addEventListener("submit", ev => {
      ev.preventDefault();
      const roh = karte.querySelector(".zj-verbinden input").value.trim();
      const neu = (roh.match(/#([a-z0-9]{16,40})\s*$/) || roh.match(/^([a-z0-9]{16,40})$/) || [])[1];
      if (!neu) { karte.querySelector(".zj-info").textContent = t("Das ist kein Fernblick-Link. Er endet mit # und einer langen Kennung.", "That's not a remote view link. It ends with # and a long ID."); return; }
      try { const l = lies(MERK) || []; localStorage.setItem(MERK, JSON.stringify([neu, ...l.filter(x => x !== neu)].slice(0, 5))); } catch (err) {}
      id = neu; delete karte.dataset.profi; starten();
    });
  }

  // Kennung für die Morgen-Nachricht (sw.js liest sie aus demselben Cache wie die Guide-Daten)
  function spiegeln() {
    try { if (id && "caches" in window) caches.open("grow-rechner-guide").then(c => c.put(location.origin + "/zelt-kennung.json", new Response(JSON.stringify({ id }), { headers: { "content-type": "application/json" } }))).catch(() => {}); } catch (e) {}
  }
  let takt = null;
  function starten() {
    spiegeln();
    laden();
    if (takt) return;
    takt = setInterval(() => { if (document.visibilityState === "visible") laden(); }, 60e3);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") laden(); });
  }
  window.ZELTJETZT_TEST = { zeigen, rat, stufe, ziel, phase, lichtCheck };
  if (id) starten(); else ohneWaechter();
})();
