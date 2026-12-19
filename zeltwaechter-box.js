// ============================================================
// GROW-RECHNER – Zeltwächter-Box: Software aufspielen und koppeln (zeltwaechter-box.html)
// ============================================================
// 1. Fernblick-Kanal aus localStorage (derselbe wie beim Handy-Wächter) oder neu anlegen
// 2. Box per USB (Web Serial, auf Android WebUSB für CH340) verbinden, box/zeltwaechter-box.bin
//    mit esptool-js ab Adresse 0 schreiben, neu starten
// 3. Über dieselbe Leitung "ZWB:{ssid,pass,code,kam,en}" senden. Die Box antwortet mit
//    "ZWB:{...}"-Zeilen (Status alle 5 s), die hier live angezeigt werden.
// Das WLAN-Passwort wird nicht gespeichert.
// ============================================================
(function () {
  "use strict";
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  if (!$("zbEinrichten")) return;
  const BASIS = new URL(".", document.currentScript.src).href;     // Hauptordner der Seite
  const FERN_KEY = "grow-rechner:fernblick";
  const SSID_KEY = "grow-rechner:box-wlan";
  const zufall = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => (b % 36).toString(36)).join("");
  const fern = () => { try { return JSON.parse(localStorage.getItem(FERN_KEY) || "null"); } catch (e) { return null; } };
  const sicher = s => String(s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));

  // ---------- Fernblick ----------
  function fernZeigen() {
    const f = fern(), da = !!(f && f.id && f.key);
    $("zbFernAn").hidden = da;
    $("zbFernLink").hidden = !da;
    $("zbCode").value = da ? f.id + "." + f.key : "";
    if (da) $("zbFernLink").href = BASIS + (EN ? "en/remote-view.html" : "fernblick.html") + "#" + f.id;
    $("zbFernInfo").textContent = da
      ? (f.an === false ? t("Auf diesem Gerät ist ein Fernblick angelegt (im Handy-Wächter gerade ausgeschaltet). Die Box schickt trotzdem dorthin.", "A remote view exists on this device (switched off in the phone guard right now). The box still sends to it.")
        : t("Die Box schickt an den Fernblick, der auf diesem Gerät angelegt ist. Läuft schon ein Handy-Wächter mit Fernblick, öffne diese Seite am besten auf dem Gerät, auf dem du ihn eingerichtet hast, damit alles an einem Ort landet.", "The box sends to the remote view set up on this device. If a phone guard with remote view already runs, open this page on the device where you set it up, so everything lands in one place."))
      : t("Auf diesem Gerät gibt es noch keinen Fernblick. Schalte ihn ein, dann bekommt die Box ihren privaten Link.", "There's no remote view on this device yet. Turn it on and the box gets its private link.");
  }
  $("zbFernAn").addEventListener("click", () => {
    try { localStorage.setItem(FERN_KEY, JSON.stringify({ id: zufall(24), key: zufall(40), an: true })); } catch (e) {}
    fernZeigen();
  });
  $("zbCodeKopieren").addEventListener("click", async () => {
    if (!$("zbCode").value) return;
    try { await navigator.clipboard.writeText($("zbCode").value); $("zbCodeKopieren").textContent = t("Kopiert", "Copied"); } catch (e) { $("zbCode").select(); }
  });
  fernZeigen();
  try { $("zbSsid").value = localStorage.getItem(SSID_KEY) || ""; } catch (e) {}

  // ---------- Browser prüfen ----------
  const kannSerial = "serial" in navigator, kannUsb = "usb" in navigator;
  if (!kannSerial && !kannUsb) {
    $("zbBrowser").hidden = false;
    $("zbBrowser").textContent = t("⚠️ Dieser Browser kann nicht per USB mit der Box sprechen. Nimm Chrome oder Edge am Computer oder Chrome auf einem Android-Handy. Auf dem iPhone geht das Aufspielen leider nicht.",
      "⚠️ This browser can't talk to the box over USB. Use Chrome or Edge on a computer, or Chrome on an Android phone. Installing doesn't work on iPhone, sorry.");
    $("zbFlash").disabled = $("zbNurEinst").disabled = true;
  }

  const status = (text, farbe) => { $("zbStatus").innerHTML = farbe ? `<span style="color:${farbe}">${text}</span>` : text; };
  const fortschritt = anteil => {
    $("zbFortschritt").hidden = anteil == null;
    if (anteil != null) $("zbFortschritt").firstElementChild.style.width = Math.round(anteil * 100) + "%";
  };

  let esptool = null;
  const laden = async () => esptool || (esptool = await import(BASIS + "box/esptool.js"));

  async function portHolen() {
    if (kannSerial) return navigator.serial.requestPort();
    const m = await laden();
    return m.WebUSBSerialPort.requestPort();
  }

  function eingaben() {
    const f = fern();
    const ssid = $("zbSsid").value.trim(), pass = $("zbPass").value;
    if (!f || !f.id || !f.key) { status(t("Bitte zuerst oben den Fernblick einschalten.", "Please turn on remote view above first."), "#e0a84f"); return null; }
    if (!ssid) { status(t("Bitte den WLAN-Namen eintragen.", "Please enter the Wi-Fi name."), "#e0a84f"); $("zbSsid").focus(); return null; }
    try { localStorage.setItem(SSID_KEY, ssid); } catch (e) {}
    return { ssid, pass, code: f.id + "." + f.key, kam: Number($("zbKam").value) === 2 ? 2 : 1, en: EN };
  }

  // ---------- Aufspielen ----------
  let aktiverPort = null, leser = null, abbrechen = false;
  async function aufspielen(port) {
    const m = await laden();
    status(t("Lade die Box-Software …", "Loading the box software …"));
    const info = await fetch(BASIS + "box/firmware.json", { cache: "no-store" }).then(r => r.json());
    const bin = new Uint8Array(await fetch(BASIS + "box/" + info.datei + "?v=" + info.version).then(r => { if (!r.ok) throw new Error("download"); return r.arrayBuffer(); }));
    status(t("Verbinde mit der Box …", "Connecting to the box …"));
    const transport = new m.Transport(port, false);
    const loader = new m.ESPLoader({ transport, baudrate: 460800, terminal: { clean() {}, writeLine() {}, write() {} } });
    let chip;
    try { chip = await loader.main(); }
    catch (e) {
      try { await transport.disconnect(); } catch (e2) {}
      throw new Error(t("Die Box antwortet nicht. Steckt sie richtig auf dem USB-Adapter? Notfalls den Knopf IO0 gedrückt halten, kurz RST drücken und noch einmal versuchen.", "The box doesn't answer. Is it seated on the USB adapter? If needed, hold the IO0 button, briefly press RST and try again."));
    }
    if (!loader.chip || loader.chip.CHIP_NAME !== "ESP32") { await transport.disconnect(); throw new Error(t(`Gefunden: ${chip}. Die Box-Software ist für die ESP32-CAM und normale ESP32-Boards.`, `Found: ${chip}. The box software is for the ESP32-CAM and plain ESP32 boards.`)); }
    status(t(`${chip} gefunden. Spiele Software ${info.version} auf, das dauert etwa eine Minute …`, `Found ${chip}. Installing software ${info.version}, this takes about a minute …`));
    fortschritt(0);
    await loader.writeFlash({
      fileArray: [{ data: bin, address: 0 }], flashMode: "dio", flashFreq: "40m", flashSize: "4MB",
      eraseAll: false, compress: true, reportProgress: (i, geschrieben, gesamt) => fortschritt(geschrieben / gesamt)
    });
    await loader.after("hard_reset");
    await transport.disconnect();
    fortschritt(null);
  }

  // ---------- Einstellungen senden und Live-Werte zeigen ----------
  function liveZeigen(d) {
    const kachel = (titel, wert) => `<div style="border:1px solid var(--border);border-radius:10px;padding:.5rem .6rem"><small style="color:var(--muted)">${titel}</small><br><strong>${wert}</strong></div>`;
    const zahl = (v, st, e) => v == null ? "–" : Number(v).toLocaleString(EN ? "en-GB" : "de-DE", { maximumFractionDigits: st }) + e;
    $("zbLive").hidden = false;
    $("zbLive").innerHTML =
      kachel("🌡️ " + t("Temperatur", "Temperature"), zahl(d.temp, 1, " °C")) +
      kachel("💧 " + t("Luftfeuchte", "Humidity"), zahl(d.rh, 0, " %")) +
      kachel("💡 " + t("Licht", "Light"), d.lichtsensor ? zahl(d.lux, 0, " lx") : t("kein Sensor", "no sensor")) +
      kachel("📷 " + t("Kamera", "Camera"), d.kamera ? t("bereit", "ready") : t("keine", "none")) +
      kachel("📶 WLAN", d.wlan ? "✅ " + sicher(d.ip || "") : d.hotspot ? t("Hotspot offen", "hotspot open") : "…") +
      kachel("🌍 " + t("Fernblick", "Remote view"), d.fernblick === "ok" ? "✅ " + t("sendet", "sending") : d.fernblick === "schluessel" ? "⚠️ " + t("Code falsch", "wrong code") : d.fernblick ? "⚠️ " + sicher(d.fernblick) : "…");
    if (d.temp == null && !d.lichtsensor && d.klima === "") $("zbLive").insertAdjacentHTML("beforeend", `<p class="ideal" style="grid-column:1/-1;text-align:left;font-size:.85rem;margin:0">${t("Noch kein Sensor erkannt. Steckt die Kamera gerade auf dem USB-Adapter, ist das normal: Die Sensoren kommen erst danach dran. Sonst Kabel prüfen: 3V3, GND, Blau an IO14, Gelb an IO15.", "No sensor detected yet. If the camera sits on the USB adapter right now, that is normal: the sensors are attached afterwards. Otherwise check the wires: 3V3, GND, blue to IO14, yellow to IO15.")}</p>`);
  }

  async function einstellungenSenden(port, e) {
    if (!port.readable) await port.open({ baudRate: 115200 });
    try { await port.setSignals({ dataTerminalReady: false, requestToSend: false }); } catch (err) {}   // Box laufen lassen (nicht im Reset halten)
    const schreiber = port.writable.getWriter();
    const senden = async text => { await schreiber.write(new TextEncoder().encode(text + "\n")); };
    leser = port.readable.getReader();
    const dec = new TextDecoder();
    let puffer = "", bestaetigt = false, gesendet = 0, letzteSendung = 0, start = Date.now(), fertig = false;
    status(t("Warte auf die Box …", "Waiting for the box …"));
    const pumpe = setInterval(async () => {
      if (bestaetigt || !e) return;
      if (Date.now() - letzteSendung > 4000 && gesendet < 5) {
        letzteSendung = Date.now(); gesendet++;
        try { await senden("ZWB:" + JSON.stringify(e)); } catch (err) {}
      }
    }, 500);
    try {
      while (!abbrechen) {
        const { value, done } = await leser.read();
        if (done) break;
        puffer += dec.decode(value, { stream: true });
        let nl;
        while ((nl = puffer.indexOf("\n")) >= 0) {
          const zeile = puffer.slice(0, nl).trim(); puffer = puffer.slice(nl + 1);
          if (!zeile.startsWith("ZWB:")) continue;
          let d; try { d = JSON.parse(zeile.slice(4)); } catch (err) { continue; }
          if (d.ok === true) { bestaetigt = true; status(t("✅ Einstellungen gespeichert. Die Box startet neu und verbindet sich mit dem WLAN …", "✅ Settings saved. The box restarts and connects to Wi-Fi …")); continue; }
          if (d.ok === false) { status(t("⚠️ Die Box hat die Einstellungen abgelehnt. WLAN-Name und Fernblick prüfen.", "⚠️ The box rejected the settings. Check the Wi-Fi name and remote view."), "#e0a84f"); continue; }
          if (d.fw) {
            liveZeigen(d);
            if (!e && !fertig) status(t(`Box verbunden (Software ${d.fw}).`, `Box connected (software ${d.fw}).`));
            if (d.wlan && d.fernblick === "ok" && !fertig && (bestaetigt || !e)) {
              fertig = true;
              status(t("✅ Fertig! Die Box sendet an deinen Fernblick. Du kannst sie abstecken und ins Zelt hängen.", "✅ Done! The box is sending to your remote view. You can unplug it and hang it in the tent."), "#5cb85c");
            } else if (bestaetigt && !d.wlan && d.hotspot && !fertig) {
              status(t("⚠️ Die Box findet das WLAN nicht. Name und Passwort prüfen (nur 2,4 GHz) und noch einmal senden.", "⚠️ The box can't join the Wi-Fi. Check name and password (2.4 GHz only) and send again."), "#e0a84f");
            }
          }
        }
        if (e && !bestaetigt && gesendet >= 5 && Date.now() - start > 30000) { status(t("⚠️ Die Box antwortet nicht auf die Einstellungen. Ist die Software drauf? Sonst zuerst „Software aufspielen“.", "⚠️ The box doesn't answer. Is the software installed? Otherwise use “Install software” first."), "#e0a84f"); break; }
      }
    } finally {
      clearInterval(pumpe);
      try { leser.releaseLock(); } catch (err) {}
      try { schreiber.releaseLock(); } catch (err) {}
    }
  }

  async function ablauf(mitSoftware) {
    const e = eingaben();
    if (!e) return;
    abbrechen = false;
    let port;
    try { port = await portHolen(); } catch (err) { return; }      // Auswahl abgebrochen
    aktiverPort = port;
    $("zbFlash").disabled = $("zbNurEinst").disabled = true;
    $("zbTrennen").hidden = false;
    try {
      if (mitSoftware) await aufspielen(port);
      await einstellungenSenden(port, e);
    } catch (err) {
      fortschritt(null);
      status("⚠️ " + sicher(err && err.message ? err.message : err), "#e0a84f");
    } finally {
      await trennen();
    }
  }
  async function trennen() {
    abbrechen = true;
    try { if (leser) await leser.cancel(); } catch (e) {}
    try { if (aktiverPort && aktiverPort.readable) await aktiverPort.close(); } catch (e) {}
    aktiverPort = null; leser = null;
    $("zbFlash").disabled = $("zbNurEinst").disabled = !(kannSerial || kannUsb);
    $("zbTrennen").hidden = true;
  }
  $("zbFlash").addEventListener("click", () => ablauf(true));
  $("zbNurEinst").addEventListener("click", () => ablauf(false));
  $("zbTrennen").addEventListener("click", trennen);
})();
