// ============================================================
// GROW-RECHNER – „Frag den Grow-Rechner“ (KI-Fragen, DE + EN)
// ============================================================
// Schickt die Frage (plus die letzten Fragen/Antworten dieser Unterhaltung)
// an den KI-Worker. Nichts wird gespeichert, auch nicht im Browser.
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("frageBox");
  if (!box) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const URL_KI = "https://grow-rechner-ki.grow-rechner-ki.workers.dev/frage";
  const ROOT = EN ? "../" : "";
  const verlauf = [];
  const $ = id => document.getElementById(id);
  const sicher = s => String(s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const absaetze = s => sicher(s).split(/\n{2,}/).map(a => "<p>" + a.replace(/\n/g, "<br>") + "</p>").join("");

  const verlaufEl = $("frageVerlauf"), feld = $("frageFeld"), knopf = $("frageSenden"), info = $("frageInfo");
  function blase(art, html) {
    const d = document.createElement("div");
    d.className = "fr-blase fr-" + art;
    d.innerHTML = html;
    verlaufEl.appendChild(d);
    d.scrollIntoView({ block: "nearest", behavior: "smooth" });
    return d;
  }
  async function senden(text) {
    text = (text || feld.value).trim();
    if (text.length < 3) { info.textContent = t("Bitte etwas ausführlicher fragen.", "Please ask in a bit more detail."); return; }
    feld.value = ""; knopf.disabled = true; info.textContent = "";
    blase("frage", sicher(text));
    const warte = blase("antwort fr-warte", `<span class="fr-punkte"><i></i><i></i><i></i></span> ${t("Denkt nach …", "Thinking …")}`);
    try {
      const r = await fetch(URL_KI, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ frage: text, verlauf, sprache: EN ? "en" : "de" }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.fehler) {
        const F = {
          limit: t("Für heute sind deine 10 Fragen aufgebraucht. Morgen geht's weiter!", "You've used your 10 questions for today. See you tomorrow!"),
          gesamtlimit: t("Heute sind schon sehr viele Fragen eingegangen. Bitte morgen wieder probieren.", "Lots of questions today already. Please try again tomorrow."),
          abgelehnt: t("Dazu kann ich leider nichts sagen. Ich helfe gern bei Fragen rund um den Anbau.", "Sorry, I can't help with that. I'm happy to help with growing questions."),
          laenge: t("Die Frage ist zu lang. Bitte kürzer fassen (höchstens 600 Zeichen).", "Your question is too long. Please keep it under 600 characters.")
        };
        warte.className = "fr-blase fr-antwort fr-fehler";
        warte.innerHTML = sicher(F[d.fehler] || t("Das hat gerade nicht geklappt. Bitte gleich noch einmal versuchen.", "That didn't work. Please try again in a moment."));
        return;
      }
      verlauf.push({ rolle: "frage", text }, { rolle: "antwort", text: d.antwort });
      while (verlauf.length > 6) verlauf.shift();
      const chips = (d.links || []).map(l => `<a class="fr-chip" href="${ROOT}${sicher(l.pfad)}">${sicher(l.titel)} →</a>`).join("");
      warte.className = "fr-blase fr-antwort";
      warte.innerHTML = absaetze(d.antwort) + (chips ? `<div class="fr-chips">${chips}</div>` : "");
      if (typeof d.uebrig === "number") info.textContent = d.uebrig <= 3 ? t(`Noch ${d.uebrig} Fragen heute.`, `${d.uebrig} questions left today.`) : "";
    } catch (x) {
      warte.className = "fr-blase fr-antwort fr-fehler";
      warte.textContent = t("Keine Verbindung. Bist du online?", "No connection. Are you online?");
    } finally { knopf.disabled = false; feld.focus(); }
  }
  $("frageForm").addEventListener("submit", e => { e.preventDefault(); senden(); });
  feld.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); senden(); } });
  box.addEventListener("click", e => { const b = e.target.closest("[data-beispiel]"); if (b) senden(b.textContent); });

  // Frage aus der Suche der Startseite übernehmen (?q=…)
  const q = new URLSearchParams(location.search).get("q");
  if (q) { feld.value = q.slice(0, 600); }
})();
