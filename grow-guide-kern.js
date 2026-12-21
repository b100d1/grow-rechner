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
//   GROWGUIDE.trocknung({ start, glas, heute, lang }): Aufgaben nach der Ernte (Trocknen, Fermentieren)
//     outdoor = draußen (true): Blüte photoperiodischer Pflanzen nach dem Kalender (Mitte DE: Ende Juli),
//               eigene Aufgaben (Abhärten, Rausstellen, Wetter, Raupen, Regen, Frost)
//     startDatum = Keimdatum als "JJJJ-MM-TT" (für outdoor nötig)
//   → { phase, phasen (Zeitstrahl), tagText, aufgaben: [{ id, titel, text, skizze, link, einmal }] }
//
// Alle Werte sind gängige Richtwerte für Einsteiger, keine Garantie.
// ============================================================
(function (wurzel) {
  "use strict";
  const VEG_PLAN = 35;          // photo: geplante Wachstumsphase in Tagen, wenn noch nicht umgestellt
  const BLUETE_PHOTO = 63;      // photo: Blüte ca. 9 Wochen
  const AUTO_VEG = 28, AUTO_ERNTE = 77;
  // Outdoor (Mitte Deutschland, wie im Outdoor-Kalender): rausstellen ab 15.5., Blüte ab ca. 31.7., erster Frost ca. 20.10.
  const RAUS = [4, 15], BLUETE_OUT = [6, 31], FROST = [9, 20];

  const datum = s => { const d = new Date(String(s).slice(0, 10) + "T12:00:00"); return isNaN(d) ? null : d; };
  const plusTage = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const tageBis = (a, b) => Math.round((b - a) / 86400000);
  const imJahr = (d, md) => new Date(d.getFullYear(), md[0], md[1], 12);

  function eckdaten(o) {
    if (o.auto) return { veg: AUTO_VEG, ernte: AUTO_ERNTE, geplant: false };
    if (o.outdoor) {
      const s = datum(o.startDatum);
      const veg = s ? Math.max(21, tageBis(s, imJahr(s, BLUETE_OUT))) : 90;   // zu spät gekeimt: blüht nach ca. 3 Wochen
      return { veg, ernte: veg + BLUETE_PHOTO, geplant: false };
    }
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
    const out = !!o.outdoor, s0 = datum(o.startDatum);
    const heuteD = s0 ? plusTage(s0, t) : null;
    // Rausstellen: nach den Eisheiligen, aber frühestens 2 Wochen nach dem Keimen
    const raus = s0 ? new Date(Math.max(imJahr(s0, RAUS), plusTage(s0, 14))) : null, frost = s0 ? imJahr(s0, FROST) : null;
    const bisRaus = out && heuteD ? tageBis(heuteD, raus) : -999;   // > 0: noch drinnen
    const monat = heuteD ? heuteD.getMonth() : -1;
    const winter = out && heuteD && (heuteD > frost || monat < 3);   // Ende Oktober bis März: keine Outdoor-Saison
    const drinnen = !out || bisRaus > 0 || winter;
    const L = en
      ? { vpd: "vpd-calculator.html", licht: "light-calculator.html", giess: "watering-calculator.html", duenger: "nutrient-calculator.html", diag: "diagnosis.html", trock: "drying-calculator.html", tagebuch: "diary.html", ernte: "harvest-calculator.html", outdoor: "harvest-calculator.html" }
      : { vpd: "vpd-rechner.html", licht: "licht-rechner.html", giess: "giess-rechner.html", duenger: "duenger-rechner.html", diag: "diagnose.html", trock: "trocknungs-rechner.html", tagebuch: "tagebuch.html", ernte: "erntezeit-rechner.html", outdoor: "outdoor-kalender.html" };
    const A = [];
    const add = (id, de, enT, deText, enText, extra = {}) => A.push({ id, titel: en ? enT : de, text: en ? enText : deText, ...extra });

    // ---------- Phasen-Aufgaben (wichtigste zuerst) ----------
    if (winter && phase.k !== "trocknen") add("winter", "Draußen ist gerade keine Saison", "It's not outdoor season right now",
      "Von Ende Oktober bis März ist es draußen zu kalt und zu dunkel. Die Angaben hier sind nur grob. Für einen Grow im Winter stell im Guide unter ⚙️ Einstellungen auf Indoor um.",
      "From late October to March it's too cold and dark outside. The details here are only rough. For a winter grow, switch to indoor under ⚙️ Settings.", { link: L.outdoor });
    if (out && s0 && plusTage(s0, ernte) > frost && t <= 21) add("zu-spaet", "Achtung: Ernte nach dem ersten Frost", "Heads-up: harvest after the first frost",
      o.auto ? "So spät im Jahr wird es knapp. Ein geschützter, sonniger Platz hilft, notfalls die Pflanze bei Frost reinholen."
        : "Bei diesem Startdatum fällt die Ernte voraussichtlich in den Frost. Eine Autoflower oder eine Sorte mit kurzer Blüte wäre sicherer.",
      o.auto ? "This late in the year it gets tight. A sheltered, sunny spot helps; bring the plant in if frost comes."
        : "With this start date the harvest will probably run into frost. An autoflower or a strain with a short flowering time would be safer.", { link: L.outdoor, einmal: true });
    if (phase.k === "keimen") {
      add("keim-pruefen", "Keimling kontrollieren", "Check germination",
        "Ist die Keimwurzel 0,5 bis 1 cm lang? Dann mit der Wurzel nach unten etwa 1 cm tief in leicht feuchte Erde setzen. Nicht mit den Fingern an die Wurzel fassen.",
        "Is the taproot 0.5 to 1 cm long? Then plant it root down about 1 cm deep in lightly moist soil. Don't touch the root with your fingers.", { skizze: "keimen" });
    }
    if (phase.k === "keimling" && out) {
      if (drinnen) add("keimling-fenster", "Hell vorziehen", "Start it somewhere bright",
        "Bis zum Rausstellen drinnen an das hellste Fenster stellen, am besten nach Süden. Wird der Keimling lang und dünn, fehlt Licht: dann eine kleine Pflanzenlampe dazu.",
        "Until it goes outside, keep it at your brightest window, ideally facing south. If the seedling gets long and thin it lacks light: add a small grow light.", { skizze: "keimling" });
      else add("keimling-schutz", "Keimling schützen", "Protect the seedling",
        "Junge Pflanzen draußen sind Leckerbissen für Schnecken und Vögel. Ein Schneckenkragen oder eine umgedrehte, oben offene Plastikflasche hilft.",
        "Young plants outside are a treat for slugs and birds. A slug collar or an upside-down plastic bottle with the top cut off helps.");
    }
    if (phase.k === "keimling") {
      if (!out) add("keimling-licht", "Lichtabstand prüfen", "Check light distance",
        "Wird der Keimling lang und dünn, bekommt er zu wenig Licht. Lampe tiefer hängen oder heller dimmen, etwa 200 bis 300 µmol/m²/s.",
        "If the seedling gets long and thin, it lacks light. Lower the lamp or dim it up, about 200 to 300 µmol/m²/s.", { link: L.licht, skizze: "keimling" });
      add("keimling-giessen", "Sparsam gießen", "Water sparingly",
        "Nur einen kleinen Kreis um den Stängel gießen. Zu viel Wasser ist in dieser Phase der häufigste Fehler.",
        "Only water a small circle around the stem. Overwatering is the most common mistake at this stage.");
    }
    if (out && !winter && bisRaus >= 1 && bisRaus <= 7 && t >= 7) add("abhaerten", "Abhärten", "Harden off",
      `In ${bisRaus} ${bisRaus === 1 ? "Tag" : "Tagen"} geht es raus. Stell die Pflanze tagsüber schon ein paar Stunden nach draußen, erst in den Schatten, dann jeden Tag länger in die Sonne. Nachts wieder rein.`,
      `In ${bisRaus} ${bisRaus === 1 ? "day" : "days"} it goes outside. Put the plant outside for a few hours during the day, first in the shade, then a bit longer in the sun each day. Bring it back in at night.`);
    if (out && !winter && bisRaus <= 0 && bisRaus > -3 && phase.k !== "keimen") add("rausstellen", "Raus in den Garten", "Move it outside",
      "Jetzt ist es nachts frostfrei. Sonniger Platz mit mindestens 6 bis 8 Stunden direkter Sonne, windgeschützt. Im Kübel mindestens 20 Liter, besser 40.",
      "Nights are frost-free now. A sunny spot with at least 6 to 8 hours of direct sun, sheltered from wind. In a container at least 20 liters, better 40.", { link: L.outdoor, einmal: true });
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
      if (out && !o.auto && veg - t >= 1 && veg - t <= 10) add("bluete-kommt", "Die Blüte beginnt bald von selbst", "Flowering starts on its own soon",
        "Die Nächte werden länger, Ende Juli stellt die Pflanze von selbst auf Blüte um. Training jetzt abschließen und einen Stab oder ein Rankgitter vorbereiten.",
        "Nights are getting longer, around late July the plant switches to flowering by itself. Finish training now and get a stake or trellis ready.", { einmal: true });
      if (!o.auto && !out && geplant && t >= 28) add("umstellen", "Bald auf 12/12 umstellen?", "Switch to 12/12 soon?",
        "In der Blüte streckt sich die Pflanze oft auf das Doppelte. Hat sie etwa die halbe Höhe, die im Zelt Platz hat, ist es Zeit. Vorher Training abschließen und das Zelt lichtdicht machen. Danach hier im Guide den Blütestart eintragen.",
        "In flower, plants often double in height. Once it's about half the height your tent allows, it's time. Finish training first and make the tent light-proof. Then enter the flower start here in the guide.", { link: L.ernte });
    }
    if (!o.auto && !out && !geplant && veg - t >= 1 && veg - t <= 3) add("umstellen-bald", `In ${veg - t} ${veg - t === 1 ? "Tag" : "Tagen"} auf 12/12`, `Switch to 12/12 in ${veg - t} ${veg - t === 1 ? "day" : "days"}`,
      "Laut Plan steht bald die Umstellung an. Training jetzt abschließen, ein letztes Mal entlauben und das Zelt auf Lichtlecks prüfen.",
      "According to the plan the switch is coming up. Finish training now, defoliate one last time and check the tent for light leaks.");
    if (phase.k === "stretch" && out) {
      add("stuetzen", "Stützen anbringen", "Add support",
        "Die Pflanze legt jetzt kräftig zu und die Blüten werden schwer. Mit Stäben oder einem Netz stützen, bevor Wind oder Regen Triebe abknicken.",
        "The plant grows a lot now and the buds get heavy. Support it with stakes or a net before wind or rain snaps branches.", { einmal: true });
      if (bt <= 5 && !o.auto) add("nachtlicht", "Kein Licht in der Nacht", "No light at night",
        "Straßenlaterne, Bewegungsmelder oder Gartenlampe? Licht in der Nacht kann die Blüte stören. Steht der Kübel so, dass nachts kein Licht drauf fällt?",
        "Street light, motion sensor or garden lamp? Light at night can disturb flowering. Make sure no light hits the plant at night.", { einmal: true });
    }
    if (phase.k === "stretch") {
      if (!out) add("stretch-lampe", "Lampenabstand im Blick", "Watch the light distance",
        "Die Pflanze schießt jetzt in die Höhe. Kommen die Spitzen der Lampe zu nah, Lampe höher hängen, sonst bleichen sie aus.",
        "The plant shoots up now. If the tips get too close to the lamp, raise it, or they will bleach.", { link: L.licht });
      if (bt <= 3 && !o.auto && !out) add("lichtlecks", "Auf Lichtlecks prüfen", "Check for light leaks",
        "Die 12 Stunden Dunkelheit müssen wirklich dunkel sein. Im dunklen Raum das Zelt von außen nach Lichtpunkten absuchen.",
        "The 12 hours of darkness must be truly dark. Check the tent from outside for light spots in a dark room.");
      if (bt <= 7) add("bluete-duenger", "Auf Blütedünger umstellen", "Switch to bloom nutrients",
        "Langsam vom Wachstums- auf den Blütedünger wechseln, so wie es dein Schema vorgibt.",
        "Gradually switch from veg to bloom nutrients, as your feeding chart says.", { link: L.duenger });
      if (bt >= 19) add("entlauben", "Entlauben (Lollipopping)", "Defoliate (lollipopping)",
        "Untere Triebe, die kaum Licht bekommen, und große Blätter, die Blüten verdecken, entfernen. Nie mehr als etwa 20 % der Blätter auf einmal.",
        "Remove lower shoots that get little light and big fan leaves covering buds. Never more than about 20 % of the leaves at once.", { skizze: "entlauben", einmal: true });
    }
    if (phase.k === "bluete" && out) {
      if (t % 2 === 0) add("schimmel-out", "Schimmel-Check nach Regen", "Mold check after rain",
        "Nach Regen oder Tau die Blüten vorsichtig ausschütteln und von innen ansehen. Graue, weiche oder braune Stellen sofort großzügig wegschneiden.",
        "After rain or dew, gently shake the buds and look inside. Cut away grey, soft or brown spots generously right away.", { link: L.diag });
      if (t % 2 === 1) add("raupen", "Raupen suchen", "Look for caterpillars",
        "Kleine schwarze Krümel auf den Blättern sind Raupenkot. Raupen fressen sich in die Blüten und bringen Schimmel mit. Absammeln oder mit Bacillus thuringiensis (Bio-Mittel) behandeln.",
        "Small black crumbs on the leaves are caterpillar droppings. Caterpillars eat into buds and bring mold. Pick them off or treat with Bacillus thuringiensis (organic).", { link: L.diag });
      if (monat >= 8) add("regenschutz", "Regenschutz bereit?", "Rain cover ready?",
        "Im September regnet es oft tagelang. Ein Dach aus Folie über der Pflanze (seitlich offen, damit Luft durchkommt) schützt die Blüten vor Schimmel.",
        "September often brings days of rain. A plastic roof over the plant (open at the sides so air flows) protects the buds from mold.", { einmal: true });
    }
    if (phase.k === "bluete") {
      if (t % 3 === 0 && !out) add("schimmel", "Schimmel-Check", "Mold check",
        "Dichte Blüten vorsichtig von innen ansehen. Graue, weiche oder braune Stellen sofort großzügig wegschneiden. Luftfeuchte nachts nicht über 55 %.",
        "Look inside dense buds carefully. Cut away grey, soft or brown spots generously right away. Night humidity no higher than 55 %.", { link: L.vpd });
      if (t % 3 === 1 && !out) add("bluete-klima", "Klima für die Blüte", "Climate for flower",
        "Luftfeuchte 45 bis 50 %, VPD etwa 1,2 bis 1,5 kPa. Ein Ventilator zwischen den Pflanzen hält die Luft in Bewegung.",
        "Humidity 45 to 50 %, VPD about 1.2 to 1.5 kPa. A fan between the plants keeps the air moving.", { link: L.vpd });
      if (t % 3 === 2) add("blaetter", "Blätter ansehen", "Look at the leaves",
        "Etwas Vergilben der unteren, alten Blätter ist jetzt normal. Werden junge Blätter oben gelb oder fleckig, lieber genauer hinschauen.",
        "Some yellowing of old lower leaves is normal now. If young leaves at the top turn yellow or spotty, take a closer look.", { link: L.diag });
    }
    if (out && heuteD && (phase.k === "reife" || phase.k === "bluete") && tageBis(heuteD, frost) <= 14 && tageBis(heuteD, frost) >= -30) add("frost", "Frost im Blick", "Watch for frost",
      "Die ersten Nachtfröste können kommen. Wird Frost gemeldet und die Trichome sind überwiegend milchig, lieber vorher ernten.",
      "The first night frosts may come. If frost is forecast and the trichomes are mostly milky, harvest before it.");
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
      if (out && !drinnen) add("wetter", "Wetter checken", "Check the weather",
        "Hitze über 30 °C: früh morgens oder abends gießen. Sturm oder Starkregen gemeldet: Triebe anbinden. Nachtfrost: Pflanze abdecken oder reinholen.",
        "Heat above 30 °C (86 °F): water early morning or evening. Storm or heavy rain forecast: tie the branches. Night frost: cover the plant or bring it in.", { link: L.outdoor, taeglich: true });
      else add("klima", "Klima ablesen", "Read the climate",
        "Temperatur und Luftfeuchte notieren, am besten mit Min/Max vom Hygrometer.",
        "Note temperature and humidity, ideally min/max from the hygrometer.", { link: L.vpd, taeglich: true });
      add("giessen", medium === "erde" ? "Topf anheben" : medium === "coco" ? "Coco feucht halten" : "Tank prüfen",
        medium === "erde" ? "Lift the pot" : medium === "coco" ? "Keep coco moist" : "Check the reservoir",
        medium === "erde" ? (out && !drinnen ? "Finger 2 bis 3 cm tief in die Erde stecken. Ist sie dort trocken, kräftig gießen. Im Kübel an heißen Tagen oft täglich, im Beet seltener." : "Ist der Topf deutlich leichter als nach dem Gießen? Dann gießen, bis unten etwas herausläuft. Sonst noch warten.")
          : medium === "coco" ? "Coco nie austrocknen lassen. Lieber öfter und kleinere Mengen mit Dünger gießen, mit etwas Ablauf."
          : "Wasserstand, pH und EC im Tank prüfen, Wassertemperatur möglichst unter 22 °C.",
        medium === "erde" ? (out && !drinnen ? "Push a finger 2 to 3 cm into the soil. If it's dry there, water thoroughly. In containers often daily on hot days, in the ground less often." : "Is the pot much lighter than after watering? Then water until a little runs off. Otherwise wait.")
          : medium === "coco" ? "Never let coco dry out. Water more often in smaller amounts with nutrients, with some runoff."
          : "Check water level, pH and EC in the reservoir, water temperature ideally below 22 °C.", { link: L.giess, taeglich: true });
    }
    if (t > 0 && t % 7 === 0 && phase.k !== "trocknen") add("wochencheck", "Wochen-Check", "Weekly check",
      out && !drinnen ? "Blattunterseiten auf Blattläuse und Spinnmilben prüfen, nach Schnecken und Raupen schauen und ein Foto im gleichen Winkel wie letzte Woche machen."
        : "pH und EC messen, Blattunterseiten auf Schädlinge prüfen und ein Foto im gleichen Winkel wie letzte Woche machen.",
      out && !drinnen ? "Check leaf undersides for aphids and spider mites, look for slugs and caterpillars and take a photo from the same angle as last week."
        : "Measure pH and EC, check leaf undersides for pests and take a photo from the same angle as last week.", { link: L.tagebuch });

    const woche = Math.floor(t / 7) + 1;
    const tagText = en ? `Day ${t + 1} · week ${woche} · ${phase.name}` : `Tag ${t + 1} · Woche ${woche} · ${phase.name}`;
    const rest = ernte - t;
    let ernteText = rest > 0 ? (en ? `harvest in approx. ${rest} days` : `Ernte in ca. ${rest} Tagen`) : (en ? "harvest reached" : "Ernte erreicht");
    if (s0 && rest > 0) ernteText += " (" + plusTage(s0, ernte).toLocaleDateString(en ? "en-GB" : "de-DE", { day: "numeric", month: "short" }) + ")";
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

  // ---------- Nach der Ernte: Trocknen und Fermentieren ----------
  //   GROWGUIDE.trocknung({ start, glas, heute, lang })
  //     start = Tag des Aufhängens, glas = Tag, an dem die Blüten ins Glas kamen (oder null), heute = "JJJJ-MM-TT"
  //     → { titel, tagText, unter, schritt (0–3), aufgaben, fertig }
  function trocknung(o) {
    const en = o.lang === "en", heute = o.heute, liste = [];
    const tz = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);
    const L = en ? "drying-calculator.html" : "trocknungs-rechner.html", TB = en ? "diary.html" : "tagebuch.html";
    const add = (id, de, enT, tde, ten, x) => liste.push({ id, titel: en ? enT : de, text: en ? ten : tde, ...(x || {}) });
    if (!o.glas) {
      const n = Math.max(0, tz(o.start, heute));
      if (n <= 1) add("aufhaengen", "Zweige aufhängen", "Hang the branches",
        "Große Blätter ab, Zweige kopfüber an eine Schnur oder auf ein Netz. Dunkel, 15 bis 20 °C, 55 bis 62 % Luftfeuchte. Ein leichter Luftzug im Raum, aber nicht direkt auf die Blüten.",
        "Remove big fan leaves, hang branches upside down on a line or lay them on a net. Dark, 15 to 20 °C (60–68 °F), 55 to 62 % humidity. Gentle air movement in the room, not blowing on the buds.", { link: L, einmal: true });
      add("klima", "Klima prüfen", "Check the climate",
        "Temperatur und Luftfeuchte ablesen. Über 65 %: Entfeuchter oder Abluft an. Unter 50 %: es trocknet zu schnell, Luftzug verringern.",
        "Read temperature and humidity. Above 65 %: run a dehumidifier or exhaust. Below 50 %: it dries too fast, reduce airflow.", { taeglich: true });
      add("schimmel", "Auf Schimmel schauen", "Look for mould",
        "Grauer Flaum oder muffiger Geruch? Betroffene Blüten sofort wegwerfen und Luftfeuchte senken.",
        "Grey fuzz or a musty smell? Throw affected buds away right away and lower the humidity.", { taeglich: true, link: en ? "diagnosis.html" : "diagnose-grauschimmel.html" });
      if (n >= 5) add("stieltest", "Stiel-Test", "Stem test",
        "Einen kleinen Stiel biegen. Knackt er, sind die Blüten bereit fürs Glas: Knopf unten antippen. Biegt er sich noch, ein, zwei Tage warten.",
        "Bend a small stem. If it snaps, the buds are ready for jars: tap the button below. If it still bends, wait a day or two.", { taeglich: true });
      if (n >= 14) add("langsam", "Dauert es lange?", "Taking long?",
        "Nach zwei Wochen sollten die Stiele knacken. Wenn nicht: Luftfeuchte prüfen, sie ist dann meist zu hoch.",
        "After two weeks the stems should snap. If not, check the humidity, it's usually too high.");
      return { titel: en ? "Drying" : "Trocknen", tagText: en ? `Drying day ${n + 1}` : `Trocknen Tag ${n + 1}`, unter: en ? "Dry slowly: dark, 15 to 20 °C, 55 to 62 % humidity." : "Langsam trocknen: dunkel, 15 bis 20 °C, 55 bis 62 % Luftfeuchte.", schritt: n <= 1 ? 0 : 1, aufgaben: liste, fertig: false };
    }
    const g = Math.max(0, tz(o.glas, heute));
    if (g <= 1) add("glas", "Ins Glas füllen", "Fill the jars",
      "Blüten vom Stiel schneiden und locker in Gläser füllen, nur zu drei Vierteln. Kühl und dunkel stellen. Ein kleines Hygrometer im Glas zeigt am besten, ob es passt: 58 bis 62 %.",
      "Cut the buds off the stems and fill jars loosely, only three quarters full. Keep them cool and dark. A small hygrometer in the jar shows best if it's right: 58 to 62 %.", { einmal: true });
    if (g < 7) add("lueften1", "Gläser lüften", "Burp the jars",
      "Heute zweimal für 10 bis 15 Minuten öffnen. Riecht es nach Heu oder Ammoniak oder fühlt es sich feucht an: Deckel ein bis zwei Stunden offen lassen.",
      "Open twice today for 10 to 15 minutes. If it smells like hay or ammonia or feels moist, leave the lid off for one to two hours.", { taeglich: true });
    else if (g < 14) add("lueften2", "Gläser lüften", "Burp the jars",
      "Einmal am Tag für ein paar Minuten öffnen.", "Open once a day for a few minutes.", { taeglich: true });
    else if (g < 28 && g % 3 === 0) add("lueften3", "Gläser kurz lüften", "Burp the jars briefly",
      "Ab jetzt reicht alle paar Tage ein kurzer Blick und ein paar Minuten offen.", "From now on a quick check and a few minutes open every few days is enough.");
    if (g >= 7) add("wiegen", "Ertrag wiegen", "Weigh your harvest",
      "Jetzt ist es trocken genug zum Wiegen. Trag das Gewicht im Tagebuch ein, dann siehst du beim nächsten Grow den Vergleich.",
      "It's dry enough to weigh now. Note the weight in your diary to compare with your next grow.", { einmal: true, link: TB });
    return { titel: en ? "Curing" : "Fermentieren", tagText: en ? `Day ${g + 1} in the jar` : `Tag ${g + 1} im Glas`, unter: en ? "Cool and dark, burp the jars regularly." : "Kühl und dunkel lagern, Gläser regelmäßig lüften.", schritt: g <= 1 ? 2 : 3, aufgaben: liste, fertig: g >= 28 };
  }


  const GROWGUIDE = { tag, phasen, eckdaten, skizze, trocknung };
  if (typeof module !== "undefined" && module.exports) module.exports = GROWGUIDE;
  wurzel.GROWGUIDE = GROWGUIDE;
})(typeof window !== "undefined" ? window : this);
