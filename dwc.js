// ============================================================
// GROW-RECHNER – DWC-Rechner (Deep Water Culture), DE + EN
// ============================================================
// Nutzt die Hydro-Schemata aus duenger-vorlagen.js.
//   Komplettwechsel: volle Dosis für den ganzen Tank
//   Nachfüllen:      Dosis für die fehlenden Liter, je nach EC im Tank
//                    (EC zu hoch → nur Wasser, im Ziel → halbe Stärke, zu niedrig → volle Stärke)
// pH: Kein Rechner kennt die Stärke deines pH-Mittels und deines Wassers.
//     Darum: sichere Startmenge – oder, wenn eingetragen, der eigene Erfahrungswert (mit 20 % Sicherheitsabschlag).
// ============================================================

(function () {
  const EN = document.documentElement.lang === "en";
  const lang = EN ? "en" : "de";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const lies = id => { const v = parseFloat(String($(id).value).replace(",", ".")); return isNaN(v) ? null : v; };
  const zahl = (w, s = 1) => EN ? w.toFixed(s) : w.toLocaleString("de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });
  const sicher = s => String(s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));

  // Schemata, die für Hydro/DWC gedacht sind
  const HYDRO = ["canna-aqua", "canna-hydro", "tripart-hydro", "athena-pro-konzentrat", "athena-pro-pulver", "hesi-hydro", "plagron-hydro", "dutchpro-hydro", "advanced-ph-perfect"];
  const PH_ZIEL = 5.8, PH_MIN = 5.5, PH_MAX = 6.0;

  // ---------- Auswahl aufbauen ----------
  const sel = $("vorlage");
  sel.innerHTML = HYDRO.filter(k => VORLAGEN[k]).map(k => `<option value="${k}">${VORLAGEN[k].titel[lang]}</option>`).join("") +
    `<option value="eigene">${t("Anderer Dünger (ml pro Liter selbst eintragen)", "Other nutrient (enter ml per liter yourself)")}</option>`;
  const ausLink = new URLSearchParams(location.search).get("vorlage");
  if (ausLink && (HYDRO.includes(ausLink) || ausLink === "eigene")) sel.value = ausLink;

  function wochenAufbauen() {
    const key = sel.value, w = $("woche");
    if (key === "eigene" || w.dataset.vorlage === key) return;
    const alt = w.value;
    w.innerHTML = vorlageWochen(key, lang);
    const plan = growPlanWoche(key, growPlanLesen());
    w.value = plan ? plan.index : (w.dataset.vorlage && VORLAGEN[w.dataset.vorlage].wochen.length === VORLAGEN[key].wochen.length && alt ? alt : VORLAGEN[key].start);
    w.dataset.vorlage = key;
    $("wocheLabel").textContent = VORLAGEN[key].phasen ? "Phase" : t("Woche", "Week");
  }

  // Ziel-EC der gewählten Woche als [min, max]
  function zielEc(key, woche) {
    const v = VORLAGEN[key];
    if (key === "eigene") { const z = lies("eigenEc"); return z ? [z - 0.1, z + 0.1] : null; }
    if (!v || !v.ec) return null;
    const roh = Array.isArray(v.ec) ? v.ec[woche] : v.ec[$("wasser").value][woche];
    if (!roh || !/\d/.test(roh)) return null;
    const z = String(roh).replace(/,/g, ".").match(/[\d.]+/g).map(Number);
    return z.length >= 2 ? [z[0], z[1]] : [z[0] - 0.1, z[0] + 0.1];
  }

  // Eigene Dünger: einfache Liste
  const eigene = [{ name: t("Dünger A", "Part A"), ml: 2 }, { name: t("Dünger B", "Part B"), ml: 2 }];
  function eigeneZeichnen() {
    $("eigeneListe").innerHTML = eigene.map((d, i) => `
      <div class="produkt" data-index="${i}">
        <div><label>${t("Dünger", "Nutrient")}</label><input data-feld="name" value="${sicher(d.name)}"></div>
        <div><label>${t("ml pro Liter", "ml per liter")}</label><input data-feld="ml" type="number" min="0" step="0.1" value="${d.ml}"></div>
        <button class="entfernen" type="button" aria-label="${t("Entfernen", "Remove")}">✕</button>
      </div>`).join("");
  }
  $("eigeneListe").addEventListener("input", e => {
    const z = e.target.closest(".produkt"); if (!z) return;
    const d = eigene[z.dataset.index];
    d[e.target.dataset.feld] = e.target.dataset.feld === "ml" ? (parseFloat(e.target.value) || 0) : e.target.value;
    berechne();
  });
  $("eigeneListe").addEventListener("click", e => {
    if (!e.target.classList.contains("entfernen")) return;
    eigene.splice(e.target.closest(".produkt").dataset.index, 1); eigeneZeichnen(); berechne();
  });
  $("eigeneDazu").addEventListener("click", () => { eigene.push({ name: t("Neuer Dünger", "New nutrient"), ml: 1 }); eigeneZeichnen(); berechne(); });

  const zeile = (name, menge, notiz) => `
    <div style="padding:.6rem 0;border-bottom:1px solid var(--border)">
      <div class="balken-kopf" style="align-items:baseline"><span>${sicher(name)}</span><span>${menge}</span></div>
      ${notiz ? `<div class="ideal" style="margin:0;font-size:.85rem">${notiz}</div>` : ""}
    </div>`;

  // ---------- Rechnen ----------
  function berechne() {
    const key = sel.value, istEigene = key === "eigene";
    document.querySelectorAll(".nur-eigene").forEach(el => el.hidden = !istEigene);
    document.querySelectorAll(".nur-vorlage").forEach(el => el.hidden = istEigene);
    wochenAufbauen();
    $("wasserFeld").hidden = istEigene || !VORLAGEN[key].wasser;

    const tank = Math.max(0, lies("tank") || 0);
    const nachfuellen = $("modus").value === "nachfuellen";
    document.querySelectorAll(".nur-nachfuellen").forEach(el => el.hidden = !nachfuellen);
    const fehlt = Math.min(tank, Math.max(0, lies("fehlt") || 0));
    const woche = parseInt($("woche").value) || 0;
    const ec = lies("ecIst"), ph = lies("phIst"), wt = lies("wasserTemp");
    const ziel = zielEc(key, woche);

    // --- Wie viel Dünger? ---
    let faktor = 1, liter = tank, titel, grund = "";
    if (nachfuellen) {
      liter = fehlt;
      if (ec !== null && ziel && ec > ziel[1]) { faktor = 0; grund = t(`EC im Tank (${zahl(ec, 2)}) liegt über dem Ziel. Die Pflanze trinkt mehr Wasser als sie Nährstoffe aufnimmt: nur Wasser nachfüllen, pH einstellen.`, `Tank EC (${zahl(ec, 2)}) is above target. The plant drinks more water than it takes up nutrients: top up with plain water, adjust pH.`); }
      else if (ec !== null && ziel && ec < ziel[0]) { faktor = 1; grund = t(`EC im Tank (${zahl(ec, 2)}) liegt unter dem Ziel. Die Pflanze ist hungrig: mit voller Stärke nachfüllen.`, `Tank EC (${zahl(ec, 2)}) is below target. The plant is hungry: top up at full strength.`); }
      else { faktor = 0.5; grund = ec !== null && ziel ? t(`EC im Tank (${zahl(ec, 2)}) passt: mit halber Stärke nachfüllen.`, `Tank EC (${zahl(ec, 2)}) is on target: top up at half strength.`)
                                                        : t("Ohne EC-Messung: mit halber Stärke nachfüllen, das ist die sichere Mitte. Mit EC-Wert rechnet der Rechner genauer.", "Without an EC reading: top up at half strength, the safe middle. Enter your EC for a more precise result."); }
      titel = t(`Nachfüllen: ${zahl(fehlt, fehlt % 1 ? 1 : 0)} Liter`, `Top-up: ${zahl(fehlt, fehlt % 1 ? 1 : 0)} liters`);
    } else {
      titel = t(`Komplettwechsel: ${zahl(tank, tank % 1 ? 1 : 0)} Liter`, `Full change: ${zahl(tank, tank % 1 ? 1 : 0)} liters`);
    }

    let html = "", hinweis = [];
    if (faktor === 0) {
      html = `<p><strong>${t("Nur Wasser nachfüllen, kein Dünger.", "Plain water only, no nutrients.")}</strong></p>`;
    } else if (istEigene) {
      const zeilen = eigene.filter(d => d.ml > 0).map(d => zeile(d.name, `<b style="font-size:1.4rem">${zahl(d.ml * liter * faktor)}</b> ml`));
      html = zeilen.length ? zeilen.join("") : `<p class="ideal">${t("Trag oben deine Dünger ein.", "Add your nutrients above.")}</p>`;
      hinweis.push(t("💉 Jeden Dünger einzeln einrühren, A und B nie unverdünnt zusammenkippen. pH ganz zum Schluss einstellen.", "💉 Stir in each nutrient separately, never mix A and B undiluted. Adjust pH last."));
    } else {
      const r = vorlageBerechnen(key, { liter: liter * faktor, woche, wasser: $("wasser").value, optional: $("optional").checked, lang });
      html = r.html; hinweis.push(r.hinweis);
      titel += " · " + r.titelWoche;
    }
    if (faktor === 0.5) titel += t(" · halbe Stärke", " · half strength");
    $("ergebnisTitel").textContent = titel;
    $("ergebnis").innerHTML = (grund ? `<p class="ideal" style="margin-top:0">${grund}</p>` : "") + html;
    $("hinweis").innerHTML = hinweis.join("<br>");

    // --- pH ---
    const status = $("status"), phText = $("phText");
    status.className = "status";
    if (ph === null) {
      status.textContent = t("pH noch nicht gemessen", "pH not measured yet");
      phText.innerHTML = t(`Erst alle Dünger einrühren, 10–15 Minuten sprudeln lassen, dann pH messen. Ziel im DWC: <strong>5,5 – 6,0</strong> (am besten um 5,8).`,
                           `Stir in all nutrients, let the air stone run for 10–15 minutes, then measure pH. DWC target: <strong>5.5 – 6.0</strong> (ideally around 5.8).`);
    } else if (ph >= PH_MIN && ph <= PH_MAX) {
      status.textContent = t(`pH ${zahl(ph)} · passt`, `pH ${zahl(ph)} · on target`); status.classList.add("ok");
      phText.innerHTML = t("Nichts zu tun. Im DWC steigt der pH oft langsam an, also täglich kurz messen.", "Nothing to do. In DWC pH often drifts up slowly, so check it daily.");
    } else {
      const zuNiedrig = ph < PH_MIN, mittel = zuNiedrig ? t("pH-Plus", "pH Up") : t("pH-Minus", "pH Down");
      status.textContent = zuNiedrig ? t(`pH ${zahl(ph)} · zu sauer`, `pH ${zahl(ph)} · too acidic`) : t(`pH ${zahl(ph)} · zu hoch`, `pH ${zahl(ph)} · too high`);
      status.classList.add(zuNiedrig ? "low" : "high");
      const diff = Math.abs(PH_ZIEL - ph);
      // eigener Erfahrungswert: ml / (Liter × pH-Änderung)
      const eMl = lies("erfMl"), eL = lies("erfL"), eV = lies("erfVor"), eN = lies("erfNach");
      const eigen = eMl && eL && eV !== null && eN !== null && Math.abs(eV - eN) >= 0.05 ? eMl / (eL * Math.abs(eV - eN)) : null;
      let menge, wie;
      if (eigen) {
        menge = Math.max(0.1, eigen * tank * diff * 0.8);
        wie = t(`Berechnet aus deinem Erfahrungswert, mit 20 % Sicherheitsabschlag. Das sollte dich auf etwa pH ${zahl(PH_ZIEL)} bringen.`,
                `Based on your own value, with a 20 % safety margin. That should bring you to about pH ${zahl(PH_ZIEL)}.`);
      } else {
        menge = Math.max(0.5, Math.round(tank / 30 * 2) / 2);
        wie = t("Sichere Startmenge zum Herantasten. pH-Mittel sind unterschiedlich stark, darum lieber zweimal wenig als einmal zu viel.",
                "Safe starting dose. pH products differ a lot in strength, so better add a little twice than too much once.");
      }
      phText.innerHTML = `<strong>${zahl(menge)} ml ${mittel}</strong> ${t(`in ${zahl(tank, tank % 1 ? 1 : 0)} Liter`, `into ${zahl(tank, tank % 1 ? 1 : 0)} liters`)}. ${wie}<br>` +
        t(`So geht's: vorher in einem Becher Tankwasser verdünnen, einrühren, 15 Minuten sprudeln lassen, neu messen. Ziel: <strong>5,5 – 6,0</strong>.`,
          `How: dilute in a cup of tank water first, stir in, let it bubble for 15 minutes, measure again. Target: <strong>5.5 – 6.0</strong>.`) +
        (eigen ? "" : `<br><small class="ideal">${t("Tipp: Trag unten ein, wie viel du gebraucht hast. Dann rechnet der Rechner beim nächsten Mal mit deinem echten Wert.", "Tip: enter below how much you needed. Next time the calculator uses your real value.")}</small>`);
    }

    // --- Kennzahlen ---
    $("ecZiel").textContent = ziel ? (key === "eigene" ? zahl((ziel[0] + ziel[1]) / 2, 1) : `${zahl(ziel[0], 1)}–${zahl(ziel[1], 1)}`) : "–";
    const wtEl = $("wtWert"), wtBox = $("wtBox");
    wtBox.dataset.stufe = "";
    if (wt === null) { wtEl.textContent = "–"; $("wtText").textContent = t("Wassertemperatur", "Water temp"); }
    else {
      wtEl.textContent = zahl(wt, 1).replace(/[.,]0$/, "") + " °C";
      const stufe = wt < 16 ? "kalt" : wt <= 21 ? "ok" : wt <= 23 ? "warm" : "heiss";
      wtBox.dataset.stufe = stufe;
      $("wtText").textContent = { kalt: t("zu kalt, Wachstum bremst", "too cold, slows growth"), ok: t("ideal (18–21 °C)", "ideal (18–21 °C)"),
                                  warm: t("grenzwertig warm", "getting warm"), heiss: t("zu warm: Wurzelfäule-Gefahr", "too warm: root rot risk") }[stufe];
    }
    $("pumpe").textContent = tank ? `${Math.ceil(tank / 4)} l/min` : "–";
    const naechster = new Date(); naechster.setDate(naechster.getDate() + 7);
    $("wechsel").textContent = naechster.toLocaleDateString(EN ? "en-GB" : "de-DE", { day: "numeric", month: "short" });
  }

  for (const id of ["vorlage", "tank", "modus", "fehlt", "woche", "phIst", "ecIst", "wasserTemp", "optional", "wasser", "erfMl", "erfL", "erfVor", "erfNach", "eigenEc"])
    $(id).addEventListener("input", berechne);
  eigeneZeichnen();
  berechne();
  window.addEventListener("load", berechne);   // nach gemerkten Werten / geteilten Links
})();
