// ============================================================
// GROW-RECHNER – Cockpit-Extras (heute.html / en/today.html), DE + EN
//   • ⚠️ Frühwarnung: Tagebuch-Werte der letzten 7 Tage (pH, Temperatur, Luftfeuchte, VPD)
//     laufen aus dem Zielbereich oder darauf zu. Dazu: Dünger-Vorrat wird knapp (grow-rechner:vorrat, vorrat.js).
//   • 📆 Wochenrückblick: sonntags und montags eine Karte mit Fotos und Werten der Woche.
// Liest grow-rechner:guide, grow-rechner:tagebuch2, grow-rechner:vorrat und die Fotos (IndexedDB grow-rechner-fotos).
// Schreibt nur grow-rechner:rueckblick (welche Woche schon weggeklickt wurde).
// Braucht grow-guide-kern.js (GROWGUIDE) und läuft nach cockpit.js.
// ============================================================
(function () {
  "use strict";
  const platz = document.getElementById("ggPlatz");
  if (!platz || !window.GROWGUIDE) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const s = lies("grow-rechner:guide");
  if (!s || !s.start || !s.an || s.beendet) return;
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const heute = iso(new Date());
  const tageZwischen = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const tage = tageZwischen(s.start, heute);
  if (tage < 0) return;
  const r = GROWGUIDE.tag({ tage, auto: s.auto, outdoor: !!s.outdoor, startDatum: s.start, bluete: s.bluete ? tageZwischen(s.start, s.bluete) : null, medium: s.medium, lang: EN ? "en" : "de" });
  const phase = r.phase.k;
  const L = n => (EN ? { tagebuch: "diary.html", vpd: "vpd-calculator.html", diagnose: "diagnosis.html", duenger: "nutrient-calculator.html", klima: "heating-cooling-calculator.html" }
    : { tagebuch: "tagebuch.html", vpd: "vpd-rechner.html", diagnose: "diagnose.html", duenger: "duenger-rechner.html", klima: "klima-rechner.html" })[n];
  const zahl = (w, st) => w.toLocaleString(EN ? "en-GB" : "de-DE", { minimumFractionDigits: st, maximumFractionDigits: st });
  const sicher = x => String(x).replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));

  // ---------- Tagebuch: aktiver Grow und Einträge ----------
  const D = lies("grow-rechner:tagebuch2");
  let aktiv = null; try { aktiv = localStorage.getItem("grow-rechner:tagebuch2-aktiv"); } catch (e) {}
  const g = D && Array.isArray(D.grows) && D.grows.length ? (D.grows.find(x => x.id === aktiv) || D.grows[D.grows.length - 1]) : null;
  const eintraege = g && Array.isArray(D.eintraege) ? D.eintraege.filter(e => e.grow === g.id && e.datum).sort((a, b) => a.datum.localeCompare(b.datum) || String(a.id).localeCompare(String(b.id))) : [];
  const seit = n => eintraege.filter(e => tageZwischen(e.datum, heute) <= n && e.datum <= heute);

  // ---------- Zielbereiche je Phase ----------
  const hydro = s.medium === "coco" || s.medium === "hydro";
  const PH = hydro ? [5.5, 6.5] : [6.0, 7.0];
  const RF = { keimen: [65, 80], keimling: [65, 75], wachstum: [50, 70], stretch: [45, 60], bluete: [40, 55], reife: [35, 50] }[phase] || [40, 70];
  const VPD = { keimen: [0.4, 0.8], keimling: [0.4, 0.8], wachstum: [0.8, 1.2], stretch: [1.0, 1.4], bluete: [1.0, 1.5], reife: [1.2, 1.6] }[phase] || [0.8, 1.4];
  const TEMP = [18, 30];
  const MESS = [
    { k: "ph", name: "pH", e: "", st: 1, b: PH, link: "duenger",
      hoch: t("Der pH-Wert ist zu hoch. Dann kann die Pflanze Eisen, Mangan und Phosphor schlecht aufnehmen. Gießwasser mit pH-Minus nachstellen.", "pH is too high. The plant then struggles to take up iron, manganese and phosphorus. Adjust your water with pH down."),
      tief: t("Der pH-Wert ist zu niedrig. Dann fehlen schnell Calcium und Magnesium. Gießwasser weniger ansäuern oder mit pH-Plus anheben.", "pH is too low. Calcium and magnesium get locked out fast. Acidify less or raise it with pH up.") },
    { k: "temp", name: t("Temperatur", "Temperature"), e: " °C", st: 1, b: TEMP, link: "klima",
      hoch: t("Zu warm im Zelt. Abluft höher stellen, Lampe etwas dimmen oder das Licht in die kühlere Nacht legen.", "Too warm in the tent. Raise the exhaust, dim the light a bit or move lights-on to the cooler night."),
      tief: t("Zu kalt im Zelt. Licht in die kalte Nacht legen, Abluft drosseln oder eine kleine Heizmatte nutzen.", "Too cold in the tent. Run the light during the cold night, slow the exhaust or use a small heat mat.") },
    { k: "rf", name: t("Luftfeuchte", "Humidity"), e: " %", st: 0, b: RF, link: "vpd",
      hoch: t("Die Luftfeuchte ist für diese Phase zu hoch. Das fördert Schimmel. Mehr Abluft, Umluft und notfalls einen Entfeuchter.", "Humidity is too high for this phase. That invites mold. More exhaust, more airflow and a dehumidifier if needed."),
      tief: t("Die Luftfeuchte ist für diese Phase zu niedrig. Die Pflanze verdunstet zu viel. Abluft drosseln oder einen Luftbefeuchter nutzen.", "Humidity is too low for this phase. The plant loses too much water. Slow the exhaust or use a humidifier.") },
    { k: "vpd", name: "VPD", e: " kPa", st: 2, b: VPD, link: "vpd",
      hoch: t("Der VPD ist zu hoch: Die Luft ist für die Temperatur zu trocken.", "VPD is too high: the air is too dry for the temperature."),
      tief: t("Der VPD ist zu niedrig: Die Luft ist für die Temperatur zu feucht.", "VPD is too low: the air is too humid for the temperature.") },
  ];

  // ---------- Frühwarnung ----------
  const hinweise = [];
  const woche = seit(7);
  for (const m of MESS) {
    const w = woche.map(e => e[m.k]).filter(x => typeof x === "number" && isFinite(x));
    if (!w.length) continue;
    const [lo, hi] = m.b, last = w[w.length - 1], spanne = hi - lo;
    const raus = x => (x > hi ? "hoch" : x < lo ? "tief" : null);
    let art = null, text = "";
    if (w.length >= 2 && raus(last) && raus(last) === raus(w[w.length - 2])) {
      art = raus(last);
      text = t(`Seit mindestens 2 Einträgen ${art === "hoch" ? "zu hoch" : "zu niedrig"}`, `${art === "hoch" ? "Too high" : "Too low"} for at least 2 entries`);
    } else if (raus(last)) {
      art = raus(last);
      text = t(`Letzter Wert ${art === "hoch" ? "zu hoch" : "zu niedrig"}`, `Last value ${art === "hoch" ? "too high" : "too low"}`);
    } else if (w.length >= 3) {
      const [a, b, c] = w.slice(-3);
      if (a < b && b < c && c > hi - spanne * 0.2) { art = "hoch"; text = t("Steigt seit 3 Einträgen und ist bald zu hoch", "Rising for 3 entries, soon too high"); }
      else if (a > b && b > c && c < lo + spanne * 0.2) { art = "tief"; text = t("Fällt seit 3 Einträgen und ist bald zu niedrig", "Falling for 3 entries, soon too low"); }
    }
    if (!art) continue;
    // Noch im Ziel, aber auf dem Weg hinaus: nur den Tipp (letzter Satz) zeigen, nicht „ist zu hoch“
    const saetze = m[art].split(/(?<=\.) /), rat = raus(last) ? m[art] : t("Noch passt es. ", "Still fine. ") + (saetze.length > 1 ? saetze[saetze.length - 1] : t("Behalte den Wert im Blick.", "Keep an eye on it."));
    hinweise.push({ sym: art === "hoch" ? "↗" : "↘", titel: `${m.name}: ${zahl(last, m.st)}${m.e}`, unter: `${text}. ${t("Ziel", "Target")} ${zahl(lo, m.st)} ${t("bis", "to")} ${zahl(hi, m.st)}${m.e}.`, rat, link: L(m.link) });
  }

  // Dünger-Vorrat (vorrat.js im Dünger-Rechner)
  const V = lies("grow-rechner:vorrat");
  if (V && Array.isArray(V.flaschen)) {
    for (const f of V.flaschen) {
      if (!(f.ml > 0) || !(f.proWoche > 0) || !f.stand) continue;
      const rest = f.ml - f.proWoche * Math.max(0, tageZwischen(f.stand, heute)) / 7;
      const reicht = Math.floor(rest / f.proWoche * 7);
      if (reicht > 14) continue;
      hinweise.push({ sym: "🧴", titel: rest <= 0 ? t(`${sicher(f.name)} ist wahrscheinlich leer`, `${sicher(f.name)} is probably empty`) : t(`${sicher(f.name)} reicht noch ca. ${reicht} ${reicht === 1 ? "Tag" : "Tage"}`, `${sicher(f.name)} lasts about ${reicht} more ${reicht === 1 ? "day" : "days"}`),
        unter: t(`Noch etwa ${Math.max(0, Math.round(rest))} ml, du brauchst etwa ${Math.round(f.proWoche)} ml pro Woche.`, `About ${Math.max(0, Math.round(rest))} ml left, you use about ${Math.round(f.proWoche)} ml per week.`),
        rat: t("Rechtzeitig nachkaufen, damit kein Dünger-Wechsel mitten in der Blüte nötig ist.", "Restock in time so you don't have to switch nutrients mid-flower."), link: L("duenger") + "#vorratKarte" });
    }
  }

  const nachCockpit = () => document.getElementById("cockpit") || platz;
  if (hinweise.length) {
    const k = document.createElement("section");
    k.className = "card cx-warn"; k.id = "fruehwarnung";
    k.innerHTML = `<h2 style="margin-top:0">⚠️ ${t("Frühwarnung", "Early warning")}</h2>
      <p class="cx-klein">${t("Aus deinen Tagebuch-Werten der letzten 7 Tage. Lieber jetzt reagieren als später Schäden suchen.", "From your diary values of the last 7 days. Better to act now than to look for damage later.")}</p>
      <ul class="cx-liste">${hinweise.map(h => `<li><span aria-hidden="true">${h.sym}</span><div><b>${h.titel}</b><small>${h.unter}</small><p>${h.rat} <a href="${h.link}">${t("Mehr", "More")} →</a></p></div></li>`).join("")}</ul>`;
    platz.parentNode.insertBefore(k, platz.nextSibling);
  }

  // ---------- Wochenrückblick (sonntags und montags) ----------
  const wt = new Date().getDay();
  const wocheId = (() => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - (wt === 1 ? 7 : 0)); return iso(d); })();   // Montag der Woche, um die es geht
  let weg = null; try { weg = localStorage.getItem("grow-rechner:rueckblick"); } catch (e) {}
  if ((wt === 0 || wt === 1) && weg !== wocheId && tage >= 6 && g) {
    const w7 = seit(6);
    const fotos = w7.filter(e => e.foto).slice(-4);
    const mittel = k => { const v = w7.map(e => e[k]).filter(x => typeof x === "number" && isFinite(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    const kz = [[t("Einträge", "Entries"), w7.length, 0, ""], [t("Fotos", "Photos"), w7.filter(e => e.foto).length, 0, ""], [t("Ø Temperatur", "Avg temp"), mittel("temp"), 1, " °C"], [t("Ø Luftfeuchte", "Avg humidity"), mittel("rf"), 0, " %"], ["Ø pH", mittel("ph"), 1, ""]]
      .filter(x => x[1] != null);
    const k = document.createElement("section");
    k.className = "card cx-rueck"; k.id = "wochenrueckblick";
    k.innerHTML = `<button type="button" class="cx-zu" aria-label="${t("Ausblenden", "Hide")}">✕</button>
      <h2 style="margin-top:0">📆 ${t("Deine Woche", "Your week")} <small>${t("Woche", "Week")} ${r.woche} · ${sicher(r.phase.name)}</small></h2>
      ${w7.length ? `<div class="cx-zahlen">${kz.map(([n, v, st, e]) => `<div><b>${zahl(v, st)}${e}</b><small>${n}</small></div>`).join("")}</div>`
        : `<p>${t("Diese Woche gab es keinen Eintrag. Schon ein Foto pro Woche reicht, dann siehst du später im Zeitraffer, wie sie gewachsen ist.", "No entries this week. One photo a week is enough to see her grow in the time-lapse later.")}</p>`}
      ${fotos.length ? `<div class="cx-fotos">${fotos.map(e => `<img data-foto="${sicher(e.foto)}" alt="${t("Foto vom", "Photo from")} ${sicher(e.datum)}">`).join("")}</div>` : ""}
      <p class="cx-klein" style="margin-bottom:0">${t("Heute", "Today")}: ${sicher(r.tagText)}. <a href="${L("tagebuch")}">${t("Zum Tagebuch", "Open diary")} →</a></p>`;
    const nach = document.getElementById("fruehwarnung") || nachCockpit();
    nach.parentNode.insertBefore(k, nach.nextSibling);
    k.querySelector(".cx-zu").addEventListener("click", () => { try { localStorage.setItem("grow-rechner:rueckblick", wocheId); } catch (e) {} k.remove(); });
    if (fotos.length && window.indexedDB) {
      const q = indexedDB.open("grow-rechner-fotos", 1);
      q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains("fotos")) q.result.createObjectStore("fotos"); };
      q.onsuccess = () => {
        const db = q.result;
        k.querySelectorAll("img[data-foto]").forEach(img => {
          try { const g2 = db.transaction("fotos").objectStore("fotos").get(img.dataset.foto); g2.onsuccess = () => { if (g2.result) img.src = URL.createObjectURL(g2.result); else img.remove(); }; } catch (e) { img.remove(); }
        });
      };
    }
  }

  const stil = document.createElement("style");
  stil.textContent = `.cx-warn{border:1px solid #e0a040}.cx-klein{color:var(--muted);font-size:.86rem;margin:.2rem 0 .7rem}
    .cx-liste{list-style:none;margin:0;padding:0;display:grid;gap:.7rem}.cx-liste li{display:flex;gap:.7rem;align-items:flex-start}
    .cx-liste li>span{font-size:1.3rem;width:1.8rem;text-align:center;line-height:1.3}.cx-liste b{display:block}.cx-liste small{display:block;color:var(--muted);font-size:.84rem}
    .cx-liste p{margin:.3rem 0 0;font-size:.92rem}
    .cx-rueck{position:relative}.cx-rueck h2 small{font-size:.8rem;font-weight:400;color:var(--muted);margin-left:.4rem}
    .cx-zu{position:absolute;top:.7rem;right:.7rem;width:2.2rem;height:2.2rem;border-radius:50%;border:0;background:var(--card2,#18261c);color:var(--text);cursor:pointer}
    .cx-zahlen{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:.5rem;margin:.4rem 0 .8rem}
    .cx-zahlen div{border:1px solid var(--border);border-radius:12px;padding:.5rem;text-align:center}.cx-zahlen b{display:block;font-size:1.15rem}.cx-zahlen small{color:var(--muted);font-size:.78rem}
    .cx-fotos{display:grid;grid-template-columns:repeat(4,1fr);gap:.4rem;margin-bottom:.8rem}.cx-fotos img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;background:var(--card2,#18261c)}`;
  document.head.appendChild(stil);
})();
