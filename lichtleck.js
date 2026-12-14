// ============================================================
// GROW-RECHNER – Lichtleck-Scanner (DE + EN)
// ============================================================
// Live-Kamerabild, in dem helle Stellen farbig leuchten (wie ein Wärmebild).
// So findest du Lichtspalten an Reißverschluss, Nähten und Lüftungsöffnungen.
// „Spitzen halten“ sammelt die hellsten Stellen, während du das Zelt abfährst.
// Alles läuft auf dem Gerät, nichts wird hochgeladen.
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("lichtleckScanner");
  if (!box) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const video = $("llVideo"), cv = $("llBild"), g = cv.getContext("2d", { willReadFrequently: true });
  let strom = null, lauf = null, halten = null;

  // Farbskala: dunkel → violett → rot → gelb → weiß
  const PALETTE = (() => {
    const p = new Uint8ClampedArray(256 * 3), stops = [[0, 20, 10, 40], [0.35, 120, 20, 160], [0.6, 230, 40, 40], [0.85, 255, 200, 40], [1, 255, 255, 230]];
    for (let i = 0; i < 256; i++) {
      const x = i / 255; let k = 0; while (k < stops.length - 2 && x > stops[k + 1][0]) k++;
      const [a, r1, g1, b1] = stops[k], [b2x, r2, g2, b2] = stops[k + 1], f = (x - a) / (b2x - a);
      p[i * 3] = r1 + (r2 - r1) * f; p[i * 3 + 1] = g1 + (g2 - g1) * f; p[i * 3 + 2] = b1 + (b2 - b1) * f;
    }
    return p;
  })();

  // Ein Bild einfärben: unter der Schwelle grau abgedunkelt, darüber farbig. Gibt Anteil heller Pixel zurück.
  function einfaerben(d, schwelle, maxSpeicher) {
    let hell = 0;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      let y = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      if (maxSpeicher) { if (y > maxSpeicher[p]) maxSpeicher[p] = y; else y = Math.max(y, maxSpeicher[p]); }
      if (y >= schwelle) {
        hell++;
        const k = Math.min(255, Math.round(80 + (y - schwelle) / Math.max(1, 255 - schwelle) * 175)) * 3;
        d[i] = PALETTE[k]; d[i + 1] = PALETTE[k + 1]; d[i + 2] = PALETTE[k + 2];
      } else { const v = y * 0.35; d[i] = v; d[i + 1] = v; d[i + 2] = v * 1.1; }
    }
    return hell / (d.length / 4);
  }
  window.LICHTLECK_TEST = { einfaerben };

  function schritt() {
    if (!strom) return;
    if (video.videoWidth) {
      const f = Math.min(1, 720 / video.videoWidth);
      const w = Math.round(video.videoWidth * f), h = Math.round(video.videoHeight * f);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; halten = null; }
      g.drawImage(video, 0, 0, w, h);
      const bild = g.getImageData(0, 0, w, h);
      if ($("llHalten").checked && !halten) halten = new Float32Array(w * h);
      if (!$("llHalten").checked) halten = null;
      const schwelle = 255 - (+$("llEmpf").value);
      const anteil = einfaerben(bild.data, schwelle, halten);
      g.putImageData(bild, 0, 0);
      $("llInfo").textContent = anteil > 0.0005 ? t(`💡 Helle Stellen: ${(anteil * 100).toFixed(2)} % des Bildes`, `💡 Bright spots: ${(anteil * 100).toFixed(2)} % of the image`) : t("Keine hellen Stellen gefunden.", "No bright spots found.");
    }
    lauf = requestAnimationFrame(schritt);
  }

  async function starten() {
    try {
      strom = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } }, audio: false });
      video.srcObject = strom; await video.play();
      $("llStart").hidden = true; $("llStopp").hidden = false; $("llFoto").hidden = false; cv.hidden = false;
      schritt();
    } catch (e) { $("llInfo").textContent = t("Die Kamera konnte nicht gestartet werden. Bitte Kamera-Zugriff erlauben.", "Couldn't start the camera. Please allow camera access."); }
  }
  function stoppen() {
    cancelAnimationFrame(lauf); lauf = null;
    if (strom) strom.getTracks().forEach(tr => tr.stop()); strom = null;
    $("llStart").hidden = false; $("llStopp").hidden = true; $("llFoto").hidden = true;
  }
  $("llStart").addEventListener("click", starten);
  $("llStopp").addEventListener("click", stoppen);
  $("llHalten").addEventListener("change", () => { halten = null; });
  $("llFoto").addEventListener("click", () => {
    cv.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "lichtleck.jpg"; a.click(); }, "image/jpeg", 0.9);
  });
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $("llStart").disabled = true; $("llInfo").textContent = t("Dieser Browser hat keinen Kamera-Zugriff.", "This browser has no camera access."); }
})();
