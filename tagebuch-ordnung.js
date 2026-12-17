// ============================================================
// GROW-RECHNER – Grow-Tagebuch übersichtlicher (DE + EN)
//   • Eintrags-Formular: zwei Spalten auch am Handy, seltene Werte zugeklappt (Stil hier)
//   • Verlauf: nur die letzten 5 Einträge, ältere per Knopf
//   • Auswertung: große Karten (Genetik-Bibliothek) als aufklappbarer Bereich
// Verschiebt nichts zwischen den Reitern, IDs bleiben gültig.
// ============================================================
(function () {
  "use strict";
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);

  const stil = document.createElement("style");
  stil.textContent = `
    .tb-form{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:.75rem!important}
    .tb-form .tb-voll{grid-column:1 / -1}
    .tb-vpd-zeile{display:inline-flex;gap:.4rem;align-items:baseline;padding:.35rem .8rem;border-radius:999px;background:rgba(155,225,93,.08);border:1px solid var(--border);font-size:.9rem;color:var(--muted)}
    .tb-vpd-zeile b{color:var(--text)}
    .tb-vpd-zeile .tb-vpd{background:none!important;border:0!important;padding:0!important;min-height:0!important;width:auto!important;height:auto!important;display:inline!important;border-radius:0!important}
    #teilenKarte{text-align:left}
    #teilenKarte label{display:flex!important;align-items:center;gap:.5rem;justify-content:flex-start;margin:.4rem 0}
    #teilenKarte label input{margin:0}
    .tb-mehr{border:1px solid var(--border);border-radius:14px;padding:.2rem .9rem}
    .tb-mehr>summary{cursor:pointer;padding:.6rem 0;font-weight:600;color:var(--accent);list-style:none}
    .tb-mehr>summary::-webkit-details-marker{display:none}
    .tb-mehr>summary::before{content:"＋ ";}.tb-mehr[open]>summary::before{content:"－ ";}
    .tb-mehr[open]{padding-bottom:.9rem}
    .tb-aelter{margin:.8rem 0 0;width:100%;padding:.7rem;border-radius:14px;border:1px dashed var(--border);background:none;color:var(--accent);font:inherit;font-weight:600;cursor:pointer}
    .tb-klappkarte>summary{cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:.6rem}
    .tb-klappkarte>summary::-webkit-details-marker{display:none}
    .tb-klappkarte>summary h2{margin:0}
    .tb-klappkarte>summary::after{content:"";width:.55rem;height:.55rem;border-right:2px solid var(--accent);border-bottom:2px solid var(--accent);transform:rotate(45deg);transition:transform .2s;flex:none}
    .tb-klappkarte[open]>summary::after{transform:rotate(-135deg)}
    .tb-klappkarte[open]>summary{margin-bottom:.8rem}`;
  document.head.appendChild(stil);

  // ---------- Verlauf: nur die letzten 5 ----------
  const liste = document.getElementById("liste");
  const ZEIGEN = 5;
  let alle = false;
  function kuerzen() {
    if (!liste) return;
    const e = [...liste.querySelectorAll(":scope > .tb-eintrag")];
    const alt = liste.parentNode.querySelector(".tb-aelter"); if (alt) alt.remove();
    e.forEach((x, i) => { x.style.display = !alle && i >= ZEIGEN ? "none" : ""; });
    if (!alle && e.length > ZEIGEN) {
      const k = document.createElement("button");
      k.type = "button"; k.className = "tb-aelter";
      k.textContent = t(`Ältere Einträge anzeigen (${e.length - ZEIGEN})`, `Show older entries (${e.length - ZEIGEN})`);
      k.addEventListener("click", () => { alle = true; kuerzen(); });
      liste.after(k);
    }
  }
  if (liste) { new MutationObserver(kuerzen).observe(liste, { childList: true }); kuerzen(); }

  // ---------- Auswertung: große Karten zuklappen ----------
  function zuklappen(karte) {
    if (!karte || karte.dataset.geklappt) return;
    const h = karte.querySelector(":scope > h2"); if (!h) return;
    karte.dataset.geklappt = "1";
    const d = document.createElement("details");
    d.className = "tb-klappkarte";
    const s = document.createElement("summary");
    s.appendChild(h);
    d.appendChild(s);
    while (karte.firstChild) d.appendChild(karte.firstChild);
    d.insertBefore(s, d.firstChild);
    karte.appendChild(d);
  }
  zuklappen(document.getElementById("genetikKarte"));
  zuklappen(document.getElementById("abzeichenKarte"));
})();
