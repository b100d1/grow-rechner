// ============================================================
// GROW-RECHNER – Reiter im Grow-Tagebuch (tagebuch.html / en/diary.html), DE + EN
// Teilt die vielen Karten auf 4 Reiter auf: Heute, Verlauf, Auswertung, Technik.
// Welche Karte wohin gehört, steht als data-reiter im HTML (werkzeuge/tagebuch_seiten.py).
// Karten ohne data-reiter (Grow-Liste, Erklärung, FAQ) bleiben immer sichtbar.
// Springt ein anderes Script zu einer Karte (scrollIntoView, focus) oder zeigt der Link auf eine
// (#nfcKarte), wird vorher der passende Reiter geöffnet. Der letzte Reiter wird gemerkt.
// ============================================================
(function () {
  "use strict";
  const karten = [...document.querySelectorAll("[data-reiter]")];
  if (!karten.length) return;
  const EN = document.documentElement.lang === "en";
  const KEY = "grow-rechner:tagebuch-reiter";
  const REITER = [
    ["heute", EN ? "Today" : "Heute", "✏️"],
    ["verlauf", EN ? "History" : "Verlauf", "📈"],
    ["auswertung", EN ? "Insights" : "Auswertung", "🏅"],
    ["technik", EN ? "Setup" : "Technik", "⚙️"],
  ];
  // Reiter „Battle“ nur, wenn battle.js die Karte freigibt (eingeladene Teilnehmer)
  if (karten.some(k => k.dataset.reiter === "battle")) REITER.push(["battle", "Battle", "🏆"]);

  const leiste = document.createElement("div");
  leiste.className = "tb-reiter";
  leiste.setAttribute("role", "tablist");
  leiste.setAttribute("aria-label", EN ? "Diary sections" : "Bereiche im Tagebuch");
  leiste.style.gridTemplateColumns = `repeat(${REITER.length},1fr)`;
  leiste.innerHTML = REITER.map(([id, name, sym]) => `<button type="button" role="tab" id="reiter-${id}" data-reiter-knopf="${id}"><span aria-hidden="true">${sym}</span> ${name}</button>`).join("");
  karten[0].parentNode.insertBefore(leiste, karten.reduce((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? b : a)));

  let aktiv = null;
  function zeigen(id, merken) {
    if (!REITER.some(r => r[0] === id)) id = "heute";
    aktiv = id;
    karten.forEach(k => k.classList.toggle("reiter-aus", k.dataset.reiter !== id));
    leiste.querySelectorAll("[data-reiter-knopf]").forEach(b => { const an = b.dataset.reiterKnopf === id; b.setAttribute("aria-selected", an); b.tabIndex = an ? 0 : -1; });
    if (merken) try { localStorage.setItem(KEY, id); } catch (e) {}
  }
  const reiterVon = el => { const k = el && el.closest && el.closest("[data-reiter]"); return k ? k.dataset.reiter : null; };
  const oeffnenFuer = el => { const r = reiterVon(el); if (r && r !== aktiv) zeigen(r, false); };

  leiste.addEventListener("click", e => {
    const b = e.target.closest("[data-reiter-knopf]"); if (!b) return;
    zeigen(b.dataset.reiterKnopf, true);
    if (leiste.getBoundingClientRect().top < 0) leiste.scrollIntoView({ block: "start" });
  });
  leiste.addEventListener("keydown", e => {   // Pfeiltasten wechseln den Reiter
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = REITER.findIndex(r => r[0] === aktiv), n = REITER[(i + (e.key === "ArrowRight" ? 1 : REITER.length - 1)) % REITER.length][0];
    zeigen(n, true); leiste.querySelector(`[data-reiter-knopf="${n}"]`).focus();
  });

  // Andere Scripts springen zu Karten in anderen Reitern: vorher umschalten
  const altScroll = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function () { oeffnenFuer(this); return altScroll.apply(this, arguments); };
  document.addEventListener("focusin", e => oeffnenFuer(e.target));

  // Leiste nur zeigen, wenn es einen Grow gibt (#leer sichtbar = noch keiner)
  const leer = document.getElementById("leer");
  const leerPruefen = () => { leiste.hidden = !!(leer && !leer.hidden); };
  if (leer) new MutationObserver(leerPruefen).observe(leer, { attributes: true, attributeFilter: ["hidden"] });
  leerPruefen();

  let start = null;
  try { start = localStorage.getItem(KEY); } catch (e) {}
  const ziel = location.hash && /^#[\w-]+$/.test(location.hash) ? document.getElementById(location.hash.slice(1)) : null;
  zeigen(reiterVon(ziel) || start || "heute", false);

  const stil = document.createElement("style");
  stil.textContent = `.tb-reiter{position:sticky;top:0;z-index:5;display:grid;grid-template-columns:repeat(4,1fr);gap:.3rem;padding:.4rem;margin:0 0 1rem;border-radius:16px;background:var(--card);border:1px solid var(--border);backdrop-filter:blur(8px)}
    .tb-reiter[hidden]{display:none}
    .tb-reiter button{font:inherit;font-size:.9rem;font-weight:600;padding:.6rem .2rem;border-radius:12px;border:0;background:none;color:var(--muted);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .tb-reiter button[aria-selected="true"]{background:var(--accent);color:#10200f}
    .tb-reiter button[data-reiter-knopf="battle"]:not([aria-selected="true"]){color:#f5c542}
    .reiter-aus{display:none!important}
    @media (max-width:420px){.tb-reiter button{font-size:.78rem}.tb-reiter button span{display:block;font-size:1.1rem}}`;
  document.head.appendChild(stil);
})();
