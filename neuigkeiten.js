// ============================================================
// GROW-RECHNER – „Neu seit deinem letzten Besuch“ (DE + EN)
// ============================================================
// Wer schon einmal da war, sieht einmalig ein kleines Fenster mit den Neuheiten.
// Neue Besucher sehen nichts (Stand wird still gemerkt). Nachgeladen von menue.js.
// Neue Ausgabe: STAND erhöhen und Liste oben ergänzen.
// ============================================================
(function () {
  "use strict";
  if (window.top !== window.self) return;                       // nicht in Widgets/iframes
  if (document.getElementById("assistent")) return;            // nicht mitten im Grow-Assistenten, kommt beim nächsten Seitenaufruf
  const STAND = 16;
  const KEY = "grow-rechner:neu-gesehen";
  const EN = document.documentElement.lang === "en";
  const LISTE = EN ? [
    ["🗓️", "Calendar for your grow", "Phases, watering days, your tasks and harvest in a month view.", "my-grow.html"],
    ["📖", "Grow glossary", "VPD, EC, PPFD, stretch and more explained simply, each with the matching calculator.", "grow-glossary.html"],
    ["🔎", "Search your diary", "Find any entry by note, value or date.", "diary.html"],
    ["🌱", "Several grows in the cockpit", "Switch between your grows, open old ones again or archive them. Each grow keeps its own plan, diary and photos.", "today.html#projekte"],
    ["📅", "Cockpit with dates, entries and photos", "Progress in percent, upcoming dates, your latest entries and photos right in the cockpit.", "today.html"],
    ["🧭", "New navigation", "On your phone everything is in the bar at the bottom: Home, Calculators, My grow, Diagnosis and More.", "calculators.html"],
    ["⚙️", "My area", "Light or dark, simple or pro, your stored data and the backup in one place.", "my-area.html"],
    ["✎", "Edit diary entries", "Fix a typo or a value without deleting the entry.", "diary.html"],
    ["💾", "Save calculations", "Save a result, open it again later or add it to your diary.", "nutrient-calculator.html"],
    ["📝", "Your own tasks in the cockpit", "Add, edit and repeat your own reminders. Done tasks move out of the way.", "today.html"],
    ["💾", "Backup for everything", "Save your grow, diary photos and settings as a file and get them back on a new phone.", "backup.html"],
    ["🌱", "New plant view in the cockpit", "Your plant at a glance: photo, day, phase, harvest and latest values.", "today.html"],
    ["⚠️", "Early warning in the cockpit", "Your diary values drift off? You'll see it before the plant does.", "today.html"],
    ["⚖️", "Harvest scale", "Grams per watt and per m², compared with your other grows.", "diary.html#ernteKarte"],
    ["🧳", "Vacation check", "Can your plants stay alone? With checklist and a note for your helper.", "vacation-check.html"],
    ["🧴", "Nutrient stock", "The cockpit warns you before a bottle runs out.", "nutrient-calculator.html#vorratKarte"],
    ["🪴", "Single plants in the diary", "Assign entries to a plant and filter by plant.", "diary.html"],
    ["🎤", "Speak your diary entry", "Say it, the values land in the right fields.", "diary.html"],
    ["🪤", "Sticky trap counter", "Photo of the trap, the AI counts the pests.", "sticky-trap-counter.html"],
    ["🌦️", "Tent weather forecast", "How cold will your tent get the next 3 days?", "tent-weather.html"],
    ["⚖️", "Pot weight", "Water by weight instead of guessing.", "pot-weight.html"],
    ["📏", "Stretch calculator", "Will the plant still fit under the light in flower?", "stretch-calculator.html"],
    ["🔊", "How loud is my tent?", "Measure with your phone, compare with a fridge.", "tent-noise.html"],
  ] : [
    ["🛍️", "Ausrüstung vergleichen", "Zelt, LED, Abluft und Messgeräte passend zu deiner Zeltgröße, mit aktuellem Preis (Anzeige).", "ausruestung.html"],
    ["🗓️", "Kalender für deinen Grow", "Phasen, Gießtage, deine Aufgaben und die Ernte in der Monatsansicht.", "mein-grow.html"],
    ["📖", "Grow-Lexikon", "VPD, EC, PPFD, Stretch und mehr einfach erklärt, jeweils mit dem passenden Rechner.", "grow-lexikon.html"],
    ["🔎", "Tagebuch durchsuchen", "Jeden Eintrag finden, nach Notiz, Wert oder Datum.", "tagebuch.html"],
    ["🌱", "Mehrere Grows im Cockpit", "Zwischen deinen Grows wechseln, alte wieder öffnen oder archivieren. Jeder Grow behält Plan, Tagebuch und Fotos.", "heute.html#projekte"],
    ["📅", "Cockpit mit Terminen, Einträgen und Fotos", "Fortschritt in Prozent, nächste Termine, deine letzten Einträge und Fotos direkt im Cockpit.", "heute.html"],
    ["🧭", "Neue Navigation", "Am Handy ist jetzt alles in der Leiste unten: Home, Rechner, Mein Grow, Diagnose und Mehr.", "rechner.html"],
    ["⚙️", "Mein Bereich", "Hell oder dunkel, Einfach oder Profi, deine gespeicherten Daten und die Sicherung an einem Ort.", "mein-bereich.html"],
    ["✎", "Tagebuch-Einträge ändern", "Tippfehler oder falschen Wert korrigieren, ohne den Eintrag zu löschen.", "tagebuch.html"],
    ["💾", "Berechnungen speichern", "Ergebnis merken, später wieder öffnen oder ins Tagebuch übernehmen.", "duenger-rechner.html"],
    ["📝", "Eigene Aufgaben im Cockpit", "Eigene Erinnerungen anlegen, ändern und wiederholen. Erledigtes rutscht aus dem Weg.", "heute.html"],
    ["💾", "Datensicherung für alles", "Grow, Tagebuch mit Fotos und Einstellungen als Datei sichern und aufs neue Handy holen.", "datensicherung.html"],
    ["🌱", "Neue Pflanzen-Ansicht im Cockpit", "Deine Pflanze auf einen Blick: Foto, Tag, Phase, Ernte und letzte Werte.", "heute.html"],
    ["⚠️", "Frühwarnung im Cockpit", "Laufen deine Tagebuch-Werte weg, siehst du es, bevor die Pflanze es zeigt.", "heute.html"],
    ["⚖️", "Ernte-Waage", "Gramm pro Watt und pro m², im Vergleich mit deinen anderen Grows.", "tagebuch.html#ernteKarte"],
    ["🧳", "Urlaubs-Check", "Können die Pflanzen allein bleiben? Mit Checkliste und Zettel für die Vertretung.", "urlaubs-check.html"],
    ["🧴", "Dünger-Vorrat", "Das Cockpit warnt dich, bevor eine Flasche leer ist.", "duenger-rechner.html#vorratKarte"],
    ["🪴", "Einzelne Pflanzen im Tagebuch", "Einträge einer Pflanze zuordnen und danach filtern.", "tagebuch.html"],
    ["🎤", "Tagebuch einsprechen", "Einfach sagen, die Werte landen in den richtigen Feldern.", "tagebuch.html"],
    ["🪤", "Gelbtafel-Zähler", "Foto der Gelbtafel, die KI zählt die Schädlinge.", "gelbtafel-zaehler.html"],
    ["🌦️", "Zelt-Wetterbericht", "Wie kalt wird dein Zelt die nächsten 3 Tage?", "zelt-wetter.html"],
    ["⚖️", "Topf-Waage", "Gießen nach Gewicht statt nach Gefühl.", "topf-waage.html"],
    ["📏", "Stretch-Rechner", "Passt die Pflanze in der Blüte noch unter die Lampe?", "stretch-rechner.html"],
    ["📲", "NFC-Sticker am Topf", "Handy dran, „Gegossen“ tippen, fertig.", "tagebuch.html#nfcKarte"],
  ];

  let gesehen = null, warSchonDa = false;   // nur echte Spuren zählen (Grow, Tagebuch, Plan, Willkommen gesehen), nicht Schlüssel, die Rechner schon beim ersten Laden setzen (zuletzt, bewaesserung, modus)
  try {
    gesehen = Number(localStorage.getItem(KEY)) || 0;
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^grow-rechner:(tagebuch2|tagebuch|guide|profil|willkommen)$|^grow-rechner:\/.*:an$/.test(k || "")) { warSchonDa = true; break; } }
  } catch (e) { return; }
  const merken = () => { try { localStorage.setItem(KEY, String(STAND)); } catch (e) {} };
  if (gesehen >= STAND) return;
  if (!warSchonDa) { merken(); return; }                        // Erstbesuch: nichts zeigen

  // Pfade: Links stehen relativ zum Sprachordner (DE: Hauptordner, EN: en/)
  const basis = EN ? (location.pathname.includes("/en/") ? "" : "en/") : (location.pathname.includes("/en/") ? "../" : "");
  const sicher = s => String(s).replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));

  function zeigen() {
    const box = document.createElement("aside");
    box.className = "nk-box"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", EN ? "What's new" : "Was ist neu");
    box.innerHTML = `<button type="button" class="nk-zu" aria-label="${EN ? "Close" : "Schließen"}">✕</button>
      <b class="nk-titel">✨ ${EN ? "New since your last visit" : "Neu seit deinem letzten Besuch"}</b>
      <ul>${LISTE.slice(0, 6).map(([s, n, txt, h]) => `<li><a href="${basis}${h}"><span>${s}</span><div><b>${sicher(n)}</b><small>${sicher(txt)}</small></div></a></li>`).join("")}</ul>`;
    const st = document.createElement("style");
    st.textContent = `.nk-box{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:60;width:min(430px,calc(100% - 24px));max-height:62vh;overflow:auto;padding:1rem 1rem .6rem;border-radius:18px;background:var(--card,#132018);border:1px solid var(--accent,#9be15d);box-shadow:0 18px 50px rgba(0,0,0,.45);animation:nkRein .35s ease-out}
      @keyframes nkRein{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}
      .nk-titel{display:block;margin:0 2rem .5rem 0;font-size:1.02rem}.nk-zu{position:absolute;top:.5rem;right:.5rem;width:2.2rem;height:2.2rem;border-radius:50%;border:0;background:var(--card2,#18261c);color:var(--text);font-size:1rem;cursor:pointer}
      .nk-box ul{list-style:none;margin:0;padding:0;display:grid;gap:.2rem}.nk-box li a{display:flex;gap:.7rem;align-items:center;padding:.45rem .3rem;border-radius:10px;text-decoration:none;color:var(--text)}
      .nk-box li a:hover{background:var(--card2,#18261c)}.nk-box li span{font-size:1.4rem;width:1.8rem;text-align:center}.nk-box li b{display:block;font-size:.95rem}.nk-box li small{display:block;color:var(--muted);font-size:.8rem;line-height:1.3}
      @media (min-width:900px){.nk-box{bottom:24px;left:auto;right:24px;transform:none;animation:none}}`;
    document.head.appendChild(st);
    document.body.appendChild(box);
    const zu = () => { merken(); box.remove(); };
    box.querySelector(".nk-zu").addEventListener("click", zu);
    box.querySelectorAll("a").forEach(a => a.addEventListener("click", merken));
    document.addEventListener("keydown", e => { if (e.key === "Escape") zu(); }, { once: true });
  }
  // kurz warten, damit die Seite erst in Ruhe lädt
  setTimeout(zeigen, 1800);
})();
