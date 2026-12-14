// ============================================================
// GROW-RECHNER – Grow-Bericht als PDF (DE + EN)
// ============================================================
// Macht aus dem aktiven Grow im Tagebuch einen druckfertigen Abschlussbericht:
// Eckdaten, Mittelwerte, Kurven, ausgewählte Fotos, Abzeichen und Notizen.
// Öffnet ein neues Fenster und startet den Druckdialog („Als PDF speichern“).
// Alles passiert im Browser, nichts wird hochgeladen. Daten: window.TAGEBUCH.
// ============================================================
(function () {
  "use strict";
  const knopf = document.getElementById("gbStart");
  if (!knopf) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const fmt = (n, s = 1) => n == null || !isFinite(n) ? "–" : Number(n).toLocaleString(EN ? "en-US" : "de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });
  const sicher = s => String(s == null ? "" : s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const datum = iso => iso ? new Date(iso + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }) : "–";
  const MEDIUM = { erde: t("Erde", "Soil"), coco: "Coco", hydro: "Hydro" };

  // ---------- Kurve als SVG ----------
  function kurve(punkte, farbe, einheit, s, bluete) {
    if (punkte.length < 2) return "";
    const W = 520, H = 150, L = 40, R = 8, O = 10, U = 22;
    const xs = punkte.map(p => p.x), ys = punkte.map(p => p.y);
    let lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
    const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
    const x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1);
    const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => O + (1 - (v - lo) / (hi - lo)) * (H - O - U);
    const pfad = punkte.map((p, i) => `${i ? "L" : "M"}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join(" ");
    const bl = bluete != null && bluete > x0 && bluete < x1 ? `<rect x="${X(bluete)}" y="${O}" width="${W - R - X(bluete)}" height="${H - O - U}" fill="${farbe}" opacity=".07"/><text x="${X(bluete) + 4}" y="${O + 11}" font-size="10" fill="#666">${t("Blüte", "Flower")}</text>` : "";
    return `<svg viewBox="0 0 ${W} ${H}" width="100%">${bl}
      <text x="${L - 6}" y="${Y(hi - pad) + 4}" font-size="10" text-anchor="end" fill="#666">${fmt(hi - pad, s)}</text>
      <text x="${L - 6}" y="${Y(lo + pad) + 4}" font-size="10" text-anchor="end" fill="#666">${fmt(lo + pad, s)}</text>
      <line x1="${L}" x2="${W - R}" y1="${H - U}" y2="${H - U}" stroke="#ddd"/>
      <text x="${L}" y="${H - 6}" font-size="10" fill="#666">${t("Tag", "Day")} ${x0 + 1}</text><text x="${W - R}" y="${H - 6}" font-size="10" text-anchor="end" fill="#666">${t("Tag", "Day")} ${x1 + 1}</text>
      <path d="${pfad}" fill="none" stroke="${farbe}" stroke-width="2.4" stroke-linejoin="round"/>
      ${punkte.length <= 40 ? punkte.map(p => `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="2.2" fill="${farbe}"/>`).join("") : ""}</svg>`;
  }

  // ---------- Foto als kleines JPEG (Data-URL) ----------
  async function fotoKlein(blob) {
    try {
      const bmp = await createImageBitmap(blob);
      const f = Math.min(1, 600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * f); c.height = Math.round(bmp.height * f);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height); bmp.close && bmp.close();
      return c.toDataURL("image/jpeg", 0.8);
    } catch (e) { return null; }
  }

  async function bericht() {
    const tb = window.TAGEBUCH, g = tb && tb.grow(), D = tb && tb.daten();
    const info = document.getElementById("gbInfo");
    if (!g) { info.textContent = t("Erst einen Grow anlegen oder auswählen.", "Create or pick a grow first."); return; }
    const fenster = window.open("", "_blank");
    if (!fenster) { info.textContent = t("Das Fenster wurde blockiert. Bitte Pop-ups für diese Seite erlauben.", "The window was blocked. Please allow pop-ups for this site."); return; }
    fenster.document.write(`<p style="font-family:sans-serif;padding:2rem">${t("Bericht wird erstellt …", "Creating report …")}</p>`);
    info.textContent = t("Bericht wird erstellt …", "Creating report …");

    const ein = tb.eintraegeVon(g.id);
    const tag = iso => tb.tageSeit(g.start, iso);
    const letzter = ein.length ? ein[ein.length - 1].datum : g.start;
    const dauer = tag(letzter) + 1;
    const werte = k => ein.map(e => e[k]).filter(v => v != null && isFinite(v));
    const mittel = k => { const w = werte(k); return w.length ? w.reduce((a, b) => a + b, 0) / w.length : null; };
    const spanne = (k, s) => { const w = werte(k); return w.length ? `${fmt(Math.min(...w), s)} – ${fmt(Math.max(...w), s)}` : "–"; };
    const wasser = werte("wasser").reduce((a, b) => a + b, 0);
    const vpds = werte("vpd"), imZiel = vpds.length ? Math.round(vpds.filter(v => v >= 0.8 && v <= 1.6).length / vpds.length * 100) : null;
    const punkte = k => ein.filter(e => e[k] != null && isFinite(e[k])).map(e => ({ x: tag(e.datum), y: e[k] }));

    // Fotos: bis zu 9, gleichmäßig über den Grow verteilt
    const mitFoto = ein.filter(e => e.foto);
    const wahl = mitFoto.length <= 9 ? mitFoto : Array.from({ length: 9 }, (_, i) => mitFoto[Math.round(i * (mitFoto.length - 1) / 8)]);
    const fotos = [];
    for (const e of wahl) { const b = await tb.fotoLaden(e.foto); const u = b && await fotoKlein(b); if (u) fotos.push({ u, e }); }

    const abz = window.ABZEICHEN_TEST ? window.ABZEICHEN_TEST.auswerten(D).filter(a => a.ok) : [];
    const notizen = ein.filter(e => (e.notiz || "").trim()).slice(-40);
    const kurven = [["temp", t("Temperatur (°C)", "Temperature (°C)"), "#b4542d", 1], ["rf", t("Luftfeuchte (%)", "Humidity (%)"), "#3b7dd8", 0], ["vpd", "VPD (kPa)", "#2f5e3b", 2], ["ec", "EC (mS/cm)", "#c9a227", 2], ["ph", "pH", "#8e4a9a", 1]]
      .map(([k, n, f, s]) => { const svg = kurve(punkte(k), f, "", s, g.bluete); return svg ? `<div class="kurve"><h3>${n}</h3>${svg}</div>` : ""; }).join("");

    const kachel = (wert, name) => `<div class="k"><b>${wert}</b><span>${name}</span></div>`;
    const html = `<!DOCTYPE html><html lang="${EN ? "en" : "de"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${sicher(t("Grow-Bericht", "Grow report") + " " + g.name)}</title>
<style>
  @page{size:A4;margin:14mm}
  *{box-sizing:border-box} body{font-family:"Source Sans 3",system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1e2620;margin:0;padding:18px;max-width:820px;margin:0 auto;font-size:13px;line-height:1.45}
  h1{font-family:Georgia,serif;font-size:28px;margin:0 0 2px;color:#2f5e3b} h2{font-family:Georgia,serif;font-size:17px;margin:22px 0 8px;color:#2f5e3b;border-bottom:2px solid #cde3c9;padding-bottom:3px;break-after:avoid;page-break-after:avoid}
  h3{font-size:12px;margin:0 0 2px;color:#444} .unter{color:#5d6559;margin:0 0 14px}
  .kopf{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:3px solid #2f5e3b;padding-bottom:10px;margin-bottom:12px}
  .marke{font-weight:700;color:#2f5e3b;text-align:right;font-size:12px}
  .kacheln{display:grid;grid-template-columns:repeat(4,1fr);gap:8px} .k{border:1px solid #dfe6dc;border-radius:8px;padding:8px;background:#f6f9f4}
  .k b{display:block;font-size:17px;color:#1e2620} .k span{font-size:11px;color:#5d6559}
  .kurven{display:grid;grid-template-columns:1fr 1fr;gap:10px} .kurve{border:1px solid #eee;border-radius:8px;padding:6px 8px;break-inside:avoid}
  .fotos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px} .fotos figure{margin:0;break-inside:avoid} .fotos img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:6px;display:block}
  .fotos figcaption{font-size:10.5px;color:#5d6559;margin-top:2px}
  .abz{display:flex;flex-wrap:wrap;gap:6px} .abz span{border:1px solid #9be15d;background:#f1faea;border-radius:999px;padding:3px 9px;font-size:12px}
  table{width:100%;border-collapse:collapse} td{border-bottom:1px solid #eee;padding:4px 6px;vertical-align:top} td:first-child{white-space:nowrap;color:#5d6559;width:110px}
  .fuss{margin-top:24px;padding-top:8px;border-top:1px solid #ddd;color:#5d6559;font-size:11px;display:flex;justify-content:space-between}
  .knopf{position:fixed;right:16px;bottom:16px;background:#2f5e3b;color:#fff;border:0;border-radius:999px;padding:12px 18px;font-size:15px;font-weight:700}
  @media print{.knopf{display:none} body{padding:0}} @media (max-width:600px){.kacheln{grid-template-columns:1fr 1fr}.kurven{grid-template-columns:1fr}.fotos{grid-template-columns:1fr 1fr}}
</style></head><body>
<div class="kopf"><div><h1>${sicher(g.name)}</h1><p class="unter">${sicher(g.genetik || t("Sorte nicht angegeben", "Strain not set"))} · ${MEDIUM[g.medium] || sicher(g.medium || "")} · ${t("Start", "Start")} ${datum(g.start)}${g.bluete != null ? ` · ${t("Blüte ab Tag", "Flower from day")} ${g.bluete + 1}` : ""}</p></div>
<div class="marke">🌱 ${t("Grow-Bericht", "Grow report")}<br><span style="font-weight:400;color:#5d6559">grow-rechner.com</span></div></div>
<div class="kacheln">
  ${kachel(dauer, t("Tage dokumentiert", "Days tracked"))}${kachel(ein.length, t("Einträge", "Entries"))}${kachel(mitFoto.length, t("Fotos", "Photos"))}${kachel(wasser ? fmt(wasser, 1) + " l" : "–", t("Wasser gesamt", "Water total"))}
  ${kachel(fmt(mittel("temp"), 1) + " °C", t("Ø Temperatur", "Avg temperature"))}${kachel(fmt(mittel("rf"), 0) + " %", t("Ø Luftfeuchte", "Avg humidity"))}${kachel(fmt(mittel("vpd"), 2), t("Ø VPD (kPa)", "Avg VPD (kPa)"))}${kachel(imZiel != null ? imZiel + " %" : "–", t("VPD im Zielbereich", "VPD in range"))}
  ${kachel(spanne("ec", 2), "EC")}${kachel(spanne("ph", 1), "pH")}${g.ertrag != null ? kachel(fmt(g.ertrag, 0) + " g", t("Ertrag (trocken)", "Yield (dry)")) : kachel(spanne("ppfd", 0), "PPFD")}${kachel(abz.length, t("Abzeichen", "Badges"))}
</div>
${kurven ? `<h2>${t("Verlauf", "History")}</h2><div class="kurven">${kurven}</div>` : ""}
${fotos.length ? `<h2>${t("Fotos", "Photos")}</h2><div class="fotos">${fotos.map(f => `<figure><img src="${f.u}" alt=""><figcaption>${t("Tag", "Day")} ${tag(f.e.datum) + 1} · ${datum(f.e.datum)}</figcaption></figure>`).join("")}</div>` : ""}
${abz.length ? `<h2>${t("Abzeichen", "Badges")}</h2><div class="abz">${abz.map(a => `<span>${a.s} ${sicher(a.n)}</span>`).join("")}</div>` : ""}
${g.notiz ? `<h2>${t("Notiz zum Grow", "Grow note")}</h2><p>${sicher(g.notiz)}</p>` : ""}
${notizen.length ? `<h2>${t("Notizen", "Notes")}</h2><table>${notizen.map(e => `<tr><td>${t("Tag", "Day")} ${tag(e.datum) + 1} · ${datum(e.datum)}</td><td>${sicher(e.notiz)}</td></tr>`).join("")}</table>` : ""}
<div class="fuss"><span>${t("Erstellt mit dem Grow-Tagebuch auf grow-rechner.com", "Made with the grow diary on grow-rechner.com")}</span><span>${datum(new Date().toISOString().slice(0, 10))}</span></div>
<button class="knopf" onclick="print()">📄 ${t("Als PDF speichern", "Save as PDF")}</button>
<script>window.addEventListener("load",()=>setTimeout(()=>print(),400));<\/script>
</body></html>`;
    fenster.document.open(); fenster.document.write(html); fenster.document.close();
    info.textContent = t("Fertig. Im Druckfenster „Als PDF speichern“ wählen.", "Done. Choose “Save as PDF” in the print dialog.");
  }
  window.GROW_BERICHT_TEST = { kurve };
  knopf.addEventListener("click", bericht);
})();
