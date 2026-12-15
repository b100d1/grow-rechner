// ============================================================
// GROW-RECHNER – Dein Gießwasser (DE + EN)
// PLZ eingeben, unsere KI sucht die Werte des Wasserversorgers (Härte, Calcium,
// Magnesium) und der Dünger-Rechner gibt passende Tipps (CalMag, pH, hart/weich).
// Alternativ eigene Werte eintragen. Ergebnis bleibt nur im Browser gespeichert.
// Braucht ein Element <section id="wasserKarte" class="card"></section>.
// ============================================================
(function () {
  "use strict";
  const karte = document.getElementById("wasserKarte");
  if (!karte) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const KI_URL = window.KI_URL || "https://grow-rechner-ki.grow-rechner-ki.workers.dev";
  const KEY = "grow-rechner:wasser";
  const zahl = (x, n = 1) => (x == null ? "?" : Number(x).toLocaleString(EN ? "en" : "de", { maximumFractionDigits: n }));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  karte.innerHTML = `
    <h2>💧 ${t("Dein Gießwasser", "Your water")}</h2>
    <p class="ideal" style="margin-top:0">${t("Gib deine Postleitzahl ein. Wir holen die Werte deines Wasserversorgers und sagen dir, ob du CalMag brauchst und worauf du beim pH achten musst.", "Enter your German postal code. We look up your water supplier's values and tell you whether you need CalMag and what to watch with pH. Outside Germany, enter your own values.")}</p>
    <div class="eingaben">
      <div><label for="wsPlz">${t("Postleitzahl", "Postal code (Germany)")}</label>
        <input id="wsPlz" inputmode="numeric" maxlength="5" placeholder="${t("z. B. 30159", "e.g. 30159")}" autocomplete="postal-code"></div>
      <div style="align-self:end"><button id="wsSuchen" type="button">${t("Werte holen", "Look up")}</button></div>
    </div>
    <p style="margin:.6rem 0 0;font-size:.9rem"><a href="#" id="wsEigeneAuf">${t("Oder eigene Werte eintragen", "Or enter your own values")}</a></p>
    <div id="wsEigene" hidden>
      <div class="eingaben" style="margin-top:.6rem">
        <div><label for="wsDh">${t("Gesamthärte", "Total hardness")} <small>(°dH)</small></label><input id="wsDh" type="number" min="0" max="60" step="0.1"></div>
        <div><label for="wsCa">Calcium <small>(mg/l, ${t("optional", "optional")})</small></label><input id="wsCa" type="number" min="0" max="500" step="1"></div>
        <div><label for="wsMg">Magnesium <small>(mg/l, ${t("optional", "optional")})</small></label><input id="wsMg" type="number" min="0" max="200" step="1"></div>
      </div>
      <p class="ideal" style="font-size:.85rem">${t("Die Werte stehen auf der Website deines Wasserversorgers (Suchwort „Trinkwasseranalyse“ und dein Ort) oder auf der Wasserrechnung. Umrechnung: mmol/l × 5,6 = °dH.", "You find the values on your water supplier's website or bill. Conversion: ppm CaCO₃ ÷ 17.8 = °dH, mmol/l × 5.6 = °dH.")}</p>
      <button id="wsEigeneOk" type="button">${t("Übernehmen", "Apply")}</button>
    </div>
    <div id="wsStatus" class="ideal" style="margin-top:.8rem" hidden></div>
    <div id="wsErgebnis" hidden></div>`;

  const $ = id => document.getElementById(id);
  const status = (txt) => { $("wsStatus").hidden = !txt; $("wsStatus").innerHTML = txt || ""; };

  function medium() { const m = document.getElementById("medium"); return m ? m.value : "erde"; }

  function bewerten(w) {
    const dh = w.haerte_dh, ca = w.calcium_mg_l, mg = w.magnesium_mg_l;
    const stufe = dh == null ? null : dh < 8.4 ? "weich" : dh <= 14 ? "mittel" : "hart";
    const tipps = [];
    const caWenig = ca != null ? ca < 40 : dh != null && dh < 7;
    const caMittel = ca != null ? ca >= 40 && ca <= 80 : dh != null && dh >= 7 && dh <= 14;
    if (caWenig) tipps.push(["🧪", t("Wenig Calcium: CalMag ins Gießwasser geben, vor allem bei Coco und Hydro. Menge nach Herstellerangabe.", "Low calcium: add CalMag, especially for coco and hydro. Dose as the label says.")]);
    else if (caMittel) tipps.push(["🧪", t("Calcium im mittleren Bereich: Bei Coco und Hydro etwas CalMag, in Erde meist nicht nötig.", "Medium calcium: a little CalMag for coco and hydro, usually not needed in soil.")]);
    else if (ca != null || dh != null) tipps.push(["✅", t("Genug Calcium im Wasser. CalMag brauchst du meist nicht.", "Plenty of calcium. You usually don't need CalMag.")]);
    if (mg != null && mg < 10) tipps.push(["🍃", t(`Wenig Magnesium. Zeigt die Pflanze <a href="diagnose-magnesiummangel.html">Magnesiummangel</a>, hilft CalMag oder Bittersalz.`, 'Low magnesium. If the plant shows <a href="diagnosis-magnesium-deficiency.html">magnesium deficiency</a>, CalMag or Epsom salt helps.')]);
    if (stufe === "hart") tipps.push(["⚗️", t("Hartes Wasser hebt den pH-Wert. Nach dem Düngen immer messen und pH-Minus bereithalten.", "Hard water pushes pH up. Always measure after adding nutrients and keep pH down at hand.")]);
    if (stufe === "weich" && medium() !== "erde") tipps.push(["⚗️", t("Weiches Wasser puffert kaum: Der pH-Wert schwankt schneller. Lieber öfter messen.", "Soft water has little buffer: pH swings faster. Measure more often.")]);
    tipps.push(["📏", t(`Miss den EC deines Leitungswassers. Diesen Grundwert ziehst du vom Ziel-EC ab, der <a href="ec-rechner.html">EC-Rechner</a> hilft dabei.`, `Measure your tap water EC and subtract it from your target EC. The <a href="ec-calculator.html">EC calculator</a> helps.`)]);
    return { stufe, tipps };
  }

  function anzeigen(w) {
    const { stufe, tipps } = bewerten(w);
    const stufeText = { weich: t("weich", "soft"), mittel: t("mittel", "medium"), hart: t("hart", "hard") }[stufe] || "";
    const werte = [
      w.haerte_dh != null ? `<b>${zahl(w.haerte_dh)} °dH</b>${stufeText ? ` (${stufeText})` : ""}` : "",
      w.calcium_mg_l != null ? `Ca ${zahl(w.calcium_mg_l, 0)} mg/l` : "",
      w.magnesium_mg_l != null ? `Mg ${zahl(w.magnesium_mg_l, 0)} mg/l` : "",
    ].filter(Boolean).join(" · ");
    const quelle = w.eigen ? t("Deine eigenen Werte.", "Your own values.") :
      `${t("Quelle", "Source")}: ${w.quelle_url ? `<a href="${esc(w.quelle_url)}" target="_blank" rel="noopener nofollow">${esc(w.versorger || w.quelle_url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0])}</a>` : esc(w.versorger)}${w.stand ? `, ${t("Stand", "as of")} ${esc(w.stand)}` : ""}. ${t("Automatisch gesucht, bitte kurz an der Quelle prüfen.", "Looked up automatically, please check the source.")}`;
    $("wsErgebnis").innerHTML = `
      <div class="ergebnis-zeile" style="margin-top:.8rem;padding:.8rem 1rem;border-radius:14px;background:rgba(155,225,93,.08);border:1px solid rgba(155,225,93,.3)">
        <div style="font-size:1.05rem">${w.ort ? esc(w.ort) + ": " : ""}${werte}</div>
        <div style="font-size:.82rem;opacity:.8;margin-top:.3rem">${quelle}</div>
        ${w.hinweis ? `<div style="font-size:.82rem;opacity:.8;margin-top:.3rem">ℹ️ ${esc(w.hinweis)}</div>` : ""}
      </div>
      <ul style="list-style:none;padding:0;margin:.8rem 0 0">${tipps.map(([i, x]) => `<li style="margin:.45rem 0">${i} ${x}</li>`).join("")}</ul>
      <p style="margin:.4rem 0 0;font-size:.85rem"><a href="#" id="wsNeu">${t("Andere Werte", "Change values")}</a></p>`;
    $("wsErgebnis").hidden = false;
    $("wsNeu").addEventListener("click", e => { e.preventDefault(); $("wsEigene").hidden = false; $("wsPlz").focus(); });
    // Auswahl „Dein Wasser“ (Hersteller-Vorlagen) passend setzen
    const sel = document.getElementById("wasser");
    if (sel && stufe) {
      const soll = stufe === "weich" ? "weich" : "hart";
      if (sel.value !== soll) { sel.value = soll; sel.dispatchEvent(new Event("change", { bubbles: true })); }
    }
  }

  function merken(w) { try { localStorage.setItem(KEY, JSON.stringify(w)); } catch (e) {} }

  async function suchen() {
    const plz = $("wsPlz").value.trim();
    if (!/^[0-9]{5}$/.test(plz)) { status(t("Bitte eine 5-stellige Postleitzahl eingeben.", "Please enter a 5-digit German postal code.")); return; }
    $("wsSuchen").disabled = true;
    status(t("🔎 Suche die Werte deines Wasserversorgers. Das dauert beim ersten Mal bis zu einer Minute …", "🔎 Looking up your water supplier's values. The first time this can take up to a minute …"));
    try {
      const r = await fetch(KI_URL + "/wasser", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ plz }) });
      const d = await r.json().catch(() => ({}));
      if (d.ergebnis && d.ergebnis.gefunden) { status(""); merken(d.ergebnis); anzeigen(d.ergebnis); }
      else if (d.ergebnis) { status(t("Für diese Postleitzahl haben wir keine veröffentlichten Werte gefunden. Trag sie einfach selbst ein:", "We couldn't find published values for this postal code. Just enter them yourself:")); $("wsEigene").hidden = false; }
      else if (d.fehler === "limit" || d.fehler === "gesamtlimit") { status(t("Für heute sind die Suchen aufgebraucht. Trag die Werte selbst ein oder versuch es morgen wieder.", "No lookups left today. Enter your values yourself or try again tomorrow.")); $("wsEigene").hidden = false; }
      else { status(t("Das hat gerade nicht geklappt. Versuch es gleich noch einmal oder trag die Werte selbst ein.", "That didn't work right now. Try again or enter your values yourself.")); $("wsEigene").hidden = false; }
    } catch (e) {
      status(t("Keine Verbindung. Trag die Werte selbst ein:", "No connection. Enter your values yourself:")); $("wsEigene").hidden = false;
    }
    $("wsSuchen").disabled = false;
  }

  $("wsSuchen").addEventListener("click", suchen);
  $("wsPlz").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); suchen(); } });
  $("wsEigeneAuf").addEventListener("click", e => { e.preventDefault(); $("wsEigene").hidden = !$("wsEigene").hidden; });
  $("wsEigeneOk").addEventListener("click", () => {
    const n = id => { const v = parseFloat($(id).value.replace(",", ".")); return isFinite(v) && v >= 0 ? v : null; };
    const w = { eigen: true, haerte_dh: n("wsDh"), calcium_mg_l: n("wsCa"), magnesium_mg_l: n("wsMg"), ort: "" };
    if (w.haerte_dh == null && w.calcium_mg_l == null) { status(t("Bitte mindestens die Härte eintragen.", "Please enter at least the hardness.")); return; }
    status(""); merken(w); anzeigen(w); $("wsEigene").hidden = true;
  });
  const m = document.getElementById("medium"); if (m) m.addEventListener("change", () => { try { const w = JSON.parse(localStorage.getItem(KEY)); if (w) anzeigen(w); } catch (e) {} });

  try { const w = JSON.parse(localStorage.getItem(KEY)); if (w) { if (w.plz) $("wsPlz").value = w.plz; anzeigen(w); } } catch (e) {}
  try { const pr = JSON.parse(localStorage.getItem("grow-rechner:profil")); if (pr && pr.plz && !$("wsPlz").value) $("wsPlz").value = pr.plz; } catch (e) {}
  window.WASSER_TEST = { bewerten, anzeigen };
})();
