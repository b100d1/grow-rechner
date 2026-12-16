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
    .zj-fuss{display:flex;gap:1rem;flex-wrap:wrap;margin:.8rem 0 0;font-size:.9rem}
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
    h += kachel("💡 " + t("Licht", "Light"), licht == null ? "–" : licht ? t("an", "on") : t("aus", "off"), "ok", lichtStunden(w));
    h += `</div>`;
    if (mitKlima) { const r = rat(mitKlima.temp, mitKlima.rh, vpd(mitKlima.temp, mitKlima.rh), licht); if (r) h += `<p class="zj-rat ${r[0] === "rot" ? "rot" : ""}">${r[1]}</p>`; }
    else if (letzt) h += `<p class="zj-klein">${t("Temperatur und Luftfeuchte kommen, sobald am Wächter ein Bluetooth-Klima-Sensor verbunden ist.", "Temperature and humidity appear once a Bluetooth climate sensor is connected to the guard.")} <a href="${WAECHTER}">${t("So geht's", "How to")}</a></p>`;

    // Fotos
    const fotos = [];
    if (d.foto) fotos.push([URL_FERN + "/foto?id=" + id + "&t=" + d.foto, d.foto, 1]);
    if (d.foto2) fotos.push([URL_FERN + "/foto?id=" + id + "&n=2&t=" + d.foto2, d.foto2, 2]);
    if (fotos.length) {
      h += `<div class="zj-fotos${fotoGross ? " gross" : ""}">${fotos.map(([src, zeit, n]) => `<figure><img src="${src}" alt="${t("Letztes Foto vom Zeltwächter", "Latest photo from the tent guard")}" loading="lazy" width="480" height="360"><figcaption>📷 ${fotos.length > 1 ? t(`Kamera ${n}, `, `Camera ${n}, `) : ""}${t("Foto von", "Photo from")} ${tagUhr(zeit, jetzt)}</figcaption></figure>`).join("")}</div>`;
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

    h += `<div class="zj-fuss"><a href="${FERNBLICK}#${id}">${t("Verlauf und „Frag dein Zelt“", "History and “Ask your tent”")} →</a><a href="${WAECHTER}">${t("Zeltwächter", "Tent guard")}</a></div>`;
    karte.innerHTML = h;
    karte.hidden = false;
    const box = karte.querySelector(".zj-fotos");
    if (box) box.addEventListener("click", e => { if (e.target.tagName === "IMG") { fotoGross = !fotoGross; box.classList.toggle("gross", fotoGross); } });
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

  let takt = null;
  function starten() {
    laden();
    if (takt) return;
    takt = setInterval(() => { if (document.visibilityState === "visible") laden(); }, 60e3);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") laden(); });
  }
  window.ZELTJETZT_TEST = { zeigen, rat, stufe, ziel, phase };
  if (id) starten(); else ohneWaechter();
})();
