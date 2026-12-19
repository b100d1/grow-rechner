// ============================================================
// GROW-RECHNER – Willkommen nach dem Grow-Assistenten (heute.html / en/today.html)
// ?willkommen=1          → „Dein Grow ist angelegt“ mit allem, was eingerichtet wurde, und nächsten Schritten
// ?willkommen=geaendert  → „Angaben gespeichert“
// &push=1 / &waechter=1  → Knopf zu Push bzw. Zeltwächter
// Ohne Parameter und ohne Grow: Start-Hinweis. Mit Grow übernimmt cockpit.js (Schnellzugriff „Angaben / neu“).
// Liest nur grow-rechner:profil und grow-rechner:guide (localStorage), schreibt nichts.
// ============================================================
(function () {
  "use strict";
  const platz = document.getElementById("ggPlatz");
  if (!platz) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const esc = s => String(s == null ? "" : s).replace(/[<>&"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const L = {
    start: t("grow-starten.html", "start-grow.html"), tagebuch: t("tagebuch.html", "diary.html"), duenger: t("duenger-rechner.html", "nutrient-calculator.html"),
    licht: t("licht-rechner.html", "light-calculator.html"), zelt: t("zelt-rechner.html", "grow-tent-calculator.html"), stretch: t("stretch-rechner.html", "stretch-calculator.html"),
    waechter: t("zeltwaechter.html", "tent-guard.html"),
  };
  const p = lies("grow-rechner:profil"), guide = lies("grow-rechner:guide");
  const q = new URLSearchParams(location.search), w = q.get("willkommen");

  const karte = document.createElement("section");
  karte.className = "card gw-karte";
  karte.id = "gwKarte";

  if (w && p) {
    const indoor = p.ort !== "outdoor", name = esc(p.name || t("Mein Grow", "My grow"));
    const eingerichtet = [
      ["📅", t("Grow-Guide mit Zeitplan", "Grow guide with schedule"), t("hier im Cockpit", "here in the cockpit")],
      ["📒", `<a href="${L.tagebuch}">${t("Grow-Tagebuch", "Grow diary")}</a>`, name],
      ["🧪", `<a href="${L.duenger}">${t("Dünger-Rechner", "Nutrient calculator")}</a>`, p.duenger && p.duenger !== "eigene" ? esc(p.duengerName || p.duenger) : t("eigener Dünger", "own nutrients")],
      indoor ? ["💡", `<a href="${L.licht}">${t("Licht", "Light")}</a>, <a href="${L.zelt}">${t("Abluft", "Exhaust")}</a>, <a href="${L.stretch}">Stretch</a>`, t("mit deinem Zelt", "with your tent")] : null,
      +p.giessAlle ? ["💧", t("Gieß-Erinnerung", "Watering reminder"), t(`alle ${p.giessAlle} Tage`, `every ${p.giessAlle} days`)] : null,
    ].filter(Boolean);
    const naechste = [
      q.has("push") ? `<a class="teilen-knopf" href="#ggPush" data-gw="push">📲 ${t("Push-Nachricht jetzt einschalten", "Turn on push notifications now")}</a>` : "",
      q.has("waechter") ? `<a class="teilen-knopf" href="${L.waechter}">📱 ${t("Zeltwächter einrichten", "Set up tent guard")}</a>` : "",
    ].filter(Boolean);
    karte.innerHTML = `
      <h2 style="margin-top:0">✅ ${w === "geaendert" ? t("Deine Angaben sind gespeichert", "Your details are saved") : t(`Dein Grow „${name}“ ist angelegt`, `Your grow “${name}” is set up`)}</h2>
      <p style="margin-top:0">${t("Das ist jetzt passend eingerichtet:", "This is now set up to match:")}</p>
      <ul class="gw-liste">${eingerichtet.map(([s, a, b]) => `<li><span aria-hidden="true">${s}</span><b>${a}</b><small>${b}</small></li>`).join("")}</ul>
      ${naechste.length ? `<h3 class="gw-unter">${t("Noch ein Schritt", "One more step")}</h3><p class="gw-knoepfe">${naechste.join(" ")}</p>` : ""}
      <p class="gw-fuss"><a href="${L.start}?aendern">✏️ ${t("Angaben ändern", "Change details")}</a><button type="button" class="zuruecksetzen" data-gw="zu">${t("Alles klar", "Got it")}</button></p>`;
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {}
  } else if (!guide || (!guide.an && !guide.beendet && !guide.geloescht && !guide.ohnePlan)) {   // nach „Grow beenden/löschen“ und bei Projekt ohne Plan zeigt grow-guide.js seine eigene Karte
    karte.innerHTML = `<h2 style="margin-top:0">🚀 ${t("Neu hier? In 2 Minuten eingerichtet", "New here? Set up in 2 minutes")}</h2>
      <p style="margin-top:0">${t("Beantworte ein paar einfache Fragen zu Zelt, Lampe, Dünger und Start. Danach sind Grow-Guide, Tagebuch und alle Rechner passend eingerichtet.", "Answer a few simple questions about tent, light, nutrients and start. Then the grow guide, diary and all calculators are set up to match.")}</p>
      <p style="margin-bottom:0"><a class="teilen-knopf" href="${L.start}">${t("Grow starten", "Start your grow")} →</a></p>
      <p class="ideal" style="text-align:left;margin:.9rem 0 0"><button type="button" class="zuruecksetzen" data-gw="nurdatum">${t("Pflanzen stehen schon? Nur Keimdatum eintragen", "Plants already growing? Just enter the germination date")}</button></p>`;
    // Ohne Grow nur EIN Weg: der Assistent. Das Kurz-Formular des Grow-Guides und die Erinnerungen erst auf Wunsch zeigen.
    platz.hidden = true;
    const er = document.getElementById("ggErinnern"); if (er) er.hidden = true;
    // Reiter „Heute / Plan & Termine“ erst zeigen, wenn es einen Plan gibt (auch alter Plan aus dem Erntezeit-Rechner)
    const basis = location.pathname.replace(/(en\/)?[^/]*$/, "");
    const altPlan = ["erntezeit-rechner.html", "en/harvest-calculator.html"].some(x => { try { return localStorage.getItem("grow-rechner:" + basis + x + ":an") === "1"; } catch (e) { return false; } });
    const reiter = document.querySelector(".cockpit-reiter"); if (reiter && !altPlan) reiter.style.display = "none";
    platz.addEventListener("click", e => { if (e.target.dataset && e.target.dataset.gg === "los") { karte.remove(); if (er) er.hidden = false; } });
  } else return;

  const main = platz.closest("main") || platz.parentNode;   // ganz oben, vor Grow-Zwilling und Countdown
  main.insertBefore(karte, main.firstElementChild);
  const stil = document.createElement("style");
  stil.textContent = `.gw-karte{border-color:var(--accent)}.gw-liste{list-style:none;padding:0;margin:0}
    .gw-liste li{display:flex;align-items:baseline;gap:.6rem;padding:.45rem 0;border-bottom:1px solid var(--border);flex-wrap:wrap}.gw-liste small{color:var(--muted);margin-left:auto}
    .gw-unter{margin:1.1rem 0 .5rem;font-size:1.05rem}.gw-knoepfe{display:flex;gap:.5rem;flex-wrap:wrap;margin:0}
    .gw-fuss{display:flex;justify-content:space-between;align-items:center;gap:.6rem;margin:1.1rem 0 0;flex-wrap:wrap}`;
  document.head.appendChild(stil);
  karte.addEventListener("click", e => {
    const k = e.target.closest("[data-gw]"); if (!k) return;
    if (k.dataset.gw === "zu") karte.remove();
    if (k.dataset.gw === "push") { const z = document.getElementById("ggPush"); if (z) { e.preventDefault(); const d = z.closest("details"); if (d) d.open = true; z.scrollIntoView({ behavior: "smooth", block: "start" }); } }
    if (k.dataset.gw === "nurdatum") { platz.hidden = false; k.closest("p").remove(); platz.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });
})();
