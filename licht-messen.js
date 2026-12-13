// ============================================================
// GROW-RECHNER – Licht messen mit der Handykamera (DE + EN)
// ============================================================
// Verfahren: Foto von einem weißen Blatt Papier auf Höhe der Pflanzenspitzen.
// Aus Belichtungszeit, Blende und ISO (EXIF der Fotodatei) plus der gemessenen
// Bildhelligkeit ergibt sich die Leuchtdichte des Papiers, daraus die
// Beleuchtungsstärke in Lux und je nach Lampentyp die PPFD (µmol/m²/s).
// Das Foto bleibt auf dem Gerät. Genauigkeit etwa ±30 %, mit Kalibrierung besser.
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("lichtMesser");
  if (!box) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const K = 12.5;            // Kalibrierkonstante von Belichtungsmessern (ISO 2720)
  const RHO = 0.85;          // Reflexionsgrad von weißem Druckerpapier
  // µmol/m²/s pro Lux je Lichtquelle (gängige Umrechnungswerte)
  const LAMPEN = {
    led: [0.0146, t("LED weiß / Vollspektrum", "White / full-spectrum LED")],
    ledwarm: [0.0152, t("LED warmweiß (rötlich)", "Warm white LED (reddish)")],
    ndl: [0.0122, t("Natriumdampf (NDL / HPS)", "High pressure sodium (HPS)")],
    cmh: [0.0141, t("Keramik-Metallhalogen (CMH / LEC)", "Ceramic metal halide (CMH / LEC)")],
    sonne: [0.0185, t("Sonne (draußen, Fenster)", "Sunlight (outdoor, window)")]
  };
  const KAL_KEY = "grow-rechner:licht-kalibrierung";
  let kalib = 1;
  try { kalib = Number(localStorage.getItem(KAL_KEY)) || 1; } catch (e) {}
  const messungen = [];
  const fmt = (n, s = 0) => Number(n).toLocaleString(EN ? "en-US" : "de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });

  // ---------- EXIF lesen (JPEG, APP1) ----------
  function exifLesen(buf) {
    const v = new DataView(buf);
    if (v.getUint16(0) !== 0xFFD8) return null;
    let o = 2;
    while (o + 4 < v.byteLength) {
      const marker = v.getUint16(o), laenge = v.getUint16(o + 2);
      if (marker === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) return tiff(v, o + 10);
      if ((marker & 0xFF00) !== 0xFF00) break;
      o += 2 + laenge;
    }
    return null;
  }
  function tiff(v, start) {
    const le = v.getUint16(start) === 0x4949;
    const u16 = p => v.getUint16(p, le), u32 = p => v.getUint32(p, le), s32 = p => v.getInt32(p, le);
    const werte = {};
    const ifd = (off, tags) => {
      const n = u16(start + off);
      for (let i = 0; i < n; i++) {
        const e = start + off + 2 + i * 12, tag = u16(e), typ = u16(e + 2), wert = e + 8;
        if (!tags[tag]) continue;
        if (typ === 3) werte[tags[tag]] = u16(wert);
        else if (typ === 4) werte[tags[tag]] = u32(wert);
        else if (typ === 5 || typ === 10) { const p = start + u32(wert); werte[tags[tag]] = (typ === 5 ? u32(p) / u32(p + 4) : s32(p) / s32(p + 4)); }
      }
    };
    ifd(u32(start + 4), { 0x8769: "exifIfd", 0x0110: "modell" });
    if (werte.exifIfd) ifd(werte.exifIfd, { 0x829A: "zeit", 0x829D: "blende", 0x8827: "iso", 0x9204: "korrektur", 0x9203: "bv" });
    return werte;
  }

  // ---------- Bildhelligkeit (Mitte des Bildes, linear) ----------
  async function helligkeit(datei) {
    const bild = await createImageBitmap(datei);
    const w = 160, h = Math.round(160 * bild.height / bild.width);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d"); x.drawImage(bild, 0, 0, w, h); bild.close && bild.close();
    const d = x.getImageData(Math.round(w * .25), Math.round(h * .25), Math.round(w * .5), Math.round(h * .5)).data;
    const lin = c8 => { const s = c8 / 255; return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
    let summe = 0, hell = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      const y = 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]);
      summe += y; if (d[i] > 250 && d[i + 1] > 250 && d[i + 2] > 250) hell++; n++;
    }
    return { y: summe / n, ueberbelichtet: hell / n };
  }

  function bewerten(ppfd) {
    const B = [[100, t("Sehr wenig Licht. Reicht höchstens für Stecklinge.", "Very little light. Only enough for clones.")],
      [300, t("Gut für Keimlinge und Stecklinge.", "Good for seedlings and clones.")],
      [600, t("Gut für die Wachstumsphase.", "Good for veg.")],
      [900, t("Gut für die Blüte.", "Good for flower.")],
      [1100, t("Sehr viel Licht. Nur in der Blüte mit gutem Klima sinnvoll, Spitzen beobachten.", "A lot of light. Only useful in flower with good climate, watch the tips.")],
      [1e9, t("Zu viel ohne zusätzliches CO₂. Lampe höher hängen oder dimmen.", "Too much without added CO₂. Raise or dim the lamp.")]];
    return B.find(([g]) => ppfd < g)[1];
  }

  async function messen(datei) {
    $("lmInfo").textContent = t("Wird ausgewertet …", "Analysing …");
    const ex = exifLesen(await datei.arrayBuffer());
    if (!ex || !ex.zeit || !ex.blende || !ex.iso) {
      $("lmInfo").innerHTML = t("In diesem Foto fehlen die Belichtungsdaten (Belichtungszeit, Blende, ISO). Bitte direkt mit der Kamera über den Knopf aufnehmen, nicht aus einem Messenger oder Screenshot. Manche Handys entfernen die Daten, dann geht die Messung leider nicht.",
        "This photo has no exposure data (shutter speed, aperture, ISO). Please take it with the camera via the button, not from a messenger or screenshot. Some phones strip this data, then measuring doesn't work.");
      return;
    }
    const h = await helligkeit(datei);
    if (h.ueberbelichtet > 0.3) { $("lmInfo").textContent = t("Das Papier ist zu hell (überbelichtet). Halte das Handy etwas schräger oder weiter weg und probier es noch einmal.", "The paper is overexposed. Hold the phone at more of an angle or further away and try again."); return; }
    if (h.y < 0.02) { $("lmInfo").textContent = t("Das Bild ist fast schwarz. Liegt das Papier wirklich im Licht?", "The image is almost black. Is the paper really in the light?"); return; }
    const faktor = Math.min(4, Math.max(0.25, h.y / 0.18));
    const leuchtdichte = K * ex.blende * ex.blende / (ex.zeit * ex.iso) * faktor;   // cd/m²
    const lux = Math.PI * leuchtdichte / RHO * kalib;
    const lampe = LAMPEN[$("lmLampe").value];
    const ppfd = lux * lampe[0];
    const m = { nr: messungen.length + 1, ort: $("lmOrt").value.trim() || t(`Punkt ${messungen.length + 1}`, `Spot ${messungen.length + 1}`), lux, ppfd, ex };
    messungen.push(m);
    zeigen();
    $("lmInfo").textContent = "";
    $("lmOrt").value = "";
  }

  function zeigen() {
    if (!messungen.length) { $("lmErgebnis").hidden = true; return; }
    const letzte = messungen[messungen.length - 1], stunden = Number($("lmStunden").value) || 18;
    const mittel = messungen.reduce((s, m) => s + m.ppfd, 0) / messungen.length;
    const min = Math.min(...messungen.map(m => m.ppfd));
    $("lmErgebnis").hidden = false;
    $("lmPpfd").textContent = fmt(Math.round(letzte.ppfd / 10) * 10);
    $("lmBewertung").textContent = bewerten(letzte.ppfd);
    $("lmDetails").textContent = t(`≈ ${fmt(Math.round(letzte.lux / 100) * 100)} Lux · DLI bei ${stunden} h Licht: ${fmt(letzte.ppfd * stunden * 0.0036, 1)} mol/m²/Tag · Foto: 1/${Math.round(1 / letzte.ex.zeit)} s, f/${fmt(letzte.ex.blende, 1)}, ISO ${letzte.ex.iso}`,
      `≈ ${fmt(Math.round(letzte.lux / 100) * 100)} lux · DLI at ${stunden} h of light: ${fmt(letzte.ppfd * stunden * 0.0036, 1)} mol/m²/day · Photo: 1/${Math.round(1 / letzte.ex.zeit)} s, f/${fmt(letzte.ex.blende, 1)}, ISO ${letzte.ex.iso}`);
    $("lmListe").innerHTML = messungen.map(m => `<tr><td>${m.ort.replace(/[<>&]/g, "")}</td><td><strong>${fmt(Math.round(m.ppfd / 10) * 10)}</strong></td></tr>`).join("") +
      (messungen.length > 1 ? `<tr><td>${t("Durchschnitt", "Average")}</td><td><strong>${fmt(Math.round(mittel / 10) * 10)}</strong></td></tr><tr><td>${t("Gleichmäßigkeit (Minimum ÷ Durchschnitt)", "Uniformity (min ÷ average)")}</td><td><strong>${fmt(min / mittel * 100)} %</strong></td></tr>` : "");
    $("lmGleich").textContent = messungen.length > 1 ? (min / mittel < 0.7 ? t("Ungleichmäßig: Am Rand kommt deutlich weniger an. Lampe höher hängen oder Pflanzen in der Mitte tiefer ziehen.", "Uneven: the edges get much less. Raise the lamp or train the middle plants lower.") : t("Schön gleichmäßig verteilt.", "Nicely even.")) : t("Tipp: Miss auch die Ecken, dann siehst du, wie gleichmäßig das Licht verteilt ist.", "Tip: also measure the corners to see how evenly the light is spread.");
  }

  // ---------- Kalibrieren mit echtem Messgerät ----------
  $("lmKalib").addEventListener("click", () => {
    if (!messungen.length) { alert(t("Erst eine Messung machen, dann am gleichen Punkt den Wert vom Messgerät eintragen.", "Take a measurement first, then enter your meter's value for the same spot.")); return; }
    const echt = Number(String(prompt(t("PPFD vom Messgerät am gleichen Punkt (µmol/m²/s):", "PPFD from your meter at the same spot (µmol/m²/s):")) || "").replace(",", "."));
    if (!(echt > 0)) return;
    const l = messungen[messungen.length - 1], neu = kalib * echt / l.ppfd;
    if (neu < 0.2 || neu > 5) { alert(t("Der Unterschied ist sehr groß. Bitte die Messung wiederholen.", "The difference is very large. Please repeat the measurement.")); return; }
    kalib = neu; try { localStorage.setItem(KAL_KEY, String(kalib)); } catch (e) {}
    messungen.forEach(m => { m.lux *= echt / l.ppfd; m.ppfd *= echt / l.ppfd; });
    zeigen(); $("lmKalibInfo").textContent = t(`Kalibriert (Faktor ${fmt(kalib, 2)}). Gilt für dieses Handy.`, `Calibrated (factor ${fmt(kalib, 2)}). Applies to this phone.`);
  });
  $("lmKalibWeg").addEventListener("click", () => { kalib = 1; try { localStorage.removeItem(KAL_KEY); } catch (e) {} $("lmKalibInfo").textContent = t("Kalibrierung zurückgesetzt.", "Calibration reset."); });
  if (kalib !== 1) $("lmKalibInfo").textContent = t(`Kalibriert (Faktor ${fmt(kalib, 2)}).`, `Calibrated (factor ${fmt(kalib, 2)}).`);

  $("lmLampe").innerHTML = Object.entries(LAMPEN).map(([k, [, n]]) => `<option value="${k}">${n}</option>`).join("");
  $("lmFoto").addEventListener("change", () => { const f = $("lmFoto").files[0]; if (f) messen(f).catch(x => { $("lmInfo").textContent = t("Das Foto konnte nicht gelesen werden.", "The photo could not be read.") + " " + x.message; }); $("lmFoto").value = ""; });
  $("lmLampe").addEventListener("change", () => {
    const f = LAMPEN[$("lmLampe").value][0];
    messungen.forEach(m => { m.ppfd = m.lux * f; }); zeigen();
  });
  $("lmStunden").addEventListener("input", zeigen);
  $("lmNeu").addEventListener("click", () => { messungen.length = 0; zeigen(); });
})();
