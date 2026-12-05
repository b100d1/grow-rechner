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
      bewaesserung: BEWAESSERUNG[z.bewaesserung] ? z.bewaesserung : "kanne",
      verbrauch: z.verbrauch === "" || z.verbrauch == null ? null : zahl(z.verbrauch, 0, 100000, null)
    }));
    const preise = {};
    if (d.preise && typeof d.preise === "object")
      Object.entries(d.preise).slice(0, 60).forEach(([k, v]) => { const n = Number(v); if (isFinite(n) && n > 0) preise[text(k, 60)] = Math.min(n, 10000); });
    return { name: text(d.name, 60), zelte, preise };
  }

  function kodieren(d) {
    // Standardwerte weglassen, damit Link und QR-Code kurz bleiben (pruefen() setzt sie beim Lesen wieder)
    const k = pruefen(d);
    k.zelte = k.zelte.map(z => {
      const o = { ...z };
      if (o.verbrauch == null) delete o.verbrauch;
      if (o.wasser === "hart") delete o.wasser;
      if (o.bewaesserung === "kanne") delete o.bewaesserung;
      if (o.typ === "photo") { delete o.typ; delete o.gesamt; } else { delete o.veg; delete o.bluete; }
      return o;
    });
    if (!Object.keys(k.preise).length) delete k.preise;
    if (!k.name) delete k.name;
    const json = JSON.stringify(k);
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

  // Liter Nährlösung pro Woche: eigener Wert oder Schätzung aus Kannen-/Tankgröße
  const STD_MISCHUNGEN = { kanne: 3, tropf: 1, flut: 1.3, dwc: 1.2 };
  const wochenLiter = z => z.verbrauch != null ? z.verbrauch : z.liter * STD_MISCHUNGEN[z.bewaesserung];

  // Menge pro Liter als Zahl (Mitte einer Spanne), null wenn kein Dünger
  function proLiter(z, zeile) {
    const v = VORLAGEN[z.vorlage], liste = [];
    if (!v || zeile == null) return liste;
    for (const p of v.produkte) {
      if (p.optional) continue;
      let x = p.ml[zeile];
      if (x && typeof x === "object" && !Array.isArray(x) && "hart" in x) x = x[z.wasser];
      if (x === null || x === undefined || x === "spray" || (typeof x === "object" && !Array.isArray(x))) continue;
      const wert = Array.isArray(x) ? (x[0] + x[1]) / 2 : x;
      if (!wert) continue;
      const einheit = typeof p.einheit === "object" ? p.einheit.de : (p.einheit || "ml");
      liste.push({ name: p.name, wert, einheit });
    }
    return liste;
  }

  // Gesamtbedarf aller Zelte von heute bis zur Ernte (Zelte, die noch nicht laufen: ganzer Durchgang)
  function bedarf(d) {
    const heute = new Date(), summe = {};
    for (const z of d.zelte) {
      const { veg, ernte } = eckdaten(z), start = datum(z.start), wl = wochenLiter(z);
      const ab = Math.max(0, tageZwischen(start, new Date(heute.getFullYear(), heute.getMonth(), heute.getDate())));
      for (let t = ab; t < ernte; t += 7) {
        const tage = Math.min(7, ernte - t);
        const r = growPlanWoche(z.vorlage, { tage: t, veg, ernte });
        if (!r) continue;
        for (const p of proLiter(z, r.index)) {
          const key = `${marke(z.vorlage)}|${p.name}|${p.einheit}`;
          summe[key] = summe[key] || { marke: marke(z.vorlage), name: p.name, einheit: p.einheit, menge: 0 };
          summe[key].menge += p.wert * wl * tage / 7;
        }
      }
    }
    return Object.values(summe).sort((a, b) => a.marke.localeCompare(b.marke) || a.name.localeCompare(b.name));
  }

  // Termine für den Kalender: Wochenwechsel (neue Mischung), Blütebeginn, Ernte
  function termine(d) {
    const liste = [], h = new Date(), gestern = new Date(h.getFullYear(), h.getMonth(), h.getDate() - 1);
    for (const z of d.zelte) {
      const { veg, ernte } = eckdaten(z), start = datum(z.start);
      for (const b of plan(z)) {
        const m = b.mengen.length ? b.mengen.map(x => `${x.name}: ${x.menge} ${x.einheit}`).join(", ") : "nur Wasser";
        liste.push({ tag: b.von, titel: `${z.name}: ${b.titel}`, text: `Neue Mischung (${BEWAESSERUNG[z.bewaesserung].menge}, ${z.liter} l): ${m}` });
      }
      if (z.typ === "photo") liste.push({ tag: plusTage(start, veg), titel: `${z.name}: Blüte starten (12/12)`, text: "Lichtzeit auf 12 Stunden umstellen." });
      liste.push({ tag: plusTage(start, ernte), titel: `${z.name}: Erntezeit`, text: "Geplantes Ende des Durchgangs. Trichome prüfen." });
    }
    return liste.filter(t => t.tag >= gestern).sort((a, b) => a.tag - b.tag);
  }
  function ics(d, filter) {
    const f = t => `${t.getFullYear()}${String(t.getMonth() + 1).padStart(2, "0")}${String(t.getDate()).padStart(2, "0")}`;
    const esc = s => String(s).replace(/\\/g, "\\\\").replace(/[,;]/g, m => "\\" + m).replace(/\n/g, "\\n");
    const jetzt = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const zeilen = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//grow-rechner.com//Vereins-Planer//DE", "CALSCALE:GREGORIAN",
      `X-WR-CALNAME:${esc(d.name ? "Düngeplan " + d.name : "Düngeplan")}`];
    termine(d).filter(filter || (() => true)).forEach((t, i) => {
      zeilen.push("BEGIN:VEVENT", `UID:${f(t.tag)}-${i}-${Math.random().toString(36).slice(2, 8)}@grow-rechner.com`, `DTSTAMP:${jetzt}`,
        `DTSTART;VALUE=DATE:${f(t.tag)}`, `DTEND;VALUE=DATE:${f(plusTage(t.tag, 1))}`, `SUMMARY:${esc(t.titel)}`, `DESCRIPTION:${esc(t.text)}`,
        "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(t.titel)}`, "TRIGGER:PT9H", "END:VALARM", "END:VEVENT");
    });
    zeilen.push("END:VCALENDAR");
    return zeilen.join("\r\n");
  }

  const marke = key => { const v = VORLAGEN[key]; return typeof v.marke === "object" ? v.marke.de : v.marke; };
  const kurzDatum = d => d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });

  return { BEWAESSERUNG, wochenLiter, bedarf, termine, ics, neuesZelt, pruefen, kodieren, dekodieren, stand, mengen, plan, eckdaten, marke, kurzDatum, datum, plusTage, MAX_ZELTE };
})();
