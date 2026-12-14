// ============================================================
// GROW-RECHNER – Vereinsbericht (nur DE, Anbauvereinigungen)
// ============================================================
// Druckfertiger Bericht für Vorstand und Mitgliederversammlung:
// alle Zelte mit Stand und geplanter Ernte, Düngung dieser Woche, Termine der
// nächsten 14 Tage, Dünger-Bedarf bis zur Ernte und (falls auf diesem Gerät
// geführt) eine Zusammenfassung aus dem Abgabebuch. Daten: localStorage, VEREIN.
// Öffnet ein neues Fenster mit Druckdialog („Als PDF speichern“).
// ============================================================
(function () {
  "use strict";
  const knopf = document.getElementById("vereinsbericht");
  if (!knopf || typeof VEREIN === "undefined") return;
  const sicher = s => String(s == null ? "" : s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const zahl = (n, s = 0) => Number(n).toLocaleString("de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });
  const dat = d => d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
  const kurz = d => d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" });

  function lesen(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }

  // Zusammenfassung aus dem Abgabebuch (nur Zahlen, keine Namen)
  function abgaben() {
    const D = lesen("grow-rechner:abgabebuch");
    if (!D || !Array.isArray(D.abgaben)) return null;
    const jetzt = new Date(), monat = jetzt.toISOString().slice(0, 7), jahr = String(jetzt.getFullYear());
    const can = D.abgaben.filter(a => a.art === "cannabis");
    const summe = l => l.reduce((s, a) => s + (Number(a.menge) || 0), 0);
    const imMonat = can.filter(a => String(a.datum).startsWith(monat)), imJahr = can.filter(a => String(a.datum).startsWith(jahr));
    const vermehrung = D.abgaben.filter(a => a.art !== "cannabis" && String(a.datum).startsWith(jahr));
    return { mitglieder: (D.mitglieder || []).length, chargen: (D.chargen || []).filter(c => !c.aus).length,
      monatN: imMonat.length, monatG: summe(imMonat), jahrN: imJahr.length, jahrG: summe(imJahr), vermehrung: summe(vermehrung),
      empfaenger: new Set(imMonat.map(a => a.mitglied)).size };
  }

  function bericht() {
    const daten = VEREIN.pruefen(lesen("grow-rechner:verein"));
    const info = document.getElementById("vereinsberichtInfo");
    if (!daten || !daten.zelte.length) { info.textContent = "Erst Zelte anlegen."; return; }
    const fenster = window.open("", "_blank");
    if (!fenster) { info.textContent = "Das Fenster wurde blockiert. Bitte Pop-ups für diese Seite erlauben."; return; }
    const heute = new Date();

    const zelte = daten.zelte.map(z => {
      const st = VEREIN.stand(z), { veg, ernte } = VEREIN.eckdaten(z), start = VEREIN.datum(z.start);
      const v = VORLAGEN[z.vorlage];
      const status = st.nochNicht ? `startet in ${-st.tage} Tagen` : st.vorbei ? "Ernte erreicht" : `Tag ${st.tage + 1} · ${st.inBluete ? "Blüte" : "Wachstum"}`;
      const mengen = st.zeile != null && !st.vorbei && !st.nochNicht ? VEREIN.mengen(z, st.zeile) : [];
      return { z, st, status, start, bluete: z.typ === "photo" ? VEREIN.plusTage(start, veg) : null, ernteDat: VEREIN.plusTage(start, ernte),
        duenger: v ? v.titel.de : z.vorlage, woche: st.zeile != null && v ? v.wochen[st.zeile].de : "–", mengen };
    });
    const bald = zelte.filter(x => !x.st.vorbei).sort((a, b) => a.ernteDat - b.ernteDat)[0];
    const bis14 = VEREIN.plusTage(heute, 14);
    const termine = VEREIN.termine(daten).filter(t => t.tag <= bis14);
    const bedarf = VEREIN.bedarf(daten);
    let kosten = 0, mitPreis = 0;
    const bedarfZeilen = bedarf.map(p => {
      const gross = p.einheit === "g" ? "kg" : "l", basis = p.menge / 1000, preis = daten.preise[`${p.marke} ${p.name}`];
      if (preis) { kosten += basis * preis; mitPreis++; }
      return `<tr><td>${sicher(p.marke)} <b>${sicher(p.name)}</b></td><td>${zahl(Math.ceil(basis * 10) / 10, 1)} ${gross}</td><td>${preis ? zahl(basis * preis, 2) + " €" : "–"}</td></tr>`;
    }).join("");
    const ab = abgaben();

    const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vereinsbericht ${sicher(daten.name || "")} ${dat(heute)}</title>
<style>
  @page{size:A4;margin:14mm}*{box-sizing:border-box}
  body{font-family:"Source Sans 3",system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1e2620;max-width:860px;margin:0 auto;padding:18px;font-size:12.5px;line-height:1.45}
  h1{font-family:Georgia,serif;font-size:26px;margin:0;color:#2f5e3b}h2{font-family:Georgia,serif;font-size:16px;margin:20px 0 6px;color:#2f5e3b;border-bottom:2px solid #cde3c9;padding-bottom:3px;break-after:avoid}
  .kopf{display:flex;justify-content:space-between;gap:12px;border-bottom:3px solid #2f5e3b;padding-bottom:8px;margin-bottom:10px}.kopf p{margin:2px 0 0;color:#5d6559}
  .kacheln{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.k{border:1px solid #dfe6dc;border-radius:8px;padding:8px;background:#f6f9f4}.k b{display:block;font-size:17px}.k span{font-size:11px;color:#5d6559}
  table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #e5e5e5;padding:4px 6px;text-align:left;vertical-align:top}th{font-size:11px;color:#5d6559;font-weight:700}
  tr{break-inside:avoid}.klein{color:#5d6559;font-size:11px}.fuss{margin-top:22px;padding-top:8px;border-top:1px solid #ddd;color:#5d6559;font-size:10.5px;display:flex;justify-content:space-between;gap:12px}
  .knopf{position:fixed;right:16px;bottom:16px;background:#2f5e3b;color:#fff;border:0;border-radius:999px;padding:12px 18px;font-size:15px;font-weight:700}
  @media print{.knopf{display:none}body{padding:0}}@media (max-width:600px){.kacheln{grid-template-columns:1fr 1fr}}
</style></head><body>
<div class="kopf"><div><h1>Vereinsbericht${daten.name ? " · " + sicher(daten.name) : ""}</h1><p>Stand ${dat(heute)} · ${daten.zelte.length} Zelt${daten.zelte.length === 1 ? "" : "e"}</p></div>
<div style="text-align:right;font-weight:700;color:#2f5e3b">🌱 Grow-Rechner<br><span style="font-weight:400;color:#5d6559">grow-rechner.com/verein.html</span></div></div>

<div class="kacheln">
  <div class="k"><b>${zelte.filter(x => !x.st.nochNicht && !x.st.vorbei).length}</b><span>Zelte laufen gerade</span></div>
  <div class="k"><b>${zelte.filter(x => x.st.inBluete && !x.st.vorbei).length}</b><span>davon in der Blüte</span></div>
  <div class="k"><b>${bald ? kurz(bald.ernteDat) : "–"}</b><span>nächste Ernte${bald ? " (" + sicher(bald.z.name) + ")" : ""}</span></div>
  <div class="k"><b>${mitPreis ? zahl(kosten, 0) + " €" : bedarf.length}</b><span>${mitPreis ? "Düngerkosten bis Ernte" + (mitPreis < bedarf.length ? " (Teil)" : "") : "Dünger-Posten bis Ernte"}</span></div>
</div>

<h2>Zelte</h2>
<table><tr><th>Zelt</th><th>Dünger</th><th>Start</th><th>Blüte ab</th><th>Ernte geplant</th><th>Stand heute</th></tr>
${zelte.map(x => `<tr><td><b>${sicher(x.z.name)}</b>${x.z.typ === "auto" ? ' <span class="klein">Auto</span>' : ""}</td><td>${sicher(x.duenger)}</td><td>${dat(x.start)}</td><td>${x.bluete ? dat(x.bluete) : "–"}</td><td>${dat(x.ernteDat)}</td><td>${x.status}</td></tr>`).join("")}</table>

<h2>Düngung diese Woche</h2>
<table><tr><th>Zelt</th><th>Woche</th><th>Pro ${"Mischung"}</th></tr>
${zelte.map(x => `<tr><td><b>${sicher(x.z.name)}</b><br><span class="klein">${zahl(x.z.liter, x.z.liter % 1 ? 1 : 0)} l · ${sicher(VEREIN.BEWAESSERUNG[x.z.bewaesserung].name)}</span></td><td>${sicher(x.woche)}</td>
<td>${x.st.nochNicht ? "noch nicht gestartet" : x.st.vorbei ? "Ernte / spülen" : x.mengen.length ? x.mengen.map(m => `${sicher(m.name)}: <b>${sicher(m.menge)} ${sicher(m.einheit)}</b>`).join(" · ") : "nur Wasser"}</td></tr>`).join("")}</table>

${termine.length ? `<h2>Termine der nächsten 14 Tage</h2><table><tr><th>Tag</th><th>Was</th></tr>${termine.map(t => `<tr><td>${kurz(t.tag)}</td><td><b>${sicher(t.titel)}</b><br><span class="klein">${sicher(t.text)}</span></td></tr>`).join("")}</table>` : ""}

${bedarf.length ? `<h2>Dünger-Bedarf bis zur Ernte</h2><table><tr><th>Dünger</th><th>Menge</th><th>Kosten (eigene Preise)</th></tr>${bedarfZeilen}
<tr><td colspan="2"><b>Summe</b></td><td><b>${mitPreis ? zahl(kosten, 2) + " €" : "–"}</b></td></tr></table>
<p class="klein">Kosten nur für Dünger, bei denen im Vereins-Planer ein eigener Preis eingetragen ist.</p>` : ""}

${ab ? `<h2>Abgabebuch (Zusammenfassung)</h2>
<div class="kacheln">
  <div class="k"><b>${ab.mitglieder}</b><span>Mitglieder erfasst</span></div>
  <div class="k"><b>${zahl(ab.monatG, 1)} g</b><span>abgegeben diesen Monat (${ab.monatN} Abgaben, ${ab.empfaenger} Mitglieder)</span></div>
  <div class="k"><b>${zahl(ab.jahrG, 1)} g</b><span>abgegeben ${heute.getFullYear()} (${ab.jahrN} Abgaben)</span></div>
  <div class="k"><b>${ab.chargen}</b><span>aktive Chargen${ab.vermehrung ? ` · ${zahl(ab.vermehrung)} Samen/Stecklinge ${heute.getFullYear()}` : ""}</span></div>
</div>
<p class="klein">Nur Summen, ohne Namen. Die Einzelnachweise stehen im Abgabebuch (CSV-Export).</p>` : ""}

<div class="fuss"><span>Erstellt mit dem Vereins-Planer auf grow-rechner.com. Planungshilfe nach Herstellerangaben, keine Rechtsberatung.</span><span>${dat(heute)}</span></div>
<button class="knopf" onclick="print()">📄 Als PDF speichern</button>
<script>window.addEventListener("load",()=>setTimeout(()=>print(),400));<\/script>
</body></html>`;
    fenster.document.open(); fenster.document.write(html); fenster.document.close();
    info.textContent = "Fertig. Im Druckfenster „Als PDF speichern“ wählen.";
  }
  knopf.addEventListener("click", bericht);
})();
