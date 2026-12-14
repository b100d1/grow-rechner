// ============================================================
// GROW-RECHNER – Live-Klima per Bluetooth (DE + EN)
// ============================================================
// Verbindet günstige Bluetooth-Thermo-Hygrometer direkt mit dem Browser (Web Bluetooth,
// Chrome auf Android, Windows, Mac, ChromeOS) und zeigt Temperatur, Luftfeuchte und VPD live.
// Unterstützt:
//  • Xiaomi Mijia LYWSD03MMC, MHO-C401, LYWSD02 mit Original-Firmware (Xiaomi-Dienst)
//  • Sensoren mit Bluetooth-Standard „Environmental Sensing“ (z. B. pvvx/ATC-Firmware, ESP32)
// Messwerte bleiben auf dem Gerät.
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("klimaLive");
  if (!box) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const XIAOMI = "ebe0ccb0-7a0a-4b0c-8a1a-6ff2997da3a6";
  const XIAOMI_WERT = "ebe0ccc1-7a0a-4b0c-8a1a-6ff2997da3a6";
  const ESS = 0x181a, ESS_TEMP = 0x2a6e, ESS_RH = 0x2a6f;
  const ZIELE = { steckling: [0.4, 0.8], wachstum: [0.8, 1.2], bluete: [1.2, 1.6] };
  const KEY = "grow-rechner:klima-live";
  const fmt = (n, s = 1) => Number(n).toLocaleString(EN ? "en-US" : "de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });
  const us = () => typeof window.usEinheiten === "function" && EN && window.usEinheiten();

  // ---------- Dekodieren (auch für Tests) ----------
  function xiaomiLesen(dv) {          // int16 LE Temperatur/100, uint8 Feuchte, uint16 LE Batterie mV
    if (dv.byteLength < 3) return null;
    const r = { temp: dv.getInt16(0, true) / 100, rh: dv.getUint8(2) };
    if (dv.byteLength >= 5) r.volt = dv.getUint16(3, true) / 1000;
    return r;
  }
  const essTemp = dv => dv.getInt16(0, true) / 100;
  const essRh = dv => dv.getUint16(0, true) / 100;
  function svp(tc) { return 0.6108 * Math.exp((17.27 * tc) / (tc + 237.3)); }
  function vpd(temp, rh, offset) { return svp(temp - offset) - svp(temp) * rh / 100; }
  window.KLIMA_LIVE_TEST = { xiaomiLesen, essTemp, essRh, vpd };

  // ---------- Zustand ----------
  let geraet = null, werte = [], letzt = { temp: null, rh: null }, zeichenTimer = null;
  try { const g = JSON.parse(localStorage.getItem(KEY) || "{}"); if (g.phase) $("klPhase").value = g.phase; if (g.offset != null) $("klOffset").value = g.offset; } catch (e) {}
  const merken = () => { try { localStorage.setItem(KEY, JSON.stringify({ phase: $("klPhase").value, offset: $("klOffset").value })); } catch (e) {} };
  ["klPhase", "klOffset"].forEach(id => $(id).addEventListener("change", () => { merken(); anzeigen(); }));

  function neuerWert(temp, rh, volt) {
    if (temp != null) letzt.temp = temp;
    if (rh != null) letzt.rh = rh;
    if (volt != null) letzt.volt = volt;
    if (letzt.temp == null || letzt.rh == null) return;
    const jetzt = Date.now();
    const vorher = werte[werte.length - 1];
    if (!vorher || jetzt - vorher.t > 4000) werte.push({ t: jetzt, temp: letzt.temp, rh: letzt.rh });
    else Object.assign(vorher, { temp: letzt.temp, rh: letzt.rh });
    if (werte.length > 2000) werte.shift();
    anzeigen();
  }
  window.KLIMA_LIVE_TEST.neuerWert = neuerWert;

  function anzeigen() {
    if (letzt.temp == null || letzt.rh == null) return;
    $("klWerte").hidden = false;
    const offset = parseFloat(String($("klOffset").value).replace(",", ".")) || 0;
    const v = vpd(letzt.temp, letzt.rh, offset);
    const [lo, hi] = ZIELE[$("klPhase").value] || ZIELE.wachstum;
    $("klTemp").textContent = us() ? fmt(letzt.temp * 9 / 5 + 32) + " °F" : fmt(letzt.temp) + " °C";
    $("klRh").textContent = fmt(letzt.rh, 0) + " %";
    $("klVpd").textContent = fmt(v, 2);
    const ok = v >= lo && v <= hi;
    $("klVpdBox").style.borderColor = ok ? "var(--accent)" : "#e0a84f";
    const zielRh = Math.max(0, Math.min(100, (svp(letzt.temp - offset) - (lo + hi) / 2) / svp(letzt.temp) * 100));
    $("klUrteil").innerHTML = ok ? t(`✅ Im Zielbereich (${fmt(lo)}–${fmt(hi)} kPa).`, `✅ In range (${fmt(lo)}–${fmt(hi)} kPa).`)
      : (v < lo ? t(`⬇️ VPD zu niedrig: Luft zu feucht. Ziel: etwa ${fmt(zielRh, 0)} % Luftfeuchte bei dieser Temperatur.`, `⬇️ VPD too low: air too humid. Aim for about ${fmt(zielRh, 0)} % humidity at this temperature.`)
               : t(`⬆️ VPD zu hoch: Luft zu trocken. Ziel: etwa ${fmt(zielRh, 0)} % Luftfeuchte bei dieser Temperatur.`, `⬆️ VPD too high: air too dry. Aim for about ${fmt(zielRh, 0)} % humidity at this temperature.`));
    if (werte.length) {
      const min = k => Math.min(...werte.map(w => w[k])), max = k => Math.max(...werte.map(w => w[k]));
      const tt = x => (us() ? fmt(x * 9 / 5 + 32) + " °F" : fmt(x) + " °C");
      $("klMinMax").textContent = t(`Seit Verbindung: ${tt(min("temp"))} bis ${tt(max("temp"))}, ${fmt(min("rh"), 0)} bis ${fmt(max("rh"), 0)} % Luftfeuchte.`, `Since connecting: ${tt(min("temp"))} to ${tt(max("temp"))}, ${fmt(min("rh"), 0)} to ${fmt(max("rh"), 0)} % humidity.`) +
        (letzt.volt ? " " + t("Batterie", "Battery") + ` ${fmt(letzt.volt, 2)} V` : "");
    }
    if (!zeichenTimer) zeichenTimer = setTimeout(() => { zeichenTimer = null; kurve(); }, 500);
  }

  function kurve() {
    if (werte.length < 2) { $("klKurve").innerHTML = ""; return; }
    const W = 720, H = 220, L = 10, O = 10, U = 24;
    const offset = parseFloat(String($("klOffset").value).replace(",", ".")) || 0;
    const v = werte.map(w => vpd(w.temp, w.rh, offset));
    const [lo, hi] = ZIELE[$("klPhase").value] || ZIELE.wachstum;
    const min = Math.min(0.2, ...v, lo - 0.2), max = Math.max(2, ...v, hi + 0.2);
    const t0 = werte[0].t, t1 = werte[werte.length - 1].t;
    const x = tt => L + (tt - t0) / Math.max(1, t1 - t0) * (W - 2 * L), y = z => O + (1 - (z - min) / (max - min)) * (H - O - U);
    const pfad = werte.map((w, i) => `${i ? "L" : "M"}${x(w.t).toFixed(1)} ${y(v[i]).toFixed(1)}`).join(" ");
    const uhr = tt => new Date(tt).toLocaleTimeString(EN ? "en-GB" : "de-DE", { hour: "2-digit", minute: "2-digit" });
    $("klKurve").innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${t("VPD-Verlauf", "VPD history")}">
      <rect x="${L}" y="${y(hi).toFixed(1)}" width="${W - 2 * L}" height="${(y(lo) - y(hi)).toFixed(1)}" fill="var(--accent,#9be15d)" opacity=".15"/>
      <path d="${pfad}" fill="none" stroke="var(--accent,#9be15d)" stroke-width="4" stroke-linejoin="round"/>
      <text x="${L}" y="${H - 4}" font-size="20" fill="currentColor" opacity=".6">${uhr(t0)}</text>
      <text x="${W - L}" y="${H - 4}" font-size="20" fill="currentColor" opacity=".6" text-anchor="end">${uhr(t1)}</text></svg>`;
  }

  // ---------- Bluetooth ----------
  async function verbinden() {
    $("klInfo").textContent = "";
    try {
      geraet = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: "LYWSD" }, { namePrefix: "MHO" }, { namePrefix: "ATC" }, { namePrefix: "pvvx" }, { services: [ESS] }],
        optionalServices: [XIAOMI, ESS]
      });
    } catch (e) {
      if (e && e.name !== "NotFoundError") $("klInfo").textContent = t("Verbindung abgebrochen.", "Connection cancelled.");
      return;
    }
    geraet.addEventListener("gattserverdisconnected", neuVerbinden);
    $("klInfo").textContent = t("Verbinde mit ", "Connecting to ") + (geraet.name || t("Sensor", "sensor")) + " …";
    absichtlichGetrennt = false; versuche = 0;
    await koppeln();
  }

  // Verbindung aufbauen und Werte abonnieren (auch nach einem Abbruch)
  let absichtlichGetrennt = false, versuche = 0;
  async function neuVerbinden() {
    knoepfe(false);
    if (absichtlichGetrennt || !geraet) return;
    if (versuche >= 5) { $("klInfo").textContent = t("Verbindung getrennt. Sensor in der Nähe? Einfach neu verbinden.", "Disconnected. Is the sensor close by? Just connect again."); return; }
    versuche++;
    $("klInfo").textContent = t(`Verbindung weg, verbinde neu (Versuch ${versuche}) …`, `Connection lost, reconnecting (attempt ${versuche}) …`);
    setTimeout(koppeln, 2000 * versuche);
  }
  async function koppeln() {
    try {
      const server = await geraet.gatt.connect();
      let ok = false;
      try {
        const dienst = await server.getPrimaryService(XIAOMI);
        const ch = await dienst.getCharacteristic(XIAOMI_WERT);
        ch.addEventListener("characteristicvaluechanged", e => { const r = xiaomiLesen(e.target.value); if (r) neuerWert(r.temp, r.rh, r.volt); });
        await ch.startNotifications(); ok = true;
      } catch (e) {}
      if (!ok) {
        const dienst = await server.getPrimaryService(ESS);
        const ct = await dienst.getCharacteristic(ESS_TEMP), cr = await dienst.getCharacteristic(ESS_RH);
        ct.addEventListener("characteristicvaluechanged", e => neuerWert(essTemp(e.target.value), null));
        cr.addEventListener("characteristicvaluechanged", e => neuerWert(null, essRh(e.target.value)));
        try { await ct.startNotifications(); await cr.startNotifications(); } catch (e) {}
        neuerWert(essTemp(await ct.readValue()), essRh(await cr.readValue()));
        ok = true;
      }
      $("klInfo").textContent = t("Verbunden mit ", "Connected to ") + (geraet.name || t("Sensor", "sensor")) + t(". Der erste Wert kommt in wenigen Sekunden.", ". First reading arrives in a few seconds.");
      knoepfe(true); versuche = 0;
    } catch (e) {
      if (versuche > 0) return neuVerbinden();
      $("klInfo").textContent = t("Dieser Sensor wird nicht unterstützt oder ist gerade mit einer anderen App verbunden. Schließ die Hersteller-App und versuch es noch einmal.", "This sensor isn't supported or is connected to another app. Close the manufacturer app and try again.");
      absichtlichGetrennt = true; try { geraet.gatt.disconnect(); } catch (x) {}
    }
  }
  function knoepfe(verbunden) { $("klVerbinden").hidden = verbunden; $("klTrennen").hidden = !verbunden; }
  $("klTrennen").addEventListener("click", () => { absichtlichGetrennt = true; try { geraet && geraet.gatt.disconnect(); } catch (e) {} knoepfe(false); $("klInfo").textContent = ""; });
  $("klVerbinden").addEventListener("click", verbinden);
  // Mittelwerte der Messung als Eintrag ins Grow-Tagebuch (aktiver Grow, gleiche Datenstruktur wie tagebuch.js)
  function insTagebuch() {
    if (!werte.length) return;
    let D = null, aktiv = null;
    try { D = JSON.parse(localStorage.getItem("grow-rechner:tagebuch2")); aktiv = localStorage.getItem("grow-rechner:tagebuch2-aktiv"); } catch (e) {}
    const g = D && Array.isArray(D.grows) ? (D.grows.find(x => x.id === aktiv) || D.grows[D.grows.length - 1]) : null;
    if (!g) { $("klTbInfo").innerHTML = t('Du hast noch keinen Grow im <a href="tagebuch.html">Grow-Tagebuch</a>. Leg zuerst einen an.', 'You have no grow in the <a href="diary.html">grow diary</a> yet. Create one first.'); return; }
    const mittel = k => werte.reduce((a, w) => a + w[k], 0) / werte.length;
    const temp = Math.round(mittel("temp") * 10) / 10, rf = Math.round(mittel("rh"));
    const offset = parseFloat(String($("klOffset").value).replace(",", ".")) || 2;
    const d = new Date(), heute = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    D.eintraege.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), grow: g.id, datum: heute, temp, rf, vpd: Math.max(0, vpd(temp, rf, offset)), versatz: offset,
      ec: null, ph: null, ppfd: null, wasser: null, notiz: (werte.length === 1 ? t("Live-Klima (Bluetooth)", "Live climate (Bluetooth)") : t(`Live-Klima (Bluetooth), Mittel aus ${werte.length} Messungen`, `Live climate (Bluetooth), average of ${werte.length} readings`)), quelle: "bluetooth" });
    try { localStorage.setItem("grow-rechner:tagebuch2", JSON.stringify(D)); } catch (e) { $("klTbInfo").textContent = t("Speichern nicht möglich.", "Could not save."); return; }
    $("klTbInfo").innerHTML = t(`✅ Im Tagebuch bei „${g.name.replace(/[<>&]/g, "")}“ gespeichert: ${fmt(temp)} °C, ${rf} %. <a href="tagebuch.html">Ansehen →</a>`, `✅ Saved to “${g.name.replace(/[<>&]/g, "")}” in your diary: ${fmt(temp)} °C, ${rf} %. <a href="diary.html">View →</a>`);
  }
  $("klTagebuch").addEventListener("click", insTagebuch);
  $("klCsv").addEventListener("click", () => {
    if (!werte.length) return;
    const zeilen = ["zeit,temperatur_c,luftfeuchte_prozent"].concat(werte.map(w => `${new Date(w.t).toISOString()},${w.temp.toFixed(2)},${w.rh.toFixed(1)}`));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([zeilen.join("\n")], { type: "text/csv" }));
    a.download = "klima-live.csv"; a.click();
  });

  if (!navigator.bluetooth) {
    $("klVerbinden").disabled = true;
    $("klInfo").innerHTML = t("Dieser Browser kann kein Bluetooth. Nimm <b>Chrome</b> auf Android oder am PC. Auf dem iPhone geht es mit der kostenlosen App <b>Bluefy</b>.", "This browser has no Bluetooth. Use <b>Chrome</b> on Android or desktop. On iPhone, the free <b>Bluefy</b> app works.");
  }
})();
