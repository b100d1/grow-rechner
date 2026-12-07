// ============================================================
// GROW-RECHNER – Outdoor-Kalender für Deutschland
// ============================================================
// Grobe Richtwerte je Region: Rausstellen nach den letzten Frösten, Blütebeginn photoperiodischer
// Pflanzen (abhängig von der Tageslänge, also vom Breitengrad), erster Frost und Herbst-Risiko.
// Nichts wird gespeichert oder gesendet. Sorten und Blütezeiten aus sorten-daten.js.
// ============================================================
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  // Monat 0-basiert. raus: frühestes Rausstellen; bluete: typischer Blütebeginn (Photoperiode); frost: erster Frost im Mittel
  const REGIONEN = {
    nord: { name: "Norddeutschland / Küste", raus: [4, 15], bluete: [7, 5], frost: [9, 25], tipp: "Feuchte Herbste: Sorten mit kurzer Blüte (8–9 Wochen) wählen und auf Schimmel achten." },
    mitte: { name: "Mitte / Flachland", raus: [4, 15], bluete: [6, 31], frost: [9, 20], tipp: "Klassisch: nach den Eisheiligen raus, Ernte Ende September bis Mitte Oktober." },
    sued: { name: "Süden / Weinbaugebiete", raus: [4, 5], bluete: [6, 27], frost: [9, 25], tipp: "Warm und lang: Auch Sorten mit 10 Wochen Blüte werden meist rechtzeitig fertig." },
    hoch: { name: "Mittelgebirge / Alpenvorland", raus: [4, 25], bluete: [6, 31], frost: [9, 1], tipp: "Kurze Saison: Autoflower oder Sorten mit 8 Wochen Blüte, frühe Nachtfröste einplanen." }
  };
  const fmt = d => d.toLocaleDateString("de-DE", { day: "numeric", month: "long" });
  const kurz = d => d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
  const plus = (d, tage) => { const x = new Date(d); x.setDate(x.getDate() + tage); return x; };
  const jahr = () => { const h = new Date(); return h.getMonth() >= 10 ? h.getFullYear() + 1 : h.getFullYear(); };
  const datum = ([m, t], j) => new Date(j, m, t);

  // Sorten aus dem Lexikon (Blütewochen = obere Grenze der Angabe)
  const S = window.SORTEN || {};
  const sorten = Object.entries(S).filter(([, x]) => x[6] && x[1] !== "Z").map(([id, x]) => ({ id, n: x[0], w: parseInt(String(x[6]).split("–").pop()) || 9 })).sort((a, b) => a.n.localeCompare(b.n));
  $("sortenListe").innerHTML = sorten.map(s => `<option value="${s.n}">`).join("");
  $("sorte").addEventListener("input", () => {
    const s = sorten.find(x => x.n.toLowerCase() === $("sorte").value.trim().toLowerCase());
    if (s) { $("wochen").value = s.w; $("sorteInfo").textContent = `Blütezeit laut Sorten-Lexikon: ca. ${S[s.id][6]} Wochen`; }
    else $("sorteInfo").textContent = "";
    rechnen();
  });

  let plan = null;
  function rechnen() {
    const r = REGIONEN[$("region").value], auto = $("typ").value === "auto", wochen = Math.max(6, Math.min(14, +$("wochen").value || 9)), j = jahr();
    const raus = datum(r.raus, j), frost = datum(r.frost, j);
    const vorzucht = auto ? 0 : 21;                       // Photoperiode: 3 Wochen drinnen vorziehen
    const keim = plus(raus, -vorzucht - (auto ? 0 : 0));
    let bluete, ernte;
    if (auto) { bluete = plus(raus, 28); ernte = plus(raus, (wochen + 3) * 7); }
    else { bluete = datum(r.bluete, j); ernte = plus(bluete, wochen * 7); }
    const puffer = Math.round((frost - ernte) / 864e5);
    plan = { r, auto, wochen, keim, raus, bluete, ernte, frost, j };
    const schritte = [
      [auto ? "Keimen" : "Keimen & drinnen vorziehen", keim, auto ? "Direkt im Endtopf keimen lassen, Autoflower mögen kein Umtopfen. Bei Kälte die ersten Tage drinnen." : "Etwa 3 Wochen vor dem Rausstellen am hellen Fenster oder unter einer kleinen Lampe."],
      ["Rausstellen", raus, auto ? "Ab jetzt ist es nachts frostfrei. Sonniger Platz mit mindestens 6–8 Stunden direkter Sonne." : "Nach den letzten Frösten (Eisheilige). Vorher ein paar Tage abhärten: stundenweise raus."],
      ["Blütebeginn", bluete, auto ? "Autoflower blühen nach etwa 4 Wochen von selbst, unabhängig von der Tageslänge." : "Die Nächte werden länger, die Pflanze stellt von selbst auf Blüte um. Ab jetzt Blütedünger."],
      ["Ernte (ca.)", ernte, "Trichome mit der Lupe prüfen. Bei viel Regen lieber ein paar Tage früher ernten als Schimmel riskieren."]
    ];
    if (auto) { const zweit = plus(ernte, 1); if (plus(zweit, (wochen + 3) * 7) < plus(frost, -10)) schritte.push(["Zweiter Durchgang möglich", zweit, `Direkt nach der ersten Ernte ein zweites Mal keimen lassen, Ernte dann ca. ${fmt(plus(zweit, (wochen + 3) * 7))}.`]); }
    $("zeitplan").innerHTML = schritte.map(([t, d, x]) => `<li><b>${t}: ${fmt(d)}</b><span>${x}</span></li>`).join("");
    // Bewertung
    let txt, cls;
    if (puffer >= 14) { txt = `✅ Passt gut: Die Ernte liegt etwa ${Math.round(puffer / 7)} Wochen vor dem ersten Frost.`; cls = "ok"; }
    else if (puffer >= 0) { txt = "⚠️ Knapp: Die Ernte fällt in den Oktober mit Regen und kalten Nächten. Eine Sorte mit kürzerer Blüte wäre sicherer."; cls = "mittel"; }
    else { txt = "❌ Zu spät: Die Ernte liegt nach dem ersten Frost. Eine Sorte mit kürzerer Blüte oder eine Autoflower wählen."; cls = "schlecht"; }
    $("bewertung").textContent = txt; $("bewertung").className = "ol-bewertung ol-" + cls;
    $("regionTipp").textContent = r.tipp;
    balken(schritte);
  }

  function balken(schritte) {
    const j = plan.j, start = new Date(j, 2, 1), ende = new Date(j, 10, 30), span = ende - start;
    const x = d => Math.max(0, Math.min(100, (d - start) / span * 100));
    const monate = ["Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov"];
    const seg = (a, b, cls, label) => { const w = Math.max(1, x(b) - x(a)); return `<div class="ol-seg ${cls}" style="left:${x(a)}%;width:${w}%" title="${label}">${w >= 12 ? `<span>${label}</span>` : ""}</div>`; };
    const heute = new Date();
    $("balken").innerHTML = `<div class="ol-monate">${monate.map(m => `<span>${m}</span>`).join("")}</div>
      <div class="ol-spur">${seg(plan.keim, plan.raus, "ol-vor", plan.auto ? "" : "Vorziehen")}${seg(plan.raus, plan.bluete, "ol-wachs", "Wachstum")}${seg(plan.bluete, plan.ernte, "ol-bluete", "Blüte")}
      <div class="ol-frost" style="left:${x(plan.frost)}%" title="erster Frost (Mittel)">❄</div>
      ${heute >= start && heute <= ende ? `<div class="ol-heute" style="left:${x(heute)}%"></div>` : ""}</div>`;
  }

  // Kalender-Datei
  $("ics").addEventListener("click", () => {
    if (!plan) return;
    const d = x => `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, "0")}${String(x.getDate()).padStart(2, "0")}`;
    const ev = [[plan.auto ? "Keimen" : "Keimen & vorziehen", plan.keim], ["Pflanzen rausstellen", plan.raus], ["Blütebeginn: Blütedünger", plan.bluete], ["Erntezeit: Trichome prüfen", plan.ernte]];
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//grow-rechner.com//Outdoor-Kalender//DE",
      ...ev.flatMap(([t, x], i) => ["BEGIN:VEVENT", `UID:outdoor-${d(x)}-${i}@grow-rechner.com`, `DTSTAMP:${d(new Date())}T000000Z`, `DTSTART;VALUE=DATE:${d(x)}`, `DTEND;VALUE=DATE:${d(plus(x, 1))}`, `SUMMARY:🌱 ${t}`, "DESCRIPTION:Outdoor-Kalender von grow-rechner.com", "BEGIN:VALARM", "TRIGGER:PT9H", "ACTION:DISPLAY", `DESCRIPTION:${t}`, "END:VALARM", "END:VEVENT"]),
      "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "outdoor-grow-kalender.ics"; a.click();
    $("icsInfo").textContent = "✓ Kalenderdatei gespeichert";
  });

  for (const id of ["region", "typ", "wochen"]) $(id).addEventListener("input", rechnen);
  rechnen();
})();
