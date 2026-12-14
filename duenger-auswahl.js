// ============================================================
// GROW-RECHNER – Übersichtliche Dünger-Auswahl (DE + EN)
// ============================================================
// Macht aus der langen Liste #vorlage eine aufklappbare Auswahl:
// erst die Firma, darunter deren Düngeschemata. Das <select> bleibt
// unsichtbar bestehen (Teilen-Links und „Werte merken“ nutzen es weiter).
// Muss NACH dem Befüllen von #vorlage geladen werden.
// ============================================================
(function () {
  const sel = document.getElementById("vorlage");
  if (!sel || typeof VORLAGEN === "undefined") return;
  const EN = document.documentElement.lang === "en", lang = EN ? "en" : "de";
  const sicher = t => String(t).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const markeVon = v => (typeof v.marke === "object" ? v.marke[lang] : v.marke);
  const PFEIL = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  // Optionen nach Firma gruppieren (Reihenfolge wie im select)
  const gruppen = [], einzeln = [];
  [...sel.options].forEach(o => {
    const v = VORLAGEN[o.value];
    if (!v) { einzeln.push(o); return; }
    const m = markeVon(v);
    let g = gruppen.find(x => x.marke === m);
    if (!g) gruppen.push(g = { marke: m, optionen: [] });
    g.optionen.push(o);
  });

  // Titel ohne doppelten Markennamen ("CANNA Aqua …" unter CANNA → "Aqua …")
  const kurz = (titel, marke) => {
    const t = titel.replace(new RegExp("^" + marke.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*[–:-]?\\s*", "i"), "");
    return t.length > 2 ? t : titel;
  };
  const knopf = o => {
    const v = VORLAGEN[o.value];
    const titel = v ? kurz(v.titel[lang], markeVon(v)) : o.text;
    const medium = v && v.medium ? `<small>${sicher(v.medium[lang])}</small>` : "";
    return `<button type="button" class="dw-option" data-wert="${sicher(o.value)}"><span>${sicher(titel)}</span>${medium}</button>`;
  };

  const box = document.createElement("div");
  box.className = "duenger-wahl";
  box.innerHTML = `
    <button type="button" class="dw-aktuell" aria-expanded="false"><span class="dw-text"></span>${PFEIL}</button>
    <div class="dw-liste" hidden>
      ${gruppen.map(g => `
        <details class="dw-marke" data-marke="${sicher(g.marke)}">
          <summary><b>${sicher(g.marke)}</b><small>${g.optionen.length} ${g.optionen.length === 1 ? (EN ? "chart" : "Schema") : (EN ? "charts" : "Schemata")}</small>${PFEIL}</summary>
          <div class="dw-optionen">${g.optionen.map(knopf).join("")}</div>
        </details>`).join("")}
      ${einzeln.length ? `<div class="dw-einzeln">${einzeln.map(knopf).join("")}</div>` : ""}
    </div>`;
  sel.after(box);
  if (sel.parentElement && sel.parentElement.parentElement.classList.contains("eingaben")) sel.parentElement.style.gridColumn = "1 / -1";
  sel.classList.add("versteckt");
  sel.hidden = true;
  const label = sel.closest("div") && sel.closest("div").querySelector(`label[for="${sel.id}"]`);
  if (label) label.removeAttribute("for");

  const aktuell = box.querySelector(".dw-aktuell"), liste = box.querySelector(".dw-liste");

  function anzeigen() {
    const v = VORLAGEN[sel.value], o = sel.options[sel.selectedIndex];
    box.querySelector(".dw-text").innerHTML = v
      ? `<small>${sicher(markeVon(v))}</small>${sicher(kurz(v.titel[lang], markeVon(v)))}`
      : sicher(o ? o.text : "");
    box.querySelectorAll(".dw-option").forEach(b => b.classList.toggle("aktiv", b.dataset.wert === sel.value));
  }
  function oeffnen(auf) {
    liste.hidden = !auf;
    aktuell.setAttribute("aria-expanded", auf);
    if (auf) {   // Firma der aktuellen Auswahl aufklappen
      const v = VORLAGEN[sel.value];
      box.querySelectorAll(".dw-marke").forEach(d => d.open = !!v && d.dataset.marke === markeVon(v));
    }
  }
  aktuell.addEventListener("click", () => oeffnen(liste.hidden));
  box.addEventListener("click", e => {
    const b = e.target.closest(".dw-option");
    if (!b) return;
    if (sel.value !== b.dataset.wert) {
      sel.value = b.dataset.wert;
      sel.dispatchEvent(new Event("input", { bubbles: true }));
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    oeffnen(false);
    anzeigen();
  });
  // Nur eine Firma gleichzeitig offen
  box.querySelectorAll(".dw-marke").forEach(d => d.addEventListener("toggle", () => {
    if (d.open) box.querySelectorAll(".dw-marke").forEach(x => { if (x !== d) x.open = false; });
  }));
  document.addEventListener("click", e => { if (!box.contains(e.target)) oeffnen(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") oeffnen(false); });
  sel.addEventListener("input", anzeigen);
  sel.addEventListener("change", anzeigen);
  window.addEventListener("load", anzeigen);   // nach gemerkten Werten / geteilten Links
  anzeigen();
})();
