// ============================================================
// GROW-RECHNER – Zeltwächter: altes Handy bewacht das Zelt (DE + EN)
// ============================================================
// Läuft komplett im Browser des alten Handys im Zelt:
//  • Kamera: misst alle 5 Sekunden die Helligkeit. Erkennt, wann das Licht an-
//    und ausgeht (prüft die Zeitschaltuhr) und Licht in der Dunkelphase (Lichtleck).
//  • Fotos: in der Licht-an-Phase alle X Minuten ein Foto → Zeitraffer-Video.
//  • Mikrofon (optional): merkt, wenn der Lüfter deutlich leiser wird oder ausfällt.
//  • Alarm: Ton/Hinweis auf dem Gerät und optional eine Push-Nachricht aufs eigene
//    Handy über ntfy.sh (kostenlose App, frei wählbares Thema).
// Fotos und Protokoll bleiben im Speicher dieses Geräts (IndexedDB).
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("zeltWaechter");
  if (!box) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const KEY = "grow-rechner:waechter";
  const TAKT = 5000;                 // Messung alle 5 s
  const FOTO_BREITE = 720;
  const zeitText = d => d.toLocaleTimeString(EN ? "en-GB" : "de-DE", { hour: "2-digit", minute: "2-digit" });
  const datumZeit = d => d.toLocaleString(EN ? "en-GB" : "de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

  // ---------- Reine Auswertung (auch für Tests) ----------
  // Bilddaten (RGBA) → mittlere Helligkeit 0..255 und Anteil sehr heller Pixel
  function helligkeit(daten) {
    let s = 0, hell = 0; const n = daten.length / 4;
    for (let i = 0; i < daten.length; i += 4) {
      const y = 0.2126 * daten[i] + 0.7152 * daten[i + 1] + 0.0722 * daten[i + 2];
      s += y; if (y > 200) hell++;
    }
    return { mittel: s / n, hellAnteil: hell / n };
  }
  // Licht an? Mit Hysterese, damit es an der Grenze nicht flackert
  function lichtAn(m, vorher) {
    if (vorher) return m.mittel > 45;
    return m.mittel > 70;
  }
  // Leck in der Dunkelphase: leichte Aufhellung oder einzelne helle Stellen
  function istLeck(m) { return m.mittel > 22 || m.hellAnteil > 0.004; }
  // Soll das Licht laut Plan jetzt an sein? an = Stunde (0–23, auch halbe), dauer in Stunden
  function sollAn(datum, an, dauer) {
    const h = datum.getHours() + datum.getMinutes() / 60;
    return ((h - an + 24) % 24) < dauer;
  }
  // Pegel in dB aus Zeitbereichsdaten (Float32, -1..1)
  function pegel(werte) {
    let s = 0; for (const v of werte) s += v * v;
    return 20 * Math.log10(Math.sqrt(s / werte.length) + 1e-9);
  }
  // Pflanze im Bild: Anteil grüner Pixel, Höhe des grünen Schwerpunkts und der Oberkante (0 = oben, 1 = unten)
  function pflanze(daten, breite, hoehe) {
    let n = 0, sy = 0; const zeilen = new Array(hoehe).fill(0);
    for (let i = 0, p = 0; i < daten.length; i += 4, p++) {
      const r = daten[i] / 255, g = daten[i + 1] / 255, b = daten[i + 2] / 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
      if (mx < 0.15 || d / mx < 0.2 || g !== mx) continue;       // zu dunkel, zu grau oder nicht grün-dominant
      let h = 60 * ((b - r) / d + 2); if (h < 0) h += 360;
      if (h < 65 || h > 170) continue;
      const y = Math.floor(p / breite); n++; sy += y; zeilen[y]++;
    }
    const gesamt = breite * hoehe;
    if (!n) return { gruen: 0, schwer: null, oben: null };
    let acc = 0, oben = 0; for (let y = 0; y < hoehe; y++) { acc += zeilen[y]; if (acc >= n * 0.1) { oben = y; break; } }
    return { gruen: n / gesamt, schwer: sy / n / hoehe, oben: oben / hoehe };
  }
  // Hängen die Blätter? Vergleich mit dem Mittel der letzten 24 Stunden (nur Licht an)
  function haengt(jetzt, vorher) {
    const ok = vorher.filter(a => a.gruen > 0.03);
    if (ok.length < 4 || !jetzt || jetzt.gruen <= 0.03) return false;
    const m = k => ok.reduce((s, a) => s + a[k], 0) / ok.length;
    return jetzt.schwer - m("schwer") >= 0.06 && jetzt.oben - m("oben") >= 0.05 && jetzt.gruen < m("gruen") * 0.92;
  }
  window.WAECHTER_TEST = { helligkeit, lichtAn, istLeck, sollAn, pegel, pflanze, haengt };

  // ---------- Einstellungen ----------
  const felder = ["zwAn", "zwDauer", "zwIntervall", "zwLeck", "zwLuefter", "zwTon", "zwNtfy", "zwRhMax", "zwTMin", "zwTMax", "zwBlaetter", "zwRadio", "zwRadioLaut"];
  function laden() {
    try {
      const g = JSON.parse(localStorage.getItem(KEY) || "{}");
      felder.forEach(id => { const el = $(id); if (!el || g[id] == null) return; if (el.type === "checkbox") el.checked = g[id]; else el.value = g[id]; });
    } catch (e) {}
  }
  function speichern() {
    try { const o = {}; felder.forEach(id => { const el = $(id); o[id] = el.type === "checkbox" ? el.checked : el.value; }); localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  if (!$("zwAn").options.length) for (let h = 0; h < 24; h++) $("zwAn").add(new Option(EN ? String(h).padStart(2, "0") + ":00" : h + " Uhr", h));
  laden();
  felder.forEach(id => $(id).addEventListener("change", speichern));
  $("zwNtfyNeu").addEventListener("click", () => {
    const z = crypto.getRandomValues(new Uint8Array(6)); $("zwNtfy").value = "grow-" + [...z].map(b => b.toString(36).padStart(2, "0")).join("").slice(0, 10);
    speichern(); ntfyLink();
  });
  const ntfyLink = () => {
    const th = $("zwNtfy").value.trim();
    $("zwNtfyLink").innerHTML = th ? `→ <a href="https://ntfy.sh/${encodeURIComponent(th)}" target="_blank" rel="noopener">ntfy.sh/${th.replace(/[<>&"]/g, "")}</a> ${t("auf deinem Handy öffnen oder in der ntfy-App abonnieren", "open on your phone or subscribe in the ntfy app")}` : "";
  };
  $("zwNtfy").addEventListener("input", () => { speichern(); ntfyLink(); });
  ntfyLink();

  // ---------- Speicher (IndexedDB) ----------
  let db = null;
  function dbOeffnen() {
    return new Promise((ok, nein) => {
      const r = indexedDB.open("grow-rechner-waechter", 1);
      r.onupgradeneeded = () => { r.result.createObjectStore("fotos", { keyPath: "t" }); r.result.createObjectStore("log", { keyPath: "t" }); };
      r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error);
    });
  }
  const tx = (store, modus, fn) => new Promise((ok, nein) => { const x = db.transaction(store, modus); const r = fn(x.objectStore(store)); x.oncomplete = () => ok(r && r.result); x.onerror = () => nein(x.error); });
  const alle = store => new Promise(ok => { const r = db.transaction(store).objectStore(store).getAll(); r.onsuccess = () => ok(r.result || []); r.onerror = () => ok([]); });

  // ---------- Protokoll und Alarme ----------
  const SYMBOL = { an: "💡", aus: "🌙", leck: "⚠️", plan: "⏰", luefter: "🌀", start: "▶️", stopp: "⏹️", info: "ℹ️", klima: "🌡️", schimmel: "💦", haengt: "🥀", radio: "🎵" };
  let letzteZeit = 0;   // eindeutiger Schlüssel, auch bei mehreren Einträgen in derselben Millisekunde
  async function protokoll(art, text, alarm) {
    letzteZeit = Math.max(Date.now(), letzteZeit + 1);
    const e = { t: letzteZeit, art, text };
    if (db) await tx("log", "readwrite", s => s.put(e)).catch(() => {});
    logZeigen();
    if (alarm) melden(text);
  }
  window.WAECHTER_TEST.protokoll = (art, text) => protokoll(art, text, false);
  let letzterAlarm = {};
  function melden(text, still) {
    const jetzt = Date.now();
    if (letzterAlarm[text] && jetzt - letzterAlarm[text] < 30 * 60e3) return;   // gleiche Meldung höchstens alle 30 Min.
    letzterAlarm[text] = jetzt;
    if ($("zwTon").checked && !still) piep();
    const th = $("zwNtfy").value.trim();
    if (th) fetch("https://ntfy.sh/" + encodeURIComponent(th), { method: "POST", body: "Zeltwächter: " + text, headers: { "Title": t("Zeltwächter", "Tent guard"), "Tags": "seedling" } }).catch(() => {});
    fernSenden({ meldung: text });
  }

  // ---------- Fernblick: Werte an den privaten Link schicken ----------
  const FERN_URL = window.FERN_URL || "https://grow-rechner-fern.grow-rechner-ki.workers.dev";
  const FERN_KEY = "grow-rechner:fernblick";
  const zufall = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => (b % 36).toString(36)).join("");
  function fern() { try { return JSON.parse(localStorage.getItem(FERN_KEY) || "null"); } catch (e) { return null; } }
  function fernLink(f) { return location.origin + (EN ? "/en/remote-view.html" : "/fernblick.html") + "#" + f.id; }
  function fernZeigen() {
    const f = fern(), an = !!(f && f.an);
    $("zwFern").checked = an;
    $("zwFernBox").hidden = !an;
    if (!an) return;
    const link = fernLink(f);
    $("zwFernLink").value = link;
    $("zwFernOeffnen").href = link;
    const qr = $("zwFernQr");
    if (qr && typeof qrcode === "function") { try { const q = qrcode(0, "M"); q.addData(link); q.make(); qr.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2 }); } catch (e) { qr.innerHTML = ""; } }
  }
  $("zwFern").addEventListener("change", () => {
    let f = fern();
    if ($("zwFern").checked) { f = f && f.id ? { ...f, an: true } : { id: zufall(24), key: zufall(40), an: true }; }
    else if (f) f.an = false;
    try { localStorage.setItem(FERN_KEY, JSON.stringify(f)); } catch (e) {}
    fernZeigen();
    if (f && f.an && strom) fernSenden({}, true);
  });
  $("zwFernKopieren").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("zwFernLink").value); $("zwFernInfo").textContent = t("Kopiert.", "Copied."); } catch (e) { $("zwFernLink").select(); }
  });
  $("zwFernNeu").addEventListener("click", async () => {
    if (!confirm(t("Neuen Link erstellen? Der alte Link zeigt dann nichts mehr an.", "Create a new link? The old link will stop showing anything."))) return;
    const alt = fern();
    if (alt && alt.id) fetch(FERN_URL + "/loeschen", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: alt.id, key: alt.key }) }).catch(() => {});
    try { localStorage.setItem(FERN_KEY, JSON.stringify({ id: zufall(24), key: zufall(40), an: true })); } catch (e) {}
    fernZeigen(); $("zwFernInfo").textContent = t("Neuer Link erstellt.", "New link created.");
  });
  // Foto für den Fernblick: höchstens einmal pro Stunde, klein (480 px), nur wenn eingeschaltet
  let fernFotoZuletzt = 0;
  function fernFoto(quelle) {
    const f = fern();
    if (!f || !f.an || !$("zwFernFoto").checked || Date.now() - fernFotoZuletzt < 55 * 60e3) return;
    fernFotoZuletzt = Date.now();
    const c = document.createElement("canvas"), fa = Math.min(1, 480 / quelle.width);
    c.width = Math.round(quelle.width * fa); c.height = Math.round(quelle.height * fa);
    c.getContext("2d").drawImage(quelle, 0, 0, c.width, c.height);
    const bild = c.toDataURL("image/jpeg", 0.72).split(",")[1];
    fetch(FERN_URL + "/foto", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: f.id, key: f.key, bild }) }).catch(() => {});
  }
  $("zwFernFoto").checked = (() => { try { return localStorage.getItem("grow-rechner:fernblick-foto") === "1"; } catch (e) { return false; } })();
  $("zwFernFoto").addEventListener("change", () => { try { localStorage.setItem("grow-rechner:fernblick-foto", $("zwFernFoto").checked ? "1" : "0"); } catch (e) {} if ($("zwFernFoto").checked) fernFotoZuletzt = 0; });
  let fernZuletzt = 0;
  function fernSenden(extra, sofort) {
    const f = fern();
    if (!f || !f.an || !strom) return;
    const jetzt = Date.now();
    if (!extra.meldung && !sofort && jetzt - fernZuletzt < 5 * 60e3) return;
    if (!extra.meldung) fernZuletzt = jetzt;
    const k = klima && jetzt - klima.t < 10 * 60e3 ? { temp: klima.temp, rh: klima.rh } : {};
    fetch(FERN_URL + "/schreiben", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: f.id, key: f.key, licht: zustand.an === null ? null : !!zustand.an, ...k, ...extra }) })
      .then(r => { $("zwFernStatus").textContent = r.ok || r.status === 429 ? t("✅ Zuletzt gesendet: ", "✅ Last sent: ") + zeitText(new Date()) : t("⚠️ Senden fehlgeschlagen", "⚠️ Sending failed"); })
      .catch(() => { $("zwFernStatus").textContent = t("⚠️ Kein Internet?", "⚠️ No internet?"); });
  }
  let audioCtx = null;
  function piep() {
    try {
      audioCtx = audioCtx || new AudioContext();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = 880; g.gain.value = 0.15; o.connect(g).connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + 0.4);
    } catch (e) {}
  }
  async function logZeigen() {
    if (!db) return;
    const log = (await alle("log")).slice(-60).reverse();
    $("zwLog").innerHTML = log.length ? log.map(e => `<li><span class="ideal" style="margin:0">${datumZeit(new Date(e.t))}</span> ${SYMBOL[e.art] || "•"} ${e.text.replace(/[<>&]/g, "")}</li>`).join("") : `<li class="ideal">${t("Noch keine Einträge.", "No entries yet.")}</li>`;
    const fotos = await alle("fotos");
    $("zwFotoZahl").textContent = fotos.length ? t(`${fotos.length} Fotos gespeichert, ältestes vom ${datumZeit(new Date(fotos[0].t))}.`, `${fotos.length} photos saved, oldest from ${datumZeit(new Date(fotos[0].t))}.`) : t("Noch keine Fotos.", "No photos yet.");
    $("zwVideoKnopf").disabled = fotos.length < 4;
    wachstumZeigen();
  }

  // ---------- Klima-Sensor (Bluetooth, optional) ----------
  const fmt1 = n => Number(n).toLocaleString(EN ? "en-US" : "de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  let sensor = null, klima = null;               // klima = { temp, rh, t }
  const klimaWerte = [];                         // für Min/Max der Nacht
  $("zwSensor").addEventListener("click", async () => {
    if (!window.BLE_SENSOR) return;
    if (sensor) { sensor.trennen(); sensor = null; klima = null; $("zwSensor").textContent = "📡 " + t("Sensor verbinden", "Connect sensor"); $("zwSensorInfo").textContent = ""; return; }
    sensor = await BLE_SENSOR.verbinden({
      en: EN,
      beiWert: (temp, rh) => { const erster = !klima; klima = { temp, rh, t: Date.now() }; if (erster) setTimeout(() => fernSenden({}, true), 0); klimaWerte.push(klima); if (klimaWerte.length > 3000) klimaWerte.shift(); $("zwSensorInfo").textContent = `🌡️ ${fmt1(temp)} °C · ${Math.round(rh)} %`; },
      beiStatus: (text) => { if (text) $("zwSensorInfo").textContent = text; }
    });
    if (sensor) $("zwSensor").textContent = "✕ " + t("Sensor trennen", "Disconnect sensor");
  });
  // Grenzwerte: erst Alarm, wenn sie 20 Minuten am Stück überschritten sind
  function klimaPruefen(jetzt) {
    if (!klima) return;
    if (jetzt - klima.t > 10 * 60e3) {
      if (!zustand.sensorWeg) { zustand.sensorWeg = true; protokoll("info", t("Seit 10 Minuten keine Werte vom Klima-Sensor.", "No readings from the climate sensor for 10 minutes.")); }
      return;
    }
    zustand.sensorWeg = false;
    const rhMax = +$("zwRhMax").value || 65, tMin = +$("zwTMin").value || 16, tMax = +$("zwTMax").value || 30;
    const pruef = (schl, raus, text) => {
      if (raus) { zustand[schl] = zustand[schl] || jetzt; if (jetzt - zustand[schl] >= 20 * 60e3 && !zustand[schl + "Gemeldet"]) { zustand[schl + "Gemeldet"] = true; protokoll(schl === "rh" ? "schimmel" : "klima", text, true); } }
      else { zustand[schl] = 0; zustand[schl + "Gemeldet"] = false; }
    };
    pruef("rh", klima.rh > rhMax, t(`Luftfeuchte seit 20 Minuten über ${rhMax} % (jetzt ${Math.round(klima.rh)} %). Schimmelgefahr, Abluft oder Entfeuchter prüfen!`, `Humidity above ${rhMax} % for 20 minutes (now ${Math.round(klima.rh)} %). Mould risk, check exhaust or dehumidifier!`));
    pruef("tHoch", klima.temp > tMax, t(`Temperatur seit 20 Minuten über ${tMax} °C (jetzt ${fmt1(klima.temp)} °C). Abluft prüfen!`, `Temperature above ${tMax} °C for 20 minutes (now ${fmt1(klima.temp)} °C). Check the exhaust!`));
    pruef("tTief", klima.temp < tMin, t(`Temperatur seit 20 Minuten unter ${tMin} °C (jetzt ${fmt1(klima.temp)} °C). Heizung prüfen!`, `Temperature below ${tMin} °C for 20 minutes (now ${fmt1(klima.temp)} °C). Check the heating!`));
    // stündlich ein Klima-Eintrag ins Protokoll
    if (jetzt - (zustand.klimaLog || 0) >= 60 * 60e3) { zustand.klimaLog = jetzt; protokoll("klima", `${fmt1(klima.temp)} °C · ${Math.round(klima.rh)} %`); }
  }
  window.WAECHTER_TEST.sensorWert = (temp, rh, zeit) => { klima = { temp, rh, t: zeit || Date.now() }; klimaWerte.push(klima); };
  window.WAECHTER_TEST.klimaPruefen = zeit => klimaPruefen(zeit);
  function nachtKlima(seit) {
    const w = klimaWerte.filter(k => k.t >= seit);
    if (!w.length) return "";
    const min = k => Math.min(...w.map(x => x[k])), max = k => Math.max(...w.map(x => x[k]));
    return t(` Klima: ${fmt1(min("temp"))} bis ${fmt1(max("temp"))} °C, ${Math.round(min("rh"))} bis ${Math.round(max("rh"))} %.`, ` Climate: ${fmt1(min("temp"))} to ${fmt1(max("temp"))} °C, ${Math.round(min("rh"))} to ${Math.round(max("rh"))} %.`);
  }

  // ---------- Überwachung ----------
  let strom = null, wakeLock = null, timer = null, analyser = null, audioStrom = null;
  let zustand = { an: null, leckZaehler: 0, letzteFoto: 0, lautBasis: null, leiseSeit: 0, lautWerte: [], planGemeldet: "", dunkelStart: 0, dunkelLecks: 0 };
  const video = $("zwVideo"), cv = document.createElement("canvas"), klein = document.createElement("canvas");
  klein.width = 64; klein.height = 48;

  async function starten() {
    speichern();
    $("zwStatus").textContent = t("Starte Kamera …", "Starting camera …");
    try {
      db = db || await dbOeffnen();
      strom = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } }, audio: false });
      video.srcObject = strom; await video.play();
      if ($("zwLuefter").checked) {
        try {
          audioStrom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
          audioCtx = audioCtx || new AudioContext();
          analyser = audioCtx.createAnalyser(); analyser.fftSize = 2048;
          audioCtx.createMediaStreamSource(audioStrom).connect(analyser);
        } catch (e) { protokoll("info", t("Mikrofon nicht erlaubt, Lüfter-Überwachung aus.", "Microphone not allowed, fan monitoring off.")); }
      }
    } catch (e) {
      $("zwStatus").textContent = t("Die Kamera konnte nicht gestartet werden. Bitte Kamera-Zugriff erlauben.", "Couldn't start the camera. Please allow camera access.");
      return;
    }
    await wachHalten();
    document.addEventListener("visibilitychange", wiederWach);
    akkuBeobachten();
    zustand = { an: null, leckZaehler: 0, letzteFoto: 0, lautBasis: null, leiseSeit: 0, lautWerte: [], planGemeldet: "", dunkelStart: 0, dunkelLecks: 0 };
    $("zwStart").hidden = true; $("zwStopp").hidden = false; $("zwDunkel").hidden = false;
    protokoll("start", t("Zeltwächter gestartet", "Tent guard started"));
    pruefen(); timer = setInterval(pruefen, TAKT);
    dunkel(true);
  }
  async function wachHalten() {
    try {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => { wakeLock = null; });       // z. B. nach kurzem Ausschalten des Bildschirms
    } catch (e) {}
  }
  async function wiederWach() {
    if (document.visibilityState === "visible" && strom && !wakeLock) await wachHalten();
  }

  // Akku: Lädt das Handy plötzlich nicht mehr, ist vermutlich der Strom im Zelt weg
  let akku = null;
  async function akkuBeobachten() {
    if (akku || !navigator.getBattery) return;
    try {
      akku = await navigator.getBattery();
      akku.addEventListener("chargingchange", () => {
        if (!strom) return;
        if (!akku.charging) protokoll("plan", t("Das Handy lädt nicht mehr. Strom im Zelt weg oder Kabel locker?", "The phone stopped charging. Power cut in the tent or loose cable?"), true);
        else protokoll("info", t("Das Handy lädt wieder.", "The phone is charging again."));
      });
      akku.addEventListener("levelchange", () => {
        if (strom && !akku.charging && akku.level <= 0.15) protokoll("plan", t(`Akku nur noch ${Math.round(akku.level * 100)} %. Bitte Ladekabel prüfen.`, `Battery at ${Math.round(akku.level * 100)} %. Please check the charger.`), true);
      });
      if (!akku.charging) protokoll("info", t("Hinweis: Das Handy hängt nicht am Ladekabel.", "Note: the phone isn't plugged in."));
    } catch (e) {}
  }
  function stoppen() {
    clearInterval(timer); timer = null;
    radioStopp();
    [strom, audioStrom].forEach(s => s && s.getTracks().forEach(tr => tr.stop()));
    strom = audioStrom = null; analyser = null;
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
    $("zwStart").hidden = false; $("zwStopp").hidden = true; $("zwDunkel").hidden = true;
    dunkel(false);
    $("zwStatus").textContent = "";
    protokoll("stopp", t("Zeltwächter gestoppt", "Tent guard stopped"));
  }

  async function pruefen() {
    if (!strom || !video.videoWidth) return;
    const jetzt = new Date();
    const k = klein.getContext("2d", { willReadFrequently: true });
    k.drawImage(video, 0, 0, klein.width, klein.height);
    const m = helligkeit(k.getImageData(0, 0, klein.width, klein.height).data);
    const an = lichtAn(m, zustand.an);
    const planAn = $("zwAn").value !== "" ? sollAn(jetzt, +$("zwAn").value, +$("zwDauer").value || 18) : null;

    // Licht an/aus erkannt
    if (zustand.an === null) zustand.an = an;
    else if (an !== zustand.an) {
      zustand.an = an;
      protokoll(an ? "an" : "aus", an ? t(`Licht an um ${zeitText(jetzt)}`, `Light on at ${zeitText(jetzt)}`) : t(`Licht aus um ${zeitText(jetzt)}`, `Light off at ${zeitText(jetzt)}`));
      zustand.leckZaehler = 0;
      const planBald = $("zwAn").value !== "" && sollAn(new Date(+jetzt + 15 * 60e3), +$("zwAn").value, +$("zwDauer").value || 18);
      if (an && planAn === false && !planBald) {
        // Lampe ging mitten in der geplanten Dunkelphase an (Zeitschaltuhr, Zelt offen, Raumlicht)
        protokoll("leck", t(`Licht mitten in der Dunkelphase (${zeitText(jetzt)})! Zeitschaltuhr oder offenes Zelt?`, `Light in the middle of the dark period (${zeitText(jetzt)})! Timer or open tent?`), true);
        zustand.dunkelLecks++;
      }
      if (!an) { zustand.dunkelStart = +jetzt; zustand.dunkelLecks = 0; }
      if (an && zustand.dunkelStart) {
        const min = Math.round((+jetzt - zustand.dunkelStart) / 60e3);
        const dauerText = `${Math.floor(min / 60)} h ${min % 60} min`;
        const bericht = (zustand.dunkelLecks
          ? t(`Dunkelphase vorbei: ${dauerText}, ${zustand.dunkelLecks}× Licht erkannt. Protokoll ansehen!`, `Dark period over: ${dauerText}, light detected ${zustand.dunkelLecks}×. Check the log!`)
          : t(`Dunkelphase vorbei: ${dauerText}, keine Lichtlecks. 👍`, `Dark period over: ${dauerText}, no light leaks. 👍`)) + nachtKlima(zustand.dunkelStart);
        protokoll("info", bericht);
        melden(bericht, true);
        zustand.dunkelStart = 0;
      }
    }

    // Abweichung vom Lichtplan (mehr als 15 Minuten nach der geplanten Zeit)
    if (planAn !== null) {
      const vor15 = sollAn(new Date(jetzt - 15 * 60e3), +$("zwAn").value, +$("zwDauer").value || 18);
      if (planAn === vor15 && an !== planAn) {
        const schl = (planAn ? "aus" : "an") + jetzt.toDateString() + (planAn ? "t" : "n");
        if (zustand.planGemeldet !== schl) {
          zustand.planGemeldet = schl;
          protokoll("plan", planAn ? t("Licht ist aus, sollte laut Plan aber an sein. Zeitschaltuhr prüfen!", "Light is off but should be on. Check the timer!")
                                   : t("Licht ist an, sollte laut Plan aber aus sein. Zeitschaltuhr prüfen!", "Light is on but should be off. Check the timer!"), true);
        }
      }
    }

    // Lichtleck in der Dunkelphase
    if (!an && $("zwLeck").checked) {
      if (istLeck(m)) zustand.leckZaehler++; else zustand.leckZaehler = 0;
      if (zustand.leckZaehler === 3) {
        protokoll("leck", t(`Licht in der Dunkelphase erkannt (${zeitText(jetzt)}). Lichtleck oder Lampe kurz an?`, `Light detected during the dark period (${zeitText(jetzt)}). Light leak or lamp switched on?`), true);
        zustand.dunkelLecks++;
        await fotoSpeichern(true);
      }
    }

    // Foto in der Licht-an-Phase
    const intervall = (+$("zwIntervall").value || 60) * 60e3;
    if (an && Date.now() - zustand.letzteFoto >= intervall) { zustand.letzteFoto = Date.now(); await fotoSpeichern(false); }

    // Lüfter
    let laut = null;
    if (analyser && !radio) {
      const w = new Float32Array(analyser.fftSize); analyser.getFloatTimeDomainData(w);
      laut = pegel(w);
      zustand.lautWerte.push(laut); if (zustand.lautWerte.length > 24) zustand.lautWerte.shift();
      const mittel = zustand.lautWerte.reduce((a, b) => a + b, 0) / zustand.lautWerte.length;
      if (zustand.lautBasis === null && zustand.lautWerte.length >= 12) zustand.lautBasis = mittel;
      if (zustand.lautBasis !== null) {
        if (mittel < zustand.lautBasis - 10) {
          zustand.leiseSeit = zustand.leiseSeit || Date.now();
          if (Date.now() - zustand.leiseSeit > 90e3) { protokoll("luefter", t("Es ist deutlich leiser als sonst. Lüfter ausgefallen?", "It's much quieter than usual. Did the fan stop?"), true); zustand.leiseSeit = Date.now() + 30 * 60e3; }
        } else if (Date.now() > zustand.leiseSeit) zustand.leiseSeit = 0;
      }
    }

    klimaPruefen(+jetzt);
    blaetterPruefen(an);
    radioPruefen(an);
    fernSenden({});
    $("zwStatus").innerHTML = `${an ? "💡 " + t("Licht an", "Light on") : "🌙 " + t("Licht aus", "Light off")} · ${t("Helligkeit", "Brightness")} ${Math.round(m.mittel)}` +
      (laut !== null ? ` · ${t("Pegel", "Level")} ${Math.round(laut)} dB` : "") + (klima ? ` · 🌡️ ${fmt1(klima.temp)} °C ${Math.round(klima.rh)} %` : "") + ` · ${zeitText(jetzt)}`;
    $("zwDunkelText").textContent = (an ? "💡" : "🌙") + " " + t("Zeltwächter läuft", "Tent guard running") + " · " + zeitText(jetzt);
  }

  async function fotoSpeichern(leck) {
    const f = Math.min(1, FOTO_BREITE / video.videoWidth);
    cv.width = Math.round(video.videoWidth * f); cv.height = Math.round(video.videoHeight * f);
    cv.getContext("2d").drawImage(video, 0, 0, cv.width, cv.height);
    const blob = await new Promise(ok => cv.toBlob(ok, "image/jpeg", 0.8));
    if (!blob || !db) return;
    const k = klima && Date.now() - klima.t < 10 * 60e3 ? { temp: klima.temp, rh: klima.rh } : {};
    const a = leck ? {} : analyse(cv);
    if (!leck) fernFoto(cv);
    await tx("fotos", "readwrite", s => s.put({ t: Date.now(), blob, leck, ...k, ...(a.gruen != null ? { gruen: a.gruen } : {}) })).catch(() => protokoll("info", t("Speicher voll? Foto nicht gespeichert.", "Storage full? Photo not saved.")));
    logZeigen();
  }

  // ---------- Zelt-Radio: ruhige, im Browser erzeugte Klänge in der Licht-an-Phase ----------
  // Akkorde (Frequenzen in Hz), langsam wechselnd. Keine Aufnahmen, keine Rechte Dritter.
  const AKKORDE = [[220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [130.8, 196, 246.9, 329.6], [196, 246.9, 293.7, 329.6]];
  let radio = null;
  function radioStart() {
    if (radio) return;
    try {
      audioCtx = audioCtx || new AudioContext();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const haupt = audioCtx.createGain(); haupt.gain.value = 0;
      const filter = audioCtx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 1400;
      haupt.connect(filter).connect(audioCtx.destination);
      const stimmen = AKKORDE[0].map((f, i) => {
        const o = audioCtx.createOscillator(), o2 = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = "sine"; o2.type = "triangle"; o.frequency.value = f; o2.frequency.value = f * 1.003; g.gain.value = 0.12 / (i + 1);
        o.connect(g); o2.connect(g); g.connect(haupt); o.start(); o2.start();
        return { o, o2 };
      });
      let schritt = 0;
      const wechsel = setInterval(() => {
        schritt = (schritt + 1) % AKKORDE.length;
        const zeit = audioCtx.currentTime;
        stimmen.forEach((v, i) => { v.o.frequency.setTargetAtTime(AKKORDE[schritt][i], zeit, 1.5); v.o2.frequency.setTargetAtTime(AKKORDE[schritt][i] * 1.003, zeit, 1.5); });
      }, 9000);
      const laut = () => Math.max(0, Math.min(1, (+$("zwRadioLaut").value || 30) / 100)) * 0.5;
      haupt.gain.setTargetAtTime(laut(), audioCtx.currentTime, 3);
      radio = { haupt, stimmen, wechsel, laut };
      protokoll("radio", t("Zelt-Radio an", "Tent radio on"));
    } catch (e) { radio = null; }
  }
  function radioStopp() {
    if (!radio) return;
    const r = radio; radio = null;
    clearInterval(r.wechsel);
    try { r.haupt.gain.setTargetAtTime(0, audioCtx.currentTime, 1.5); setTimeout(() => r.stimmen.forEach(v => { try { v.o.stop(); v.o2.stop(); } catch (e) {} }), 6000); } catch (e) {}
    protokoll("radio", t("Zelt-Radio aus", "Tent radio off"));
  }
  $("zwRadioLaut").addEventListener("input", () => { if (radio) radio.haupt.gain.setTargetAtTime(radio.laut(), audioCtx.currentTime, 0.3); });
  $("zwRadio").addEventListener("change", () => { if (!$("zwRadio").checked) radioStopp(); });
  function radioPruefen(an) {
    if ($("zwRadio").checked && an && strom) radioStart(); else radioStopp();
  }

  // Pflanzen-Analyse auf kleinem Bild (96 × 72)
  const mini = document.createElement("canvas"); mini.width = 96; mini.height = 72;
  function analyse(quelle) {
    const g = mini.getContext("2d", { willReadFrequently: true });
    g.drawImage(quelle, 0, 0, mini.width, mini.height);
    return pflanze(g.getImageData(0, 0, mini.width, mini.height).data, mini.width, mini.height);
  }
  // alle 30 Minuten bei Licht an: Analyse für den Hängende-Blätter-Alarm
  const analysen = [];
  function blaetterPruefen(an) {
    if (!an || !video.videoWidth) return;
    const jetzt = Date.now();
    if (analysen.length && jetzt - analysen[analysen.length - 1].t < 30 * 60e3) return;
    const a = { ...analyse(video), t: jetzt };
    const vorher = analysen.filter(x => jetzt - x.t <= 24 * 3600e3 && jetzt - x.t >= 2 * 3600e3);
    if ($("zwBlaetter").checked && haengt(a, vorher) && jetzt - (zustand.haengtGemeldet || 0) > 6 * 3600e3) {
      zustand.haengtGemeldet = jetzt;
      protokoll("haengt", t("Die Blätter scheinen zu hängen. Durst oder zu viel Wasser? Topf anheben und prüfen.", "The leaves seem to droop. Thirsty or overwatered? Lift the pot and check."), true);
    }
    analysen.push(a); while (analysen.length && jetzt - analysen[0].t > 30 * 3600e3) analysen.shift();
  }
  window.WAECHTER_TEST.analysen = analysen;

  // Wachstumskurve aus den gespeicherten Fotos (Tagesmittel der grünen Fläche)
  async function wachstumZeigen() {
    if (!db || !$("zwWachstum")) return;
    const fotos = (await alle("fotos")).filter(f => !f.leck && f.gruen != null && f.gruen > 0.005);
    const tage = new Map();
    fotos.forEach(f => { const d = new Date(f.t); const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); (tage.get(k) || tage.set(k, []).get(k)).push(f.gruen); });
    const reihe = [...tage.entries()].sort().map(([k, w]) => ({ k, v: w.sort((a, b) => a - b)[Math.floor(w.length / 2)] }));
    if (reihe.length < 2) { $("zwWachstum").innerHTML = `<p class="ideal" style="text-align:left;margin:0">${t("Ab dem zweiten Tag mit Fotos siehst du hier, wie deine Pflanze wächst.", "From the second day with photos you'll see your plant grow here.")}</p>`; return; }
    const letzt = reihe[reihe.length - 1], vor7 = reihe.find(r => (new Date(letzt.k) - new Date(r.k)) / 864e5 <= 7) || reihe[0];
    const plus = vor7.v > 0 ? Math.round((letzt.v / vor7.v - 1) * 100) : 0;
    const W = 720, H = 200, L = 10, O = 10, U = 26, max = Math.max(...reihe.map(r => r.v)) * 1.1;
    const x = i => L + i / Math.max(1, reihe.length - 1) * (W - 2 * L), y = v => O + (1 - v / max) * (H - O - U);
    const pfad = reihe.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(r.v).toFixed(1)}`).join(" ");
    const flaeche = pfad + ` L${x(reihe.length - 1).toFixed(1)} ${H - U} L${x(0).toFixed(1)} ${H - U} Z`;
    $("zwWachstum").innerHTML = `<p style="margin:0 0 .4rem;font-weight:700">${plus >= 0 ? "📈" : "📉"} ${t(`${plus >= 0 ? "+" : ""}${plus} % grüne Fläche in ${Math.max(1, Math.round((new Date(letzt.k) - new Date(vor7.k)) / 864e5))} Tagen`, `${plus >= 0 ? "+" : ""}${plus} % green area in ${Math.max(1, Math.round((new Date(letzt.k) - new Date(vor7.k)) / 864e5))} days`)}</p>
      <svg viewBox="0 0 ${W} ${H}" width="100%"><path d="${flaeche}" fill="var(--accent,#9be15d)" opacity=".15"/><path d="${pfad}" fill="none" stroke="var(--accent,#9be15d)" stroke-width="4" stroke-linejoin="round"/>
      <text x="${L}" y="${H - 6}" font-size="18" fill="currentColor" opacity=".6">${reihe[0].k.slice(8)}.${reihe[0].k.slice(5, 7)}.</text><text x="${W - L}" y="${H - 6}" font-size="18" text-anchor="end" fill="currentColor" opacity=".6">${letzt.k.slice(8)}.${letzt.k.slice(5, 7)}.</text></svg>
      <p class="ideal" style="text-align:left;font-size:.8rem;margin:.3rem 0 0">${t("Grüne Fläche im Kamerabild, Tagesmittel. Kamera und Licht sollten gleich bleiben, sonst springt die Kurve.", "Green area in the camera image, daily average. Keep camera and light the same, otherwise the curve jumps.")}</p>`;
  }

  // Schwarzer Bildschirm: das Display selbst wäre sonst ein Lichtleck
  function dunkel(an) {
    const el = $("zwSchwarz");
    el.hidden = !an; el.style.display = an ? "flex" : "none";
    if (an) el.focus();
  }
  $("zwSchwarz").addEventListener("click", () => dunkel(false));
  $("zwDunkel").addEventListener("click", () => dunkel(true));
  $("zwStart").addEventListener("click", starten);
  $("zwStopp").addEventListener("click", stoppen);
  $("zwTest").addEventListener("click", () => { letzterAlarm = {}; melden(t("Testmeldung: Der Alarm funktioniert.", "Test message: alerts work.")); $("zwTestInfo").textContent = t("Gesendet.", "Sent."); });

  // ---------- Zeitraffer ----------
  const FORMATE = ["video/mp4;codecs=avc1.42E01E", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  const format = window.MediaRecorder && HTMLCanvasElement.prototype.captureStream ? FORMATE.find(f => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(f)) : null;
  $("zwVideoKnopf").addEventListener("click", async () => {
    if (!format) { $("zwVideoInfo").textContent = t("Dieser Browser kann keine Videos erstellen. Versuch es mit Chrome.", "This browser can't create videos. Try Chrome."); return; }
    db = db || await dbOeffnen();
    let fotos = (await alle("fotos")).filter(f => !f.leck);
    if (fotos.length < 4) return;
    if (fotos.length > 600) { const schritt = fotos.length / 600; fotos = Array.from({ length: 600 }, (_, i) => fotos[Math.floor(i * schritt)]); }
    $("zwVideoKnopf").disabled = true;
    const erstes = await createImageBitmap(fotos[0].blob);
    const W = 1080, H = Math.round(W * erstes.height / erstes.width) || 810;
    erstes.close && erstes.close();
    const bilder = fotos;
    const c = document.createElement("canvas"); c.width = W; c.height = H + 120;
    const g = c.getContext("2d");
    const proBild = Math.max(2, Math.min(15, Math.round(300 / bilder.length)));    // ca. 10–20 s Video, kurze Serien langsamer
    const rec = new MediaRecorder(c.captureStream(30), { mimeType: format, videoBitsPerSecond: 6e6 });
    const teile = []; rec.ondataavailable = e => e.data.size && teile.push(e.data);
    const fertig = new Promise(ok => (rec.onstop = ok));
    rec.start(250);
    for (let i = 0; i < bilder.length; i++) {
      g.fillStyle = "#0f1a13"; g.fillRect(0, 0, c.width, c.height);
      let b = null;
      try { b = await createImageBitmap(bilder[i].blob); } catch (e) { continue; }
      g.drawImage(b, 0, 0, W, H); b.close && b.close();
      g.fillStyle = "#e9f2ea"; g.font = "600 40px system-ui, sans-serif";
      g.fillText(datumZeit(new Date(bilder[i].t)) + (bilder[i].temp != null ? `  ·  ${fmt1(bilder[i].temp)} °C  ${Math.round(bilder[i].rh)} %` : ""), 40, H + 75);
      g.fillStyle = "#9be15d"; g.textAlign = "right"; g.fillText("grow-rechner.com", W - 40, H + 75); g.textAlign = "left";
      $("zwVideoInfo").textContent = t("Video wird erstellt … ", "Creating video … ") + Math.round(i / bilder.length * 100) + " %";
      await new Promise(ok => setTimeout(ok, proBild * 1000 / 30));
    }
    rec.stop(); await fertig;
    const blob = new Blob(teile, { type: format.split(";")[0] });
    const url = URL.createObjectURL(blob);
    $("zwVideo2").src = url; $("zwVideo2").hidden = false;
    $("zwVideoLaden").href = url; $("zwVideoLaden").download = "zeltwaechter-zeitraffer." + (format.startsWith("video/mp4") ? "mp4" : "webm"); $("zwVideoLaden").hidden = false;
    $("zwVideoInfo").textContent = t("Fertig!", "Done!") + " " + (blob.size / 1048576).toFixed(1) + " MB";
    $("zwVideoKnopf").disabled = false;
  });
  $("zwLoeschen").addEventListener("click", async () => {
    if (!confirm(t("Alle Fotos und das Protokoll auf diesem Gerät löschen?", "Delete all photos and the log on this device?"))) return;
    db = db || await dbOeffnen();
    await tx("fotos", "readwrite", s => s.clear()); await tx("log", "readwrite", s => s.clear());
    logZeigen();
  });

  // Start: vorhandenes Protokoll zeigen, Funktionen prüfen
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    $("zwStart").disabled = true;
    $("zwStatus").textContent = t("Dieser Browser hat keinen Kamera-Zugriff.", "This browser has no camera access.");
  }
  dbOeffnen().then(d => { db = d; logZeigen(); }).catch(() => {});
  fernZeigen();
})();
