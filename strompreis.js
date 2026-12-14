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
      const r = await fetch(URL_PREIS + "?tage=28&zone=" + encodeURIComponent(zone));
      const d = await r.json();
      if (!r.ok || !d.stunden) throw new Error((d.fehler || r.status) + (d.info ? ": " + d.info : ""));
      stunden = d.stunden; geladenFuer = zone;
      $("spInfo").textContent = "";
      rechnen();
    } catch (e) {
      $("spInfo").innerHTML = t("Die Börsenpreise konnten gerade nicht geladen werden. Versuch es in ein paar Minuten noch einmal.", "Couldn't load market prices right now. Please try again in a few minutes.") +
        `<br><small style="opacity:.6">(${String(e && e.message || e).replace(/[<>&]/g, "").slice(0, 160)})</small>`;
    }
  }

  // ---------- Rechnen und anzeigen ----------
  // Durchschnittsprofil (24 Werte) über mehrere Tage
  function mittelProfil(tageListe) {
    const p = new Array(24).fill(0);
    tageListe.forEach(d => d.preise.forEach((v, h) => { p[h] += v / tageListe.length; }));
    return p;
  }
  window.STROMPREIS_TEST.mittelProfil = mittelProfil;

  function rechnen() {
    merken();
    if (!stunden) return;
    const liste = tage(stunden);
    if (!liste.length) return;
    const heute = new Date(); const heuteTag = heute.getFullYear() + "-" + String(heute.getMonth() + 1).padStart(2, "0") + "-" + String(heute.getDate()).padStart(2, "0");
    const dauer = Math.min(24, Math.max(1, parseInt($("spStunden").value) || 18));
    const start = Math.min(23, Math.max(0, parseInt($("spStart").value) || 0));
    const kw = Math.max(0, parseFloat(String($("spWatt").value).replace(",", ".")) || 0) / 1000;
    const mwst = MWST[$("spZone").value] || 1.2;

    // 1. Feste Empfehlung: Durchschnitt der letzten Wochen (einmal einstellen, fertig)
    const vergangen = liste.filter(x => x.tag <= heuteTag);
    const basis = vergangen.length >= 3 ? vergangen : liste;
    const p = mittelProfil(basis);
    const best = bestesFenster(p, dauer);
    const kAkt = fensterKosten(p, start, dauer), kBest = fensterKosten(p, best, dauer);
    const ersparnisTag = (kAkt - kBest) * kw * mwst / 100;          // €
    const mittelAkt = kAkt / dauer, mittelBest = kBest / dauer;

    $("spErgebnis").hidden = false;
    $("spTag").textContent = t(`Feste Empfehlung aus den letzten ${basis.length} Tagen`, `Fixed recommendation from the last ${basis.length} days`);
    $("spBest").textContent = uhr(best) + t(" bis ", " to ") + uhr((best + dauer) % 24);
    $("spVergleich").innerHTML = best === start
      ? t("✅ Deine Licht-an-Zeit ist schon die günstigste. Nichts umstellen.", "✅ Your light-on time is already the cheapest. Nothing to change.")
      : t(`Zeitschaltuhr <b>einmal</b> umstellen und so lassen. Jetzt: ${uhr(start)} bis ${uhr((start + dauer) % 24)}, im Schnitt <b>${fmt(mittelAkt)} ct/kWh</b>. Empfehlung: im Schnitt <b>${fmt(mittelBest)} ct/kWh</b>.`,
          `Set your timer <b>once</b> and leave it. Now: ${uhr(start)} to ${uhr((start + dauer) % 24)}, average <b>${fmt(mittelAkt)} ct/kWh</b>. Recommended: average <b>${fmt(mittelBest)} ct/kWh</b>.`);
    $("spSpar").innerHTML = best === start ? "" : t(
      `Ersparnis mit ${fmt(kw * 1000, 0)} W: rund <b>${fmt(ersparnisTag * 30, 2)} € im Monat</b>, ohne dass du je wieder etwas umstellen musst.`,
      `Savings with ${fmt(kw * 1000, 0)} W: about <b>€${fmt(ersparnisTag * 30, 2)} per month</b>, without ever changing it again.`);
    zeichnen(p, best, start, dauer);

    // Gleich mitdenken: die andere Phase (18/6 im Wachstum, 12/12 in der Blüte)
    const andere = dauer === 12 ? 18 : 12;
    const bA = bestesFenster(p, andere);
    $("spAndere").innerHTML = t(`${andere === 12 ? "Für die Blüte (12/12)" : "Für das Wachstum (18/6)"}: am günstigsten <b>${uhr(bA)} bis ${uhr((bA + andere) % 24)}</b>.`,
      `${andere === 12 ? "For flower (12/12)" : "For veg (18/6)"}: cheapest <b>${uhr(bA)} to ${uhr((bA + andere) % 24)}</b>.`) +
      (andere === 12 ? t(" Beim Umstellen auf Blüte einfach diese Zeiten nehmen.", " Use these times when you switch to flower.") : "");

    // 2. Nur zur Info: morgen
    const morgen = liste.find(x => x.tag > heuteTag);
    if (morgen) {
      const bm = bestesFenster(morgen.preise, dauer);
      const kFest = fensterKosten(morgen.preise, best, dauer), kM = fensterKosten(morgen.preise, bm, dauer);
      const extra = (kFest - kM) * kw * mwst / 100;
      $("spMorgen").innerHTML = bm === best || extra < 0.02
        ? t("Morgen passt die feste Zeit auch: kein Grund, etwas zu ändern.", "Tomorrow the fixed time fits too: no reason to change anything.")
        : t(`Nur zur Info: Morgen wäre ${uhr(bm)} bis ${uhr((bm + dauer) % 24)} am günstigsten, das brächte nur ${fmt(extra, 2)} € mehr. Täglich umstellen lohnt sich nicht und stresst die Pflanzen.`,
            `Just for info: tomorrow ${uhr(bm)} to ${uhr((bm + dauer) % 24)} would be cheapest, worth only €${fmt(extra, 2)} more. Changing daily isn't worth it and stresses the plants.`);
    } else $("spMorgen").textContent = "";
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
    $("spGrafik").innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${t("Durchschnittlicher Strompreis pro Stunde", "Average electricity price per hour")}">${s}</svg>`;
  }

  ["spWatt", "spStunden", "spStart"].forEach(id => $(id).addEventListener("input", rechnen));
  $("spZone").addEventListener("change", laden);
  $("spLaden").addEventListener("click", laden);
  // Startzeit-Auswahl füllen
  if (!$("spStart").options.length) for (let h = 0; h < 24; h++) $("spStart").add(new Option(uhr(h), h));
  try { const g = JSON.parse(localStorage.getItem(KEY) || "{}"); if (g.spStart != null) $("spStart").value = g.spStart; } catch (e) {}
  laden();
})();
