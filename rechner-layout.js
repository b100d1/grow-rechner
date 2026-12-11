// ============================================================
// GROW-RECHNER – Layout für Rechner-Seiten (DE + EN), wird von menue.js nachgeladen
// ============================================================
// 1. Am PC (ab 1100 px): Eingaben links, Ergebnis rechts, das Ergebnis läuft beim Scrollen mit.
// 2. Auf dem Handy: Sobald man etwas eingibt und das Ergebnis nicht zu sehen ist,
//    zeigt eine kleine Leiste unten das Wichtigste. Antippen springt zum Ergebnis.
// Rechner-Seiten erkennt das Skript an einer Ergebnis-Karte (.card.ergebnis oder #ergebnis).
// ============================================================
(function () {
  "use strict";
  const main = document.querySelector("main");
  if (!main || document.body.classList.contains("neu-start")) return;
  const roh = main.querySelector("#ergebnis");
  const ergebnis = main.querySelector(":scope > section.card.ergebnis") || (roh && roh.closest("main > section.card"));
  if (!ergebnis) return;
  const EN = document.documentElement.lang === "en";

  // Eingabe-Karten: alle Karten direkt vor dem Ergebnis, die Eingabefelder haben
  const eingaben = [];
  for (let el = ergebnis.previousElementSibling; el; el = el.previousElementSibling) {
    if (el.matches("section.card") && el.querySelector("input, select, textarea, button")) eingaben.unshift(el);
    else if (el.matches("section.card[hidden], section.card.nur-eigene, section.card.nur-vorlage")) eingaben.unshift(el);
    else break;
  }
  if (!eingaben.length) return;

  // ---------- 1. Zweispaltig am PC ----------
  const breit = matchMedia("(min-width: 1100px)");
  const anker = document.createComment("rechner-layout");
  const raster = document.createElement("div");
  raster.className = "rl-raster";
  const links = document.createElement("div"), rechts = document.createElement("div");
  links.className = "rl-links"; rechts.className = "rl-rechts";
  raster.append(links, rechts);
  function anwenden() {
    if (breit.matches && !raster.isConnected) {
      eingaben[0].before(anker);
      anker.after(raster);
      links.append(...eingaben);
      rechts.append(ergebnis);
      document.body.classList.add("rl-breit");
    } else if (!breit.matches && raster.isConnected) {
      anker.after(...eingaben, ergebnis);
      raster.remove(); anker.remove();
      document.body.classList.remove("rl-breit");
    }
  }
  anwenden();
  breit.addEventListener("change", anwenden);

  // ---------- 2. Ergebnis-Leiste auf dem Handy ----------
  const leiste = document.createElement("button");
  leiste.type = "button";
  leiste.className = "rl-leiste";
  leiste.hidden = true;
  document.body.appendChild(leiste);
  let benutzt = false, sichtbar = true;

  // Kurzfassung des Ergebnisses: der größte Wert, sonst die ersten Zeilen
  function kurz() {
    const kandidaten = [...ergebnis.querySelectorAll("b, strong, .gross-wert, .vpd-wert, div, span, p")]
      .filter(el => el.offsetParent && [...el.childNodes].some(n => n.nodeType === 3 && /\d/.test(n.textContent)));
    let gross = null, max = 0;
    for (const el of kandidaten) { const fs = parseFloat(getComputedStyle(el).fontSize); if (fs > max) { max = fs; gross = el; } }
    const zeilen = [...ergebnis.querySelectorAll(".balken-kopf")].filter(z => z.offsetParent).slice(0, 2)
      .map(z => z.innerText.replace(/\s*\n\s*/g, " ").replace(/\s+/g, " ").trim());
    if (zeilen.length && max < 34) return zeilen.join(" · ");
    if (gross && max >= 24) {
      const eigen = gross.innerText.replace(/\s+/g, " ").trim();
      const nah = gross.parentElement && gross.parentElement.innerText.replace(/\s*\n\s*/g, " · ").replace(/\s+/g, " ").trim();
      return (nah && nah.length < 50 ? nah : eigen);
    }
    return zeilen.join(" · ") || "";
  }
  function aktualisieren() {
    if (breit.matches || !benutzt || sichtbar) { leiste.hidden = true; return; }
    const text = kurz();
    if (!text) { leiste.hidden = true; return; }
    leiste.innerHTML = `<span class="rl-l-titel">${EN ? "Result" : "Ergebnis"}</span><span class="rl-l-text"></span><span class="rl-l-pfeil" aria-hidden="true">↓</span>`;
    leiste.querySelector(".rl-l-text").textContent = text.length > 70 ? text.slice(0, 68) + " …" : text;
    leiste.setAttribute("aria-label", (EN ? "Jump to result: " : "Zum Ergebnis: ") + text);
    leiste.hidden = false;
  }
  new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; aktualisieren(); }, { threshold: 0.15 }).observe(ergebnis);
  main.addEventListener("input", e => { if (eingaben.some(k => k.contains(e.target))) { benutzt = true; setTimeout(aktualisieren, 60); } });
  main.addEventListener("click", e => { if (e.target.closest(".segment button, .segment-knopf") && eingaben.some(k => k.contains(e.target))) { benutzt = true; setTimeout(aktualisieren, 60); } });
  leiste.addEventListener("click", () => { ergebnis.scrollIntoView({ behavior: "smooth", block: "start" }); leiste.hidden = true; });
})();
