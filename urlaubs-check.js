// ============================================================
// GROW-RECHNER – Urlaubs-Check (urlaubs-check.html / en/vacation-check.html)
// Wie lange können die Pflanzen allein bleiben? Ampel + Checkliste + Zettel für die Vertretung.
// Füllt Phase, Medium und Erntetermin aus dem eigenen Grow vor (grow-rechner:guide, GROWGUIDE), wenn vorhanden.
// Speichert nichts.
// ============================================================
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  if (!$("ucTage")) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const zahl = (w, st) => w.toLocaleString(EN ? "en-GB" : "de-DE", { minimumFractionDigits: st, maximumFractionDigits: st });
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const datum = d => d.toLocaleDateString(EN ? "en-GB" : "de-DE", { weekday: "short", day: "numeric", month: "long" });
  const L = n => (EN ? { wetter: "tent-weather.html", waechter: "tent-guard.html", giess: "watering-calculator.html", waage: "pot-weight.html", tagebuch: "diary.html", trichom: "trichome-check.html" }
    : { wetter: "zelt-wetter.html", waechter: "zeltwaechter.html", giess: "giess-rechner.html", waage: "topf-waage.html", tagebuch: "tagebuch.html", trichom: "trichom-check.html" })[n];

  // ---------- Vorbelegen aus dem eigenen Grow ----------
  let ernteAm = null;
  try {
    const s = JSON.parse(localStorage.getItem("grow-rechner:guide"));
    if (s && s.an && s.start && window.GROWGUIDE) {
      const tz = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
      const r = GROWGUIDE.tag({ tage: tz(s.start, iso(new Date())), auto: s.auto, outdoor: !!s.outdoor, startDatum: s.start, bluete: s.bluete ? tz(s.start, s.bluete) : null, medium: s.medium, lang: EN ? "en" : "de" });
      const ph = { keimen: "keimling", keimling: "keimling", wachstum: "wachstum", stretch: "bluete", bluete: "bluete", reife: "reife" }[r.phase.k];
      if (ph) $("ucPhase").value = ph;
      if (["erde", "coco", "hydro"].includes(s.medium)) $("ucMedium").value = s.medium;
      if (r.ernte != null) { const d = new Date(s.start + "T12:00:00"); d.setDate(d.getDate() + r.ernte); ernteAm = d; }
      $("ucVorbelegt").hidden = false;
    }
  } catch (e) {}

  // Wasser pro Tag und Topf (Liter, grob) je Phase, bezogen auf einen 11-Liter-Topf
  const VERBRAUCH = { keimling: 0.15, wachstum: 0.7, bluete: 1.1, reife: 0.9 };

  function rechnen() {
    const tage = Math.max(1, Math.min(30, parseInt($("ucTage").value, 10) || 1));
    const phase = $("ucPhase").value, medium = $("ucMedium").value;
    const topf = Math.max(1, parseFloat(String($("ucTopf").value).replace(",", ".")) || 11);
    const hilfe = $("ucHilfe").value;   // "nein" | "einmal" | "oft"
    const proTag = VERBRAUCH[phase] * Math.pow(topf / 11, 0.8);
    // Wasser, das ein frisch gegossener Topf hält, bevor er wieder gegossen werden muss
    const speicher = topf * (medium === "erde" ? 0.22 : medium === "coco" ? 0.15 : 0);
    const reichtTage = medium === "hydro" ? null : Math.max(1, Math.floor(speicher / proTag));
    const ab = new Date(), zurueck = new Date(); zurueck.setDate(ab.getDate() + tage);

    // Ampel
    let stufe, kopf, unter;
    const ohneHilfe = medium === "hydro" ? (phase === "keimling" ? 7 : 5) : reichtTage;
    const intervall = hilfe === "oft" ? 2 : hilfe === "einmal" ? Math.ceil(tage / 2) : tage;
    if (phase === "keimling" && tage > 3 && hilfe === "nein") { stufe = "rot"; kopf = t("Schwierig ohne Hilfe", "Hard without help"); unter = t("Keimlinge trocknen schnell aus und brauchen fast täglich Aufmerksamkeit.", "Seedlings dry out fast and need attention almost daily."); }
    else if (intervall <= ohneHilfe) { stufe = "gruen"; kopf = t("Gut machbar", "Doable"); unter = t(`Ein frisch gegossener Topf reicht bei dir etwa ${ohneHilfe} ${ohneHilfe === 1 ? "Tag" : "Tage"}. Mit der Checkliste unten bist du auf der sicheren Seite.`, `A freshly watered pot lasts about ${ohneHilfe} ${ohneHilfe === 1 ? "day" : "days"} for you. With the checklist below you're on the safe side.`); }
    else if (hilfe !== "nein") { stufe = intervall <= ohneHilfe * 2.5 ? "gelb" : "rot"; kopf = stufe === "gelb" ? t("Geht, mit Wasser-Vorrat", "Possible, with a water reservoir") : t("Mehr Besuche nötig", "More visits needed");
      unter = t(`Zwischen den Besuchen liegen bis zu ${intervall} Tage, ein Topf reicht aber nur etwa ${ohneHilfe} ${ohneHilfe === 1 ? "Tag" : "Tage"}. ${stufe === "gelb" ? "Mit einem Wassertank an jedem Topf klappt es." : "Frag, ob jemand öfter vorbeikommen kann, oder richte zusätzlich eine Bewässerung mit Tank ein."}`,
        `Visits are up to ${intervall} days apart, but a pot only lasts about ${ohneHilfe} ${ohneHilfe === 1 ? "day" : "days"}. ${stufe === "gelb" ? "With a reservoir on each pot it works." : "Ask whether someone can come more often, or also set up watering with a reservoir."}`); }
    else if (intervall <= ohneHilfe * 2.5) { stufe = "gelb"; kopf = t("Geht, mit Wasser-Vorrat", "Possible, with a water reservoir"); unter = t(`Ein Topf reicht etwa ${ohneHilfe} ${ohneHilfe === 1 ? "Tag" : "Tage"}. Für ${tage} Tage brauchst du eine Bewässerung mit Wassertank oder jemanden, der gießt.`, `A pot lasts about ${ohneHilfe} ${ohneHilfe === 1 ? "day" : "days"}. For ${tage} days you need watering with a reservoir or someone who waters.`); }
    else { stufe = "rot"; kopf = t("Nur mit Hilfe", "Only with help"); unter = t(`Ein Topf reicht nur etwa ${ohneHilfe} ${ohneHilfe === 1 ? "Tag" : "Tage"}. Ohne Gießhilfe oder großen Wassertank wird es zu knapp.`, `A pot only lasts about ${ohneHilfe} ${ohneHilfe === 1 ? "day" : "days"}. Without someone watering or a big reservoir it's too tight.`); }

    // Checkliste
    const C = [];
    const add = (wann, text, link) => C.push({ wann, text, link });
    const vorher = t("2 bis 3 Tage vorher", "2 to 3 days before"), abreise = t("Am Abreisetag", "Day of departure");
    if (medium !== "hydro" && intervall > ohneHilfe) add(vorher, t(`Bewässerung mit Wassertank einrichten und testen (Dochtsystem, Tonkegel oder Tropfbewässerung). Für ${tage} Tage brauchst du etwa ${zahl(Math.ceil(proTag * tage * 1.2), 0)} Liter pro Topf.`, `Set up and test watering with a reservoir (wick system, clay spikes or drip). For ${tage} days you need about ${zahl(Math.ceil(proTag * tage * 1.2), 0)} liters per pot.`));
    if (medium === "hydro") add(vorher, t("Tank ganz auffüllen, Luftpumpe und Schläuche prüfen. Ein zweiter Ausströmerstein als Reserve schadet nicht.", "Fill the tank completely, check the air pump and hoses. A spare air stone doesn't hurt."));
    add(vorher, t("Letzte Düngung mit normaler Dosis, nicht mehr als sonst. Zu viel Dünger auf einmal schadet mehr, als er hilft.", "Last feeding at the normal dose, not more. Too much at once does more harm than good."));
    add(vorher, t("Schädlinge suchen: Blattunterseiten und Gelbtafeln ansehen. Ein Befall wächst in einer Woche stark.", "Check for pests: leaf undersides and sticky traps. An infestation grows a lot in a week."));
    if (phase === "wachstum" || phase === "bluete") add(vorher, t("Triebe festbinden oder stützen und die Lampe etwas höher hängen. Die Pflanze wächst weiter, während du weg bist.", "Tie down or support branches and raise the light a bit. The plant keeps growing while you're away."));
    add(vorher, t("Wetter für die Tage prüfen: Wird es im Zelt zu heiß oder zu kalt?", "Check the weather for those days: will the tent get too hot or too cold?"), L("wetter"));
    add(abreise, t("Alle Töpfe gründlich gießen, bis unten etwas herausläuft.", "Water all pots thoroughly until a little runs out of the bottom."), L("giess"));
    add(abreise, t("Zeitschaltuhr und Abluft prüfen, Steckdosen fest, nichts darf umfallen.", "Check the timer and exhaust, plugs secure, nothing can fall over."));
    add(abreise, t("Zeltwächter starten: Ein altes Handy im Zelt zeigt dir unterwegs Fotos und Werte.", "Start the tent guard: an old phone in the tent shows you photos and readings while you're away."), L("waechter"));
    if (hilfe !== "nein") add(abreise, t("Der Vertretung den Zettel unten mitgeben, mit Gießmenge und Telefonnummer.", "Give your helper the note below, with the watering amount and your phone number."));
    add(t("Nach der Rückkehr", "When you're back"), t("Erst ansehen, dann handeln: Ist die Erde trocken, gründlich gießen. Wirkt alles gut, einfach weiter wie bisher. Ein Foto ins Tagebuch.", "Look first, then act: if the soil is dry, water thoroughly. If everything looks fine, carry on as before. Add a photo to your diary."), L("tagebuch"));

    // Ernte im Urlaub?
    let ernteHinweis = "";
    if (ernteAm) {
      const vonE = new Date(ernteAm), bisE = new Date(ernteAm); vonE.setDate(vonE.getDate() - 7); bisE.setDate(bisE.getDate() + 7);
      if (vonE <= zurueck && bisE >= ab) ernteHinweis = t(`🌾 Dein Erntefenster (um ${datum(ernteAm)}) fällt in deine Abwesenheit. Prüf die Trichome vorher. Sind sie schon fast alle milchig, lieber vor der Reise ernten.`, `🌾 Your harvest window (around ${datum(ernteAm)}) falls while you're away. Check the trichomes before. If they're almost all milky, better harvest before the trip.`);
    }

    // Zettel für die Vertretung
    const giessMenge = medium === "hydro" ? null : Math.max(0.3, Math.round(topf * (medium === "erde" ? 0.25 : 0.3) * 2) / 2);
    const zettel = medium === "hydro"
      ? t(`Pflanzen-Zettel\n• Einmal am Tag kurz nachsehen, ob die Luftpumpe blubbert.\n• Wasserstand im Tank prüfen. Unter die Markierung gesunken: mit Leitungswasser auffüllen.\n• Nichts am Licht oder an der Zeitschaltuhr ändern.\n• Bei Problemen: Foto schicken an ____________`, `Plant note\n• Check once a day that the air pump is bubbling.\n• Check the tank level. Below the mark: top up with tap water.\n• Don't change anything on the light or timer.\n• If there's a problem: send a photo to ____________`)
      : t(`Pflanzen-Zettel\n• ${hilfe === "oft" ? "Alle 2 Tage gießen" : "Beim Besuch gießen"}: pro Topf etwa ${zahl(giessMenge, 1)} Liter, langsam, bis unten etwas herausläuft.\n• Vorher Finger 2 cm in die Erde: Ist sie noch feucht, einen Tag warten.\n• Wasser vorher 1 Tag stehen lassen. pH: ${medium === "erde" ? "6,2 bis 6,8" : "5,8 bis 6,2"}.\n• Nichts am Licht oder an der Zeitschaltuhr ändern.\n• Bei Problemen: Foto schicken an ____________`,
        `Plant note\n• ${hilfe === "oft" ? "Water every 2 days" : "Water when you visit"}: about ${zahl(giessMenge, 1)} liters per pot, slowly, until a little runs out of the bottom.\n• Finger 2 cm into the soil first: if it's still moist, wait a day.\n• Let the water stand for a day. pH: ${medium === "erde" ? "6.2 to 6.8" : "5.8 to 6.2"}.\n• Don't change anything on the light or timer.\n• If there's a problem: send a photo to ____________`);

    $("ucErgebnis").innerHTML = `<div class="uc-ampel uc-${stufe}"><b>${kopf}</b><span>${unter}</span></div>
      <p class="ideal" style="margin:.6rem 0 0">${t("Weg", "Away")}: ${datum(ab)} ${t("bis", "to")} ${datum(zurueck)} · ${t("Wasser pro Topf und Tag ca.", "Water per pot and day approx.")} ${zahl(proTag, 1)} l</p>
      ${ernteHinweis ? `<p class="uc-ernte">${ernteHinweis} <a href="${L("trichom")}">${t("Trichom-Check", "Trichome check")} →</a></p>` : ""}`;
    let gruppe = "";
    $("ucListe").innerHTML = C.map(c => { const kopfZ = c.wann !== gruppe ? `<li class="uc-wann">${c.wann}</li>` : ""; gruppe = c.wann; return kopfZ + `<li><label><input type="checkbox"> <span>${c.text}${c.link ? ` <a href="${c.link}">${t("Öffnen", "Open")} →</a>` : ""}</span></label></li>`; }).join("");
    $("ucZettel").value = zettel;
    $("ucZettelKarte").hidden = hilfe === "nein";
  }

  ["ucTage", "ucPhase", "ucMedium", "ucTopf", "ucHilfe"].forEach(id => { $(id).addEventListener("input", rechnen); $(id).addEventListener("change", rechnen); });
  $("ucKopieren").addEventListener("click", () => {
    const z = $("ucZettel");
    const fertig = () => { $("ucKopiert").textContent = t("✓ Kopiert", "✓ Copied"); setTimeout(() => $("ucKopiert").textContent = "", 2500); };
    if (navigator.clipboard) navigator.clipboard.writeText(z.value).then(fertig, () => { z.select(); document.execCommand("copy"); fertig(); });
    else { z.select(); document.execCommand("copy"); fertig(); }
  });
  rechnen();
})();
