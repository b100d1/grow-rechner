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
  // Manche Seiten binden das Skript direkt ein (gegen Ruckeln beim Laden), menue.js lädt es dann nicht noch einmal
  if (window.__rlLief) return;
  window.__rlLief = true;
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

  // ---------- 3. Ordnung unter dem Ergebnis ----------
  // Statt vieler loser Karten zwei aufgeräumte Bereiche mit aufklappbaren Punkten:
  //   🧰 Mehr Werkzeuge  = Zusatz-Werkzeuge mit Eingaben (z. B. Gießwasser, Dünger-Vorrat)
  //   📚 Gut zu wissen   = Erklärtexte und Häufige Fragen
  // Ausrüstung (Anzeige), Newsletter, Passende Rechner und Teilen bleiben eigene Karten am Ende.
  // Karten werden nur verschoben (gleiche Elemente, IDs bleiben), Texte bleiben im HTML.
  const BLEIBT = ".passende, .passt-dazu, .nl-hinweis, [data-newsletter], #empfehlungen, .empfehlungen, .ergebnis, .teilen-box, .rl-gruppe";
  const stil = document.createElement("style");
  stil.textContent = `.rl-gruppe>h2{margin:0 0 .3rem}.rl-gruppe>.rl-unter{margin:0 0 .8rem;color:var(--muted);font-size:.9rem}
    .rl-akk{border-top:1px solid var(--border)}.rl-akk:last-child{border-bottom:1px solid var(--border)}
    .rl-akk>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:.6rem;padding:.95rem .2rem;font-weight:700;font-size:1.02rem}
    .rl-akk>summary::-webkit-details-marker{display:none}
    .rl-akk>summary::after{content:"";margin-left:auto;width:.55rem;height:.55rem;border-right:2px solid var(--accent);border-bottom:2px solid var(--accent);transform:rotate(45deg);transition:transform .2s;flex:none}
    .rl-akk[open]>summary::after{transform:rotate(-135deg)}
    .rl-akk>.rl-inhalt{padding:0 .2rem 1rem}.rl-akk>.rl-inhalt>:first-child{margin-top:0}
    .rl-akk>.rl-inhalt .card{background:none;border:0;box-shadow:none;padding:0;margin:0}`;
  document.head.appendChild(stil);
  const werkzeuge = [], wissen = [];
  for (let el = ergebnis.nextElementSibling; el; el = el.nextElementSibling) {
    if (!el.matches("section.card") || el.matches(BLEIBT) || el.hidden || el.hasAttribute("data-reiter")) continue;   // Reiter-Seiten (Tagebuch): Reiter-Karten bleiben, wo sie sind
    const h = el.querySelector(":scope > h2, :scope > h3");
    if (!h) continue;
    if (el.matches(".faq")) wissen.push(el);
    else if (el.querySelector("input, select, textarea, button:not(.rl-mehr)")) werkzeuge.push(el);
    else wissen.push(el);
  }
  function gruppe(liste, titel, unter, offenWenn) {
    if (liste.length < 2) return;   // eine einzelne Karte bleibt, wie sie ist
    const g = document.createElement("section");
    g.className = "card rl-gruppe";
    g.innerHTML = `<h2>${titel}</h2><p class="rl-unter">${unter}</p>`;
    liste[0].before(g);
    for (const karte of liste) {
      const h = karte.querySelector(":scope > h2, :scope > h3");
      const d = document.createElement("details");
      d.className = "rl-akk";
      if (karte.id) d.dataset.von = karte.id;
      const s = document.createElement("summary");
      s.innerHTML = h.innerHTML;
      const inhalt = document.createElement("div");
      inhalt.className = "rl-inhalt";
      h.remove();
      inhalt.append(karte);   // Karte selbst wandert mit (Skripte und IDs bleiben gültig)
      d.append(s, inhalt);
      if (offenWenn && offenWenn(karte)) d.open = true;
      g.appendChild(d);
    }
  }
  const genutzt = k => { try { return k.id && Object.keys(localStorage).some(x => x.toLowerCase().includes(k.id.replace(/Karte$/, "").toLowerCase())); } catch (e) { return false; } };
  gruppe(werkzeuge, EN ? "🧰 More tools" : "🧰 Mehr Werkzeuge", EN ? "Extras for this calculator. Tap to open." : "Extras zu diesem Rechner. Antippen zum Aufklappen.", genutzt);
  gruppe(wissen, EN ? "📚 Good to know" : "📚 Gut zu wissen", EN ? "Explanations and common questions." : "Erklärungen und häufige Fragen.");

  // ---------- 5. Einheitlicher Rechner-Kopf (Etappe 3) ----------
  // Über der Überschrift: Pfad „Alle Rechner › Thema“. Unter dem Einleitungstext: die anderen Rechner im selben Thema.
  // Daten aus window.GR_NAV (werkzeuge/bereiche.py). Nur Darstellung, an den Rechnern selbst ändert sich nichts.
  (function kopf() {
    const nav = window.GR_NAV && (window.GR_NAV[EN ? "en" : "de"] || window.GR_NAV), kopfEl = document.querySelector("body > header");
    if (!nav || !nav.kategorien || !kopfEl || kopfEl.querySelector(".rl-pfad")) return;
    const datei = (location.pathname.split("/").pop() || "index.html");
    const kat = nav.kategorien.find(k => k[3].some(r => r[1] === datei));
    if (!kat) return;
    const [key, sym, titel, liste] = kat;
    const uebersicht = EN ? "calculators.html" : "rechner.html";
    const esc = x => String(x).replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));
    const pfad = document.createElement("nav");
    pfad.className = "rl-pfad"; pfad.setAttribute("aria-label", EN ? "You are here" : "Du bist hier");
    pfad.innerHTML = `<a href="${uebersicht}">${EN ? "All calculators" : "Alle Rechner"}</a><span aria-hidden="true">›</span><a href="${uebersicht}#${esc(key)}">${sym} ${esc(titel)}</a>`;
    kopfEl.prepend(pfad);
    const andere = liste.filter(r => r[1] !== datei);
    if (andere.length) {
      const chips = document.createElement("div");
      chips.className = "rl-thema";
      chips.innerHTML = `<small>${EN ? "Same topic" : "Im selben Thema"}</small>` + andere.map(r => `<a href="${esc(r[1])}">${esc(r[0])}</a>`).join("");
      kopfEl.appendChild(chips);
    }
    const st = document.createElement("style");
    st.textContent = `.rl-pfad{display:flex;flex-wrap:wrap;gap:.35rem;align-items:center;font-size:.82rem;margin:0 0 .5rem;color:var(--muted)}
      .rl-pfad a{color:var(--muted);text-decoration:none;font-weight:600}.rl-pfad a:hover{color:var(--accent)}
      .rl-thema{display:flex;gap:.4rem;overflow-x:auto;padding:.2rem 0 .3rem;margin:.6rem 0 0;scrollbar-width:none;align-items:center}
      .rl-thema::-webkit-scrollbar{display:none}
      .rl-thema small{flex:none;font-size:.72rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-right:.2rem}
      .rl-thema a{flex:none;font-size:.82rem;font-weight:600;padding:.35rem .75rem;border-radius:999px;border:1px solid var(--border);color:var(--text);text-decoration:none;white-space:nowrap}
      .rl-thema a:hover{border-color:var(--accent);color:var(--accent)}`;
    document.head.appendChild(st);
  })();

  // ---------- 4. Berechnungen speichern (berechnungen.js) ----------
  window.__RL = { ergebnis, eingaben, kurz };
  const ich = [...document.scripts].find(x => /rechner-layout\.js/.test(x.src));
  if (ich && !document.querySelector('script[src*="berechnungen.js"]')) {
    const b = document.createElement("script");
    b.src = ich.src.replace(/rechner-layout\.js(\?.*)?$/, "berechnungen.js?v=1"); b.defer = true; document.head.appendChild(b);
  }
})();
