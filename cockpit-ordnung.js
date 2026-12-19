// ============================================================
// GROW-RECHNER – Cockpit aufräumen (heute.html / en/today.html), DE + EN
// Läuft als letztes Skript und ordnet die Blöcke der anderen Skripte in eine feste Reihenfolge (Etappe 2):
//   1. Projekt-Leiste (projekte.js)
//   2. Kopf: Pflanzen-Karte mit Tag, Phase, Woche, Fortschritt (cockpit-pflanze.js)
//   3. Klima: EIN Block. Live-Karte (zelt-jetzt.js) wenn ein Wächter sendet, sonst „Aktueller Status“ aus dem Tagebuch
//   4. Heute zu tun (Grow-Guide)              – „Nächste Aktion“ entfällt, die Liste folgt direkt
//   5. Nächste Termine (cockpit-verlauf.js), danach Erinnerungen
//   6. Letzte Einträge, Aktuelle Fotos (cockpit-verlauf.js)
//   7. Schnellzugriff + Passt gerade (cockpit.js)
//   8. Zwilling und Countdown nebeneinander
//   Danach Teilen, Fragen
// Verschiebt nur vorhandene Elemente (IDs und Skripte bleiben gültig), blendet Doppeltes aus.
// ============================================================
(function () {
  "use strict";
  const main = document.querySelector("main");
  if (!main) return;
  const $ = s => main.querySelector(s);

  function ordnen() {
    const reiter = $(".cockpit-reiter"), wrap = $(".cp-wrap"), status = $(".cp-status"), aktion = $(".cp-aktion"), ueber = $(".cp-ueber");
    const platz = $("#ggPlatz"), zelt = $("#zeltJetzt"), cockpit = $("#cockpit"), zw = $(".zw-box"), cd = $("#countdown"), erinnern = $("#ggErinnern");
    const projekte = $("#projekte"), termine = $("#cvTermine"), eintraege = $("#cvEintraege"), fotos = $("#cvFotos");
    if (!platz) return;
    const folge = [];
    if (reiter) folge.push(reiter);
    if (projekte) folge.push(projekte);
    const tour = $("#ckTour"); if (tour) folge.push(tour);
    if (wrap) folge.push(wrap);
    // Klima nur einmal: echte Wächter-/Fernblick-Daten haben Vorrang
    const zeltOhneQuelle = zelt && !!zelt.querySelector("input");
    if (aktion) { aktion.hidden = true; aktion.style.display = "none"; }
    if (status && zelt && !zeltOhneQuelle) { status.hidden = true; folge.push(zelt); }
    else {
      if (status) folge.push(status);
      if (zelt) {
        zelt.hidden = true;
        if (status && !status.querySelector(".co-waechter")) {   // Live-Werte bleiben erreichbar
          const EN = document.documentElement.lang === "en";
          const k = document.createElement("button");
          k.type = "button"; k.className = "co-waechter";
          k.textContent = EN ? "📡 Connect tent guard for live readings" : "📡 Zeltwächter verbinden für Live-Werte";
          k.addEventListener("click", () => { zelt.hidden = false; status.after(zelt); zelt.scrollIntoView({ behavior: "smooth", block: "start" }); k.remove(); });
          status.appendChild(k);
        }
      }
    }
    if (ueber) folge.push(ueber);
    folge.push(platz);
    if (termine) folge.push(termine);
    if (erinnern) folge.push(erinnern);
    if (eintraege) folge.push(eintraege);
    if (fotos) folge.push(fotos);
    if (cockpit) folge.push(cockpit);
    if (zw || cd) {
      let duo = $(".co-duo");
      if (!duo) { duo = document.createElement("div"); duo.className = "co-duo"; }
      [zw, cd].forEach(x => { if (x && x.parentNode !== duo) duo.appendChild(x); });
      folge.push(duo);
    }
    // In dieser Reihenfolge ganz an den Anfang von <main> setzen (Rest wie Teilen und FAQ bleibt dahinter)
    const rest = [...main.children].find(k => !folge.includes(k) && !folge.some(f => f.contains(k)) && k.tagName !== "SCRIPT" && k.tagName !== "STYLE") || null;
    folge.forEach(el => main.insertBefore(el, rest));
    // Hinweis: Klima-Quelle wechseln (Zeltwächter) bleibt über die Knöpfe im Status-Block erreichbar
  }

  const stil = document.createElement("style");
  stil.textContent = `
    .co-duo{display:grid;grid-template-columns:1fr;gap:.8rem;margin:0 0 1rem}
    @media (min-width:700px){.co-duo{grid-template-columns:1fr 1fr}}
    .co-duo>*{margin:0!important}
    .cp-kopf h3{font-family:"Fraunces",Georgia,serif;text-transform:none!important;letter-spacing:-.01em!important;font-size:1.2rem!important}
    .cp-ueber{font-family:"Fraunces",Georgia,serif}
    .co-waechter{margin:.8rem 0 0;padding:.5rem .9rem;border-radius:999px;border:1px solid var(--border);background:none;color:var(--accent);font:inherit;font-weight:600;font-size:.9rem;cursor:pointer}
    .cp-leiste{width:auto!important;justify-content:space-between!important;gap:.2rem!important;border-radius:16px!important;padding:.35rem!important}
    .cp-leiste a,.cp-leiste button{width:auto!important;height:auto!important;flex:1;border-radius:12px!important;display:flex!important;flex-direction:column;align-items:center;gap:.15rem;padding:.4rem .2rem!important;font-size:.72rem;font-weight:600;color:var(--muted)!important}
    .cp-leiste a::after,.cp-leiste button::after{content:attr(data-kurz)}
    main>.cp-wrap,main>.cp-status,main>#ggPlatz,main>#zeltJetzt,main>#cockpit,main>#ggErinnern{margin-bottom:1rem}`;
  document.head.appendChild(stil);

  // Symbol-Leiste der Pflanzen-Karte beschriften (vorher nur Symbole)
  function beschriften() {
    const EN = document.documentElement.lang === "en";
    const KURZ = EN ? ["Edit", "Entry", "Reminders", "Share", "End"] : ["Ändern", "Eintrag", "Erinnern", "Teilen", "Beenden"];
    main.querySelectorAll(".cp-leiste > a, .cp-leiste > button").forEach((el, i) => { if (KURZ[i]) el.dataset.kurz = KURZ[i]; });
  }
  beschriften();
  ordnen();
  // Manche Blöcke entstehen erst später (Fotos, Live-Werte): einmal nachziehen
  window.addEventListener("load", () => setTimeout(ordnen, 300));
  window.COCKPIT_ORDNUNG_TEST = { ordnen };
})();
