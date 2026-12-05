// ============================================================
// GROW-RECHNER – Hauptmenü mit aufklappbarer Rechner-Übersicht (DE + EN)
// ============================================================
// Baut die Kopfleiste auf jeder Seite einheitlich auf:
//   [Rechner ▾] [Mein Grow] [Ratgeber] [EN/DE]
// „Rechner ▾“ öffnet eine Übersicht aller Rechner, nach Themen sortiert.
// Ohne JavaScript bleiben die Links aus dem HTML stehen.
// ============================================================
(function () {
  const leiste = document.querySelector(".kopfleiste");
  const nav = leiste && leiste.querySelector(".nav-links");
  if (!nav) return;
  const EN = document.documentElement.lang === "en";
  // DE-Seiten liegen im Hauptordner, EN-Seiten in /en/
  const imEn = /\/en\//.test(location.pathname);
  const de = p => (imEn ? "../" : "") + p;
  const en = p => (imEn ? "" : "en/") + p;

  const ICON = {
    duenger: '<path d="M9 3h6"/><path d="M10 3v6.5L4.6 18.6A1.6 1.6 0 0 0 6 21h12a1.6 1.6 0 0 0 1.4-2.4L14 9.5V3"/>',
    klima: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    planung: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    kosten: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    hilfe: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
    verein: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M14.5 14.4c.8-.6 1.6-.9 2.5-.9 2.2 0 3.7 1.5 4 4"/>'
  };

  const GRUPPEN = EN ? [
    ["duenger", "Feeding & watering", [["Nutrient calculator", en("nutrient-calculator.html")], ["DWC calculator", en("dwc-calculator.html")], ["Watering calculator", en("watering-calculator.html")], ["Water & EC mixing", en("ec-calculator.html")]]],
    ["klima", "Climate & light", [["VPD calculator", en("vpd-calculator.html")], ["Heating & cooling", en("heating-cooling-calculator.html")], ["Light calculator", en("light-calculator.html")], ["Tent & fan calculator", en("grow-tent-calculator.html")]]],
    ["planung", "Planning & harvest", [["Setup planner", en("setup-planner.html")], ["Harvest calculator", en("harvest-calculator.html")], ["Yield calculator", en("yield-calculator.html")], ["Drying calculator", en("drying-calculator.html")], ["My Grow", en("my-grow.html")]]],
    ["kosten", "Costs", [["Electricity cost", en("electricity-cost-calculator.html")], ["Grow cost", en("grow-cost-calculator.html")]]],
    ["hilfe", "Help", [["Deficiency diagnosis", en("diagnosis.html")]]]
  ] : [
    ["duenger", "Düngen & Gießen", [["Dünger-Rechner", de("duenger-rechner.html")], ["DWC-Rechner", de("dwc-rechner.html")], ["Gieß-Rechner", de("giess-rechner.html")], ["EC-Mischrechner", de("ec-rechner.html")]]],
    ["klima", "Klima & Licht", [["VPD-Rechner", de("vpd-rechner.html")], ["Heizung & Kühlung", de("klima-rechner.html")], ["Licht-Rechner", de("licht-rechner.html")], ["Abluft & Zelt", de("zelt-rechner.html")]]],
    ["planung", "Planung & Ernte", [["Setup-Planer", de("setup-planer.html")], ["Erntezeit-Rechner", de("erntezeit-rechner.html")], ["Ertrags-Rechner", de("ertrags-rechner.html")], ["Trocknungs-Rechner", de("trocknungs-rechner.html")], ["Mein Grow", de("mein-grow.html")]]],
    ["kosten", "Kosten", [["Stromkosten-Rechner", de("stromkosten-rechner.html")], ["Grow-Kosten-Rechner", de("kosten-rechner.html")]]],
    ["hilfe", "Hilfe", [["Mangel-Diagnose", de("diagnose.html")], ["Ratgeber", de("ratgeber.html")]]],
    ["verein", "Für Anbauvereine", [["Vereins-Planer", de("verein.html")], ["Widgets für eure Website", de("einbetten.html")]]]
  ];

  const hier = location.pathname.split("/").pop() || "index.html";
  const svg = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

  // Sprachlink aus dem HTML übernehmen (zeigt auf die passende Seite in der anderen Sprache)
  const sprache = nav.querySelector(".sprache-link");
  const mehr = EN
    ? [["My Grow", en("my-grow.html")], ["Diagnosis", en("diagnosis.html")]]
    : [["Mein Grow", de("mein-grow.html")], ["Ratgeber", de("ratgeber.html")]];

  nav.innerHTML = `<button type="button" class="menue-knopf" aria-expanded="false" aria-controls="menue-panel">${EN ? "Calculators" : "Rechner"}<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>` +
    mehr.map(([t, h]) => `<a href="${h}"${h.endsWith(hier) ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  if (sprache) { sprache.textContent = EN ? "DE" : "EN"; sprache.title = EN ? "Deutsch" : "English"; nav.appendChild(sprache); }

  const panel = document.createElement("div");
  panel.id = "menue-panel";
  panel.className = "menue-panel";
  panel.hidden = true;
  panel.innerHTML = `<div class="menue-gruppen">${GRUPPEN.map(([ic, titel, links]) => `
    <div class="menue-gruppe${ic === "verein" ? " menue-verein" : ""}"><p class="menue-titel">${svg(ICON[ic])}${titel}</p>
      ${links.map(([t, h]) => `<a href="${h}"${h.split("/").pop() === hier ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</div>`).join("")}</div>
    <a class="menue-alle" href="${EN ? en("") || "./" : de("") || "./"}">${EN ? "All calculators on the start page →" : "Alle Rechner auf der Startseite →"}</a>`;
  leiste.appendChild(panel);

  const knopf = nav.querySelector(".menue-knopf");
  const oeffnen = auf => { panel.hidden = !auf; knopf.setAttribute("aria-expanded", auf); leiste.classList.toggle("menue-offen", auf); };
  knopf.addEventListener("click", e => { e.stopPropagation(); oeffnen(panel.hidden); });
  document.addEventListener("click", e => { if (!panel.hidden && !panel.contains(e.target)) oeffnen(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { oeffnen(false); knopf.focus(); } });
})();
