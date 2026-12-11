// ============================================================
// GROW-RECHNER – Grow-Guide: Aufgaben für jeden Tag eines Grows (DE + EN)
// ============================================================
// Gemeinsamer Kern für die Website (grow-guide.js) und die tägliche Mail
// (werkzeuge/guide_versand.js). Keine Abhängigkeiten, läuft im Browser und in Node.
//
//   GROWGUIDE.tag({ tage, auto, bluete, medium, lang })
//     tage   = Tage seit dem Keimen (0 = Keimtag)
//     auto   = Autoflower (true) oder photoperiodisch (false)
//     bluete = Tag, an dem auf 12/12 umgestellt wurde (nur photo, sonst null → Plan-Annahme)
//     medium = "erde" | "coco" | "hydro"
//     vegPlan = optional: geplante Tage bis 12/12 (Standard 35)
//   → { phase, phasen (Zeitstrahl), tagText, aufgaben: [{ id, titel, text, skizze, link, einmal }] }
//
// Alle Werte sind gängige Richtwerte für Einsteiger, keine Garantie.
// ============================================================
(function (wurzel) {
  "use strict";
  const VEG_PLAN = 35;          // photo: geplante Wachstumsphase in Tagen, wenn noch nicht umgestellt
  const BLUETE_PHOTO = 63;      // photo: Blüte ca. 9 Wochen
  const AUTO_VEG = 28, AUTO_ERNTE = 77;

  function eckdaten(o) {
    if (o.auto) return { veg: AUTO_VEG, ernte: AUTO_ERNTE, geplant: false };
    const umgestellt = Number.isFinite(o.bluete) && o.bluete >= 14;
    const veg = umgestellt ? o.bluete : Math.max(o.vegPlan || VEG_PLAN, o.tage + 1);
    return { veg, ernte: veg + BLUETE_PHOTO, geplant: !umgestellt };
  }

  function phasen(o) {
    const { veg, ernte } = eckdaten(o), en = o.lang === "en";
    return [
      { k: "keimen", name: en ? "Germination" : "Keimen", von: 0, bis: 4 },
      { k: "keimling", name: en ? "Seedling" : "Keimling", von: 4, bis: 14 },
      { k: "wachstum", name: en ? "Veg" : "Wachstum", von: 14, bis: veg },
      { k: "stretch", name: en ? "Stretch" : "Stretch", von: veg, bis: veg + 21 },
      { k: "bluete", name: en ? "Flower" : "Blüte", von: veg + 21, bis: ernte - 14 },
      { k: "reife", name: en ? "Ripening" : "Reife", von: ernte - 14, bis: ernte },
      { k: "trocknen", name: en ? "Dry & cure" : "Trocknen", von: ernte, bis: ernte + 28 }
    ];
  }

  function tag(o) {
    const en = o.lang === "en", t = Math.max(0, Math.floor(o.tage || 0)), medium = o.medium || "erde";
    const { veg, ernte, geplant } = eckdaten({ ...o, tage: t });
    const ph = phasen({ ...o, tage: t });
    const phase = ph.find(p => t >= p.von && t < p.bis) || ph[ph.length - 1];
    const bt = t - veg;                 // Tage seit Blütebeginn (negativ = noch Wachstum)
    const L = en
      ? { vpd: "vpd-calculator.html", licht: "light-calculator.html", giess: "watering-calculator.html", duenger: "nutrient-calculator.html", diag: "diagnosis.html", trock: "drying-calculator.html", tagebuch: "diary.html", ernte: "harvest-calculator.html" }
      : { vpd: "vpd-rechner.html", licht: "licht-rechner.html", giess: "giess-rechner.html", duenger: "duenger-rechner.html", diag: "diagnose.html", trock: "trocknungs-rechner.html", tagebuch: "tagebuch.html", ernte: "erntezeit-rechner.html" };
    const A = [];
    const add = (id, de, enT, deText, enText, extra = {}) => A.push({ id, titel: en ? enT : de, text: en ? enText : deText, ...extra });

    // ---------- Phasen-Aufgaben (wichtigste zuerst) ----------
    if (phase.k === "keimen") {
      add("keim-pruefen", "Keimling kontrollieren", "Check germination",
        "Ist die Keimwurzel 0,5 bis 1 cm lang? Dann mit der Wurzel nach unten etwa 1 cm tief in leicht feuchte Erde setzen. Nicht mit den Fingern an die Wurzel fassen.",
        "Is the taproot 0.5 to 1 cm long? Then plant it root down about 1 cm deep in lightly moist soil. Don't touch the root with your fingers.", { skizze: "keimen" });
    }
    if (phase.k === "keimling") {
      add("keimling-licht", "Lichtabstand prüfen", "Check light distance",
        "Wird der Keimling lang und dünn, bekommt er zu wenig Licht. Lampe tiefer hängen oder heller dimmen, etwa 200 bis 300 µmol/m²/s.",
        "If the seedling gets long and thin, it lacks light. Lower the lamp or dim it up, about 200 to 300 µmol/m²/s.", { link: L.licht, skizze: "keimling" });
      add("keimling-giessen", "Sparsam gießen", "Water sparingly",
        "Nur einen kleinen Kreis um den Stängel gießen. Zu viel Wasser ist in dieser Phase der häufigste Fehler.",
        "Only water a small circle around the stem. Overwatering is the most common mistake at this stage.");
    }
    if (phase.k === "wachstum") {
      if (t >= 14 && t <= 21) add("erste-duengung", "Erste Düngung?", "First feeding?",
        "Hat die Pflanze 4 bis 5 Blattpaare und die Erde ist nicht vorgedüngt? Dann mit schwacher Dosis anfangen, etwa 50 % vom Schema.",
        "Does the plant have 4 to 5 leaf pairs and the soil isn't pre-fertilized? Then start with a weak dose, about 50 % of the chart.", { link: L.duenger });
      if (!o.auto && t >= 21 && t <= Math.min(35, veg - 7)) add("toppen", "Zeit zum Toppen?", "Time to top?",
        "Zähl die Blattpaare (Knoten). Ab 5 bis 6 Knoten kannst du die Spitze über dem 4. oder 5. Knoten abschneiden. Daraus wachsen zwei Haupttriebe. Danach eine Woche Erholung, nicht gleichzeitig umtopfen.",
        "Count the nodes. From 5 to 6 nodes you can cut the tip above the 4th or 5th node. Two main colas grow from there. Give it a week to recover, don't repot at the same time.", { skizze: "toppen", einmal: true });
      if (o.auto && t >= 18 && t <= 28) add("lst-auto", "Sanft herunterbinden", "Gentle low-stress training",
        "Bei Autoflowern lieber nicht toppen. Den Haupttrieb vorsichtig zur Seite biegen und am Topfrand festbinden, damit die Seitentriebe Licht bekommen.",
        "Better not to top autoflowers. Gently bend the main stem to the side and tie it to the pot rim so the side shoots get light.", { skizze: "lst", einmal: true });
      if (t >= 24 && t % 3 === 0) add("lst-nach", "Triebe nachjustieren", "Adjust the training",
        "Neue Spitzen wieder nach außen binden, damit alle etwa gleich hoch sind. So verteilt sich das Licht gleichmäßig.",
        "Tie new tips outward again so they are all about the same height. That spreads the light evenly.", { skizze: "lst" });
      if (!o.auto && geplant && t >= 28) add("umstellen", "Bald auf 12/12 umstellen?", "Switch to 12/12 soon?",
        "In der Blüte streckt sich die Pflanze oft auf das Doppelte. Hat sie etwa die halbe Höhe, die im Zelt Platz hat, ist es Zeit. Vorher Training abschließen und das Zelt lichtdicht machen. Danach hier im Guide den Blütestart eintragen.",
        "In flower, plants often double in height. Once it's about half the height your tent allows, it's time. Finish training first and make the tent light-proof. Then enter the flower start here in the guide.", { link: L.ernte });
    }
    if (!o.auto && !geplant && veg - t >= 1 && veg - t <= 3) add("umstellen-bald", `In ${veg - t} ${veg - t === 1 ? "Tag" : "Tagen"} auf 12/12`, `Switch to 12/12 in ${veg - t} ${veg - t === 1 ? "day" : "days"}`,
      "Laut Plan steht bald die Umstellung an. Training jetzt abschließen, ein letztes Mal entlauben und das Zelt auf Lichtlecks prüfen.",
      "According to the plan the switch is coming up. Finish training now, defoliate one last time and check the tent for light leaks.");
    if (phase.k === "stretch") {
      add("stretch-lampe", "Lampenabstand im Blick", "Watch the light distance",
        "Die Pflanze schießt jetzt in die Höhe. Kommen die Spitzen der Lampe zu nah, Lampe höher hängen, sonst bleichen sie aus.",
        "The plant shoots up now. If the tips get too close to the lamp, raise it, or they will bleach.", { link: L.licht });
      if (bt <= 3 && !o.auto) add("lichtlecks", "Auf Lichtlecks prüfen", "Check for light leaks",
        "Die 12 Stunden Dunkelheit müssen wirklich dunkel sein. Im dunklen Raum das Zelt von außen nach Lichtpunkten absuchen.",
        "The 12 hours of darkness must be truly dark. Check the tent from outside for light spots in a dark room.");
      if (bt <= 7) add("bluete-duenger", "Auf Blütedünger umstellen", "Switch to bloom nutrients",
        "Langsam vom Wachstums- auf den Blütedünger wechseln, so wie es dein Schema vorgibt.",
        "Gradually switch from veg to bloom nutrients, as your feeding chart says.", { link: L.duenger });
      if (bt >= 19) add("entlauben", "Entlauben (Lollipopping)", "Defoliate (lollipopping)",
        "Untere Triebe, die kaum Licht bekommen, und große Blätter, die Blüten verdecken, entfernen. Nie mehr als etwa 20 % der Blätter auf einmal.",
        "Remove lower shoots that get little light and big fan leaves covering buds. Never more than about 20 % of the leaves at once.", { skizze: "entlauben", einmal: true });
    }
    if (phase.k === "bluete") {
      if (t % 3 === 0) add("schimmel", "Schimmel-Check", "Mold check",
        "Dichte Blüten vorsichtig von innen ansehen. Graue, weiche oder braune Stellen sofort großzügig wegschneiden. Luftfeuchte nachts nicht über 55 %.",
        "Look inside dense buds carefully. Cut away grey, soft or brown spots generously right away. Night humidity no higher than 55 %.", { link: L.vpd });
      if (t % 3 === 1) add("bluete-klima", "Klima für die Blüte", "Climate for flower",
        "Luftfeuchte 45 bis 50 %, VPD etwa 1,2 bis 1,5 kPa. Ein Ventilator zwischen den Pflanzen hält die Luft in Bewegung.",
        "Humidity 45 to 50 %, VPD about 1.2 to 1.5 kPa. A fan between the plants keeps the air moving.", { link: L.vpd });
      if (t % 3 === 2) add("blaetter", "Blätter ansehen", "Look at the leaves",
        "Etwas Vergilben der unteren, alten Blätter ist jetzt normal. Werden junge Blätter oben gelb oder fleckig, lieber genauer hinschauen.",
        "Some yellowing of old lower leaves is normal now. If young leaves at the top turn yellow or spotty, take a closer look.", { link: L.diag });
    }
    if (phase.k === "reife") {
      if (t % 2 === 0) add("trichome", "Trichome prüfen", "Check trichomes",
        "Mit Lupe oder Handykamera mit Zoom auf die Blüten schauen. Klar = noch warten. Überwiegend milchig mit ersten bernsteinfarbenen = Erntezeit.",
        "Look at the buds with a loupe or phone zoom. Clear = wait. Mostly milky with some amber = harvest time.", { skizze: "trichome" });
      add("spuelen", "Spülen?", "Flush?",
        "Viele Grower geben in den letzten 1 bis 2 Wochen nur noch Wasser mit eingestelltem pH. Halte dich an dein Düngeschema.",
        "Many growers give only pH-adjusted water in the last 1 to 2 weeks. Follow your feeding chart.", { link: L.duenger, einmal: true });
      if (t >= ernte - 5) add("trockenplatz", "Trockenplatz vorbereiten", "Prepare a drying space",
        "Dunkel, 15 bis 20 °C und 55 bis 62 % Luftfeuchte. Netz oder Bügel bereitlegen.",
        "Dark, 15 to 20 °C (60–68 °F) and 55 to 62 % humidity. Get a net or hangers ready.", { link: L.trock, einmal: true });
    }
    if (phase.k === "trocknen") {
      const nt = t - ernte;
      if (nt <= 14) add("trocknen", "Langsam trocknen", "Dry slowly",
        "Die Stiele sollen knacken statt sich zu biegen, dann ist es Zeit für die Gläser. Meist nach 7 bis 14 Tagen.",
        "Stems should snap instead of bend, then it's jar time. Usually after 7 to 14 days.", { link: L.trock });
      else add("fermentieren", "Gläser lüften", "Burp the jars",
        "In den ersten Wochen die Gläser täglich ein paar Minuten öffnen. Riecht es nach Heu oder ist es feucht, länger lüften.",
        "During the first weeks open the jars for a few minutes daily. If it smells like hay or feels moist, air longer.");
    }

    // ---------- Jeden Tag ----------
    if (phase.k !== "keimen" && phase.k !== "trocknen") {
      add("klima", "Klima ablesen", "Read the climate",
        "Temperatur und Luftfeuchte notieren, am besten mit Min/Max vom Hygrometer.",
        "Note temperature and humidity, ideally min/max from the hygrometer.", { link: L.vpd, taeglich: true });
      add("giessen", medium === "erde" ? "Topf anheben" : medium === "coco" ? "Coco feucht halten" : "Tank prüfen",
        medium === "erde" ? "Lift the pot" : medium === "coco" ? "Keep coco moist" : "Check the reservoir",
        medium === "erde" ? "Ist der Topf deutlich leichter als nach dem Gießen? Dann gießen, bis unten etwas herausläuft. Sonst noch warten."
          : medium === "coco" ? "Coco nie austrocknen lassen. Lieber öfter und kleinere Mengen mit Dünger gießen, mit etwas Ablauf."
          : "Wasserstand, pH und EC im Tank prüfen, Wassertemperatur möglichst unter 22 °C.",
        medium === "erde" ? "Is the pot much lighter than after watering? Then water until a little runs off. Otherwise wait."
          : medium === "coco" ? "Never let coco dry out. Water more often in smaller amounts with nutrients, with some runoff."
          : "Check water level, pH and EC in the reservoir, water temperature ideally below 22 °C.", { link: L.giess, taeglich: true });
    }
    if (t > 0 && t % 7 === 0 && phase.k !== "trocknen") add("wochencheck", "Wochen-Check", "Weekly check",
      "pH und EC messen, Blattunterseiten auf Schädlinge prüfen und ein Foto im gleichen Winkel wie letzte Woche machen.",
      "Measure pH and EC, check leaf undersides for pests and take a photo from the same angle as last week.", { link: L.tagebuch });

    const woche = Math.floor(t / 7) + 1;
    const tagText = en ? `Day ${t} · week ${woche} · ${phase.name}` : `Tag ${t} · Woche ${woche} · ${phase.name}`;
    const rest = ernte - t;
    const ernteText = rest > 0 ? (en ? `harvest in approx. ${rest} days` : `Ernte in ca. ${rest} Tagen`) : (en ? "harvest reached" : "Ernte erreicht");
    return { phase, phasen: ph, tage: t, woche, tagText, ernteText, veg, ernte, aufgaben: A };
  }

  // Einfache Skizzen (keine Fotos), passen in Website und Mail
  const SKIZZEN = {
    toppen: `<svg viewBox="0 0 120 90" width="120" height="90" xmlns="http://www.w3.org/2000/svg"><path d="M60 86V14" stroke="#2f5e3b" stroke-width="3"/><g fill="#5f9e6e"><ellipse cx="44" cy="74" rx="13" ry="5"/><ellipse cx="76" cy="74" rx="13" ry="5"/><ellipse cx="45" cy="58" rx="12" ry="5"/><ellipse cx="75" cy="58" rx="12" ry="5"/><ellipse cx="46" cy="42" rx="11" ry="4.5"/><ellipse cx="74" cy="42" rx="11" ry="4.5"/><ellipse cx="48" cy="28" rx="9" ry="4"/><ellipse cx="72" cy="28" rx="9" ry="4"/></g><path d="M50 34h20" stroke="#b4542d" stroke-width="3" stroke-dasharray="4 3"/><text x="74" y="22" font-size="10" fill="#b4542d" font-family="sans-serif">✂ hier</text></svg>`,
    lst: `<svg viewBox="0 0 120 90" width="120" height="90" xmlns="http://www.w3.org/2000/svg"><path d="M30 84h60l-6-22H36z" fill="#c9a26b"/><path d="M60 64C60 50 70 40 92 38" stroke="#2f5e3b" stroke-width="3" fill="none"/><path d="M84 62l8-24" stroke="#b4542d" stroke-width="1.5" stroke-dasharray="3 2"/><g fill="#5f9e6e"><ellipse cx="68" cy="46" rx="6" ry="9"/><ellipse cx="78" cy="42" rx="6" ry="9"/><ellipse cx="92" cy="34" rx="7" ry="6"/></g></svg>`,
    entlauben: `<svg viewBox="0 0 120 90" width="120" height="90" xmlns="http://www.w3.org/2000/svg"><path d="M60 86V10" stroke="#2f5e3b" stroke-width="3"/><g fill="#5f9e6e"><ellipse cx="45" cy="20" rx="12" ry="5"/><ellipse cx="75" cy="20" rx="12" ry="5"/><ellipse cx="44" cy="36" rx="13" ry="5"/><ellipse cx="76" cy="36" rx="13" ry="5"/></g><g fill="#5f9e6e" opacity=".35"><ellipse cx="44" cy="58" rx="13" ry="5"/><ellipse cx="76" cy="58" rx="13" ry="5"/><ellipse cx="45" cy="74" rx="12" ry="5"/><ellipse cx="75" cy="74" rx="12" ry="5"/></g><path d="M30 50l60 32M90 50L30 82" stroke="#b4542d" stroke-width="2.5"/></svg>`,
    trichome: `<svg viewBox="0 0 120 90" width="120" height="90" xmlns="http://www.w3.org/2000/svg"><g stroke="#8a8f80" stroke-width="3"><path d="M25 80V40M60 80V40M95 80V40"/></g><circle cx="25" cy="34" r="10" fill="#eef6f8" stroke="#8a8f80"/><circle cx="60" cy="34" r="10" fill="#f4efe4" stroke="#8a8f80"/><circle cx="95" cy="34" r="10" fill="#d99a3a" stroke="#8a8f80"/><g font-size="9" font-family="sans-serif" fill="#1e2620" text-anchor="middle"><text x="25" y="14">klar</text><text x="60" y="14">milchig</text><text x="95" y="14">bernstein</text></g></svg>`,
    keimen: `<svg viewBox="0 0 120 90" width="120" height="90" xmlns="http://www.w3.org/2000/svg"><path d="M10 50h100v36H10z" fill="#8a6a4a"/><ellipse cx="60" cy="40" rx="9" ry="6" fill="#c9a26b"/><path d="M60 46v24" stroke="#f4efe4" stroke-width="2.5"/><text x="74" y="70" font-size="9" fill="#f4efe4" font-family="sans-serif">Wurzel ↓</text></svg>`,
    keimling: `<svg viewBox="0 0 120 90" width="120" height="90" xmlns="http://www.w3.org/2000/svg"><rect x="30" y="6" width="60" height="8" rx="3" fill="#1e2620"/><path d="M40 14l-10 30M80 14l10 30" stroke="#f1c36b" stroke-width="2" opacity=".6"/><path d="M60 86V56" stroke="#2f5e3b" stroke-width="3"/><ellipse cx="51" cy="54" rx="9" ry="4" fill="#5f9e6e"/><ellipse cx="69" cy="54" rx="9" ry="4" fill="#5f9e6e"/><path d="M20 86h80" stroke="#8a6a4a" stroke-width="6"/></svg>`
  };
  const SKIZZEN_EN = { trichome: SKIZZEN.trichome.replace(">klar<", ">clear<").replace(">milchig<", ">milky<").replace(">bernstein<", ">amber<"), toppen: SKIZZEN.toppen.replace("✂ hier", "✂ here"), keimen: SKIZZEN.keimen.replace("Wurzel ↓", "root ↓") };
  const skizze = (k, lang) => (lang === "en" && SKIZZEN_EN[k]) || SKIZZEN[k] || "";

  const GROWGUIDE = { tag, phasen, eckdaten, skizze };
  if (typeof module !== "undefined" && module.exports) module.exports = GROWGUIDE;
  wurzel.GROWGUIDE = GROWGUIDE;
})(typeof window !== "undefined" ? window : this);
