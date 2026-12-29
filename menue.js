// ============================================================
// GROW-RECHNER – Hauptmenü mit aufklappbarer Rechner-Übersicht (DE + EN)
// ============================================================
// Baut die Kopfleiste auf jeder Seite einheitlich auf:
//   [Rechner ▾] [Cockpit] [Ratgeber] [EN/DE]
// „Rechner ▾“ öffnet eine Übersicht aller Rechner, nach Themen sortiert.
// Ohne JavaScript bleiben die Links aus dem HTML stehen.
// ============================================================
// Menü-Daten: EINE Liste für Menü, Rechner-Übersicht, Mein Bereich und Startseite (werkzeuge/bereiche.py)
// BEREICHE-START (erzeugt von werkzeuge/bereiche.py, nicht von Hand ändern)
window.GR_NAV = {"icons":{"rechner":"<rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\"/><path d=\"M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2\"/>","naehrstoffe":"<path d=\"M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z\"/>","klima":"<path d=\"M10 4.5a2 2 0 0 1 4 0v9.3a4 4 0 1 1-4 0z\"/><path d=\"M12 16.5v-6\"/>","licht":"<path d=\"M9 18h6M10 21.5h4\"/><path d=\"M12 2.5a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V15h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 2.5z\"/>","zelt":"<path d=\"M3 20 12 4l9 16z\"/><path d=\"M12 4v16M8.5 20 12 13l3.5 7\"/>","kosten":"<path d=\"M13 2 4 14h7l-1 8 9-12h-7z\"/>","zeit":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/>","planung":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/>","ernte":"<path d=\"M6 3v6a6 6 0 0 0 12 0V3\"/><path d=\"M12 15v6M8 21h8\"/>","grow":"<path d=\"M12 21v-9\"/><path d=\"M12 14c-4.5.2-7.3-2.6-7.6-7.1 4.5-.2 7.3 2.7 7.6 7.1z\"/><path d=\"M12 12c.7-4.8 4.2-7.4 8.7-7.2-.3 4.8-3.7 7.4-8.7 7.2z\"/>","diagnose":"<circle cx=\"11\" cy=\"11\" r=\"6.5\"/><path d=\"m20 20-4.4-4.4\"/>","tagebuch":"<path d=\"M5 4.5A1.5 1.5 0 0 1 6.5 3H19v16H6.5A1.5 1.5 0 0 0 5 20.5z\"/><path d=\"M5 20.5A1.5 1.5 0 0 0 6.5 22H19v-3M9 7h6M9 11h6\"/>","wissen":"<path d=\"M2.5 6.5C5 5 8.5 5 12 7c3.5-2 7-2 9.5-.5v12c-2.5-1.5-6-1.5-9.5.5-3.5-2-7-2-9.5-.5z\"/><path d=\"M12 7v12\"/>","verein":"<circle cx=\"9\" cy=\"8\" r=\"3\"/><circle cx=\"17\" cy=\"9\" r=\"2.5\"/><path d=\"M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5\"/><path d=\"M14.5 14.4c.8-.6 1.6-.9 2.5-.9 2.2 0 3.7 1.5 4 4\"/>","produkte":"<path d=\"M5 8h14l-1.2 12H6.2z\"/><path d=\"M9 8V6.5a3 3 0 0 1 6 0V8\"/>","konto":"<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c.8-4 4-6 8-6s7.2 2 8 6\"/>"},"de":{"kategorien":[["naehrstoffe","💧","Wasser & Nährstoffe",[["Dünger-Rechner","duenger-rechner.html",0],["Gieß-Rechner","giess-rechner.html",0],["Düngeschemata","duengeschemata.html",1],["EC-Mischrechner","ec-rechner.html",1],["DWC-Rechner","dwc-rechner.html",1],["Topf-Waage","topf-waage.html",1],["Urlaubs-Check","urlaubs-check.html",0]]],["klima","🌡️","Klima & VPD",[["VPD-Rechner","vpd-rechner.html",0],["VPD-Tabelle","vpd-tabelle.html",1],["Heizung & Kühlung","klima-rechner.html",0],["Zelt-Wetterbericht","zelt-wetter.html",1],["Live-Klima (Bluetooth)","klima-live.html",1]]],["licht","💡","Licht & Beleuchtung",[["Licht-Rechner","licht-rechner.html",0],["Stretch-Rechner","stretch-rechner.html",0],["Licht messen (Handy)","licht-messen.html",1],["Lichtleck-Scanner","lichtleck-scanner.html",1]]],["zelt","⛺","Zelt & Ausstattung",[["Setup-Planer","setup-planer.html",0],["Abluft & Zelt","zelt-rechner.html",0],["Zeltgrößen","growzelt-groessen.html",0],["Wie laut ist mein Zelt?","zelt-lautstaerke.html",1],["Geruchs-Ampel","geruchs-ampel.html",1]]],["kosten","⚡","Strom & Kosten",[["Stromkosten-Rechner","stromkosten-rechner.html",0],["Grow-Kosten-Rechner","kosten-rechner.html",0],["Strompreis-Lichtplan","strompreis-lichtplan.html",1]]],["zeit","📅","Zeit & Planung",[["Grow starten (Assistent)","grow-starten.html",0],["Erntezeit-Rechner","erntezeit-rechner.html",0],["Plan & Termine","mein-grow.html",0],["Outdoor-Kalender","outdoor-kalender.html",0]]],["ernte","✂️","Ernte & Auswertung",[["Trichom-Check (KI)","trichom-check.html",0],["Ertrags-Rechner","ertrags-rechner.html",1],["Trocknungs-Rechner","trocknungs-rechner.html",0]]]],"bereiche":[["grow","grow","Mein Grow","heute.html","Cockpit, Aufgaben und Fotos",[["Cockpit","heute.html"],["Tagebuch","tagebuch.html"],["Plan & Termine","mein-grow.html"],["Grow starten","grow-starten.html"],["Zeltwächter","zeltwaechter.html"],["Zeltwächter-Box","zeltwaechter-box.html"],["Fernblick","fernblick.html"]]],["setup","zelt","Setup planen","setup-planer.html","Zelt, Licht, Abluft, Kosten",[["Setup-Planer","setup-planer.html"],["Zeltgrößen","growzelt-groessen.html"],["Abluft & Umluft","zelt-rechner.html"],["Beleuchtung","licht-rechner.html"],["Stromverbrauch","stromkosten-rechner.html"],["Setup-Kosten","kosten-rechner.html"]]],["diagnose","diagnose","Diagnose","diagnose.html","Symptome, Mängel, Schädlinge",[["Symptomfinder","diagnose.html"],["Gelbtafel-Zähler (KI)","gelbtafel-zaehler.html"],["Gelbe Blätter","ratgeber-gelbe-blaetter.html"],["Frag die KI","frage.html"]]],["planung","planung","Planung","mein-grow.html","Kalender, Termine, Erinnerungen",[["Plan & Termine","mein-grow.html"],["Erinnerungen","heute.html#ggPush"],["Erntezeit","erntezeit-rechner.html"],["Urlaubs-Check","urlaubs-check.html"],["Outdoor-Kalender","outdoor-kalender.html"],["Grow-Plan per Mail","newsletter.html"]]],["tagebuch","tagebuch","Tagebuch","tagebuch.html","Einträge, Fotos, Messwerte",[["Einträge & Fotos","tagebuch.html"],["Datensicherung","datensicherung.html"],["Living Soil Battle 2027","living-soil-battle.html"]]],["ernte","ernte","Ernte","erntezeit-rechner.html","Prognose, Trocknung, Ertrag",[["Ernteprognose","erntezeit-rechner.html"],["Trichom-Check","trichom-check.html"],["Trocknung","trocknungs-rechner.html"],["Ertrag","ertrags-rechner.html"]]],["wissen","wissen","Wissen","ratgeber.html","Ratgeber, Grow-Lexikon, KI",[["Ratgeber","ratgeber.html"],["Grow-Lexikon","grow-lexikon.html"],["Düngeschemata","duengeschemata.html"],["Sorten-Lexikon","sorten.html"],["Kreuzungs-Planer","kreuzung.html"],["Frag die KI","frage.html"],["Sprachsteuerung","sprachsteuerung.html"]]],["produkte","produkte","Ausrüstung","ausruestung.html","Geräte nach Zeltgröße, mit Preis (Anzeige)",[["Ausrüstung vergleichen","ausruestung.html"],["Setup-Planer mit Kosten","setup-planer.html"]]],["verein","verein","Für Anbauvereine","fuer-vereine.html","Planer, Abgabebuch, Leitstand",[["Infos für Vereine","fuer-vereine.html"],["Vereins-Planer","verein.html"],["Abgabebuch (KCanG)","verein-abgabebuch.html"],["Vereins-Leitstand","vereins-leitstand.html"],["Widgets für eure Website","einbetten.html"]]],["konto","konto","Mein Bereich","mein-bereich.html","Einstellungen, Daten, Datenschutz",[["Einstellungen","mein-bereich.html"],["Datensicherung","datensicherung.html"],["Datenschutz","datenschutz.html"],["Über mich","ueber-mich.html"]]]]},"en":{"kategorien":[["naehrstoffe","💧","Water & nutrients",[["Nutrient Calculator","nutrient-calculator.html",0],["Watering Calculator","watering-calculator.html",0],["Feeding charts","feeding-charts.html",1],["EC Mixing","ec-calculator.html",1],["DWC Calculator","dwc-calculator.html",1],["Pot weight","pot-weight.html",1],["Vacation check","vacation-check.html",0]]],["klima","🌡️","Climate & VPD",[["VPD Calculator","vpd-calculator.html",0],["VPD chart","vpd-chart.html",1],["Heating & cooling","heating-cooling-calculator.html",0],["Tent weather forecast","tent-weather.html",1],["Live climate (Bluetooth)","live-climate.html",1]]],["licht","💡","Light",[["Light Calculator","light-calculator.html",0],["Stretch calculator","stretch-calculator.html",0],["Light meter (phone)","light-meter.html",1],["Light leak scanner","light-leak-scanner.html",1]]],["zelt","⛺","Tent & equipment",[["Setup Planner","setup-planner.html",0],["Exhaust & tent","grow-tent-calculator.html",0],["Tent sizes","grow-tent-sizes.html",0],["How loud is my tent?","tent-noise.html",1],["Smell forecast","smell-forecast.html",1]]],["kosten","⚡","Power & costs",[["Electricity cost","electricity-cost-calculator.html",0],["Grow cost","grow-cost-calculator.html",0],["Power price light schedule","electricity-price-light-schedule.html",1]]],["zeit","📅","Time & planning",[["Start your grow (assistant)","start-grow.html",0],["Harvest Calculator","harvest-calculator.html",0],["Plan & dates","my-grow.html",0]]],["ernte","✂️","Harvest & results",[["Trichome check (AI)","trichome-check.html",0],["Yield Calculator","yield-calculator.html",1],["Drying Calculator","drying-calculator.html",0]]]],"bereiche":[["grow","grow","My grow","today.html","Cockpit, tasks and photos",[["Cockpit","today.html"],["Diary","diary.html"],["Plan & dates","my-grow.html"],["Start a grow","start-grow.html"],["Tent guard","tent-guard.html"],["Tent guard box","tent-guard-box.html"],["Remote view","remote-view.html"]]],["setup","zelt","Plan your setup","setup-planner.html","Tent, light, exhaust, costs",[["Setup planner","setup-planner.html"],["Tent sizes","grow-tent-sizes.html"],["Exhaust & air flow","grow-tent-calculator.html"],["Lighting","light-calculator.html"],["Power use","electricity-cost-calculator.html"],["Setup costs","grow-cost-calculator.html"]]],["diagnose","diagnose","Diagnosis","diagnosis.html","Symptoms, deficiencies, pests",[["Symptom finder","diagnosis.html"],["Sticky trap counter (AI)","sticky-trap-counter.html"],["Yellow leaves","guide-yellow-leaves.html"],["Ask the AI","ask.html"]]],["planung","planung","Planning","my-grow.html","Calendar, dates, reminders",[["Plan & dates","my-grow.html"],["Reminders","today.html#ggPush"],["Harvest date","harvest-calculator.html"],["Vacation check","vacation-check.html"]]],["tagebuch","tagebuch","Diary","diary.html","Entries, photos, readings",[["Entries & photos","diary.html"],["Backup","backup.html"]]],["ernte","ernte","Harvest","harvest-calculator.html","Forecast, drying, yield",[["Harvest forecast","harvest-calculator.html"],["Trichome check","trichome-check.html"],["Drying","drying-calculator.html"],["Yield","yield-calculator.html"]]],["wissen","wissen","Knowledge","guides.html","Guides, glossary, AI",[["Guides","guides.html"],["Grow glossary","grow-glossary.html"],["Feeding charts","feeding-charts.html"],["Strain library","strains.html"],["Cross planner","cross-planner.html"],["Ask the AI","ask.html"],["Voice assistant","voice-assistant.html"]]],["konto","konto","My area","my-area.html","Settings, data, privacy",[["Settings","my-area.html"],["Backup","backup.html"],["Privacy","privacy.html"],["About","about.html"]]]]}};
// BEREICHE-ENDE
// ---------- Hell / Dunkel (Wahl wird nur in diesem Browser gespeichert) ----------
(function () {
  let wahl = null;
  try { wahl = localStorage.getItem("grow-rechner:thema"); } catch (e) {}
  if (wahl === "dark" || wahl === "light") document.documentElement.dataset.theme = wahl;
})();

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

  const NAV = window.GR_NAV && window.GR_NAV[EN ? "en" : "de"];
  const pfad = h => (EN ? en : de)(h);
  const ALT_GRUPPEN = EN ? [
    ["duenger", "Feeding & watering", [["Nutrient calculator", en("nutrient-calculator.html")], ["Feeding charts", en("feeding-charts.html")], ["DWC calculator", en("dwc-calculator.html")], ["Watering calculator", en("watering-calculator.html")], ["Pot weight", en("pot-weight.html")], ["Water & EC mixing", en("ec-calculator.html")]]],
    ["klima", "Climate & light", [["VPD calculator", en("vpd-calculator.html")], ["VPD chart", en("vpd-chart.html")], ["Heating & cooling", en("heating-cooling-calculator.html")], ["Tent weather forecast", en("tent-weather.html")], ["Light calculator", en("light-calculator.html")], ["Stretch calculator", en("stretch-calculator.html")], ["Light meter (phone)", en("light-meter.html")], ["Live climate (Bluetooth)", en("live-climate.html")], ["Light leak scanner", en("light-leak-scanner.html")], ["Tent noise meter", en("tent-noise.html")], ["Tent & fan calculator", en("grow-tent-calculator.html")]]],
    ["planung", "Planning & harvest", [["🚀 Start your grow (assistant)", en("start-grow.html")], ["Setup planner", en("setup-planner.html")], ["Tent sizes", en("grow-tent-sizes.html")], ["Harvest calculator", en("harvest-calculator.html")], ["Smell forecast (outdoor)", en("smell-forecast.html")], ["Yield calculator", en("yield-calculator.html")], ["Drying calculator", en("drying-calculator.html")], ["Trichome check (AI)", en("trichome-check.html")], ["Tent guard (old phone)", en("tent-guard.html")], ["Tent guard box (DIY)", en("tent-guard-box.html")], ["Tent guard box (DIY)", en("tent-guard-box.html")], ["Remote view (tent from anywhere)", en("remote-view.html")], ["Cockpit", en("today.html")], ["My Grow", en("my-grow.html")], ["Grow diary", en("diary.html")], ["Strain library", en("strains.html")], ["Cross planner", en("cross-planner.html")]]],
    ["kosten", "Costs", [["Electricity cost", en("electricity-cost-calculator.html")], ["Light schedule by power price", en("electricity-price-light-schedule.html")], ["Grow cost", en("grow-cost-calculator.html")]]],
    ["hilfe", "Help", [["Ask the Grow Calculator (AI)", en("ask.html")], ["Voice assistant", en("voice-assistant.html")], ["Deficiency diagnosis", en("diagnosis.html")], ["Sticky trap counter (AI)", en("sticky-trap-counter.html")], ["Guides", en("guides.html")]]]
  ] : [
    ["duenger", "Düngen & Gießen", [["Dünger-Rechner", de("duenger-rechner.html")], ["Düngeschemata (Tabellen)", de("duengeschemata.html")], ["DWC-Rechner", de("dwc-rechner.html")], ["Gieß-Rechner", de("giess-rechner.html")], ["Topf-Waage", de("topf-waage.html")], ["EC-Mischrechner", de("ec-rechner.html")]]],
    ["klima", "Klima & Licht", [["VPD-Rechner", de("vpd-rechner.html")], ["VPD-Tabelle", de("vpd-tabelle.html")], ["Heizung & Kühlung", de("klima-rechner.html")], ["Zelt-Wetterbericht", de("zelt-wetter.html")], ["Licht-Rechner", de("licht-rechner.html")], ["Stretch-Rechner", de("stretch-rechner.html")], ["Licht messen (Handy)", de("licht-messen.html")], ["Live-Klima (Bluetooth)", de("klima-live.html")], ["Lichtleck-Scanner", de("lichtleck-scanner.html")], ["Wie laut ist mein Zelt?", de("zelt-lautstaerke.html")], ["Abluft & Zelt", de("zelt-rechner.html")]]],
    ["planung", "Planung & Ernte", [["🚀 Grow starten (Assistent)", de("grow-starten.html")], ["Setup-Planer", de("setup-planer.html")], ["Zeltgrößen", de("growzelt-groessen.html")], ["Erntezeit-Rechner", de("erntezeit-rechner.html")], ["Outdoor-Kalender", de("outdoor-kalender.html")], ["Geruchs-Ampel (Outdoor)", de("geruchs-ampel.html")], ["Ertrags-Rechner", de("ertrags-rechner.html")], ["Trocknungs-Rechner", de("trocknungs-rechner.html")], ["Trichom-Check (KI)", de("trichom-check.html")], ["Zeltwächter (altes Handy)", de("zeltwaechter.html")], ["Zeltwächter-Box (selbst bauen)", de("zeltwaechter-box.html")], ["Zeltwächter-Box (selbst bauen)", de("zeltwaechter-box.html")], ["Fernblick (Zelt von überall)", de("fernblick.html")], ["Cockpit", de("heute.html")], ["Mein Grow", de("mein-grow.html")], ["Grow-Tagebuch", de("tagebuch.html")], ["Grow-Plan per Mail", de("newsletter.html")], ["Sorten-Lexikon", de("sorten.html")], ["Kreuzungs-Planer", de("kreuzung.html")]]],
    ["kosten", "Kosten", [["Stromkosten-Rechner", de("stromkosten-rechner.html")], ["Strompreis-Lichtplan", de("strompreis-lichtplan.html")], ["Grow-Kosten-Rechner", de("kosten-rechner.html")]]],
    ["hilfe", "Hilfe", [["Frag den Grow-Rechner (KI)", de("frage.html")], ["Sprachsteuerung", de("sprachsteuerung.html")], ["Mangel-Diagnose", de("diagnose.html")], ["Gelbtafel-Zähler (KI)", de("gelbtafel-zaehler.html")], ["Ratgeber", de("ratgeber.html")]]],
    ["verein", "Für Anbauvereine", [["Infos für Vereine", de("fuer-vereine.html")], ["Vereins-Planer", de("verein.html")], ["Abgabebuch (KCanG)", de("verein-abgabebuch.html")], ["Vereins-Leitstand", de("vereins-leitstand.html")], ["Widgets für eure Website", de("einbetten.html")]]]
  ];

  // Aus bereiche.py: die Rechner-Themen und alle Bereiche (Mein Grow, Tagebuch, Wissen …)
  const GRUPPEN = NAV ? NAV.kategorien.map(([key, , name, links]) => [key, name, links.map(([t, h, p]) => [t, pfad(h), p])]) : ALT_GRUPPEN;
  const BEREICH_GRUPPEN = NAV ? NAV.bereiche.map(([key, , name, , , links]) => [key, name, links.map(([t, h]) => [t, pfad(h)])]) : [];
  if (window.GR_NAV && window.GR_NAV.icons) Object.assign(ICON, window.GR_NAV.icons);
  const hier = location.pathname.split("/").pop() || "index.html";

  // ---------- Zuletzt benutzt (nur in diesem Browser) ----------
  const SPEICHER = "grow-rechner:zuletzt";
  const alleLinks = GRUPPEN.concat(BEREICH_GRUPPEN).flatMap(([, , l]) => l);
  let zuletzt = [];
  try { zuletzt = JSON.parse(localStorage.getItem(SPEICHER)) || []; } catch (e) { zuletzt = []; }
  const aktuell = alleLinks.find(([, h]) => h.split("/").pop() === hier && !/ratgeber|einbetten/.test(h));
  window.__msName = aktuell ? aktuell[0] : null;
  if (aktuell) {
    const eintrag = { t: aktuell[0], p: (imEn ? "en/" : "") + hier };
    zuletzt = [eintrag, ...zuletzt.filter(z => z.p !== eintrag.p)].slice(0, 4);
    try { localStorage.setItem(SPEICHER, JSON.stringify(zuletzt)); } catch (e) {}
  }
  const zuletztLinks = zuletzt.filter(z => z.p.startsWith("en/") === EN).slice(0, 3)
    .map(z => [z.t, (imEn ? "../" : "") + z.p]);
  const svg = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

  // Sprachlink aus dem HTML übernehmen (zeigt auf die passende Seite in der anderen Sprache)
  const sprache = nav.querySelector(".sprache-link");
  const mehr = EN
    ? [["Cockpit", en("today.html")], ["Guides", en("guides.html")]]
    : [["Cockpit", de("heute.html")], ["Ratgeber", de("ratgeber.html")]];

  nav.innerHTML = `<button type="button" class="menue-knopf" aria-expanded="false" aria-controls="menue-panel">${EN ? "Calculators" : "Rechner"}<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>` +
    mehr.map(([t, h]) => `<a href="${h}"${h.endsWith(hier) ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  if (sprache) { sprache.textContent = EN ? "DE" : "EN"; sprache.title = EN ? "Deutsch" : "English"; nav.appendChild(sprache); }

  // Schalter Hell/Dunkel
  const MOND = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  const SONNE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const istDunkel = () => document.documentElement.dataset.theme !== "light";   // Standard ist der dunkle Grow-Room-Look
  const thema = document.createElement("button");
  thema.type = "button"; thema.className = "thema-knopf";
  const zeigen = () => { const d = istDunkel(); thema.innerHTML = d ? SONNE : MOND; thema.setAttribute("aria-label", d ? (EN ? "Light mode" : "Heller Modus") : (EN ? "Dark mode" : "Dunkler Modus")); thema.title = thema.getAttribute("aria-label"); };
  thema.addEventListener("click", () => {
    const neu = istDunkel() ? "light" : "dark";
    const wechseln = () => {
      document.documentElement.dataset.theme = neu;
      try { localStorage.setItem("grow-rechner:thema", neu); } catch (e) {}
      zeigen();
    };
    // Neues Design breitet sich als Kreis vom Knopf aus (nur wo der Browser es kann und Bewegung erwünscht ist)
    const ruhig = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || ruhig) { wechseln(); return; }
    const r = thema.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.documentElement.classList.add("thema-wechsel");
    const vt = document.startViewTransition(wechseln);
    vt.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 550, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
    vt.finished.finally(() => document.documentElement.classList.remove("thema-wechsel"));
  });
  zeigen();
  nav.appendChild(thema);

  const panel = document.createElement("div");
  panel.id = "menue-panel";
  panel.className = "menue-panel";
  panel.hidden = true;
  const zuletztHtml = zuletztLinks.length ? `<div class="menue-zuletzt"><span>${EN ? "Recently used:" : "Zuletzt benutzt:"}</span>${zuletztLinks.map(([t, h]) => `<a href="${h}">${t}</a>`).join("")}</div>` : "";
  panel.innerHTML = zuletztHtml + `<div class="menue-gruppen">${GRUPPEN.map(([ic, titel, links]) => `
    <div class="menue-gruppe${ic === "verein" ? " menue-verein" : ""}"><p class="menue-titel">${svg(ICON[ic])}${titel}</p>
      ${links.map(([t, h, p]) => `<a href="${h}"${h.split("/").pop() === hier ? ' aria-current="page"' : ""}${p ? " data-profi-nav" : ""}>${t}</a>`).join("")}</div>`).join("")}</div>
    ${BEREICH_GRUPPEN.length ? `<p class="menue-abschnitt" id="menue-bereiche">${EN ? "All areas" : "Alle Bereiche"}</p><div class="menue-gruppen menue-bereiche">${BEREICH_GRUPPEN.map(([ic, titel, links]) => `
    <div class="menue-gruppe${ic === "verein" ? " menue-verein" : ""}"><p class="menue-titel">${svg(ICON[ic] || "")}${titel}</p>
      ${links.map(([t, h]) => `<a href="${h}"${h.split("/").pop() === hier ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</div>`).join("")}</div>` : ""}
    <div class="menue-fuss"><a class="menue-alle" href="${EN ? en("") || "./" : de("") || "./"}">${EN ? "All calculators on the start page →" : "Alle Rechner auf der Startseite →"}</a><a href="${EN ? en("about.html") : de("ueber-mich.html")}">${EN ? "About" : "Über mich"}</a></div>`;

  // ---------- Einfach / Profi ----------
  // „Einfach“ blendet Spezial-Werkzeuge im Menü und in den Kachel-Reihen der Startseite aus (die Suche findet sie weiter).
  // Neue Besucher starten mit „Einfach“, wer schon Daten im Browser hat, mit „Profi“ (dann ändert sich für ihn nichts).
  const PROFI = ["duengeschemata", "feeding-charts", "dwc-rechner", "dwc-calculator", "ec-rechner", "ec-calculator", "topf-waage", "pot-weight",
    "vpd-tabelle", "vpd-chart", "licht-messen", "light-meter", "klima-live", "live-climate", "lichtleck-scanner", "light-leak-scanner", "zelt-lautstaerke", "tent-noise",
    "geruchs-ampel", "smell-forecast", "strompreis-lichtplan", "electricity-price-light-schedule", "sprachsteuerung", "voice-assistant", "fernblick", "remote-view",
    "kreuzung", "cross-planner", "einbetten", "vereins-leitstand", "zelt-wetter", "tent-weather", "gelbtafel-zaehler", "sticky-trap-counter", "ertrags-rechner", "yield-calculator"];
  const istProfi = h => PROFI.includes(String(h || "").split(/[?#]/)[0].split("/").pop().replace(/\.html$/, ""));
  const MODUS_KEY = "grow-rechner:modus";
  let modus = null;
  try {
    modus = localStorage.getItem(MODUS_KEY);
    if (modus !== "einfach" && modus !== "profi") {
      let schonDa = false;
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^grow-rechner:(tagebuch2|guide|profil|neu-gesehen)$|^grow-rechner:\/.*:an$/.test(k || "")) { schonDa = true; break; } }
      modus = schonDa ? "profi" : "einfach";
      localStorage.setItem(MODUS_KEY, modus);
    }
  } catch (e) { modus = "profi"; }
  const modusStil = document.createElement("style");
  modusStil.textContent = `html[data-modus="einfach"] [data-profi]{display:none!important}
    .modus-schalter{display:inline-flex;align-items:center;gap:.15rem;padding:.2rem;border-radius:999px;border:1px solid var(--border);background:var(--card);font-size:.82rem;flex:none}
    .modus-schalter button{font:inherit;font-weight:600;border:0;background:none;color:var(--muted);padding:.3rem .75rem;border-radius:999px;cursor:pointer}
    .modus-schalter button[aria-pressed="true"]{background:var(--accent);color:#10200f}
    .modus-info{font-size:.82rem;color:var(--muted)}
    .menue-abschnitt{margin:1rem 0 .4rem;padding-top:.8rem;border-top:1px solid var(--border);font-size:.78rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}`;
  document.head.appendChild(modusStil);
  const schalterHtml = () => `<span class="modus-schalter" role="group" aria-label="${EN ? "View" : "Ansicht"}"><button type="button" data-modus="einfach" aria-pressed="${modus === "einfach"}">${EN ? "Simple" : "Einfach"}</button><button type="button" data-modus="profi" aria-pressed="${modus === "profi"}">Profi</button></span>`;
  function modusSetzen(m, merken) {
    modus = m; document.documentElement.dataset.modus = m;
    document.querySelectorAll(".modus-schalter button").forEach(b => b.setAttribute("aria-pressed", b.dataset.modus === m));
    const versteckt = panel.querySelectorAll("[data-profi]").length;
    panel.querySelectorAll(".modus-info").forEach(x => { x.textContent = m === "einfach" ? (EN ? `${versteckt} special tools hidden` : `${versteckt} Spezial-Werkzeuge ausgeblendet`) : (EN ? "All tools shown" : "Alle Werkzeuge sichtbar"); });
    if (merken) try { localStorage.setItem(MODUS_KEY, m); } catch (e) {}
  }
  panel.querySelectorAll(".menue-gruppen:not(.menue-bereiche) .menue-gruppe a").forEach(a => { if ((istProfi(a.getAttribute("href")) || a.hasAttribute("data-profi-nav")) && a.getAttribute("aria-current") !== "page") a.dataset.profi = ""; });
  panel.querySelector(".menue-fuss").insertAdjacentHTML("afterbegin", `<span style="display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;width:100%">${schalterHtml()}<span class="modus-info"></span></span>`);
  document.querySelectorAll(".n-reihe:not([hidden]) .n-kachel").forEach(a => { if (istProfi(a.getAttribute("href"))) a.dataset.profi = ""; });
  const sprung = document.querySelector(".n-sprung");
  if (sprung) sprung.insertAdjacentHTML("beforeend", schalterHtml());
  document.addEventListener("click", e => { const b = e.target.closest(".modus-schalter button"); if (b) { e.stopPropagation(); modusSetzen(b.dataset.modus, true); } }, true);
  modusSetzen(modus, false);

  // Startseite: „Zuletzt benutzt“ über den Kacheln
  const kacheln = document.querySelector("main .kacheln");
  if (kacheln && /^(index\.html)?$/.test(location.pathname.split("/").pop()) && zuletztLinks.length) {
    const box = document.createElement("div");
    box.className = "menue-zuletzt start-zuletzt";
    box.innerHTML = `<span>${EN ? "Recently used:" : "Zuletzt benutzt:"}</span>` + zuletztLinks.map(([t, h]) => `<a href="${h}">${t}</a>`).join("");
    kacheln.parentNode.insertBefore(box, document.querySelector(".filter-leiste") || kacheln);
  }
  leiste.appendChild(panel);

  const knopf = nav.querySelector(".menue-knopf");
  const oeffnen = auf => { panel.hidden = !auf; knopf.setAttribute("aria-expanded", auf); leiste.classList.toggle("menue-offen", auf); };
  knopf.addEventListener("click", e => { e.stopPropagation(); oeffnen(panel.hidden); });
  window.GR_BEREICHE_OEFFNEN = () => {   // wegweiser.js: „Mehr“ in der App-Leiste
    oeffnen(true);
    const z = panel.querySelector("#menue-bereiche");
    if (z) setTimeout(() => { panel.scrollTop = Math.max(0, z.offsetTop - 12); }, 0);
  };
  document.addEventListener("click", e => { if (!panel.hidden && !panel.contains(e.target)) oeffnen(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { oeffnen(false); knopf.focus(); } });
})();

// Teilen per WhatsApp & Co. auf jeder Seite nachladen (teilen-extra.js liegt neben menue.js)
(function () {
  const ich = [...document.scripts].find(s => /menue\.js/.test(s.src));
  if (!ich || document.querySelector('script[src*="teilen-extra.js"]')) return;
  const s = document.createElement("script");
  s.src = ich.src.replace(/menue\.js(\?.*)?$/, "teilen-extra.js?v=4"); s.defer = true;
  document.body.appendChild(s);
  // Rechner-Layout: zweispaltig am PC, Ergebnis-Leiste auf dem Handy
  const r = document.createElement("script");
  r.src = ich.src.replace(/menue\.js(\?.*)?$/, "rechner-layout.js?v=3"); r.defer = true;
  const w = document.createElement("script");
  w.src = ich.src.replace(/menue\.js(\?.*)?$/, "wegweiser.js?v=7"); w.defer = true; document.head.appendChild(w);
  const a = document.createElement("script");
  a.src = ich.src.replace(/menue\.js(\?.*)?$/, "animationen.js?v=2"); a.defer = true; document.head.appendChild(a);
  document.body.appendChild(r);
  // Einmaliger Hinweis „Neu seit deinem letzten Besuch“
  const n = document.createElement("script");
  n.src = ich.src.replace(/menue\.js(\?.*)?$/, "neuigkeiten.js?v=11"); n.defer = true; document.head.appendChild(n);
  // Willkommen beim allerersten Besuch: was die Seite kann, in 3 Schritten
  const wk = document.createElement("script");
  wk.src = ich.src.replace(/menue\.js(\?.*)?$/, "willkommen-tour.js?v=1"); wk.defer = true; document.head.appendChild(wk);
  // Meine Startseite: Kacheln auf der Startseite, Stern auf den Rechner-Seiten
  if (window.__msName || document.body.classList.contains("neu-start")) {
    const m = document.createElement("script");
    m.src = ich.src.replace(/menue\.js(\?.*)?$/, "meine-startseite.js?v=3"); m.defer = true;
    m.onload = () => { if (window.__msName && window.MEINE_STARTSEITE) window.MEINE_STARTSEITE.stern(window.__msName); };
    document.head.appendChild(m);
  }
})();
