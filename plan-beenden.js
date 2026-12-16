// ============================================================
// GROW-RECHNER – „Plan beenden“ auf Plan & Termine (mein-grow.html / en/my-grow.html), DE + EN
// Plan & Termine liest den Grow aus dem Grow-Guide oder, wenn dort keiner läuft, aus dem gemerkten
// Erntezeit-Rechner (growPlanLesen in duenger-vorlagen.js). Für so einen alten Rechner-Plan gab es keinen
// Knopf zum Beenden. Hier: Knopf „Plan beenden“ (löscht nur die gemerkten Erntezeit-Werte, mit Rückgängig).
// Läuft der Grow über den Guide, führt der Knopf zu „Grow beenden“ im Cockpit.
// ============================================================
(function () {
  "use strict";
  const karte = document.getElementById("statusKarte");
  if (!karte || typeof growPlanLesen !== "function") return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const BASIS = location.pathname.replace(/(en\/)?[^/]*$/, "");
  const KEYS = [BASIS + "erntezeit-rechner.html", BASIS + "en/harvest-calculator.html"].flatMap(p => ["grow-rechner:" + p, "grow-rechner:" + p + ":an"]);
  const SICHERUNG = "grow-rechner:plan-beendet";
  const COCKPIT = EN ? "today.html" : "heute.html";

  const box = document.createElement("div");
  box.className = "pb-box";
  karte.appendChild(box);
  const stil = document.createElement("style");
  stil.textContent = `.pb-box{margin-top:1rem;padding-top:.9rem;border-top:1px solid var(--border);display:flex;gap:.6rem;align-items:center;flex-wrap:wrap;font-size:.9rem}
    .pb-box p{margin:0;flex:1 1 220px;color:var(--muted);text-align:left}.pb-box[hidden]{display:none}`;
  document.head.appendChild(stil);

  function zeichnen() {
    let sicherung = null;
    try { sicherung = JSON.parse(sessionStorage.getItem(SICHERUNG)); } catch (e) {}
    const plan = growPlanLesen();
    if (sicherung && !plan) {
      box.hidden = false;
      box.innerHTML = `<p>✅ ${t("Plan beendet. Du kannst jetzt einen neuen Grow anlegen.", "Plan ended. You can now set up a new grow.")}</p>
        <button type="button" class="zuruecksetzen" data-pb="zurueck">↩ ${t("Rückgängig", "Undo")}</button>`;
      return;
    }
    if (!plan) { box.hidden = true; return; }
    box.hidden = false;
    if (plan.quelle === "guide") {
      box.innerHTML = `<p>${t("Grow fertig oder abgebrochen?", "Grow finished or stopped?")}</p>
        <a class="zuruecksetzen" href="${COCKPIT}#ggPlatz">🏁 ${t("Grow beenden", "End grow")}</a>`;
    } else {
      box.innerHTML = `<p>${t("Dieser Plan kommt aus dem Erntezeit-Rechner. Ist der Grow vorbei?", "This plan comes from the harvest calculator. Is the grow over?")}</p>
        <button type="button" class="zuruecksetzen" data-pb="frage">🏁 ${t("Plan beenden", "End plan")}</button>`;
    }
  }

  box.addEventListener("click", e => {
    const b = e.target.closest("[data-pb]"); if (!b) return;
    if (b.dataset.pb === "frage") {
      box.innerHTML = `<p><b>${t("Plan wirklich beenden?", "Really end this plan?")}</b> ${t("Termine und Tag verschwinden hier. Dein Tagebuch bleibt.", "Dates and day disappear here. Your diary stays.")}</p>
        <button type="button" class="teilen-knopf" data-pb="ja">${t("Ja, beenden", "Yes, end it")}</button>
        <button type="button" class="zuruecksetzen" data-pb="nein">${t("Nein", "No")}</button>`;
    }
    if (b.dataset.pb === "nein") zeichnen();
    if (b.dataset.pb === "ja") {
      const alt = {};
      KEYS.forEach(k => { try { const v = localStorage.getItem(k); if (v != null) alt[k] = v; localStorage.removeItem(k); } catch (x) {} });
      try { sessionStorage.setItem(SICHERUNG, JSON.stringify(alt)); } catch (x) {}
      location.reload();
    }
    if (b.dataset.pb === "zurueck") {
      try { const alt = JSON.parse(sessionStorage.getItem(SICHERUNG)) || {}; Object.entries(alt).forEach(([k, v]) => localStorage.setItem(k, v)); sessionStorage.removeItem(SICHERUNG); } catch (x) {}
      location.reload();
    }
  });
  zeichnen();
})();
