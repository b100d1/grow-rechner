// ============================================================
// GROW-RECHNER – Bluetooth-Thermo-Hygrometer (gemeinsam genutzt, z. B. vom Zeltwächter)
// ============================================================
// window.BLE_SENSOR.verbinden({ beiWert(temp, rh, volt), beiStatus(text, verbunden), en })
//   → fragt nach dem Gerät (braucht einen Tipp des Nutzers), abonniert die Werte
//     und verbindet bei Abbruch bis zu 5 Mal selbst neu. Gibt { trennen() } zurück.
// Unterstützt: Xiaomi LYWSD03MMC / MHO-C401 / LYWSD02 (Original-Firmware) und
// Sensoren mit „Environmental Sensing“ (0x181A, z. B. pvvx/ATC-Firmware).
// ============================================================
(function () {
  "use strict";
  const XIAOMI = "ebe0ccb0-7a0a-4b0c-8a1a-6ff2997da3a6", XIAOMI_WERT = "ebe0ccc1-7a0a-4b0c-8a1a-6ff2997da3a6";
  const ESS = 0x181a, ESS_TEMP = 0x2a6e, ESS_RH = 0x2a6f;

  function xiaomiLesen(dv) {
    if (dv.byteLength < 3) return null;
    const r = { temp: dv.getInt16(0, true) / 100, rh: dv.getUint8(2) };
    if (dv.byteLength >= 5) r.volt = dv.getUint16(3, true) / 1000;
    return r;
  }

  async function verbinden(o) {
    const t = (de, en) => (o.en ? en : de);
    if (!navigator.bluetooth) { o.beiStatus(t("Dieser Browser kann kein Bluetooth. Nimm Chrome auf Android, auf dem iPhone die App Bluefy.", "This browser has no Bluetooth. Use Chrome on Android, or the Bluefy app on iPhone."), false); return null; }
    let geraet;
    try {
      geraet = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: "LYWSD" }, { namePrefix: "MHO" }, { namePrefix: "ATC" }, { namePrefix: "pvvx" }, { services: [ESS] }],
        optionalServices: [XIAOMI, ESS]
      });
    } catch (e) { o.beiStatus(e && e.name === "NotFoundError" ? "" : t("Verbindung abgebrochen.", "Connection cancelled."), false); return null; }
    let absichtlich = false, versuche = 0, letzt = { temp: null, rh: null };
    const name = geraet.name || t("Sensor", "sensor");
    const wert = (temp, rh, volt) => {
      if (temp != null) letzt.temp = temp; if (rh != null) letzt.rh = rh;
      if (letzt.temp != null && letzt.rh != null) o.beiWert(letzt.temp, letzt.rh, volt);
    };
    async function koppeln() {
      try {
        const server = await geraet.gatt.connect();
        let ok = false;
        try {
          const ch = await (await server.getPrimaryService(XIAOMI)).getCharacteristic(XIAOMI_WERT);
          ch.addEventListener("characteristicvaluechanged", e => { const r = xiaomiLesen(e.target.value); if (r) wert(r.temp, r.rh, r.volt); });
          await ch.startNotifications(); ok = true;
        } catch (e) {}
        if (!ok) {
          const d = await server.getPrimaryService(ESS);
          const ct = await d.getCharacteristic(ESS_TEMP), cr = await d.getCharacteristic(ESS_RH);
          ct.addEventListener("characteristicvaluechanged", e => wert(e.target.value.getInt16(0, true) / 100, null));
          cr.addEventListener("characteristicvaluechanged", e => wert(null, e.target.value.getUint16(0, true) / 100));
          try { await ct.startNotifications(); await cr.startNotifications(); } catch (e) {}
          wert((await ct.readValue()).getInt16(0, true) / 100, (await cr.readValue()).getUint16(0, true) / 100);
        }
        versuche = 0;
        o.beiStatus(t("Verbunden mit ", "Connected to ") + name, true);
      } catch (e) {
        if (versuche > 0) return neu();
        absichtlich = true; try { geraet.gatt.disconnect(); } catch (x) {}
        o.beiStatus(t("Dieser Sensor wird nicht unterstützt oder ist mit einer anderen App verbunden.", "This sensor isn't supported or is connected to another app."), false);
      }
    }
    function neu() {
      if (absichtlich) return;
      if (versuche >= 5) { o.beiStatus(t("Sensor-Verbindung verloren.", "Sensor connection lost."), false); return; }
      versuche++;
      o.beiStatus(t(`Sensor-Verbindung weg, neuer Versuch ${versuche} …`, `Sensor connection lost, retry ${versuche} …`), false);
      setTimeout(koppeln, 2000 * versuche);
    }
    geraet.addEventListener("gattserverdisconnected", neu);
    o.beiStatus(t("Verbinde mit ", "Connecting to ") + name + " …", false);
    await koppeln();
    return { trennen() { absichtlich = true; try { geraet.gatt.disconnect(); } catch (e) {} }, name };
  }

  window.BLE_SENSOR = { verbinden, xiaomiLesen };
})();
