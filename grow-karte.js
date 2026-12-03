// ============================================================
// GROW-RECHNER – „Grow-Karte teilen“ auf Mein Grow / My Grow (DE + EN)
// ============================================================
// Malt aus den angezeigten Werten ein Story-Bild (1080×1920) und teilt es
// über das Teilen-Menü des Handys (oder lädt es herunter). Alles passiert im
// Browser, nichts wird hochgeladen.
// ============================================================

(function () {
  const karte = document.getElementById("statusKarte");
  if (!karte) return;
  const EN = document.documentElement.lang === "en";
  const txt = id => ((document.getElementById(id) || {}).textContent || "").trim();
  const tag = txt("tag");
  if (!/^(Tag|Day|Start)/.test(tag)) return;          // nur mit gespeichertem Zeitplan

  const knopf = document.createElement("button");
  knopf.type = "button"; knopf.className = "teilen-knopf";
  knopf.style.marginTop = "1rem";
  knopf.textContent = EN ? "📸 Share my grow card" : "📸 Grow-Karte teilen";
  karte.appendChild(knopf);
  const info = document.createElement("p");
  info.className = "ideal"; info.style.margin = ".5rem 0 0"; info.style.fontSize = ".85rem";
  karte.appendChild(info);

  function zeilenUmbruch(ctx, text, maxW) {
    const woerter = text.split(" "), zeilen = []; let z = "";
    for (const w of woerter) { const test = z ? z + " " + w : w; if (ctx.measureText(test).width > maxW && z) { zeilen.push(z); z = w; } else z = test; }
    if (z) zeilen.push(z); return zeilen;
  }

  async function malen() {
    await Promise.all(["700 80px Fraunces", "600 40px 'Source Sans 3'", "700 40px 'Source Sans 3'"].map(f => document.fonts.load(f).catch(() => {})));
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
    const x = c.getContext("2d");
    const GRUEN = "#2f5e3b", CREME = "#f4efe4", ERDE = "#b4542d", HELL = "#f1c3a8";
    const SERIF = "Fraunces, Georgia, serif", SANS = "'Source Sans 3', system-ui, sans-serif";
    x.fillStyle = GRUEN; x.fillRect(0, 0, 1080, 1920);
    x.fillStyle = ERDE; x.fillRect(0, 1880, 1080, 40);
    x.textAlign = "center"; x.fillStyle = CREME;

    // Kopf
    x.font = `700 46px ${SERIF}`; x.fillText("🌱 Grow-Rechner", 540, 170);
    x.font = `700 34px ${SANS}`; x.fillStyle = HELL;
    x.fillText((EN ? "MY GROW" : "MEIN GROW").split("").join(String.fromCharCode(8202)), 540, 290);

    // Tag groß
    x.fillStyle = CREME; x.font = `700 200px ${SERIF}`; x.fillText(tag, 540, 520);
    const phase = txt("phaseText");
    x.font = `600 50px ${SANS}`; x.fillStyle = "rgba(244,239,228,.9)";
    zeilenUmbruch(x, phase, 900).forEach((z, i) => x.fillText(z, 540, 630 + i * 64));

    // Fortschrittsbalken
    const breite = parseFloat((document.getElementById("fortschritt") || {}).style?.width) || 0;
    x.fillStyle = "rgba(244,239,228,.18)"; x.beginPath(); x.roundRect(140, 790, 800, 34, 17); x.fill();
    x.fillStyle = HELL; x.beginPath(); x.roundRect(140, 790, Math.max(34, 800 * breite / 100), 34, 17); x.fill();
    const ernte = txt("ernteText").replace(/^✂️\s*/, "");
    x.fillStyle = CREME; x.font = `600 42px ${SANS}`;
    zeilenUmbruch(x, ernte, 880).forEach((z, i) => x.fillText(z, 540, 900 + i * 56));

    // Kacheln: Dünger + VPD
    const duenger = txt("duengerTitel").replace(/^(Heute düngen|Today's feeding):?\s*/, "");
    const vpd = txt("vpdWert");
    const kacheln = [];
    if (duenger && !/^(Heute düngen|Today's feeding)$/.test(txt("duengerTitel"))) kacheln.push([EN ? "Nutrients" : "Dünger", duenger.replace(/\s*\(.*\)$/, "")]);
    if (vpd && vpd !== "–") kacheln.push(["VPD", vpd]);
    kacheln.forEach(([titel, wert], i) => {
      const y = 1110 + i * 230;
      x.fillStyle = "rgba(244,239,228,.1)"; x.beginPath(); x.roundRect(120, y, 840, 190, 24); x.fill();
      x.fillStyle = HELL; x.font = `700 32px ${SANS}`; x.fillText(titel.toUpperCase(), 540, y + 60);
      x.fillStyle = CREME; x.font = `700 ${wert.length > 26 ? 44 : 56}px ${SERIF}`;
      zeilenUmbruch(x, wert, 780).slice(0, 2).forEach((z, j) => x.fillText(z, 540, y + 128 + j * 52));
    });

    // Fuß
    x.fillStyle = ERDE; x.beginPath(); x.roundRect(250, 1640, 580, 100, 22); x.fill();
    x.fillStyle = "#fff"; x.font = `700 50px ${SERIF}`; x.fillText("grow-rechner.com", 540, 1708);
    x.fillStyle = "rgba(244,239,228,.85)"; x.font = `600 34px ${SANS}`;
    x.fillText(EN ? "Free grow calculators · @dergrowrechner" : "Kostenlose Grow-Rechner · @dergrowrechner", 540, 1810);
    return c;
  }

  knopf.addEventListener("click", async () => {
    knopf.disabled = true;
    try {
      const c = await malen();
      const blob = await new Promise(r => c.toBlob(r, "image/png"));
      const datei = new File([blob], "grow-karte.png", { type: "image/png" });
      const text = EN ? "My grow, tracked with grow-rechner.com" : "Mein Grow, geplant mit grow-rechner.com";
      if (navigator.canShare && navigator.canShare({ files: [datei] })) {
        await navigator.share({ files: [datei], text });
        info.textContent = EN ? "Tip: tag @dergrowrechner in your story." : "Tipp: Markier @dergrowrechner in deiner Story.";
      } else {
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "grow-karte.png"; a.click();
        info.textContent = EN ? "Image saved. Share it in your story and tag @dergrowrechner." : "Bild gespeichert. Teil es in deiner Story und markier @dergrowrechner.";
      }
    } catch (e) {
      if (e && e.name !== "AbortError") info.textContent = EN ? "Sharing didn't work on this device." : "Teilen hat auf diesem Gerät nicht geklappt.";
    } finally { knopf.disabled = false; }
  });

  // Für Tests: Bild ohne Teilen erzeugen
  window.growKarteMalen = malen;
})();
