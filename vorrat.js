// ============================================================
// GROW-RECHNER – Dünger-Vorrat (Dünger-Rechner DE + EN)
// Karte „Mein Dünger-Vorrat“: pro Flasche Restmenge und Verbrauch pro Woche.
// Die Restmenge sinkt mit der Zeit von selbst (Verbrauch pro Woche ab dem Tag der letzten Eingabe).
// Das Cockpit (cockpit-extras.js) warnt, wenn eine Flasche nur noch 2 Wochen oder weniger reicht.
// Speicher: grow-rechner:vorrat = { flaschen: [{ id, name, ml, proWoche, stand }] }
// ============================================================
(function () {
  "use strict";
  const nach = document.getElementById("wasserKarte") || document.getElementById("ergebnis");
  if (!nach) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const KEY = "grow-rechner:vorrat";
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const heute = iso(new Date());
  const tageZwischen = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const sicher = x => String(x).replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));
  const zahl = s => { const n = parseFloat(s); return isFinite(n) ? n : null; };   // Eingabefelder (immer mit Punkt)
  const ausText = s => zahl(EN ? String(s).replace(/,/g, "") : String(s).replace(/\./g, "").replace(",", "."));   // „1.234,5“ (DE) bzw. „1,234.5“ (EN)
  let V; try { V = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!V || !Array.isArray(V.flaschen)) V = { flaschen: [] };
  const speichern = () => { try { localStorage.setItem(KEY, JSON.stringify(V)); } catch (e) {} };
  const rest = f => Math.max(0, f.ml - (f.proWoche || 0) * Math.max(0, tageZwischen(f.stand || heute, heute)) / 7);

  const karte = document.createElement("section");
  karte.className = "card"; karte.id = "vorratKarte";
  nach.parentNode.insertBefore(karte, nach.nextSibling);

  function zeichnen() {
    const zeilen = V.flaschen.map(f => {
      const r = rest(f), wochen = f.proWoche > 0 ? r / f.proWoche : null;
      const ampel = wochen == null ? "" : wochen <= 2 ? "vr-rot" : wochen <= 4 ? "vr-gelb" : "vr-gruen";
      const reicht = wochen == null ? t("Verbrauch eintragen", "Enter usage") : wochen < 1 ? t(`reicht noch ca. ${Math.max(0, Math.floor(wochen * 7))} Tage`, `lasts about ${Math.max(0, Math.floor(wochen * 7))} more days`) : t(`reicht noch ca. ${Math.floor(wochen)} ${Math.floor(wochen) === 1 ? "Woche" : "Wochen"}`, `lasts about ${Math.floor(wochen)} more ${Math.floor(wochen) === 1 ? "week" : "weeks"}`);
      return `<div class="vr-zeile" data-id="${f.id}">
        <input class="vr-name" aria-label="${t("Name", "Name")}" value="${sicher(f.name)}" maxlength="60">
        <label><small>${t("Noch da (ml)", "Left (ml)")}</small><input class="vr-ml" type="number" min="0" step="10" inputmode="decimal" value="${Math.round(r)}"></label>
        <label><small>${t("Pro Woche (ml)", "Per week (ml)")}</small><input class="vr-woche" type="number" min="0" step="1" inputmode="decimal" value="${f.proWoche ? Math.round(f.proWoche) : ""}"></label>
        <span class="vr-reicht ${ampel}">${reicht}</span>
        <button type="button" class="vr-x" aria-label="${t("Flasche entfernen", "Remove bottle")}">✕</button></div>`;
    }).join("");
    karte.innerHTML = `<h2>🧴 ${t("Mein Dünger-Vorrat", "My nutrient stock")}</h2>
      <p class="ideal" style="margin-top:0">${t("Trag ein, wie viel noch in deinen Flaschen ist. Die Menge sinkt jede Woche von selbst, und das Cockpit warnt dich zwei Wochen, bevor eine Flasche leer ist.", "Enter how much is left in your bottles. The amount goes down by itself each week, and the cockpit warns you two weeks before a bottle runs out.")}</p>
      ${zeilen || `<p class="ideal">${t("Noch keine Flasche eingetragen.", "No bottles yet.")}</p>`}
      <div class="vr-knoepfe"><button type="button" class="vr-neu">+ ${t("Flasche", "Bottle")}</button>
        <span class="vr-aus"><button type="button" class="vr-uebernehmen">↓ ${t("Aus dem Ergebnis übernehmen", "Take from the result")}</button>
        <label><small>${t("Gießen mit Dünger pro Woche", "Feedings per week")}</small><select class="vr-mal">${[1, 2, 3, 4, 7].map(n => `<option${n === 2 ? " selected" : ""}>${n}</option>`).join("")}</select></label></span></div>`;
  }

  // Ergebnis des Rechners lesen: Zeilen „Name … 12,5 ml“
  function ausErgebnis() {
    const e = document.getElementById("ergebnis"); if (!e) return [];
    return [...e.querySelectorAll(".balken-kopf")].map(z => {
      const sp = z.querySelectorAll("span"); if (sp.length < 2) return null;
      const name = sp[0].textContent.trim(), m = sp[1].textContent.match(/([\d.,]+)\s*ml/);
      if (!m || /^(Gesamt|Total)$/i.test(name)) return null;
      return { name, ml: ausText(m[1]) };
    }).filter(x => x && x.ml > 0);
  }

  karte.addEventListener("click", e => {
    if (e.target.closest(".vr-neu")) { V.flaschen.push({ id: Date.now().toString(36), name: t("Dünger", "Nutrient"), ml: 1000, proWoche: 0, stand: heute }); speichern(); zeichnen(); karte.querySelector(".vr-zeile:last-of-type .vr-name").select(); return; }
    if (e.target.closest(".vr-uebernehmen")) {
      const mal = Number(karte.querySelector(".vr-mal").value) || 2, liste = ausErgebnis();
      if (!liste.length) { alert(t("Oben gibt es noch kein Ergebnis mit ml-Angaben.", "There is no result with ml amounts above yet.")); return; }
      for (const d of liste) {
        const da = V.flaschen.find(f => f.name.toLowerCase() === d.name.toLowerCase());
        if (da) { da.ml = rest(da); da.stand = heute; da.proWoche = d.ml * mal; }
        else V.flaschen.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: d.name, ml: 1000, proWoche: d.ml * mal, stand: heute });
      }
      speichern(); zeichnen(); return;
    }
    const x = e.target.closest(".vr-x");
    if (x) { const id = x.closest(".vr-zeile").dataset.id; V.flaschen = V.flaschen.filter(f => f.id !== id); speichern(); zeichnen(); }
  });
  karte.addEventListener("change", e => {
    const z = e.target.closest(".vr-zeile"); if (!z) return;
    const f = V.flaschen.find(x => x.id === z.dataset.id); if (!f) return;
    if (e.target.classList.contains("vr-name")) f.name = e.target.value.trim().slice(0, 60) || t("Dünger", "Nutrient");
    if (e.target.classList.contains("vr-ml")) { f.ml = Math.max(0, zahl(e.target.value) || 0); f.stand = heute; }
    if (e.target.classList.contains("vr-woche")) { f.ml = rest(f); f.stand = heute; f.proWoche = Math.max(0, zahl(e.target.value) || 0); }
    speichern(); zeichnen();
  });

  const st = document.createElement("style");
  st.textContent = `.vr-zeile{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:.4rem .6rem;align-items:end;padding:.7rem 0;border-bottom:1px solid var(--border)}
    .vr-zeile .vr-name{grid-column:1 / -1;font-weight:600;width:calc(100% - 2.8rem)}.vr-zeile label small{display:block;color:var(--muted);font-size:.78rem}
    .vr-zeile input{width:100%;box-sizing:border-box}.vr-x{position:absolute;top:.75rem;right:0;background:transparent;border:1px solid var(--border);color:var(--text);border-radius:50%;width:2.2rem;height:2.2rem;padding:0}
    .vr-reicht{grid-column:1 / -1;font-size:.88rem;font-weight:600}
    .vr-rot{color:#e5533d}.vr-gelb{color:#d9a21b}.vr-gruen{color:var(--accent)}
    .vr-knoepfe{display:flex;flex-wrap:wrap;gap:.6rem;align-items:flex-end;margin-top:.8rem}.vr-aus{display:flex;flex-wrap:wrap;gap:.5rem;align-items:flex-end}
    .vr-aus label small{display:block;color:var(--muted);font-size:.78rem}`;
  document.head.appendChild(st);
  zeichnen();
})();
