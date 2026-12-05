// ============================================================
// GROW-RECHNER – Ertrags-Schätzer (DE + EN)
// ============================================================
// Schätzt den Trockenertrag pro Grow aus:
//   echter LED-Leistung (bis ca. 700 W/m² voll, darüber nur noch zu 25 % wirksam),
//   Gramm pro Watt je nach Erfahrung, Medium, Sorten-Typ,
//   wie gut die Pflanzen die Fläche füllen (Anzahl + Training).
// Ergebnis als Spanne (−25 % / +20 %), weil Genetik und Klima viel ausmachen.
// ============================================================

(function () {
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const lies = id => { const v = parseFloat(String($(id).value).replace(",", ".")); return isNaN(v) ? 0 : v; };
  const zahl = (w, s = 0) => EN ? w.toFixed(s) : w.toLocaleString("de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });

  const GPW = { anfaenger: 0.55, fortgeschritten: 0.85, profi: 1.2 };       // Gramm pro wirksamem Watt
  const MEDIUM = { erde: 1.0, coco: 1.1, hydro: 1.2 };
  const TYP = { photo: 1.0, auto: 0.7 };
  const FLAECHE_PRO_PFLANZE = { photo: [0.3, 0.6], auto: [0.2, 0.3] };    // m² ohne / mit Training
  const VOLL_W_M2 = 700;                                                  // darüber ohne CO₂ kaum Zugewinn

  const runde5 = g => Math.max(5, Math.round(g / 5) * 5);

  function berechne() {
    const b = lies("breite"), tf = lies("tiefe"), w = lies("watt"), n = Math.max(1, Math.round(lies("pflanzen")));
    const typ = $("typ").value, med = $("medium").value, erf = $("erfahrung").value, training = $("training").checked;
    const flaeche = (b * tf) / 10000;
    if (!flaeche || !w) { $("ertrag").textContent = "–"; return; }

    const dichte = w / flaeche;
    const grenze = VOLL_W_M2 * flaeche;
    const wirksam = Math.min(w, grenze) + 0.25 * Math.max(0, w - grenze);
    const proPflanze = FLAECHE_PRO_PFLANZE[typ][training ? 1 : 0];
    const abdeckung = Math.min(1, (n * proPflanze) / flaeche);
    const faktorFlaeche = 0.35 + 0.65 * abdeckung;

    const mitte = wirksam * GPW[erf] * MEDIUM[med] * TYP[typ] * faktorFlaeche * (training ? 1.1 : 1);
    const von = runde5(mitte * 0.75), bis = runde5(mitte * 1.2);

    $("ertrag").textContent = `${zahl(von)}–${zahl(bis)} g`;
    $("ertragInfo").textContent = t("getrocknet, pro Grow", "dried, per harvest");
    $("proM2").textContent = `${zahl(mitte / flaeche)} g`;
    $("proWatt").textContent = `${zahl(mitte / w, 2)} g`;
    $("proPflanze").textContent = `${zahl(mitte / n)} g`;
    $("dichte").textContent = `${zahl(dichte)} W`;

    // Hinweise: was bringt bei dir am meisten?
    const tipps = [];
    if (dichte < 350) tipps.push(t(
      `<b>Mehr Licht</b> ist dein größter Hebel: ${zahl(dichte)} W/m² sind eher knapp, für die Blüte sind 400–600 W/m² echte LED-Leistung gut. Rechne es im <a href="licht-rechner.html">Licht-Rechner</a> nach.`,
      `<b>More light</b> is your biggest lever: ${zahl(dichte)} W/m² is on the low side, 400–600 W/m² of real LED power works well for flowering. Check it in the <a href="light-calculator.html">light calculator</a>.`));
    if (dichte > VOLL_W_M2) tipps.push(t(
      `Über ca. ${VOLL_W_M2} W/m² bringt mehr Licht ohne zusätzliches CO₂ kaum noch etwas. Dimmen spart hier Strom.`,
      `Above about ${VOLL_W_M2} W/m², more light adds very little without extra CO₂. Dimming saves power here.`));
    if (abdeckung < 0.8) tipps.push(t(
      `Deine Pflanzen füllen die Fläche nur zu etwa ${zahl(abdeckung * 100)} %. ${training ? "Etwas längeres Wachstum" : "Training (LST, Netz) oder etwas längeres Wachstum"} hilft, die Fläche auszunutzen.`,
      `Your plants only fill about ${zahl(abdeckung * 100)} % of the space. ${training ? "A slightly longer veg phase" : "Training (LST, a net) or a slightly longer veg phase"} helps fill the canopy.`));
    if (!training && abdeckung >= 0.8) tipps.push(t(
      "Mit Training (z. B. LST, Pflanze flach herunterbinden) wird das Blätterdach gleichmäßiger. Das bringt oft rund 10 % mehr.",
      "Training (e.g. LST, gently tying the plant down) gives you a more even canopy. That often adds around 10 %."));
    if (erf === "anfaenger") tipps.push(t(
      `Im ersten Grow kosten meist <b>Klima und Gießen</b> den meisten Ertrag. Halt den <a href="vpd-rechner.html">VPD</a> im Zielbereich und gieß erst, wenn der Topf leicht ist (<a href="giess-rechner.html">Gieß-Rechner</a>).`,
      `In a first grow, <b>climate and watering</b> usually cost the most yield. Keep your <a href="vpd-calculator.html">VPD</a> in range and only water when the pot feels light (<a href="watering-calculator.html">watering calculator</a>).`));
    $("tipps").innerHTML = tipps.map(x => `<li>${x}</li>`).join("");

    // Rechtlicher Hinweis (nur DE)
    const recht = $("recht");
    if (recht) recht.hidden = bis <= 50;
  }

  window.berechne = berechne;
  document.querySelectorAll("main input, main select").forEach(el => {
    el.addEventListener("input", berechne);
    el.addEventListener("change", berechne);
  });
  // Zeltgröße aus der Schnellwahl übernehmen
  $("zeltwahl").addEventListener("change", e => {
    const [b, tf] = e.target.value.split("x");
    if (b) { $("breite").value = b; $("tiefe").value = tf; berechne(); }
  });
  berechne();
})();
