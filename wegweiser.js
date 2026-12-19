// ============================================================
// GROW-RECHNER – Wegweiser in der Fußzeile und App-Leiste auf dem Handy (DE + EN)
// Wird von menue.js auf jeder Seite nachgeladen.
// ============================================================
(function () {
  const ich = document.querySelector('script[src*="menue.js"]');
  if (!ich || document.querySelector(".app-leiste") || window.top !== window.self) return;
  const ROOT = ich.src.replace(/menue\.js(\?.*)?$/, "");
  const EN = document.documentElement.lang === "en";
  const u = p => ROOT + (EN ? "en/" : "") + p;
  const hier = location.href.split(/[?#]/)[0].replace(/index\.html$/, "");

  // ---------- Wegweiser in der Fußzeile ----------
  const SPALTEN = EN ? [
    ["Calculators", [["Nutrient calculator", "nutrient-calculator.html"], ["VPD calculator", "vpd-calculator.html"], ["Light calculator", "light-calculator.html"], ["Setup planner", "setup-planner.html"], ["Harvest calculator", "harvest-calculator.html"]]],
    ["Knowledge", [["Ask the AI", "ask.html"], ["Guides", "guides.html"], ["Feeding charts", "feeding-charts.html"], ["Deficiency diagnosis", "diagnosis.html"], ["Strain library", "strains.html"]]],
    ["My grow", [["Cockpit", "today.html"], ["Start your grow", "start-grow.html"], ["Plan & dates", "my-grow.html"], ["Grow diary", "diary.html"], ["Cross planner", "cross-planner.html"]]],
    ["Grow-Rechner", [["All calculators", "calculators.html"], ["My area", "my-area.html"], ["About", "about.html"]]]
  ] : [
    ["Rechner", [["Dünger-Rechner", "duenger-rechner.html"], ["VPD-Rechner", "vpd-rechner.html"], ["Licht-Rechner", "licht-rechner.html"], ["Setup-Planer", "setup-planer.html"], ["Erntezeit-Rechner", "erntezeit-rechner.html"]]],
    ["Wissen", [["Frag die KI", "frage.html"], ["Ratgeber", "ratgeber.html"], ["Düngeschemata", "duengeschemata.html"], ["Mangel-Diagnose", "diagnose.html"], ["Sorten-Lexikon", "sorten.html"]]],
    ["Mein Grow", [["Cockpit", "heute.html"], ["Grow starten", "grow-starten.html"], ["Plan & Termine", "mein-grow.html"], ["Grow-Tagebuch", "tagebuch.html"], ["Grow-Plan per Mail", "newsletter.html"], ["Für Anbauvereine", "fuer-vereine.html"]]],
    ["Grow-Rechner", [["Alle Rechner", "rechner.html"], ["Mein Bereich", "mein-bereich.html"], ["Über mich", "ueber-mich.html"]]]
  ];
  const fuss = document.querySelector("body > footer, footer");
  if (fuss && !fuss.querySelector(".ww")) {
    const nav = document.createElement("nav");
    nav.className = "ww";
    nav.setAttribute("aria-label", EN ? "Site map" : "Wegweiser");
    nav.innerHTML = SPALTEN.map(([t, links]) => `<div><p>${t}</p>${links.map(([n, h]) => {
      const extern = /^https?:/.test(h);
      return `<a href="${extern ? h : u(h)}"${extern ? ' target="_blank" rel="noopener"' : ""}>${n}</a>`;
    }).join("")}</div>`).join("");
    fuss.insertBefore(nav, fuss.firstChild);
    // Urheberrechts-Hinweis am Ende der Fußzeile
    const recht = document.createElement("p");
    recht.className = "ww-recht";
    recht.innerHTML = `© ${Math.max(2026, new Date().getFullYear())} Grow-Rechner · ${EN ? "All rights reserved" : "Alle Rechte vorbehalten"} · <a href="${ROOT}impressum.html#urheberrecht">${EN ? "Copyright (German)" : "Urheberrecht"}</a>`;
    fuss.appendChild(recht);
    // alter „← Alle Rechner“-Link wird durch den Wegweiser ersetzt
    const alt = [...fuss.querySelectorAll(":scope > a")].find(a => /^←\s*(Alle Rechner|All calculators)/.test(a.textContent.trim()));
    if (alt) {
      let n = alt.nextSibling;
      if (n && n.nodeType === 3 && /^\s*·\s*$/.test(n.textContent)) n.remove();   // Rest der Zeile bleibt stehen
      else while (n && (n.nodeName === "BR" || (n.nodeType === 3 && !n.textContent.trim()))) { const x = n.nextSibling; n.remove(); n = x; }
      alt.remove();
    }
  }

  // ---------- App-Leiste unten auf dem Handy: Home, Rechner, Mein Grow, Diagnose, Mehr ----------
  const I = {
    start: '<path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10"/>',
    rechner: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
    grow: '<path d="M12 21v-9"/><path d="M12 14c-4.5.2-7.3-2.6-7.6-7.1 4.5-.2 7.3 2.7 7.6 7.1z"/><path d="M12 12c.7-4.8 4.2-7.4 8.7-7.2-.3 4.8-3.7 7.4-8.7 7.2z"/>',
    diagnose: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
    mehr: '<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>'
  };
  // Seiten, bei denen der Punkt „Mein Grow“ bzw. „Rechner“ als aktiv gilt
  const datei = location.pathname.split("/").pop() || "index.html";
  const GROW_SEITEN = /^(heute|today|tagebuch|diary|mein-grow|my-grow|grow-starten|start-grow|zeltwaechter|tent-guard|fernblick|remote-view)\.html$/;
  const DIAGNOSE_SEITEN = /^(diagnose|diagnosis|gelbtafel-zaehler|sticky-trap-counter)(-.*)?\.html$/;
  const rechnerDateien = new Set(((window.GR_NAV && window.GR_NAV.kategorien) || []).flatMap(([, , , l]) => l.map(([, h]) => h)));
  const aktiv = k => k === "start" ? /^(index\.html)?$/.test(datei)
    : k === "grow" ? GROW_SEITEN.test(datei)
    : k === "diagnose" ? DIAGNOSE_SEITEN.test(datei)
    : k === "rechner" ? (/^(rechner|calculators)\.html$/.test(datei) || rechnerDateien.has(datei)) && !GROW_SEITEN.test(datei) : false;
  const PUNKTE = [
    ["start", "Home", u("")],
    ["rechner", EN ? "Calculators" : "Rechner", u(EN ? "calculators.html" : "rechner.html")],
    ["grow", EN ? "My grow" : "Mein Grow", u(EN ? "today.html" : "heute.html")],
    ["diagnose", EN ? "Diagnosis" : "Diagnose", u(EN ? "diagnosis.html" : "diagnose.html")],
    ["mehr", EN ? "More" : "Mehr", null]
  ];
  const svg = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const leiste = document.createElement("nav");
  leiste.className = "app-leiste";
  leiste.setAttribute("aria-label", EN ? "Main navigation" : "Hauptnavigation");
  leiste.innerHTML = PUNKTE.map(([k, t, h]) => h === null
    ? `<button type="button" data-k="${k}" aria-expanded="false" aria-controls="bereiche-panel">${svg(I[k])}<span>${t}</span></button>`
    : `<a href="${h}" data-k="${k}"${aktiv(k) ? ' aria-current="page"' : ""}>${svg(I[k])}<span>${t}</span></a>`).join("");
  document.body.appendChild(leiste);
  document.body.classList.add("mit-app-leiste");

  // „Mehr“ öffnet die Übersicht aller Bereiche (aus menue.js); ohne sie geht es zur Rechner-Übersicht
  leiste.querySelector('[data-k="mehr"]').addEventListener("click", e => {
    e.stopPropagation();
    if (typeof window.GR_BEREICHE_OEFFNEN === "function") window.GR_BEREICHE_OEFFNEN();
    else location.href = u(EN ? "calculators.html" : "rechner.html");
  });

  // Beim Tippen (Tastatur offen) ausblenden, damit nichts verdeckt wird
  document.addEventListener("focusin", e => { if (e.target.matches("input, textarea, select")) leiste.classList.add("weg"); });
  document.addEventListener("focusout", () => leiste.classList.remove("weg"));
})();
