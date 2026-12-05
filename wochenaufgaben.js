// ============================================================
// GROW-RECHNER – „Diese Woche wichtig“ auf Mein Grow / My Grow (DE + EN)
// ============================================================
// Liest den gespeicherten Zeitplan (growPlanLesen aus duenger-vorlagen.js)
// und zeigt passende Aufgaben für die aktuelle Phase, mit Links zu den Rechnern.
// ============================================================

(function () {
  const karte = document.getElementById("aufgabenKarte");
  if (!karte || typeof growPlanLesen !== "function") return;
  const plan = growPlanLesen();
  if (!plan) return;
  const EN = document.documentElement.lang === "en";

  // Autoflower? (aus dem gespeicherten Erntezeit-Rechner)
  let auto = false;
  try {
    const basis = location.pathname.replace(/(en\/)?[^/]*$/, "");
    for (const pfad of [basis + "erntezeit-rechner.html", basis + "en/harvest-calculator.html"]) {
      const roh = localStorage.getItem("grow-rechner:" + pfad);
      if (localStorage.getItem("grow-rechner:" + pfad + ":an") === "1" && roh) { auto = new URLSearchParams(roh).get("typ") === "auto"; break; }
    }
  } catch (e) {}

  const L = EN
    ? { vpd: "vpd-calculator.html", licht: "light-calculator.html", giess: "watering-calculator.html", duenger: "nutrient-calculator.html", diag: "diagnosis.html", trock: "drying-calculator.html", zelt: "grow-tent-calculator.html" }
    : { vpd: "vpd-rechner.html", licht: "licht-rechner.html", giess: "giess-rechner.html", duenger: "duenger-rechner.html", diag: "diagnose.html", trock: "trocknungs-rechner.html", zelt: "zelt-rechner.html" };
  const a = (k, t) => `<a href="${L[k]}">${t}</a>`;

  const t = plan.tage, veg = plan.veg, ernte = plan.ernte;
  let titel, liste;

  if (t < 0) {
    titel = EN ? "Before you start" : "Vor dem Start";
    liste = EN ? [
      "Set up the tent, hang the light and let everything run for a day to test temperature and humidity.",
      `Check your exhaust fan and carbon filter with the ${a("zelt", "ventilation calculator")}.`,
      "Germinate seeds in a damp paper towel or a glass of water, in a warm, dark place.",
      "Pre-moisten the soil lightly – not soaking wet."
    ] : [
      "Zelt aufbauen, Lampe aufhängen und alles einen Tag laufen lassen, um Temperatur und Luftfeuchte zu testen.",
      `Abluft und Aktivkohlefilter mit dem ${a("zelt", "Abluft-Rechner")} prüfen.`,
      "Samen im feuchten Küchenpapier oder im Wasserglas keimen lassen, warm und dunkel.",
      "Erde leicht anfeuchten – nicht klatschnass."
    ];
  } else if (t < 14) {
    titel = EN ? "Seedling stage" : "Keimlingsphase";
    liste = EN ? [
      `Keep the light dimmed or higher up (about 200–300 µmol/m²/s) – check with the ${a("licht", "light calculator")}.`,
      `Keep humidity high (65–70 %), VPD around 0.4–0.8 kPa – ${a("vpd", "check your VPD")}.`,
      "Water only a small circle around the stem. Overwatering is the #1 seedling killer.",
      "Don't feed yet – pre-fertilized soil has enough for the first weeks."
    ] : [
      `Licht gedimmt oder höher hängen (ca. 200–300 µmol/m²/s) – prüfen mit dem ${a("licht", "Licht-Rechner")}.`,
      `Luftfeuchte hoch halten (65–70 %), VPD etwa 0,4–0,8 kPa – ${a("vpd", "VPD prüfen")}.`,
      "Nur einen kleinen Kreis um den Stängel gießen. Zu viel Wasser ist der Keimlingskiller Nummer 1.",
      "Noch nicht düngen – vorgedüngte Erde reicht für die ersten Wochen."
    ];
  } else if (t < veg) {
    const letzteWoche = !auto && veg - t <= 7;
    titel = EN ? "Vegetative stage" : "Wachstumsphase";
    liste = EN ? [
      `Slowly raise light intensity (about 400–600 µmol/m²/s) – ${a("licht", "light calculator")}.`,
      `Water by weight: when the pot feels light, water until a little runs off – ${a("giess", "how much?")}`,
      `Start feeding at low strength once the plant has 4–5 leaf pairs – ${a("duenger", "nutrient calculator")}.`,
      auto ? "Autoflowers: gentle low-stress training (bend and tie down) only, no topping from week 3 on."
           : "Shape your plants now: topping or low-stress training (LST) for an even canopy.",
      `Humidity 55–65 %, VPD 0.8–1.2 kPa – ${a("vpd", "check VPD")}.`
    ] : [
      `Lichtstärke langsam steigern (ca. 400–600 µmol/m²/s) – ${a("licht", "Licht-Rechner")}.`,
      `Nach Gewicht gießen: Wenn der Topf leicht ist, gießen, bis unten etwas herausläuft – ${a("giess", "wie viel?")}`,
      `Mit schwacher Dosis düngen, sobald die Pflanze 4–5 Blattpaare hat – ${a("duenger", "Dünger-Rechner")}.`,
      auto ? "Autoflower: nur sanft herunterbinden (LST), ab Woche 3 nicht mehr toppen."
           : "Jetzt die Form geben: Toppen oder Herunterbinden (LST) für eine gleichmäßige Fläche.",
      `Luftfeuchte 55–65 %, VPD 0,8–1,2 kPa – ${a("vpd", "VPD prüfen")}.`
    ];
    if (letzteWoche) liste.unshift(EN ? "⏰ Next week: switch to 12/12. Finish topping and training before that, and make sure the tent is completely light-proof."
                                      : "⏰ Nächste Woche: Umstellung auf 12/12. Toppen und Training vorher abschließen und das Zelt komplett lichtdicht machen.");
  } else if (t < veg + 21) {
    titel = EN ? "Early flower (stretch)" : "Frühe Blüte (Stretch)";
    liste = EN ? [
      "Plants can double in height now – raise the light in time so the tops don't burn.",
      `Switch to bloom nutrients gradually – ${a("duenger", "nutrient calculator")}.`,
      `Lower humidity to 50–55 %, VPD 1.0–1.4 kPa – ${a("vpd", "check VPD")}.`,
      auto ? "Keep the light schedule as it is (e.g. 18/6 or 20/4)." : "Dark period must be completely dark – check for light leaks."
    ] : [
      "Die Pflanzen können sich jetzt verdoppeln – Lampe rechtzeitig höher hängen, damit die Spitzen nicht verbrennen.",
      `Langsam auf Blütedünger umstellen – ${a("duenger", "Dünger-Rechner")}.`,
      `Luftfeuchte auf 50–55 % senken, VPD 1,0–1,4 kPa – ${a("vpd", "VPD prüfen")}.`,
      auto ? "Lichtplan beibehalten (z. B. 18/6 oder 20/4)." : "Dunkelphase muss komplett dunkel sein – auf Lichtlecks prüfen."
    ];
  } else if (t < ernte - 14) {
    titel = EN ? "Mid flower" : "Mittlere Blüte";
    liste = EN ? [
      "Buds are getting dense: check them for mold (grey, mushy spots) every few days.",
      `Humidity 45–50 %, good air movement around the buds – ${a("vpd", "check VPD")}.`,
      `Plants drink more now – ${a("giess", "adjust your watering")}.`,
      `Yellow or spotted leaves? ${a("diag", "Run the diagnosis")}. Some yellowing of old leaves is normal now.`
    ] : [
      "Die Blüten werden dichter: alle paar Tage auf Schimmel prüfen (graue, matschige Stellen).",
      `Luftfeuchte 45–50 %, gute Luftbewegung um die Blüten – ${a("vpd", "VPD prüfen")}.`,
      `Die Pflanzen trinken jetzt mehr – ${a("giess", "Gießmenge anpassen")}.`,
      `Gelbe oder fleckige Blätter? ${a("diag", "Zur Mangel-Diagnose")}. Etwas Vergilben alter Blätter ist jetzt normal.`
    ];
  } else if (t <= ernte) {
    titel = EN ? "Late flower – harvest is near" : "Späte Blüte – die Ernte naht";
    liste = EN ? [
      "Check trichomes with a loupe: mostly milky with some amber = ready. Clear = wait.",
      "Optional: flush with plain water during the last 1–2 weeks.",
      "Humidity 40–50 %, slightly cooler nights are fine.",
      `Prepare your drying space (dark, 18–20 °C, 55–60 %) – ${a("trock", "drying calculator")}.`
    ] : [
      "Trichome mit der Lupe prüfen: überwiegend milchig mit etwas Bernstein = reif. Klar = noch warten.",
      "Optional: in den letzten 1–2 Wochen nur mit klarem Wasser gießen (spülen).",
      "Luftfeuchte 40–50 %, etwas kühlere Nächte sind in Ordnung.",
      `Trockenplatz vorbereiten (dunkel, 18–20 °C, 55–60 %) – ${a("trock", "Trocknungs-Rechner")}.`
    ];
  } else {
    titel = EN ? "Harvest, drying & curing" : "Ernte, Trocknen & Fermentieren";
    liste = EN ? [
      "Harvest when the trichomes are ready – don't rush it.",
      `Dry slowly for 7–14 days at 18–20 °C and 55–60 % – ${a("trock", "drying calculator")}.`,
      "Cure in jars, burp them daily during the first week.",
      "Write down what worked in your diary below – your next grow will be even better."
    ] : [
      "Ernten, wenn die Trichome reif sind – nicht hetzen.",
      `7–14 Tage langsam trocknen bei 18–20 °C und 55–60 % – ${a("trock", "Trocknungs-Rechner")}.`,
      "In Gläsern fermentieren, in der ersten Woche täglich lüften.",
      "Notier im Tagebuch unten, was gut lief – der nächste Grow wird noch besser."
    ];
  }

  karte.hidden = false;
  karte.innerHTML = `<h2>${EN ? "This week" : "Diese Woche wichtig"}: ${titel}</h2>` +
    `<ul class="aufgaben">${liste.map(x => `<li>${x}</li>`).join("")}</ul>`;

  // ---------- Rechtzeitig besorgen (nur deutsche Seite, Partnerlinks) ----------
  if (EN) return;
  const shop = q => "https://www.grow-shop24.de/?ref=growrechner#fcee/mobile/m=and&q=" + encodeURIComponent(q).replace(/%20/g, "+");
  let marke = null;
  try {
    const basis = location.pathname.replace(/(en\/)?[^/]*$/, "");
    const k = "grow-rechner:" + basis + "duenger-rechner.html";
    if (localStorage.getItem(k + ":an") === "1") {
      const v = new URLSearchParams(localStorage.getItem(k) || "").get("vorlage");
      if (v && typeof VORLAGEN !== "undefined" && VORLAGEN[v] && !VORLAGEN[v].ohneDuenger) marke = typeof VORLAGEN[v].marke === "object" ? VORLAGEN[v].marke.de : VORLAGEN[v].marke;
    }
  } catch (e) {}
  let tipp = null;
  const blueteStart = auto ? 28 : veg;
  if (t >= 0 && t < blueteStart && blueteStart - t <= 10)
    tipp = { titel: marke ? `${marke}-Blütedünger` : "Blütedünger", text: `In ca. ${blueteStart - t} Tagen beginnt die Blüte. Hast du den Blütedünger schon da?`, link: shop(marke ? marke + " bloom" : "blütedünger") };
  else if (t >= ernte - 21 && t <= ernte + 7)
    tipp = { titel: "DryFerm Bag", text: "Die Ernte naht: Trocknen und Fermentieren in einem Beutel. Mit Code GROWRECHNER sparst du 5 %.", link: "https://dryferm.de?bg_ref=y77Lnpzd9h" };
  else if (t < 0)
    tipp = { titel: "Setup-Planer", text: "Fehlt noch Ausrüstung? Der Setup-Planer zeigt dir die komplette Einkaufsliste.", link: "setup-planer.html", intern: true };
  if (tipp) karte.insertAdjacentHTML("beforeend",
    `<div class="kontext-tipp" style="margin:1rem 0 0;max-width:none"><div class="kontext-kopf"><span>Rechtzeitig besorgen</span>${tipp.intern ? "" : '<span class="anzeige-label">Anzeige</span>'}</div>` +
    `<a href="${tipp.link}"${tipp.intern ? "" : ' target="_blank" rel="sponsored nofollow noopener"'}><b>${tipp.titel}${tipp.intern ? "" : " *"}</b><span>${tipp.text}</span><em>${tipp.intern ? "Zum Setup-Planer →" : "Im Shop ansehen →"}</em></a></div>`);
})();
