// ============================================================
// GROW-RECHNER – Strompreis-Lichtplan (DE + EN)
// ============================================================
// Holt die Börsenstrompreise (Day-Ahead, Stundenmittel) über unseren Worker
// und sucht die günstigsten Stunden für die Licht-an-Phase. Vergleicht mit
// der aktuellen Startzeit und rechnet die Ersparnis pro Tag und Monat aus.
// Nur sinnvoll mit dynamischem Stromtarif (z. B. Tibber, Octopus, aWATTar).
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("stromPlan");
  if (!box) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const URL_PREIS = "https://grow-rechner-ki.grow-rechner-ki.workers.dev/strompreis";
  const KEY = "grow-rechner:strompreis";
  const fmt = (n, s = 1) => Number(n).toLocaleString(EN ? "en-GB" : "de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });
  const uhr = h => (EN ? String(h).padStart(2, "0") + ":00" : h + " Uhr");
  const MWST = { "DE-LU": 1.19, AT: 1.2, NL: 1.21, BE: 1.06, FR: 1.2, CH: 1.081, DK1: 1.25, DK2: 1.25, PL: 1.23, CZ: 1.21, SE3: 1.25, SE4: 1.25, NO1: 1.25, "IT-North": 1.1, ES: 1.21 };

  let stunden = null;      // [{t, ct}]
  let geladenFuer = "";

  // ---------- Werte merken ----------
  const felder = ["spZone", "spWatt", "spStunden", "spStart"];
  try {
    const g = JSON.parse(localStorage.getItem(KEY) || "{}");
    felder.forEach(id => { if (g[id] != null && $(id)) $(id).value = g[id]; });
  } catch (e) {}
  const merken = () => { try { const o = {}; felder.forEach(id => (o[id] = $(id).value)); localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };

  // ---------- Reine Rechnung (auch für Tests) ----------
  // preise: 24 Werte (ct/kWh) für Stunde 0..23; Fenster läuft über Mitternacht im Kreis
  function fensterKosten(preise, start, dauer) {
    let s = 0;
    for (let i = 0; i < dauer; i++) s += preise[(start + i) % 24];
    return s;
  }
  function bestesFenster(preise, dauer) {
    let best = 0, min = Infinity;
    for (let h = 0; h < 24; h++) { const k = fensterKosten(preise, h, dauer); if (k < min - 1e-9) { min = k; best = h; } }
    return best;
  }
  // Stunden (UTC-Sekunden) → Tage mit 24 Stunden in Ortszeit
  function tage(liste) {
    const m = new Map();
    for (const s of liste) {
      const d = new Date(s.t * 1000);
      const tag = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      if (!m.has(tag)) m.set(tag, new Array(24).fill(null));
      m.get(tag)[d.getHours()] = s.ct;
    }
    // Zeitumstellung: fehlende Stunde mit Nachbarwert füllen, nur Tage mit mind. 23 Werten
    const out = [];
    for (const [tag, p] of m) {
      if (p.filter(x => x != null).length < 23) continue;
      for (let h = 0; h < 24; h++) if (p[h] == null) p[h] = p[(h + 23) % 24] ?? p[(h + 1) % 24];
      out.push({ tag, preise: p });
    }
    return out;
  }
  window.STROMPREIS_TEST = { fensterKosten, bestesFenster, tage };

  // ---------- Laden ----------
  async function laden() {
    const zone = $("spZone").value;
    if (geladenFuer === zone && stunden) return rechnen();
    $("spInfo").textContent = t("Lade Börsenpreise …", "Loading market prices …");
    try {
      const r = await fetch(URL_PREIS + "?zone=" + encodeURIComponent(zone));
      const d = await r.json();
      if (!r.ok || !d.stunden) throw new Error(d.fehler || r.status);
      stunden = d.stunden; geladenFuer = zone;
      $("spInfo").textContent = "";
      rechnen();
    } catch (e) {
      $("spInfo").textContent = t("Die Börsenpreise konnten gerade nicht geladen werden. Versuch es in ein paar Minuten noch einmal.", "Couldn't load market prices right now. Please try again in a few minutes.");
    }
  }

  // ---------- Rechnen und anzeigen ----------
  function rechnen() {
    merken();
    if (!stunden) return;
    const liste = tage(stunden);
    if (!liste.length) return;
    const heute = new Date(); const heuteTag = heute.getFullYear() + "-" + String(heute.getMonth() + 1).padStart(2, "0") + "-" + String(heute.getDate()).padStart(2, "0");
    const tag = liste.find(x => x.tag > heuteTag) || liste.find(x => x.tag === heuteTag) || liste[liste.length - 1];
    const istMorgen = tag.tag > heuteTag;
    const p = tag.preise;
    const dauer = Math.min(24, Math.max(1, parseInt($("spStunden").value) || 18));
    const start = Math.min(23, Math.max(0, parseInt($("spStart").value) || 0));
    const kw = Math.max(0, parseFloat(String($("spWatt").value).replace(",", ".")) || 0) / 1000;
    const mwst = MWST[$("spZone").value] || 1.2;

    const best = bestesFenster(p, dauer);
    const kAkt = fensterKosten(p, start, dauer), kBest = fensterKosten(p, best, dauer);
    const ersparnisTag = (kAkt - kBest) * kw * mwst / 100;          // €
    const mittelAkt = kAkt / dauer, mittelBest = kBest / dauer;

    $("spErgebnis").hidden = false;
    $("spTag").textContent = istMorgen ? t("Preise für morgen", "Prices for tomorrow") : t("Preise für heute (die Preise für morgen kommen meist gegen 13 Uhr)", "Prices for today (tomorrow's prices usually arrive around 1 pm)");
    $("spBest").textContent = uhr(best) + t(" bis ", " to ") + uhr((best + dauer) % 24);
    $("spVergleich").innerHTML = best === start
      ? t("✅ Deine Licht-an-Zeit ist schon die günstigste.", "✅ Your light-on time is already the cheapest.")
      : t(`Jetzt: ${uhr(start)} bis ${uhr((start + dauer) % 24)}, im Schnitt <b>${fmt(mittelAkt)} ct/kWh</b>. Günstigste Zeit: im Schnitt <b>${fmt(mittelBest)} ct/kWh</b>.`,
          `Now: ${uhr(start)} to ${uhr((start + dauer) % 24)}, average <b>${fmt(mittelAkt)} ct/kWh</b>. Cheapest window: average <b>${fmt(mittelBest)} ct/kWh</b>.`);
    $("spSpar").innerHTML = best === start ? "" : t(
      `Ersparnis mit ${fmt(kw * 1000, 0)} W: etwa <b>${fmt(ersparnisTag, 2)} € pro Tag</b>, rund <b>${fmt(ersparnisTag * 30, 2)} € im Monat</b>.`,
      `Savings with ${fmt(kw * 1000, 0)} W: about <b>€${fmt(ersparnisTag, 2)} per day</b>, roughly <b>€${fmt(ersparnisTag * 30, 2)} per month</b>.`);
    zeichnen(p, best, start, dauer);
  }

  function zeichnen(p, best, start, dauer) {
    const W = 720, H = 260, L = 46, U = 34, O = 14, bw = (W - L - 4) / 24;
    const max = Math.max(...p, 1), min = Math.min(...p, 0);
    const y = v => O + (1 - (v - min) / (max - min)) * (H - O - U);
    const imFenster = (h, s) => ((h - s + 24) % 24) < dauer;
    let s = "";
    for (let h = 0; h < 24; h++) {
      const x = L + h * bw;
      const farbe = imFenster(h, best) ? "var(--accent, #9be15d)" : "var(--muted, #8a968c)";
      s += `<rect x="${(x + 2).toFixed(1)}" y="${Math.min(y(p[h]), y(0)).toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${Math.max(1, Math.abs(y(0) - y(p[h]))).toFixed(1)}" rx="3" fill="${farbe}" opacity="${imFenster(h, best) ? 1 : .45}"><title>${uhr(h)}: ${fmt(p[h])} ct/kWh</title></rect>`;
      if (imFenster(h, start) && best !== start) s += `<rect x="${(x + 2).toFixed(1)}" y="${H - U + 4}" width="${(bw - 4).toFixed(1)}" height="5" rx="2" fill="#e0a84f"/>`;
      if (h % 6 === 0) s += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 4}" font-size="22" text-anchor="middle" fill="currentColor" opacity=".7">${h}</text>`;
    }
    [min, (min + max) / 2, max].forEach(v => { s += `<text x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" font-size="20" text-anchor="end" fill="currentColor" opacity=".6">${fmt(v, 0)}</text>`; });
    $("spGrafik").innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${t("Strompreis pro Stunde", "Electricity price per hour")}">${s}</svg>`;
  }

  ["spZone", "spWatt", "spStunden", "spStart"].forEach(id => $(id).addEventListener("input", () => (id === "spZone" ? laden() : rechnen())));
  $("spZone").addEventListener("change", laden);
  $("spLaden").addEventListener("click", laden);
  // Startzeit-Auswahl füllen
  if (!$("spStart").options.length) for (let h = 0; h < 24; h++) $("spStart").add(new Option(uhr(h), h));
  try { const g = JSON.parse(localStorage.getItem(KEY) || "{}"); if (g.spStart != null) $("spStart").value = g.spStart; } catch (e) {}
  laden();
})();
