// ============================================================
// GROW-RECHNER – Grow-Assistent: neuer Grow in 2 Minuten (DE + EN)
// Eine Frage pro Schritt, große Knöpfe. Am Ende legt GROW_PROFIL.uebertragen() alles an:
// Tagebuch-Grow, Grow-Guide, Dünger-, Ernte-, Licht-, Abluft- und Stretch-Rechner, Gieß-Erinnerung.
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
  const vorTagen = n => { const d = new Date(Date.now() - n * 864e5); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const COCKPIT = EN ? "today.html" : "heute.html";

  const alt = GROW_PROFIL.laden();
  const neu = new URLSearchParams(location.search).has("neu");
  const p = alt && !neu ? { ...alt } : { ort: "indoor", typ: "photo", zelt: "80x80", medium: "erde", bewaesserung: "kanne", duenger: "eigene", start: heute(), giessAlle: 0 };
  if (neu) delete p.growId;
  let schritt = 0;

  const knopf = (feld, wert, titel, unter, sym) => `<button type="button" class="ga-wahl${p[feld] === wert ? " ga-an" : ""}" data-feld="${feld}" data-wert="${wert}">
      <span class="ga-sym">${sym}</span><b>${titel}</b>${unter ? `<small>${unter}</small>` : ""}</button>`;

  const SCHRITTE = [
    { titel: t("Wo wächst deine Pflanze?", "Where does your plant grow?"), html: () => `<div class="ga-raster">
        ${knopf("ort", "indoor", t("Drinnen", "Indoors"), t("Growzelt oder Schrank", "Grow tent or cabinet"), "🏠")}
        ${knopf("ort", "outdoor", t("Draußen", "Outdoors"), t("Garten oder Balkon", "Garden or balcony"), "🌤️")}</div>` },
    { titel: t("Was für eine Sorte?", "What kind of strain?"), html: () => `<div class="ga-raster">
        ${knopf("typ", "photo", t("Photoperiodisch", "Photoperiod"), t("Blüht erst bei 12/12", "Flowers on 12/12"), "🌗")}
        ${knopf("typ", "auto", "Autoflower", t("Blüht von selbst", "Flowers on its own"), "⚡")}</div>
        <p class="ga-hilfe">${t("Unsicher? Steht auf der Samenpackung. Meistens ist es photoperiodisch.", "Not sure? It's on the seed pack. Usually it's photoperiod.")}</p>` },
    { nur: () => p.ort !== "outdoor", titel: t("Wie groß ist dein Zelt?", "How big is your tent?"), html: () => `<div class="ga-raster ga-4">
        ${["60x60", "80x80", "100x100", "120x120"].map(z => knopf("zelt", z, z.replace("x", " × ") + " cm", "", "⬜")).join("")}
        ${knopf("zelt", "eigene", t("Andere Größe", "Other size"), "", "📐")}</div>
        <div class="eingaben" id="gaEigene"${p.zelt === "eigene" ? "" : " hidden"} style="margin-top:.8rem">
          <div><label>${t("Breite", "Width")} (cm)</label><input type="number" data-zahl="breite" value="${esc(p.breite || "")}"></div>
          <div><label>${t("Tiefe", "Depth")} (cm)</label><input type="number" data-zahl="tiefe" value="${esc(p.tiefe || "")}"></div>
          <div><label>${t("Höhe", "Height")} (cm)</label><input type="number" data-zahl="hoehe" value="${esc(p.hoehe || "")}"></div></div>` },
    { nur: () => p.ort !== "outdoor", titel: t("Wie stark ist deine Lampe?", "How strong is your light?"), html: () => `
        <div class="eingaben"><div><label for="gaWatt">${t("Echte Leistung in Watt", "Real power draw in watts")}</label>
          <input id="gaWatt" type="number" inputmode="numeric" data-zahl="watt" value="${esc(p.watt || "")}" placeholder="${GROW_PROFIL.WATT[p.zelt] || 220}"></div></div>
        <p class="ga-hilfe">${t("Steht auf der Lampe oder dem Karton, z. B. „240 W“. Nicht „entspricht 1000 W“. Weißt du es nicht, lass das Feld leer.", "It's on the light or the box, e.g. “240 W”, not “replaces 1000 W”. If you don't know, leave it empty.")}</p>` },
    { titel: t("Worin wächst sie?", "What does it grow in?"), html: () => `<div class="ga-raster ga-3">
        ${knopf("medium", "erde", t("Erde", "Soil"), "", "🟫")}${knopf("medium", "coco", "Coco", "", "🥥")}${knopf("medium", "hydro", "Hydro", "", "💧")}</div>
        ${p.medium !== "hydro" ? `<h3 class="ga-unter">${t("Wie gießt du?", "How do you water?")}</h3><div class="ga-raster">
        ${knopf("bewaesserung", "kanne", t("Gießkanne", "Watering can"), t("von Hand", "by hand"), "🚿")}${knopf("bewaesserung", "autopot", "AutoPot", t("Tank mit Ventil", "tank with valve"), "🪣")}</div>
        ${p.bewaesserung === "autopot" ? `<p class="ga-hilfe" style="color:#f1c36b">⚠️ ${t("Bei AutoPot nur mineralisch düngen, keinen Bio-Dünger.", "With AutoPot, use mineral nutrients only, no organic.")}</p>` : ""}` : ""}` },
    { titel: t("Welchen Dünger nimmst du?", "Which nutrients do you use?"), html: () => `
        <div class="eingaben"><div style="grid-column:1/-1"><label for="gaDuenger">${t("Dünger", "Nutrients")}</label>
          <select id="gaDuenger"><option value="eigene">${t("Anderer / weiß ich noch nicht", "Other / not sure yet")}</option>${typeof vorlageOptionen === "function" ? vorlageOptionen(EN ? "en" : "de") : ""}</select></div></div>
        <p class="ga-hilfe">${t("Damit zeigt dir der Dünger-Rechner jede Woche die richtige Menge für deine Kanne.", "Then the nutrient calculator shows the right amount for your can every week.")}</p>` },
    { nur: () => !EN, titel: t("Dein Gießwasser", "Your water"), html: () => `
        <div class="eingaben"><div><label for="gaPlz">${t("Postleitzahl (freiwillig)", "Postal code (optional)")}</label><input id="gaPlz" inputmode="numeric" maxlength="5" value="${esc(p.plz || "")}" placeholder="30159"></div></div>
        <p class="ga-hilfe">${t("Im Dünger-Rechner holen wir dann die Wasserwerte deines Versorgers und sagen dir, ob du CalMag brauchst. Überspringen geht auch.", "")}</p>` },
    { titel: t("Wo stehst du gerade?", "Where are you right now?"), html: () => `<div class="ga-raster">
        ${knopf("_stand", "heute", t("Ich fange heute an", "I'm starting today"), t("Keimung oder Einpflanzen", "germination or planting"), "🌱")}
        ${knopf("_stand", "laeuft", t("Mein Grow läuft schon", "My grow is already running"), t("Datum unten eintragen", "enter the date below"), "📅")}</div>
        <div class="eingaben" id="gaDaten"${p._stand === "laeuft" ? "" : " hidden"} style="margin-top:.8rem">
          <div><label for="gaStart">${t("Keimung / Start", "Germination / start")}</label><input id="gaStart" type="date" value="${esc(p.start || heute())}" max="${heute()}"></div>
          ${p.typ !== "auto" && p.ort !== "outdoor" ? `<div><label for="gaBluete">${t("Auf Blüte umgestellt am (falls schon)", "Flipped to flower on (if already)")}</label><input id="gaBluete" type="date" value="${esc(p.bluete || "")}" max="${heute()}"></div>` : ""}</div>
        <div class="eingaben" style="margin-top:.8rem">
          <div><label for="gaName">${t("Name für deinen Grow", "Name for your grow")}</label><input id="gaName" maxlength="40" value="${esc(p.name || "")}" placeholder="${t("z. B. Winter-Grow", "e.g. winter grow")}"></div>
          <div><label for="gaGenetik">${t("Sorte (freiwillig)", "Strain (optional)")}</label><input id="gaGenetik" maxlength="60" value="${esc(p.genetik || "")}"></div></div>` },
    { titel: t("Was soll dir helfen?", "What should help you?"), html: () => `
        <label class="merken ga-check"><input type="checkbox" id="gaGiess"${+p.giessAlle ? " checked" : ""}> 💧 ${t("Gieß-Erinnerung, alle", "Watering reminder, every")}
          <select id="gaGiessTage" style="width:auto;display:inline-block;margin:0 .3rem">${[1, 2, 3, 4, 5, 7].map(n => `<option value="${n}"${(+p.giessAlle || 2) === n ? " selected" : ""}>${n}</option>`).join("")}</select> ${t("Tage", "days")}</label>
        <label class="merken ga-check"><input type="checkbox" id="gaPush"${p.push ? " checked" : ""}> 📬 ${t("Jeden Morgen die Aufgaben per Push aufs Handy", "Today's tasks as a push message every morning")}</label>
        ${p.ort !== "outdoor" ? `<label class="merken ga-check"><input type="checkbox" id="gaWaechter"${p.waechter ? " checked" : ""}> 📱 ${t("Altes Handy als Zeltwächter einrichten", "Set up an old phone as tent guard")}</label>` : ""}
        <p class="ga-hilfe">${t("Alles lässt sich später im Cockpit ändern.", "You can change everything later in the cockpit.")}</p>` },
    { titel: t("Fertig! Passt das so?", "Done! Does this look right?"), html: zusammenfassung },
  ];

  function zusammenfassung() {
    const z = p.zelt === "eigene" ? `${p.breite || "?"} × ${p.tiefe || "?"} × ${p.hoehe || "?"} cm` : (p.zelt || "").replace("x", " × ") + " cm";
    const zeilen = [
      ["🏠", p.ort === "outdoor" ? t("Draußen", "Outdoors") : t("Drinnen", "Indoors") + (p.zelt ? ", " + z : "")],
      ["🌱", (p.typ === "auto" ? "Autoflower" : t("Photoperiodisch", "Photoperiod")) + (p.genetik ? " · " + esc(p.genetik) : "")],
      p.ort !== "outdoor" ? ["💡", p.watt ? p.watt + " W" : t("Lampe: Standardwert fürs Zelt", "Light: default for the tent")] : null,
      ["🪴", { erde: t("Erde", "Soil"), coco: "Coco", hydro: "Hydro" }[p.medium] + (p.bewaesserung === "autopot" ? " · AutoPot" : "")],
      ["🧪", p.duenger === "eigene" ? t("Eigener Dünger", "Own nutrients") : (p.duengerName || p.duenger)],
      p.plz ? ["💧", t("Gießwasser für PLZ ", "Water for postal code ") + esc(p.plz)] : null,
      ["📅", t("Start ", "Start ") + new Date(p.start + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "de-DE") + (p.bluete ? t(", Blüte seit ", ", flowering since ") + new Date(p.bluete + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "de-DE") : "")],
      +p.giessAlle ? ["⏰", t(`Gieß-Erinnerung alle ${p.giessAlle} Tage`, `Watering reminder every ${p.giessAlle} days`)] : null,
    ].filter(Boolean);
    return `<ul class="ga-liste">${zeilen.map(([s, x]) => `<li><span>${s}</span>${x}</li>`).join("")}</ul>
      <p class="ga-hilfe">${t("Mit „Grow starten“ legen wir an: deinen Grow im Tagebuch, den Grow-Guide mit Zeitplan, deinen Dünger-Plan und die passenden Werte in allen Rechnern. Alles bleibt nur auf diesem Gerät.", "“Start grow” sets up: your grow in the diary, the grow guide with schedule, your feeding plan and matching values in all calculators. Everything stays on this device only.")}</p>`;
  }

  function sichtbar() { return SCHRITTE.filter(s => !s.nur || s.nur()); }
  function einsammeln() {   // Eingabefelder des aktuellen Schritts übernehmen
    box.querySelectorAll("[data-zahl]").forEach(i => { const v = parseFloat(i.value); p[i.dataset.zahl] = isFinite(v) && v > 0 ? v : null; });
    const v = id => { const e = document.getElementById(id); return e ? e.value : undefined; };
    if (v("gaDuenger") !== undefined) { p.duenger = v("gaDuenger"); const o = document.getElementById("gaDuenger").selectedOptions[0]; p.duengerName = o ? o.textContent : ""; }
    if (v("gaPlz") !== undefined) p.plz = /^\d{5}$/.test(v("gaPlz").trim()) ? v("gaPlz").trim() : "";
    if (v("gaStart") !== undefined) p.start = v("gaStart") || heute();
    if (v("gaBluete") !== undefined) p.bluete = v("gaBluete") || null;
    if (v("gaName") !== undefined) p.name = v("gaName").trim();
    if (v("gaGenetik") !== undefined) p.genetik = v("gaGenetik").trim();
    if (document.getElementById("gaGiess")) p.giessAlle = document.getElementById("gaGiess").checked ? +v("gaGiessTage") : 0;
    if (document.getElementById("gaPush")) p.push = document.getElementById("gaPush").checked;
    if (document.getElementById("gaWaechter")) p.waechter = document.getElementById("gaWaechter").checked;
    if (p._stand === "heute") { p.start = heute(); p.bluete = null; }
  }

  function zeichnen() {
    const s = sichtbar(); schritt = Math.max(0, Math.min(schritt, s.length - 1));
    const akt = s[schritt], letzter = schritt === s.length - 1;
    box.innerHTML = `
      <div class="ga-fortschritt"><span style="width:${(schritt + 1) / s.length * 100}%"></span></div>
      <p class="ga-zahl">${t("Frage", "Question")} ${schritt + 1} ${t("von", "of")} ${s.length}</p>
      <h2 class="ga-titel">${akt.titel}</h2>
      <div class="ga-inhalt">${akt.html()}</div>
      <div class="ga-fuss">
        ${schritt > 0 ? `<button type="button" class="zuruecksetzen" data-ga="zurueck">← ${t("Zurück", "Back")}</button>` : "<span></span>"}
        <button type="button" class="teilen-knopf" data-ga="${letzter ? "fertig" : "weiter"}">${letzter ? "🚀 " + t("Grow starten", "Start grow") : t("Weiter", "Next") + " →"}</button></div>`;
    const d = document.getElementById("gaDuenger"); if (d) d.value = p.duenger || "eigene";
    box.querySelector(".ga-titel").focus && box.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  box.addEventListener("click", e => {
    const w = e.target.closest(".ga-wahl");
    if (w) {
      einsammeln(); p[w.dataset.feld] = w.dataset.wert;
      if (w.dataset.feld === "medium" && p.medium === "hydro") p.bewaesserung = "kanne";
      const autoWeiter = ["ort", "typ"].includes(w.dataset.feld) || (w.dataset.feld === "zelt" && p.zelt !== "eigene") || (w.dataset.feld === "_stand" && p._stand === "heute");
      if (autoWeiter) { schritt++; zeichnen(); } else zeichnen();
      return;
    }
    const k = e.target.closest("[data-ga]"); if (!k) return;
    einsammeln();
    if (k.dataset.ga === "zurueck") { schritt--; zeichnen(); }
    if (k.dataset.ga === "weiter") { schritt++; zeichnen(); }
    if (k.dataset.ga === "fertig") {
      const ziel = { ...p }; delete ziel._stand;
      GROW_PROFIL.uebertragen(ziel);
      location.href = COCKPIT + "?willkommen=1" + (p.push ? "&push=1" : "") + (p.waechter ? "&waechter=1" : "");
    }
  });
  zeichnen();
  window.ASSISTENT_TEST = { p, zeichnen, sichtbar };
})();
