// ============================================================
// GROW-RECHNER – Lockout-Radar im Grow-Tagebuch (DE + EN)
// Schaut sich die pH-Werte (und EC) der letzten Einträge an und warnt, wenn der pH
// aus dem passenden Bereich läuft oder bald läuft, und welche Nährstoffe dann
// schlechter aufgenommen werden. Alles läuft im Browser.
// ============================================================
(function () {
  "use strict";
  const karte = document.getElementById("lockoutKarte");
  if (!karte || !window.TAGEBUCH) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const f = (v, n = 1) => Number(v).toLocaleString(EN ? "en" : "de", { minimumFractionDigits: n, maximumFractionDigits: n });
  const BEREICH = { erde: [6.0, 7.0], coco: [5.5, 6.5], hydro: [5.5, 6.2] };
  const HOCH = t("Eisen, Mangan, Zink und Phosphor", "iron, manganese, zinc and phosphorus");
  const TIEF = t("Calcium, Magnesium und Phosphor", "calcium, magnesium and phosphorus");
  const tage = (a, b) => (new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000;

  function trend(punkte) {   // lineare Regression: Steigung pro Tag
    const n = punkte.length, mx = punkte.reduce((s, p) => s + p.x, 0) / n, my = punkte.reduce((s, p) => s + p.y, 0) / n;
    let z = 0, nn = 0; punkte.forEach(p => { z += (p.x - mx) * (p.y - my); nn += (p.x - mx) ** 2; });
    return nn ? z / nn : 0;
  }

  function pruefen() {
    const g = TAGEBUCH.grow();
    if (!g) { karte.hidden = true; return; }
    const alle = TAGEBUCH.eintraegeVon(g.id);
    const ph = alle.filter(e => typeof e.ph === "number" && e.ph > 0);
    if (ph.length < 3) { karte.hidden = true; return; }
    const letzte = ph.slice(-6), ende = letzte[letzte.length - 1].datum;
    const nah = letzte.filter(e => tage(e.datum, ende) <= 14);
    const [lo, hi] = BEREICH[g.medium] || BEREICH.erde;
    const jetzt = nah[nah.length - 1].ph;
    const steig = nah.length >= 3 ? trend(nah.map(e => ({ x: -tage(e.datum, ende), y: e.ph }))) : 0;
    const spanne = nah.length >= 2 ? Math.max(1, tage(nah[0].datum, ende)) : 0;
    let stufe = "gruen", text;
    if (jetzt > hi) { stufe = "rot"; text = t(`Dein pH liegt bei ${f(jetzt)} und damit über ${f(hi)}. Jetzt werden ${HOCH} schlechter aufgenommen. Typisch: gelbe junge Blätter. Gießwasser auf ${f(lo + .3)} bis ${f(hi - .3)} einstellen.`, `Your pH is ${f(jetzt)}, above ${f(hi)}. Now ${HOCH} are taken up worse. Typical sign: yellow young leaves. Adjust your water to ${f(lo + .3)}–${f(hi - .3)}.`); }
    else if (jetzt < lo) { stufe = "rot"; text = t(`Dein pH liegt bei ${f(jetzt)} und damit unter ${f(lo)}. Jetzt werden ${TIEF} schlechter aufgenommen. Typisch: Flecken und braune Ränder an mittleren Blättern. pH auf ${f(lo + .3)} bis ${f(hi - .3)} anheben.`, `Your pH is ${f(jetzt)}, below ${f(lo)}. Now ${TIEF} are taken up worse. Typical sign: spots and brown edges on middle leaves. Raise pH to ${f(lo + .3)}–${f(hi - .3)}.`); }
    else if (Math.abs(steig) >= 0.04 && nah.length >= 3) {
      const ziel = steig > 0 ? hi : lo, inTagen = Math.max(1, Math.round((ziel - jetzt) / steig));
      if (inTagen <= 10) {
        stufe = "gelb";
        text = steig > 0
          ? t(`Dein pH steigt seit ${Math.round(spanne)} Tagen um etwa ${f(steig, 2)} pro Tag. Geht das so weiter, bist du in ca. ${inTagen} Tagen über ${f(hi)}. Dann wird es knapp mit ${HOCH}. Gießwasser etwas saurer einstellen.`, `Your pH has been rising for ${Math.round(spanne)} days by about ${f(steig, 2)} a day. At this rate you'll pass ${f(hi)} in about ${inTagen} days, and ${HOCH} get harder to take up. Make your water a little more acidic.`)
          : t(`Dein pH fällt seit ${Math.round(spanne)} Tagen um etwa ${f(-steig, 2)} pro Tag. Geht das so weiter, bist du in ca. ${inTagen} Tagen unter ${f(lo)}. Dann wird es knapp mit ${TIEF}. Gießwasser etwas weniger sauer einstellen.`, `Your pH has been falling for ${Math.round(spanne)} days by about ${f(-steig, 2)} a day. At this rate you'll drop below ${f(lo)} in about ${inTagen} days, and ${TIEF} get harder to take up. Make your water a little less acidic.`);
      }
    }
    if (!text) text = t(`Dein pH ist stabil im guten Bereich (${f(lo)} bis ${f(hi)}). Weiter so!`, `Your pH is stable in the good range (${f(lo)}–${f(hi)}). Keep it up!`);
    const ec = alle.filter(e => typeof e.ec === "number" && e.ec > 0).slice(-4);
    let ecText = "";
    if (ec.length >= 3 && ec.every((e, i) => i === 0 || e.ec >= ec[i - 1].ec) && ec[ec.length - 1].ec - ec[0].ec >= 0.5)
      ecText = t(`Dein EC steigt seit ${ec.length} Einträgen (${f(ec[0].ec)} → ${f(ec[ec.length - 1].ec)}). Wenn du nicht bewusst steigerst: einmal mit klarem Wasser gießen, damit sich kein Salz sammelt.`, `Your EC has been rising for ${ec.length} entries (${f(ec[0].ec)} → ${f(ec[ec.length - 1].ec)}). If you're not raising it on purpose, water once with plain water so salts don't build up.`);
    const farbe = { gruen: "155,225,93", gelb: "241,195,107", rot: "224,112,79" }[stufe];
    const symbol = { gruen: "🟢", gelb: "🟡", rot: "🔴" }[stufe];
    const punkte = nah.map(e => `${f(e.ph)}`).join(" → ");
    karte.innerHTML = `<h2>🧭 ${t("Lockout-Radar", "Lockout radar")}</h2>
      <div style="padding:.8rem 1rem;border-radius:14px;background:rgba(${farbe},.1);border:1px solid rgba(${farbe},.5)">
        <p style="margin:0"><strong>${symbol}</strong> ${text}</p>
        ${ecText ? `<p style="margin:.6rem 0 0">🧂 ${ecText}</p>` : ""}
      </div>
      <p class="ideal" style="margin:.6rem 0 0;font-size:.85rem">${t("Letzte pH-Werte", "Last pH readings")}: ${punkte}. ${t("Bereich für", "Range for")} ${g.medium === "coco" ? "Coco" : g.medium === "hydro" ? "Hydro" : t("Erde", "soil")}: ${f(lo)}–${f(hi)}. <a href="${EN ? "diagnosis.html" : "diagnose.html"}">${t("Zur Mangel-Diagnose", "Deficiency diagnosis")}</a></p>`;
    karte.hidden = false;
  }
  pruefen();
  document.addEventListener("click", () => setTimeout(pruefen, 400));
  window.LOCKOUT_TEST = { pruefen, trend };
})();
