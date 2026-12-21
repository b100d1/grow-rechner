// ============================================================
// GROW-RECHNER – Grow-Assistent: neuer Grow in 2 Minuten (DE + EN)
// Eine Frage pro Schritt, große Knöpfe, in 4 Abschnitten (Pflanze, Ausstattung, Start, Hilfen)
// und am Ende eine Übersicht mit „Ändern“ pro Zeile.
// Gibt es schon einen Grow, fragt ein Startbildschirm: neuen Grow anlegen oder Angaben ändern.
// Am Ende legt GROW_PROFIL.uebertragen() alles an: Tagebuch-Grow, Grow-Guide, Dünger-, Ernte-,
// Licht-, Abluft- und Stretch-Rechner, Gieß-Erinnerung. Danach geht es zu heute.html?willkommen=1.
// URL: ?neu (gleich neuen Grow anlegen), ?aendern (gleich Angaben ändern).
// Braucht grow-profil.js und duenger-vorlagen.js.
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("assistent");
  if (!box || !window.GROW_PROFIL) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const esc = s => String(s == null ? "" : s).replace(/[<>&"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
  const heute = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const datum = s => new Date(s + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "de-DE");
  const COCKPIT = EN ? "today.html" : "heute.html";
  const ENTWURF = "grow-rechner:assistent-entwurf";   // Zwischenstand, falls die Seite neu lädt

  const alt = GROW_PROFIL.laden();
  const q = new URLSearchParams(location.search);
  const STANDARD = { ort: "indoor", typ: "photo", zelt: "80x80", medium: "erde", bewaesserung: "kanne", duenger: "eigene", start: heute(), giessAlle: 0 };

  let p, modus, schritt = 0, vonUebersicht = false, fehler = "", bewegt = false;

  // Neuer Grow: Ausstattung vom letzten Grow übernehmen, Grow-Daten frisch
  function neuerGrow() {
    p = { ...STANDARD };
    // Ausstattung: vom aktiven Grow, sonst vom zuletzt geparkten Projekt (grow-rechner:projekte)
    let vorlage = alt;
    if (!vorlage) try {
      const P = JSON.parse(localStorage.getItem("grow-rechner:projekte") || "null");
      const pl = P && P.plaene ? Object.values(P.plaene).filter(x => x && x.profil).sort((a, b) => (b.zeit || 0) - (a.zeit || 0))[0] : null;
      vorlage = pl ? pl.profil : null;
    } catch (e) {}
    if (vorlage) ["ort", "zelt", "breite", "tiefe", "hoehe", "watt", "medium", "bewaesserung", "duenger", "duengerName", "plz", "giessAlle", "push", "waechter"].forEach(k => { if (vorlage[k] != null) p[k] = vorlage[k]; });
    vonUrl(p);
    projektAusUrl(p);
    modus = "neu"; schritt = 0;
  }
  // Vorausfüllen aus dem Link, z. B. vom Setup-Planer: ?ort=indoor&typ=auto&zelt=80x80&breite=80&tiefe=80&hoehe=160&watt=240&medium=erde
  const URL_FELDER = ["ort", "typ", "zelt", "medium", "breite", "tiefe", "hoehe", "watt", "start", "sorte"];
  const ausUrl = URL_FELDER.some(k => q.has(k)) || q.has("projekt");
  function vonUrl(z) {
    const w = { ort: ["indoor", "outdoor"], typ: ["photo", "auto"], zelt: ["60x60", "80x80", "100x100", "120x120", "eigene"], medium: ["erde", "coco", "hydro"] };
    Object.keys(w).forEach(k => { if (w[k].includes(q.get(k))) z[k] = q.get(k); });
    ["breite", "tiefe", "hoehe", "watt"].forEach(k => { const v = parseFloat(q.get(k)); if (v > 0 && v < 2000) z[k] = v; });
    if (z.medium === "hydro") z.bewaesserung = "kanne";
    // Sorte aus dem Sorten-Lexikon (Knopf „Grow mit … starten“)
    const so = (q.get("sorte") || "").replace(/[<>"&]/g, "").trim().slice(0, 60);
    if (so) z.genetik = so;
    // Start aus dem Erntezeit-Rechner: nur bis heute und höchstens 300 Tage zurück
    const st = q.get("start");
    if (/^\d{4}-\d{2}-\d{2}$/.test(st || "") && st <= heute() && (new Date(heute()) - new Date(st)) / 864e5 < 300) {
      z.start = st; z._stand = st === heute() ? "heute" : "laeuft";
    }
  }
  // Plan für einen schon vorhandenen Tagebuch-Grow anlegen (Cockpit „Plan anlegen“): ?neu&projekt=<growId>
  function projektAusUrl(z) {
    const gid = q.get("projekt"); if (!gid) return;
    try {
      const D = JSON.parse(localStorage.getItem("grow-rechner:tagebuch2") || "null");
      const g = D && Array.isArray(D.grows) && D.grows.find(x => x.id === gid && !x.ende);
      if (!g) return;
      z.growId = g.id; if (g.name) z.name = g.name; if (g.genetik) z.genetik = g.genetik;
      if (["erde", "coco", "hydro"].includes(g.medium)) z.medium = g.medium;
      if (/^\d{4}-\d{2}-\d{2}$/.test(g.start || "") && g.start <= heute()) { z.start = g.start; z._stand = g.start === heute() ? "heute" : "laeuft"; }
    } catch (e) {}
  }
  function aendern() { p = { ...STANDARD, ...alt, _stand: "laeuft" }; modus = "aendern"; schritt = 0; }

  if (!ausUrl) try {
    const e = JSON.parse(sessionStorage.getItem(ENTWURF));
    if (e && e.p && Date.now() - e.zeit < 6 * 3600e3) { p = e.p; modus = e.modus; schritt = e.schritt || 0; }
  } catch (x) {}
  if (!p) {
    if (!alt || q.has("neu")) neuerGrow();
    else if (q.has("aendern")) aendern();
    else modus = "wahl";
  }
  const sichern = () => { try { sessionStorage.setItem(ENTWURF, JSON.stringify({ p, modus, schritt, zeit: Date.now() })); } catch (x) {} };
  const vergessen = () => { try { sessionStorage.removeItem(ENTWURF); } catch (x) {} };

  const knopf = (feld, wert, titel, unter, sym) => `<button type="button" class="ga-wahl${p[feld] === wert ? " ga-an" : ""}" data-feld="${feld}" data-wert="${wert}" aria-pressed="${p[feld] === wert}">
      <span class="ga-sym" aria-hidden="true">${sym}</span><b>${titel}</b>${unter ? `<small>${unter}</small>` : ""}</button>`;

  const ABSCHNITTE = [
    { id: "pflanze", name: t("Pflanze", "Plant"), sym: "🌱" },
    { id: "ausstattung", name: t("Ausstattung", "Equipment"), sym: "🏠" },
    { id: "start", name: t("Start", "Start"), sym: "📅" },
    { id: "hilfen", name: t("Hilfen", "Helpers"), sym: "⏰" },
    { id: "pruefen", name: t("Prüfen", "Check"), sym: "📋" },
  ];

  const SCHRITTE = [
    { id: "ort", ab: "pflanze", titel: t("Wo wächst deine Pflanze?", "Where does your plant grow?"), html: () => `<div class="ga-raster">
        ${knopf("ort", "indoor", t("Drinnen", "Indoors"), t("Growzelt oder Schrank", "Grow tent or cabinet"), "🏠")}
        ${knopf("ort", "outdoor", t("Draußen", "Outdoors"), t("Garten oder Balkon", "Garden or balcony"), "🌤️")}</div>` },
    { id: "typ", ab: "pflanze", titel: t("Was für eine Sorte?", "What kind of strain?"), html: () => `<div class="ga-raster">
        ${knopf("typ", "photo", t("Photoperiodisch", "Photoperiod"), t("Blüht erst bei 12/12", "Flowers on 12/12"), "🌗")}
        ${knopf("typ", "auto", "Autoflower", t("Blüht von selbst", "Flowers on its own"), "⚡")}</div>
        <p class="ga-hilfe">${t("Unsicher? Steht auf der Samenpackung. Meistens ist es photoperiodisch.", "Not sure? It's on the seed pack. Usually it's photoperiod.")}</p>` },
    { id: "zelt", ab: "ausstattung", nur: () => p.ort !== "outdoor", titel: t("Wie groß ist dein Zelt?", "How big is your tent?"), html: () => `<div class="ga-raster ga-4">
        ${["60x60", "80x80", "100x100", "120x120"].map(z => knopf("zelt", z, z.replace("x", " × ") + " cm", "", "⬜")).join("")}
        ${knopf("zelt", "eigene", t("Andere Größe", "Other size"), "", "📐")}</div>
        <div class="eingaben" id="gaEigene"${p.zelt === "eigene" ? "" : " hidden"} style="margin-top:.8rem">
          <div><label for="gaBreite">${t("Breite", "Width")} (cm)</label><input id="gaBreite" type="number" inputmode="numeric" data-zahl="breite" value="${esc(p.breite || "")}"></div>
          <div><label for="gaTiefe">${t("Tiefe", "Depth")} (cm)</label><input id="gaTiefe" type="number" inputmode="numeric" data-zahl="tiefe" value="${esc(p.tiefe || "")}"></div>
          <div><label for="gaHoehe">${t("Höhe", "Height")} (cm)</label><input id="gaHoehe" type="number" inputmode="numeric" data-zahl="hoehe" value="${esc(p.hoehe || "")}"></div></div>`,
      pruefen: () => p.zelt === "eigene" && !(p.breite && p.tiefe) ? t("Bitte Breite und Tiefe eintragen, oder eine Größe oben antippen.", "Please enter width and depth, or tap a size above.") : "" },
    { id: "lampe", ab: "ausstattung", nur: () => p.ort !== "outdoor", titel: t("Wie stark ist deine Lampe?", "How strong is your light?"), html: () => `
        <div class="eingaben"><div><label for="gaWatt">${t("Echte Leistung in Watt", "Real power draw in watts")}</label>
          <input id="gaWatt" type="number" inputmode="numeric" data-zahl="watt" value="${esc(p.watt || "")}" placeholder="${GROW_PROFIL.WATT[p.zelt] || 220}"></div></div>
        <p class="ga-hilfe">${t("Steht auf der Lampe oder dem Karton, z. B. „240 W“. Nicht „entspricht 1000 W“. Weißt du es nicht, lass das Feld leer.", "It's on the light or the box, e.g. “240 W”, not “replaces 1000 W”. If you don't know, leave it empty.")}</p>` },
    { id: "medium", ab: "ausstattung", titel: t("Worin wächst sie?", "What does it grow in?"), html: () => `<div class="ga-raster ga-3">
        ${knopf("medium", "erde", t("Erde", "Soil"), "", "🟫")}${knopf("medium", "coco", "Coco", "", "🥥")}${knopf("medium", "hydro", "Hydro", "", "💧")}</div>
        ${p.medium !== "hydro" ? `<h3 class="ga-unter">${t("Wie gießt du?", "How do you water?")}</h3><div class="ga-raster">
        ${knopf("bewaesserung", "kanne", t("Gießkanne", "Watering can"), t("von Hand", "by hand"), "🚿")}${knopf("bewaesserung", "autopot", "AutoPot", t("Tank mit Ventil", "tank with valve"), "🪣")}</div>
        ${p.bewaesserung === "autopot" ? `<p class="ga-hilfe ga-warn">⚠️ ${t("Bei AutoPot nur mineralisch düngen, keinen Bio-Dünger.", "With AutoPot, use mineral nutrients only, no organic.")}</p>` : ""}` : ""}` },
    { id: "duenger", ab: "ausstattung", titel: t("Welchen Dünger nimmst du?", "Which nutrients do you use?"), html: () => `
        <div class="eingaben"><div style="grid-column:1/-1"><label for="gaDuenger">${t("Dünger", "Nutrients")}</label>
          <select id="gaDuenger"><option value="eigene">${t("Anderer / weiß ich noch nicht", "Other / not sure yet")}</option>${typeof vorlageOptionen === "function" ? vorlageOptionen(EN ? "en" : "de") : ""}</select></div></div>
        <p class="ga-hilfe">${t("Damit zeigt dir der Dünger-Rechner jede Woche die richtige Menge für deine Kanne.", "Then the nutrient calculator shows the right amount for your can every week.")}</p>` },
    { id: "wasser", ab: "ausstattung", nur: () => !EN, titel: "Dein Gießwasser", html: () => `
        <div class="eingaben"><div><label for="gaPlz">Postleitzahl (freiwillig)</label><input id="gaPlz" inputmode="numeric" maxlength="5" value="${esc(p.plz || "")}" placeholder="30159"></div></div>
        <p class="ga-hilfe">Im Dünger-Rechner holen wir dann die Wasserwerte deines Versorgers und sagen dir, ob du CalMag brauchst. Überspringen geht auch.</p>`,
      pruefen: () => { const v = (document.getElementById("gaPlz") || {}).value || ""; return v.trim() && !/^\d{5}$/.test(v.trim()) ? "Die Postleitzahl hat 5 Ziffern. Oder lass das Feld leer." : ""; } },
    { id: "stand", ab: "start", titel: () => modus === "aendern" ? t("Wann hat dein Grow begonnen?", "When did your grow start?") : t("Wo stehst du gerade?", "Where are you right now?"), html: () => `
        ${modus === "aendern" ? "" : `<div class="ga-raster">
        ${knopf("_stand", "heute", t("Ich fange heute an", "I'm starting today"), t("Keimung oder Einpflanzen", "germination or planting"), "🌱")}
        ${knopf("_stand", "laeuft", t("Mein Grow läuft schon", "My grow is already running"), t("Datum unten eintragen", "enter the date below"), "📅")}</div>`}
        <div class="eingaben" id="gaDaten"${p._stand === "laeuft" ? "" : " hidden"} style="margin-top:.8rem">
          <div><label for="gaStart">${t("Keimung / Start", "Germination / start")}</label><input id="gaStart" type="date" value="${esc(p.start || heute())}" max="${heute()}"></div>
          ${p.typ !== "auto" && p.ort !== "outdoor" ? `<div><label for="gaBluete">${t("Auf Blüte umgestellt am (falls schon)", "Flipped to flower on (if already)")}</label><input id="gaBluete" type="date" value="${esc(p.bluete || "")}" max="${heute()}"></div>` : ""}</div>`,
      pruefen: () => {
        if (!p._stand) return t("Bitte eine der beiden Möglichkeiten antippen.", "Please tap one of the two options.");
        const s = (document.getElementById("gaStart") || {}).value, b = (document.getElementById("gaBluete") || {}).value;
        if (p._stand === "laeuft" && s && s > heute()) return t("Der Start kann nicht in der Zukunft liegen.", "The start can't be in the future.");
        if (b && s && b < s) return t("Die Blüte kann nicht vor dem Start beginnen.", "Flowering can't begin before the start.");
        return "";
      } },
    { id: "name", ab: "start", titel: t("Wie soll dein Grow heißen?", "What should your grow be called?"), html: () => `
        <div class="eingaben">
          <div><label for="gaName">${t("Name für deinen Grow", "Name for your grow")}</label><input id="gaName" maxlength="40" value="${esc(p.name || "")}" placeholder="${t("z. B. Winter-Grow", "e.g. winter grow")}"></div>
          <div><label for="gaGenetik">${t("Sorte (freiwillig)", "Strain (optional)")}</label><input id="gaGenetik" maxlength="60" value="${esc(p.genetik || "")}"></div></div>
        <p class="ga-hilfe">${t("Unter diesem Namen findest du ihn im Tagebuch. Leer lassen geht auch, dann heißt er „Mein Grow“.", "That's the name you'll see in the diary. You can leave it empty, then it's called “My grow”.")}</p>` },
    { id: "hilfen", ab: "hilfen", titel: t("Was soll dir helfen?", "What should help you?"), html: () => `
        <label class="merken ga-check"><input type="checkbox" id="gaGiess"${+p.giessAlle ? " checked" : ""}> 💧 ${t("Gieß-Erinnerung, alle", "Watering reminder, every")}
          <select id="gaGiessTage" aria-label="${t("Tage", "days")}" style="width:auto;display:inline-block;margin:0 .3rem">${[1, 2, 3, 4, 5, 7].map(n => `<option value="${n}"${(+p.giessAlle || 2) === n ? " selected" : ""}>${n}</option>`).join("")}</select> ${t("Tage", "days")}</label>
        <label class="merken ga-check"><input type="checkbox" id="gaPush"${p.push ? " checked" : ""}> 📬 ${t("Jeden Morgen die Aufgaben per Push aufs Handy", "Today's tasks as a push message every morning")}</label>
        ${p.ort !== "outdoor" ? `<label class="merken ga-check"><input type="checkbox" id="gaWaechter"${p.waechter ? " checked" : ""}> 📱 ${t("Altes Handy als Zeltwächter einrichten", "Set up an old phone as tent guard")}</label>` : ""}
        <p class="ga-hilfe">${t("Alles freiwillig. Du kannst es später jederzeit ändern.", "All optional. You can change it any time later.")}</p>` },
    { id: "pruefen", ab: "pruefen", titel: () => modus === "aendern" ? t("Passt das so?", "Does this look right?") : t("Fast fertig! Passt das so?", "Almost done! Does this look right?"), html: zusammenfassung },
  ];

  function zusammenfassung() {
    const z = p.zelt === "eigene" ? `${p.breite || "?"} × ${p.tiefe || "?"}${p.hoehe ? " × " + p.hoehe : ""} cm` : (p.zelt || "").replace("x", " × ") + " cm";
    const hilfen = [+p.giessAlle ? t(`Gieß-Erinnerung alle ${p.giessAlle} Tage`, `watering reminder every ${p.giessAlle} days`) : "", p.push ? t("Push am Morgen", "morning push") : "", p.waechter && p.ort !== "outdoor" ? t("Zeltwächter", "tent guard") : ""].filter(Boolean);
    const zeilen = [
      ["🏠", t("Ort", "Place"), p.ort === "outdoor" ? t("Draußen", "Outdoors") : t("Drinnen", "Indoors"), "ort"],
      ["🌱", t("Sorte", "Strain"), p.typ === "auto" ? "Autoflower" : t("Photoperiodisch", "Photoperiod"), "typ"],
      p.ort !== "outdoor" ? ["⬜", t("Zelt", "Tent"), z, "zelt"] : null,
      p.ort !== "outdoor" ? ["💡", t("Lampe", "Light"), p.watt ? p.watt + " W" : t("Standardwert fürs Zelt", "default for the tent"), "lampe"] : null,
      ["🪴", t("Medium", "Medium"), { erde: t("Erde", "Soil"), coco: "Coco", hydro: "Hydro" }[p.medium] + (p.bewaesserung === "autopot" && p.medium !== "hydro" ? " · AutoPot" : ""), "medium"],
      ["🧪", t("Dünger", "Nutrients"), p.duenger === "eigene" ? t("Eigener Dünger", "Own nutrients") : esc(p.duengerName || p.duenger), "duenger"],
      !EN ? ["💧", "Gießwasser", p.plz ? "PLZ " + esc(p.plz) : "nicht angegeben", "wasser"] : null,
      ["📅", t("Start", "Start"), (p._stand === "heute" ? t("Heute", "Today") + ", " : "") + datum(p.start) + (p.bluete ? t(", Blüte seit ", ", flowering since ") + datum(p.bluete) : ""), "stand"],
      ["🏷️", t("Name", "Name"), esc(p.name || t("Mein Grow", "My grow")) + (p.genetik ? " · " + esc(p.genetik) : ""), "name"],
      ["⏰", t("Hilfen", "Helpers"), hilfen.length ? hilfen.join(", ") : t("keine", "none"), "hilfen"],
    ].filter(Boolean);
    const anlegen = modus === "aendern"
      ? t("Mit „Speichern“ übernehmen wir die Angaben für deinen Grow im Tagebuch, im Grow-Guide und in allen Rechnern.", "“Save” updates your grow in the diary, the grow guide and all calculators.")
      : t("Mit „Grow starten“ legen wir an: deinen Grow im Tagebuch, den Grow-Guide mit Zeitplan, deinen Dünger-Plan und die passenden Werte in allen Rechnern.", "“Start grow” sets up: your grow in the diary, the grow guide with schedule, your feeding plan and matching values in all calculators.");
    return `<ul class="ga-liste">${zeilen.map(([s, k, x, ziel]) => `<li><span aria-hidden="true">${s}</span><div><small>${k}</small>${x}</div>
        <button type="button" class="ga-aendern" data-springe="${ziel}">${t("Ändern", "Change")}</button></li>`).join("")}</ul>
      <p class="ga-hilfe">${anlegen} ${t("Alles bleibt nur auf diesem Gerät.", "Everything stays on this device only.")}</p>`;
  }

  const sichtbar = () => SCHRITTE.filter(s => !s.nur || s.nur());

  function einsammeln() {   // Eingabefelder des aktuellen Schritts übernehmen
    box.querySelectorAll("[data-zahl]").forEach(i => { const v = parseFloat(i.value); p[i.dataset.zahl] = isFinite(v) && v > 0 ? v : null; });
    const el = id => document.getElementById(id), v = id => (el(id) ? el(id).value : undefined);
    if (v("gaDuenger") !== undefined) { p.duenger = v("gaDuenger"); const o = el("gaDuenger").selectedOptions[0]; p.duengerName = o ? o.textContent : ""; }
    if (v("gaPlz") !== undefined) p.plz = /^\d{5}$/.test(v("gaPlz").trim()) ? v("gaPlz").trim() : "";
    if (v("gaStart") !== undefined && p._stand === "laeuft") p.start = v("gaStart") || heute();
    if (v("gaBluete") !== undefined) p.bluete = v("gaBluete") || null;
    if (v("gaName") !== undefined) p.name = v("gaName").trim();
    if (v("gaGenetik") !== undefined) p.genetik = v("gaGenetik").trim();
    if (el("gaGiess")) p.giessAlle = el("gaGiess").checked ? +v("gaGiessTage") : 0;
    if (el("gaPush")) p.push = el("gaPush").checked;
    if (el("gaWaechter")) p.waechter = el("gaWaechter").checked;
    if (p._stand === "heute") { p.start = heute(); p.bluete = null; }
  }

  function leiste(akt) {   // Abschnitte oben: erledigt ✓, aktuell hervorgehoben
    const s = sichtbar(), aktAb = ABSCHNITTE.findIndex(a => a.id === akt.ab);
    return `<ol class="ga-abschnitte" aria-label="${t("Abschnitte", "Sections")}">${ABSCHNITTE.map((a, i) => {
      const erster = s.findIndex(x => x.ab === a.id);
      const zustand = i < aktAb ? "fertig" : i === aktAb ? "jetzt" : "";
      const springbar = zustand === "fertig" || (vonUebersicht && erster >= 0);
      return `<li class="${zustand}"${zustand === "jetzt" ? ' aria-current="step"' : ""}>${springbar ? `<button type="button" data-springe="${s[erster].id}">` : "<span>"}<i aria-hidden="true">${zustand === "fertig" ? "✓" : a.sym}</i>${a.name}${springbar ? "</button>" : "</span>"}</li>`;
    }).join("")}</ol>`;
  }

  function zeichnen() {
    if (modus === "wahl") return startwahl();
    const s = sichtbar(); schritt = Math.max(0, Math.min(schritt, s.length - 1));
    const akt = s[schritt], letzter = akt.id === "pruefen";
    const imAb = s.filter(x => x.ab === akt.ab), nr = imAb.indexOf(akt) + 1;
    const weiterText = vonUebersicht && !letzter ? "✓ " + t("Zur Übersicht", "Back to summary") : letzter ? (modus === "aendern" ? "💾 " + t("Speichern", "Save") : "🚀 " + t("Grow starten", "Start grow")) : t("Weiter", "Next") + " →";
    box.innerHTML = `
      ${modus === "aendern" ? `<p class="ga-modus">✏️ ${t("Du änderst", "You're editing")} <b>${esc(alt && alt.name || t("deinen Grow", "your grow"))}</b></p>` : ""}
      ${leiste(akt)}
      <div class="ga-fortschritt" aria-hidden="true"><span style="width:${(schritt + 1) / s.length * 100}%"></span></div>
      <p class="ga-zahl">${letzter ? t("Letzter Schritt", "Last step") : imAb.length > 1 ? `${ABSCHNITTE.find(a => a.id === akt.ab).name}: ${t("Frage", "question")} ${nr} ${t("von", "of")} ${imAb.length}` : ABSCHNITTE.find(a => a.id === akt.ab).name}</p>
      <h2 class="ga-titel" tabindex="-1">${typeof akt.titel === "function" ? akt.titel() : akt.titel}</h2>
      <div class="ga-inhalt">${akt.html()}</div>
      <p class="ga-fehler" role="alert"${fehler ? "" : " hidden"}>${esc(fehler)}</p>
      <div class="ga-fuss">
        ${schritt > 0 && !vonUebersicht ? `<button type="button" class="zuruecksetzen" data-ga="zurueck">← ${t("Zurück", "Back")}</button>` : "<span></span>"}
        <button type="button" class="teilen-knopf" data-ga="${letzter ? "fertig" : "weiter"}">${weiterText}</button></div>
      <p class="ga-abbrechen"><button type="button" data-ga="abbrechen">${modus === "aendern" ? t("Abbrechen, nichts ändern", "Cancel, change nothing") : t("Abbrechen, nichts anlegen", "Cancel, set up nothing")}</button></p>`;
    const d = document.getElementById("gaDuenger"); if (d) d.value = p.duenger || "eigene";
    nachZeichnen();
  }

  function startwahl() {
    const tag = alt && alt.start ? Math.floor((Date.now() - new Date(alt.start + "T00:00:00")) / 864e5) + 1 : null;
    box.innerHTML = `
      <h2 class="ga-titel" tabindex="-1">${t("Was möchtest du tun?", "What would you like to do?")}</h2>
      <div class="ga-raster">
        <button type="button" class="ga-wahl" data-start="neu"><span class="ga-sym" aria-hidden="true">🌱</span><b>${t("Neuen Grow anlegen", "Set up a new grow")}</b>
          <small>${t("Deine Ausstattung ist schon eingetragen", "Your equipment is already filled in")}</small></button>
        <button type="button" class="ga-wahl" data-start="aendern"><span class="ga-sym" aria-hidden="true">✏️</span><b>${t("Angaben ändern", "Change details")}</b>
          <small>${esc(alt.name || t("Mein Grow", "My grow"))}${tag > 0 ? " · " + t("Tag", "day") + " " + tag : ""}</small></button>
        <a class="ga-wahl" href="${EN ? "today.html" : "heute.html"}#ggVerwalten" style="text-decoration:none"><span class="ga-sym" aria-hidden="true">🏁</span><b>${t("Grow beenden", "End grow")}</b>
          <small>${t("Geerntet oder abgebrochen", "Harvested or cancelled")}</small></a></div>
      <p class="ga-hilfe">${t("Dein bisheriger Grow bleibt im Tagebuch, auch wenn du einen neuen anlegst.", "Your current grow stays in the diary, even if you set up a new one.")}</p>`;
    nachZeichnen();
  }

  function nachZeichnen() {   // erst nach einer Eingabe scrollen und den Fokus setzen, nicht beim Laden
    if (!bewegt) return;
    const h = box.querySelector(".ga-titel");
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: "start", behavior: "smooth" });
    if (h) h.focus({ preventScroll: true });
  }

  function springe(id) {
    const i = sichtbar().findIndex(x => x.id === id); if (i < 0) return;
    vonUebersicht = id !== "pruefen"; schritt = i; fehler = ""; sichern(); zeichnen();
  }

  function weiter() {   // prüfen, dann zum nächsten Schritt oder zurück zur Übersicht
    const akt = sichtbar()[schritt];
    einsammeln();
    fehler = akt.pruefen ? akt.pruefen() : "";
    if (fehler) { zeichnen(); return; }
    if (vonUebersicht) { vonUebersicht = false; schritt = sichtbar().findIndex(x => x.id === "pruefen"); }
    else schritt++;
    sichern(); zeichnen();
  }

  box.addEventListener("click", e => {
    bewegt = true;
    const st = e.target.closest("[data-start]");
    if (st) { st.dataset.start === "neu" ? neuerGrow() : aendern(); sichern(); zeichnen(); return; }
    const sp = e.target.closest("[data-springe]");
    if (sp) { einsammeln(); springe(sp.dataset.springe); return; }
    const w = e.target.closest(".ga-wahl");
    if (w) {
      einsammeln(); p[w.dataset.feld] = w.dataset.wert; fehler = "";
      if (w.dataset.feld === "medium" && p.medium === "hydro") p.bewaesserung = "kanne";
      if (w.dataset.feld === "_stand" && p._stand === "heute") { p.start = heute(); p.bluete = null; }
      const autoWeiter = ["ort", "typ"].includes(w.dataset.feld) || (w.dataset.feld === "zelt" && p.zelt !== "eigene") || (w.dataset.feld === "_stand" && p._stand === "heute");
      if (autoWeiter) weiter(); else { sichern(); zeichnen(); const i = box.querySelector("#gaEigene:not([hidden]) input, #gaDaten:not([hidden]) input"); if (i && w.dataset.wert !== "heute") i.focus(); }
      return;
    }
    const k = e.target.closest("[data-ga]"); if (!k) return;
    if (k.dataset.ga === "zurueck") { einsammeln(); fehler = ""; schritt--; sichern(); zeichnen(); }
    if (k.dataset.ga === "weiter") weiter();
    if (k.dataset.ga === "abbrechen") {
      vergessen();
      if (document.referrer && new URL(document.referrer).origin === location.origin && !/grow-starten|start-grow/.test(document.referrer)) history.back();
      else location.href = alt ? COCKPIT : "./";
    }
    if (k.dataset.ga === "fertig") {
      const ziel = { ...p }; delete ziel._stand;
      GROW_PROFIL.uebertragen(ziel);
      vergessen();
      location.href = COCKPIT + "?willkommen=" + (modus === "aendern" ? "geaendert" : "1") + (p.push ? "&push=1" : "") + (p.waechter && p.ort !== "outdoor" ? "&waechter=1" : "");
    }
  });
  box.addEventListener("keydown", e => {   // Enter in einem Feld = Weiter
    if (e.key === "Enter" && e.target.matches("input:not([type=checkbox])")) { e.preventDefault(); bewegt = true; const b = box.querySelector("[data-ga=weiter],[data-ga=fertig]"); if (b) b.click(); }
  });

  zeichnen();
  window.ASSISTENT_TEST = { get p() { return p; }, get modus() { return modus; }, zeichnen, sichtbar };
})();
