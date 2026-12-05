// ============================================================
// GROW-RECHNER – Heizung & Kühlung fürs Growzelt (DE + EN)
// ============================================================
// Wärmebilanz im Gleichgewicht:
//   Zelttemperatur = Raumtemperatur + Wärme / (Abluft-Wärmeabfuhr + Verlust über die Zeltwände)
//   Abluft:   0,335 W pro (m³/h · K)  (Luft: 1,2 kg/m³ · 1005 J/kgK)
//   Zeltwand: ca. 5 W pro (m² · K)    (dünner Stoff, kaum Dämmung)
//   Wärme:    LED-Leistung (fast alles wird zu Wärme) + weitere Geräte
// Nachts rechnet der Rechner mit gedrosselter Abluft (40 %), wie mit einem Controller üblich.
// ============================================================

(function () {
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const lies = id => { const v = parseFloat(String($(id).value).replace(",", ".")); return isNaN(v) ? null : v; };
  const zahl = (w, s = 0) => w.toLocaleString(EN ? "en-US" : "de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });
  const grad = w => `${zahl(w, 1)} °C`;

  const LUFT = 0.335, WAND_U = 5, NACHT_ABLUFT = 0.4;
  // Zielbereiche [min, ideal, max] für Licht an / Licht aus
  const ZIEL = {
    keim:      { an: [22, 25, 27], aus: [20, 22, 24] },
    wachstum:  { an: [22, 25, 28], aus: [18, 21, 24] },
    bluete:    { an: [20, 24, 26], aus: [17, 20, 22] },
  };
  const HEIZER = [25, 50, 75, 100, 150, 200, 300, 400, 600, 800, 1000, 1500, 2000];

  function stufe(temp, [min, , max]) { return temp < min ? "low" : temp > max ? "high" : "ok"; }
  const STUFE_TEXT = { low: t("zu kalt", "too cold"), ok: t("passt", "good"), high: t("zu warm", "too warm") };

  function berechne() {
    const b = lies("breite") / 100, tf = lies("tiefe") / 100, h = lies("hoehe") / 100;
    const raum = lies("raumTemp"), led = lies("watt") || 0, extra = lies("geraete") || 0;
    if (!b || !tf || !h || raum === null) return;
    const ziel = ZIEL[$("phase").value];

    const volumen = b * tf * h;
    const autoAbluft = Math.round(volumen * 60 / 5) * 5;            // ca. 1 Luftwechsel pro Minute
    $("abluftAuto").textContent = t(`leer lassen = ca. ${zahl(autoAbluft)} m³/h`, `leave empty = approx. ${zahl(autoAbluft)} m³/h`);
    const abluft = lies("abluft") || autoAbluft;
    const UA = WAND_U * 2 * (b * tf + b * h + tf * h);
    const G = LUFT * abluft + UA;                                    // W pro K, Licht an
    const Gn = LUFT * abluft * NACHT_ABLUFT + UA;                    // W pro K, Licht aus

    const an = raum + (led + extra) / G;
    const aus = raum + extra / Gn;
    const sAn = stufe(an, ziel.an), sAus = stufe(aus, ziel.aus);

    $("tempAn").textContent = grad(an);
    $("tempAus").textContent = grad(aus);
    for (const [id, s] of [["statusAn", sAn], ["statusAus", sAus]]) { $(id).className = "status " + s; $(id).textContent = STUFE_TEXT[s]; }
    $("zielAn").textContent = t(`Ziel ${ziel.an[0]}–${ziel.an[2]} °C`, `target ${ziel.an[0]}–${ziel.an[2]} °C`);
    $("zielAus").textContent = t(`Ziel ${ziel.aus[0]}–${ziel.aus[2]} °C`, `target ${ziel.aus[0]}–${ziel.aus[2]} °C`);

    // ---------- Was wird gebraucht? ----------
    const punkte = [];
    let heizung = 0, kuehlung = 0, abluftNoetig = 0, dimmen = null;

    // Heizen: bis knapp über die Untergrenze
    const fehltAus = (ziel.aus[0] + 1 - raum) * Gn - extra;
    const fehltAn = (ziel.an[0] + 1 - raum) * G - (led + extra);
    const fehlt = Math.max(0, fehltAus, fehltAn);
    if (fehlt > 0) {
      heizung = HEIZER.find(w => w >= fehlt * 1.25) || Math.ceil(fehlt * 1.25 / 100) * 100;
      punkte.push(t(
        `<b>Heizung mit ca. ${zahl(heizung)} W</b> (gerechnet: ${zahl(fehlt)} W plus Reserve). Am besten ein kleiner Zeltheizer oder Heizlüfter mit Thermostat, der nur läuft, wenn es zu kalt wird.`,
        `<b>A heater of about ${zahl(heizung)} W</b> (calculated: ${zahl(fehlt)} W plus reserve). A small tent heater with a thermostat works best, so it only runs when it gets too cold.`));
      if (sAus === "low") punkte.push(t(
        "Nachts zählt jedes Grad: Abluft bei Licht aus <b>so weit wie möglich drosseln</b> (Controller) und das Zelt nicht direkt auf kalten Boden stellen (Styropor- oder Holzplatte drunter).",
        "At night every degree counts: <b>turn the exhaust down</b> as far as possible while lights are off, and don't put the tent directly on a cold floor (use a foam or wooden board)."));
    }

    // Kühlen
    if (an > ziel.an[2]) {
      const zielT = ziel.an[2] - 1;
      if (raum < zielT - 0.5) {
        abluftNoetig = Math.ceil(((led + extra) / (zielT - raum) - UA) / LUFT / 10) * 10;
        const nenn = Math.ceil(abluftNoetig / 0.65 / 10) * 10;
        punkte.push(t(
          `<b>Mehr Abluft: ca. ${zahl(abluftNoetig)} m³/h</b> echte Leistung. Mit Aktivkohlefilter schafft ein Lüfter nur ca. 65 % seiner Nennleistung, also einen mit mindestens <b>${zahl(nenn)} m³/h</b> nehmen. Den passenden Lüfter findest du im <a href="zelt-rechner.html">Abluft-Rechner</a>.`,
          `<b>More exhaust: about ${zahl(abluftNoetig)} m³/h</b> of real airflow. With a carbon filter a fan only moves about 65 % of its rating, so pick one with at least <b>${zahl(nenn)} m³/h</b> (${zahl(nenn * 0.589)} CFM). Size it in the <a href="grow-tent-calculator.html">tent & fan calculator</a>.`));
      } else {
        const maxLed = (zielT - raum) * G - extra;
        if (maxLed > 30 && maxLed < led) {
          dimmen = Math.floor(maxLed / 10) * 10;
          punkte.push(t(
            `Dein Raum ist selbst zu warm, mehr Abluft hilft kaum. <b>LED auf ca. ${zahl(dimmen)} W dimmen</b> oder das Licht in die kühlen Nachtstunden legen.`,
            `Your room itself is too warm, so more exhaust barely helps. <b>Dim the LED to about ${zahl(dimmen)} W</b> or run the lights during the cool night hours.`));
        }
        const Gk = UA + LUFT * abluft * 0.2;
        kuehlung = Math.ceil(((led + extra) + (raum - zielT) * Gk) / 50) * 50;
        punkte.push(t(
          `<b>Klimagerät mit mind. ${zahl(kuehlung)} W Kühlleistung</b> (${zahl(kuehlung * 3.412)} BTU/h), wenn du nicht dimmen willst. Mobile Klimageräte haben meist 2.000 W oder mehr, das reicht für die meisten Zelte. Die warme Abluft des Geräts muss nach draußen.`,
          `<b>An AC unit with at least ${zahl(kuehlung)} W cooling</b> (${zahl(kuehlung * 3.412)} BTU/h) if you don't want to dim. Portable AC units usually have 2,000 W (7,000 BTU) or more, which covers most tents. Its hot exhaust has to go outside.`));
      }
      punkte.push(t(
        "Sommer-Trick: <b>Licht nachts laufen lassen</b> (z. B. 20–8 Uhr). Dann fällt die Lampenwärme in die kühlste Zeit des Tages.",
        "Summer trick: <b>run the lights at night</b> (e.g. 8 pm–8 am), so the lamp's heat falls into the coolest part of the day."));
    }

    // Zu kühl bei Licht an, aber kein Heizbedarf gerechnet (sehr knapp) → Abluft drosseln
    if (sAn === "low" && !heizung) punkte.push(t("Abluft bei Licht an etwas drosseln, dann bleibt mehr Lampenwärme im Zelt.", "Turn the exhaust down a little while lights are on to keep more of the lamp's heat in the tent."));

    const diff = an - aus;
    if ($("phase").value === "bluete" && diff > 8) punkte.push(t(
      `Zwischen Licht an und aus liegen ca. ${zahl(diff)} °C. In der Blüte sind bis ca. 5–8 °C normal, mehr fördert Feuchtigkeit und Schimmel in der Nacht.`,
      `There are about ${zahl(diff)} °C between lights on and off. Up to 5–8 °C is normal in flower, more raises night-time humidity and mould risk.`));

    if (!punkte.length) punkte.push(t(
      "<b>Alles im grünen Bereich.</b> Mit deinem Setup brauchst du weder Heizung noch Kühlung. Kontrolliere die Werte trotzdem mit einem Thermo-Hygrometer im Zelt.",
      "<b>All good.</b> Your setup needs neither heating nor cooling. Still check the values with a thermo-hygrometer in the tent."));
    $("massnahmen").innerHTML = punkte.map(p => `<li>${p}</li>`).join("");

    $("kzHeizung").textContent = heizung ? `${zahl(heizung)} W` : "–";
    $("kzAbluft").textContent = `${zahl(abluftNoetig || abluft)} m³/h`;
    $("kzKuehlung").textContent = kuehlung ? `${zahl(kuehlung)} W` : "–";
    $("kzDiff").textContent = `${zahl(diff, 1)} °C`;

    const karte = document.querySelector(".card.ergebnis");
    karte.dataset.zustand = sAn === "ok" && sAus === "ok" ? "ok" : (sAn === "high" ? "high" : "low");
    karte.dataset.bedarf = heizung ? "heizen" : kuehlung ? "klima" : abluftNoetig ? "abluft" : "";
    karte.dataset.heizung = heizung; karte.dataset.abluft = abluftNoetig;
  }

  window.berechne = berechne;
  document.querySelectorAll("main input, main select").forEach(el => {
    el.addEventListener("input", berechne);
    el.addEventListener("change", berechne);
  });
  $("raumwahl").addEventListener("change", e => { if (e.target.value) { $("raumTemp").value = e.target.value; berechne(); } });
  $("zeltwahl").addEventListener("change", e => {
    const [b, tf, h] = e.target.value.split("x");
    if (b) { $("breite").value = b; $("tiefe").value = tf; $("hoehe").value = h; berechne(); }
  });
  berechne();
})();
