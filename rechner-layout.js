// ============================================================
// GROW-RECHNER – Layout für Rechner-Seiten (DE + EN), wird von menue.js nachgeladen
// ============================================================
// 1. Am PC (ab 1100 px): Eingaben links, Ergebnis rechts, das Ergebnis läuft beim Scrollen mit.
// 2. Auf dem Handy: Sobald man etwas eingibt oder scrollt und das Ergebnis nicht zu sehen ist,
//    zeigt eine kleine Leiste unten (über der App-Leiste) das Wichtigste. Antippen springt zum Ergebnis.
// 3. Lange Erklärtexte unter dem Ergebnis sind zugeklappt („Mehr erfahren“), damit die Seite kürzer wird.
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
  let benutzt = false, sichtbar = true, unterhalb = true;
  // Über der App-Leiste schweben (die hat einen höheren z-index und würde die Leiste sonst verdecken)
  function hoehe() {
    const app = document.querySelector(".app-leiste");
    const h = app && getComputedStyle(app).display !== "none" && !app.classList.contains("weg") ? app.getBoundingClientRect().height : 0;
    leiste.style.bottom = h ? `calc(${Math.round(h) + 8}px)` : "";
  }
  addEventListener("scroll", () => { if (!benutzt && scrollY > 150) { benutzt = true; aktualisieren(); } }, { passive: true });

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
    hoehe();
    leiste.innerHTML = `<span class="rl-l-titel">${EN ? "Result" : "Ergebnis"}</span><span class="rl-l-text"></span><span class="rl-l-pfeil" aria-hidden="true">${unterhalb ? "↓" : "↑"}</span>`;
    leiste.querySelector(".rl-l-text").textContent = text.length > 70 ? text.slice(0, 68) + " …" : text;
    leiste.setAttribute("aria-label", (EN ? "Jump to result: " : "Zum Ergebnis: ") + text);
    leiste.hidden = false;
  }
  new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; unterhalb = e[0].boundingClientRect.top > 0; aktualisieren(); }, { threshold: 0.15 }).observe(ergebnis);
  new MutationObserver(() => { if (!leiste.hidden) aktualisieren(); }).observe(ergebnis, { childList: true, subtree: true, characterData: true });
  main.addEventListener("input", e => { if (eingaben.some(k => k.contains(e.target))) { benutzt = true; setTimeout(aktualisieren, 60); } });
  main.addEventListener("click", e => { if (e.target.closest(".segment button, .segment-knopf") && eingaben.some(k => k.contains(e.target))) { benutzt = true; setTimeout(aktualisieren, 60); } });
  leiste.addEventListener("click", () => { ergebnis.scrollIntoView({ behavior: "smooth", block: "start" }); leiste.hidden = true; });

  // ---------- 3. Lange Erklärtexte unter dem Ergebnis zuklappen ----------
  // Nur reine Textkarten (keine Eingaben, Tabellen, Grafiken, keine per Skript gefüllten Bereiche).
  // FAQ, Passt dazu, Empfehlungen und Newsletter bleiben, wie sie sind. Der Text bleibt im HTML (für Suchmaschinen).
  const AUSNAHMEN = ".faq, .passende, .passt-dazu, .nl-hinweis, [data-newsletter], #empfehlungen, .ergebnis, .teilen-box, [hidden]";
  const stil = document.createElement("style");
  stil.textContent = `.rl-zu > .rl-weg{display:none!important}.rl-mehr{display:inline-flex;align-items:center;gap:.3rem;margin:.6rem 0 0;padding:.45rem .9rem;border-radius:999px;border:1px solid var(--border);background:none;color:var(--accent);font:inherit;font-weight:600;cursor:pointer}`;
  document.head.appendChild(stil);
  for (let el = ergebnis.nextElementSibling; el; el = el.nextElementSibling) {
    if (!el.matches("section.card") || el.matches(AUSNAHMEN)) continue;
    if (el.querySelector("input, select, textarea, button, canvas, table, svg, iframe, img, [id]")) continue;
    if (el.innerText.length < 500) continue;
    const kinder = [...el.children];
    const erstesP = kinder.findIndex((k, i) => i > 0 && k.matches("p, ul, ol"));
    if (erstesP < 0 || erstesP >= kinder.length - 1) continue;
    kinder.slice(erstesP + 1).forEach(k => k.classList.add("rl-weg"));
    el.classList.add("rl-zu");
    const knopf = document.createElement("button");
    knopf.type = "button"; knopf.className = "rl-mehr"; knopf.setAttribute("aria-expanded", "false");
    knopf.textContent = EN ? "Read more ▾" : "Mehr erfahren ▾";
    knopf.addEventListener("click", () => { el.classList.remove("rl-zu"); knopf.remove(); });
    el.appendChild(knopf);
  }

  // ---------- 4. Berechnungen speichern (berechnungen.js) ----------
  window.__RL = { ergebnis, eingaben, kurz };
  const ich = [...document.scripts].find(x => /rechner-layout\.js/.test(x.src));
  if (ich && !document.querySelector('script[src*="berechnungen.js"]')) {
    const b = document.createElement("script");
    b.src = ich.src.replace(/rechner-layout\.js(\?.*)?$/, "berechnungen.js?v=1"); b.defer = true; document.head.appendChild(b);
  }
})();
