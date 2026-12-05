// ============================================================
// GROW-RECHNER – Vereins-Planer: gemeinsame Logik (Seite + Widget)
// ============================================================
// Ein Vereinsplan = { name, zelte: [{ name, vorlage, typ, start, veg, bluete, gesamt, liter, wasser }] }
// Er wird NICHT auf einem Server gespeichert: nur im Browser (localStorage) und im Link (#v=…).
// Braucht duenger-vorlagen.js (VORLAGEN, growPlanWoche).
// ============================================================

const VEREIN = (() => {
  const MAX_ZELTE = 12;
  // Bewässerungsarten: wofür die Literzahl gilt und was zu beachten ist
  const BEWAESSERUNG = {
    kanne: { name: "Gießkanne", menge: "pro Gießkanne", tipp: "Gründlich gießen, bis unten etwas abläuft. Erst wieder gießen, wenn der Topf deutlich leichter ist." },
    tropf: { name: "Tropfbewässerung", menge: "pro Tankfüllung", tipp: "Tank frisch ansetzen, wenn die Woche wechselt, spätestens nach 7 Tagen. Bei Coco 10–20 % Drain pro Tag anpeilen und EC im Drain prüfen." },
    flut: { name: "Ebbe-Flut-Tisch", menge: "pro Tankfüllung", tipp: "Tank alle 7–10 Tage komplett wechseln. Dazwischen nachfüllen: bei steigendem EC mit Wasser, bei fallendem EC mit Nährlösung." },
    dwc: { name: "DWC / RDWC", menge: "pro Tankfüllung", tipp: "Wassertemperatur 18–21 °C halten, pH 5,5–6,0. Nachfüllen und pH-Korrektur rechnet der DWC-Rechner." }
  };
  const zahl = (x, min, max, std) => { const n = Number(x); return isFinite(n) ? Math.min(max, Math.max(min, n)) : std; };
  const text = (x, max) => String(x == null ? "" : x).replace(/[\u0000-\u001f<>]/g, "").slice(0, max);
  const heuteISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  function neuesZelt(i) {
    return { name: `Zelt ${i}`, vorlage: VORLAGEN["canna-coco"] ? "canna-coco" : Object.keys(VORLAGEN)[0], typ: "photo",
             start: heuteISO(), veg: 4, bluete: 9, gesamt: 11, liter: 10, wasser: "hart", bewaesserung: "kanne" };
  }

  // Alles prüfen, was aus Link oder Speicher kommt
  function pruefen(d) {
    if (!d || typeof d !== "object") return null;
    const zelte = (Array.isArray(d.zelte) ? d.zelte : []).slice(0, MAX_ZELTE).map((z, i) => ({
      name: text(z.name, 40) || `Zelt ${i + 1}`,
      vorlage: VORLAGEN[z.vorlage] ? z.vorlage : neuesZelt(1).vorlage,
      typ: z.typ === "auto" ? "auto" : "photo",
      start: /^\d{4}-\d{2}-\d{2}$/.test(z.start) ? z.start : heuteISO(),
      veg: Math.round(zahl(z.veg, 1, 16, 4)),
      bluete: Math.round(zahl(z.bluete, 6, 14, 9)),
      gesamt: Math.round(zahl(z.gesamt, 8, 16, 11)),
      liter: zahl(z.liter, 0.5, 2000, 10),
      wasser: z.wasser === "weich" ? "weich" : "hart",
      bewaesserung: BEWAESSERUNG[z.bewaesserung] ? z.bewaesserung : "kanne"
    }));
    return { name: text(d.name, 60), zelte };
  }

  function kodieren(d) {
    const json = JSON.stringify(pruefen(d));
    return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function dekodieren(s) {
    try {
      s = String(s).replace(/-/g, "+").replace(/_/g, "/");
      return pruefen(JSON.parse(decodeURIComponent(escape(atob(s)))));
    } catch (e) { return null; }
  }

  const datum = iso => { const [j, m, t] = iso.split("-").map(Number); return new Date(j, m - 1, t); };
  const tageZwischen = (a, b) => Math.round((b - a) / 86400000);
  const plusTage = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

  function eckdaten(z) {
    const veg = z.typ === "auto" ? 28 : z.veg * 7;
    const ernte = z.typ === "auto" ? z.gesamt * 7 : veg + z.bluete * 7;
    return { veg, ernte };
  }

  // Stand an einem Tag (Standard: heute)
  function stand(z, tag) {
    const h = tag || new Date();
    const heute = new Date(h.getFullYear(), h.getMonth(), h.getDate());
    const { veg, ernte } = eckdaten(z);
    const tage = tageZwischen(datum(z.start), heute);
    const r = growPlanWoche(z.vorlage, { tage, veg, ernte });
    return { tage, veg, ernte, zeile: r ? r.index : null, inBluete: r ? r.inBluete : false, woche: r ? r.woche : 0, vorbei: r ? r.vorbei : false, nochNicht: tage < 0 };
  }

  // Mengen einer Zeile als einfache Liste: [{ name, menge, einheit }]
  function mengen(z, zeile) {
    const v = VORLAGEN[z.vorlage], liste = [];
    if (!v || zeile == null) return liste;
    for (const p of v.produkte) {
      if (p.optional) continue;
      let x = p.ml[zeile];
      if (x && typeof x === "object" && !Array.isArray(x) && "hart" in x) x = x[z.wasser];
      if (x === null || x === undefined) continue;
      const einheit = typeof p.einheit === "object" ? p.einheit.de : (p.einheit || "ml");
      if (x === "spray" || (typeof x === "object" && !Array.isArray(x))) { liste.push({ name: p.name, menge: "Blattspray", einheit: "" }); continue; }
      const f = n => n.toLocaleString("de-DE", { maximumFractionDigits: n * z.liter < 10 ? 1 : 0 });
      const menge = Array.isArray(x) ? `${f(x[0] * z.liter)}–${f(x[1] * z.liter)}` : f(x * z.liter);
      liste.push({ name: p.name, menge, einheit });
    }
    return liste;
  }

  // Gießplan: Wochen mit gleicher Düngung zusammengefasst
  function plan(z) {
    const { ernte } = eckdaten(z), start = datum(z.start), bloecke = [];
    for (let t = 0; t <= ernte; t += 7) {
      const r = growPlanWoche(z.vorlage, { tage: t, ...eckdaten(z) });
      const zeile = r ? r.index : null;
      const letzter = bloecke[bloecke.length - 1];
      if (letzter && letzter.zeile === zeile) letzter.bis = plusTage(start, Math.min(t + 6, ernte));
      else bloecke.push({ zeile, von: plusTage(start, t), bis: plusTage(start, Math.min(t + 6, ernte)) });
    }
    return bloecke.map(b => ({ ...b, titel: b.zeile != null ? VORLAGEN[z.vorlage].wochen[b.zeile].de : "–", mengen: mengen(z, b.zeile) }));
  }

  const marke = key => { const v = VORLAGEN[key]; return typeof v.marke === "object" ? v.marke.de : v.marke; };
  const kurzDatum = d => d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });

  return { BEWAESSERUNG, neuesZelt, pruefen, kodieren, dekodieren, stand, mengen, plan, eckdaten, marke, kurzDatum, datum, plusTage, MAX_ZELTE };
})();
