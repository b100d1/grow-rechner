// ============================================================
// GROW-RECHNER – Suche und Kategorien auf der Startseite (DE + EN)
// ============================================================
// Fügt über den Rechner-Kacheln ein Suchfeld und Kategorie-Knöpfe ein.
// Die Kategorie einer Kachel ergibt sich aus ihrem Link (siehe KATEGORIEN).
// ============================================================

(function () {
  const raster = document.querySelector("main .kacheln");
  if (!raster) return;
  const EN = document.documentElement.lang === "en";

  const KATEGORIEN = {
    klima:   { de: "Klima",            en: "Climate",          links: ["vpd-rechner", "zelt-rechner", "klima-rechner", "heating-cooling-calculator", "trocknungs-rechner", "vpd-calculator", "grow-tent-calculator", "drying-calculator"] },
    licht:   { de: "Licht & Strom",     en: "Light & power",     links: ["licht-rechner", "stromkosten-rechner", "kosten-rechner", "setup-planer", "light-calculator", "electricity-cost-calculator", "grow-cost-calculator", "setup-planner"] },
    duengen: { de: "Düngen & Gießen",   en: "Feeding & watering", links: ["duenger-rechner", "dwc-rechner", "dwc-calculator", "giess-rechner", "ec-rechner", "diagnose", "diagnosis", "nutrient-calculator", "watering-calculator", "ec-calculator"] },
    ernte:   { de: "Planung & Ernte",   en: "Planning & harvest", links: ["erntezeit-rechner", "ertrags-rechner", "yield-calculator", "trocknungs-rechner", "kosten-rechner", "mein-grow", "my-grow", "tagebuch", "diary", "verein", "setup-planer", "setup-planner", "harvest-calculator", "drying-calculator", "grow-cost-calculator"] }
  };

  const kacheln = [...raster.querySelectorAll("a.kachel")];
  kacheln.forEach(k => {
    const name = (k.getAttribute("href") || "").replace(/\.html$/, "");
    k.dataset.kat = Object.keys(KATEGORIEN).filter(kat => KATEGORIEN[kat].links.includes(name)).join(" ");
    k.dataset.text = k.textContent.toLowerCase() + (name.startsWith("dwc") ? " hydro wasserkultur deep water culture tank" : "") + (name === "verein" ? " verein anbauverein club csc mitglieder gießplan drucken tropfbewässerung" : "") + (/klima|heating/.test(name) ? " heizung heizen kalt winter keller kühlung klimagerät sommer heiß temperatur heater cooling ac btu" : "") + (/ertrag|yield/.test(name) ? " gramm g/w gramm pro watt ertrag harvest grams per watt" : "");
  });

  const leiste = document.createElement("div");
  leiste.className = "filter-leiste";
  leiste.innerHTML =
    `<input type="search" class="filter-suche" placeholder="${EN ? "Search calculators … (e.g. humidity, fan, ml)" : "Rechner suchen … (z. B. Luftfeuchte, Lüfter, ml)"}" aria-label="${EN ? "Search calculators" : "Rechner suchen"}">` +
    `<div class="filter-chips"><button type="button" class="aktiv" data-kat="">${EN ? "All" : "Alle"}</button>` +
    Object.entries(KATEGORIEN).map(([k, v]) => `<button type="button" data-kat="${k}">${EN ? v.en : v.de}</button>`).join("") +
    `</div><p class="filter-leer" hidden>${EN ? "No calculator found." : "Kein Rechner gefunden."}</p>`;
  raster.before(leiste);

  const suche = leiste.querySelector(".filter-suche"), leer = leiste.querySelector(".filter-leer");
  let kategorie = "";
  function filtern() {
    const begriff = suche.value.trim().toLowerCase();
    let sichtbar = 0;
    kacheln.forEach(k => {
      const passt = (!kategorie || k.dataset.kat.split(" ").includes(kategorie)) && (!begriff || k.dataset.text.includes(begriff));
      k.hidden = !passt;
      if (passt) sichtbar++;
    });
    leer.hidden = sichtbar > 0;
  }
  suche.addEventListener("input", filtern);
  leiste.querySelector(".filter-chips").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    kategorie = b.dataset.kat;
    leiste.querySelectorAll(".filter-chips button").forEach(x => x.classList.toggle("aktiv", x === b));
    filtern();
  });
})();

// ---------- Willkommen zurück: Banner zum Cockpit (mit Grow) ----------
// Quelle: Grow-Guide (grow-rechner:guide, vom Grow-Assistenten angelegt), sonst der gemerkte Erntezeit-Rechner.
// Steht oben im Startbereich (.n-held), auf alten Seiten in #willkommen. Der erste Schnellknopf wird zu „Mein Cockpit“.
document.addEventListener("DOMContentLoaded", function () {
  const held = document.querySelector(".n-held"), alt = document.getElementById("willkommen");
  if (!held && !alt) return;
  const EN = document.documentElement.lang === "en";
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const heute = new Date(); heute.setHours(12, 0, 0, 0);
  const tageSeit = s => Math.round((heute - new Date(s + "T12:00:00")) / 86400000);
  const g = lies("grow-rechner:guide"), profil = lies("grow-rechner:profil") || {};
  let tag = null, ernte = null, phase = "", offen = null, giessen = false;

  let trockenText = null;                                         // beendeter Grow: Banner nur während der geführten Trocknung
  if (g && g.geloescht) return;                                    // Grow im Cockpit gelöscht
  if (g && g.beendet) {
    if (!(g.trocknung && !g.trocknung.aus && window.GROWGUIDE && GROWGUIDE.trocknung)) return;
    trockenText = GROWGUIDE.trocknung({ start: g.trocknung.start, glas: g.trocknung.glas, heute: [heute.getFullYear(), String(heute.getMonth() + 1).padStart(2, "0"), String(heute.getDate()).padStart(2, "0")].join("-"), lang: EN ? "en" : "de" }).tagText;
    tag = 0; ernte = 1; phase = trockenText;
  } else if (g && g.an && g.start && window.GROWGUIDE) {
    tag = tageSeit(g.start);
    const r = GROWGUIDE.tag({ tage: Math.max(0, tag), auto: g.auto, outdoor: !!g.outdoor, startDatum: g.start, bluete: g.bluete ? tageSeit(g.start) - tageSeit(g.bluete) : null, medium: g.medium, lang: EN ? "en" : "de" });
    phase = r.phase.name; ernte = r.phasen[r.phasen.length - 1].von;
    // Kurz-Zusammenfassung für heute (gleiche Regeln wie grow-guide.js): offene Aufgaben und Gießtag
    const hISO = [heute.getFullYear(), String(heute.getMonth() + 1).padStart(2, "0"), String(heute.getDate()).padStart(2, "0")].join("-");
    const erl = g.erledigt || {};
    offen = (r.aufgaben || []).filter(a => !(a.einmal && erl[a.id]) && erl[a.id] !== hISO).length;
    giessen = !!g.giessAlle && (!g.giessZuletzt || tageSeit(g.giessZuletzt) >= g.giessAlle);
  } else {
    let roh = null;
    try {
      const basis = location.pathname.replace(/(en\/)?[^/]*$/, "");
      for (const pfad of [basis + "erntezeit-rechner.html", basis + "en/harvest-calculator.html"]) {
        if (localStorage.getItem("grow-rechner:" + pfad + ":an") === "1" && (roh = localStorage.getItem("grow-rechner:" + pfad))) break;
      }
    } catch (e) { return; }
    if (!roh) return;
    const q = new URLSearchParams(roh), k = q.get("keimdatum");
    if (!k) return;
    tag = tageSeit(k);
    const auto = q.get("typ") === "auto";
    const veg = auto ? 28 : (parseInt(q.get("wachstum")) || 5) * 7;
    ernte = auto ? (parseInt(q.get("gesamt")) || 11) * 7 : veg + (parseInt(q.get("bluete")) || 9) * 7;
    phase = tag < veg ? (EN ? "Veg" : "Wachstum") : (EN ? "Flower" : "Blüte");
  }
  if (tag == null || tag > ernte + 30) return;                     // alter Grow: nicht mehr anzeigen

  const text = trockenText ? `<b>${trockenText}</b>` : tag < 0 ? (EN ? `starts in <b>${-tag} days</b>` : `startet in <b>${-tag} Tagen</b>`)
    : tag >= ernte ? (EN ? `Day <b>${tag + 1}</b> · harvest time 🎉` : `Tag <b>${tag + 1}</b> · Erntezeit 🎉`)
    : (EN ? `Day <b>${tag + 1}</b> · ${phase} · about ${ernte - tag} days to harvest` : `Tag <b>${tag + 1}</b> · ${phase} · noch ca. ${ernte - tag} Tage bis zur Ernte`);
  const heuteZeile = [giessen ? (EN ? "💧 watering day" : "💧 heute gießen") : "",
    offen ? (EN ? `✅ ${offen} ${offen === 1 ? "task" : "tasks"} today` : `✅ ${offen} ${offen === 1 ? "Aufgabe" : "Aufgaben"} heute`) : offen === 0 ? (EN ? "✅ all done today" : "✅ heute alles erledigt") : ""].filter(Boolean).join(" · ");
  const ziel = EN ? "today.html" : "heute.html";
  const name = String(profil.name || (g && g.name) || (EN ? "Your grow" : "Dein Grow")).replace(/[<>&"]/g, "");
  const banner = document.createElement("a");
  banner.className = "n-cockpit";
  banner.href = ziel;
  banner.innerHTML = `<span class="n-cockpit-sym" aria-hidden="true">🌱</span><span><small>${EN ? "Welcome back" : "Willkommen zurück"} · ${name}</small><b>${text}</b>${heuteZeile ? `<i class="n-cockpit-heute">${heuteZeile}</i>` : ""}</span><em>${EN ? "Cockpit →" : "Cockpit →"}</em>`;
  if (held) {
    held.appendChild(banner);
    const erster = held.querySelector(".n-schnell a");
    if (erster) { erster.href = ziel; erster.innerHTML = `<span>🌱</span>${EN ? "My cockpit" : "Mein Cockpit"}`; }
  } else { alt.className = "card willkommen"; alt.appendChild(banner); }
  const stil = document.createElement("style");
  stil.textContent = `.n-cockpit{position:relative;display:flex;align-items:center;gap:.8rem;margin-top:1.1rem;padding:.9rem 1rem;border-radius:18px;border:1px solid var(--accent);background:rgba(155,225,93,.08);color:var(--text);text-decoration:none}
    .n-cockpit:hover{background:rgba(155,225,93,.14)}.n-cockpit-sym{font-size:1.8rem}.n-cockpit>span:nth-child(2){flex:1;min-width:0}
    .n-cockpit small{display:block;color:var(--muted);font-size:.8rem}.n-cockpit b{font-weight:600;color:var(--text)}.n-cockpit b b{font-weight:800}.n-cockpit-heute{display:block;font-style:normal;font-size:.88rem;color:var(--accent);margin-top:.2rem}.n-cockpit em{font-style:normal;font-weight:700;color:var(--accent);white-space:nowrap}`;
  document.head.appendChild(stil);
});
