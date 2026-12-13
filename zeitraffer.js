// ============================================================
// GROW-RECHNER – Zeitraffer aus den Fotos im Grow-Tagebuch (DE + EN)
// ============================================================
// Baut direkt im Browser ein Video im Story-Format (1080 × 1920) aus allen
// Fotos des gewählten Grows: Tag und Woche groß im Bild, LED-Leiste, Abspann.
// Nichts wird hochgeladen. Daten kommen über window.TAGEBUCH aus tagebuch.js.
// ============================================================
(function () {
  "use strict";
  const karte = document.getElementById("zeitrafferKarte");
  if (!karte) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const W = 1080, H = 1920, FPS = 30;

  const kannAufnehmen = !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream);
  const FORMATE = ["video/mp4;codecs=avc1.42E01E", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  const format = kannAufnehmen ? FORMATE.find(f => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(f)) : null;
  let videoUrl = null, videoBlob = null;

  const fotosVon = () => {
    const tb = window.TAGEBUCH, g = tb && tb.grow();
    return g ? tb.eintraegeVon(g.id).filter(e => e.foto) : [];
  };
  function stand() {
    const n = fotosVon().length;
    $("zrAnzahl").textContent = n === 1 ? t("1 Foto in diesem Grow.", "1 photo in this grow.") : t(`${n} Fotos in diesem Grow.`, `${n} photos in this grow.`);
    $("zrStart").disabled = n < 3 || !format;
    if (!format) $("zrInfo").textContent = t("Dein Browser kann leider keine Videos erstellen. Probier es mit Chrome oder Safari.", "Your browser can't create videos. Try Chrome or Safari.");
    else if (n < 3) $("zrInfo").textContent = t("Ab 3 Fotos geht's los. Tipp: jede Woche ein Foto im gleichen Winkel.", "You need at least 3 photos. Tip: one photo a week from the same angle.");
    else $("zrInfo").textContent = "";
  }
  document.addEventListener("tagebuch:neu", stand);

  const rund = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function led(c, x, y, w, anteil) {
    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, "#9be15d"); g.addColorStop(.6, "#d7f5a8"); g.addColorStop(1, "#b197fc");
    c.save(); c.shadowColor = "rgba(155,225,93,.8)"; c.shadowBlur = 24; c.fillStyle = g;
    rund(c, x, y, w * anteil, 12, 6); c.fill(); c.restore();
    c.fillStyle = "#f4ffe6";
    for (let px = x + 14; px < x + w * anteil - 6; px += 34) { c.beginPath(); c.arc(px, y + 6, 3, 0, 7); c.fill(); }
  }
  function bildMalen(c, bild, zoom, alpha) {
    const s = Math.max(W / bild.width, H / bild.height) * zoom, bw = bild.width * s, bh = bild.height * s;
    c.globalAlpha = alpha; c.drawImage(bild, (W - bw) / 2, (H - bh) / 2, bw, bh); c.globalAlpha = 1;
  }

  async function erstellen() {
    const tb = window.TAGEBUCH, g = tb.grow(), liste = fotosVon();
    if (liste.length < 3 || !format) return;
    $("zrStart").disabled = true; $("zrErgebnis").hidden = true;
    $("zrInfo").textContent = t("Fotos werden geladen …", "Loading photos …");
    const bilder = [];
    for (const e of liste) {
      try { const b = await tb.fotoLaden(e.foto); if (b) bilder.push({ bild: await createImageBitmap(b), tag: tb.tageSeit(g.start, e.datum) }); } catch (x) {}
    }
    if (bilder.length < 3) { $("zrInfo").textContent = t("Zu wenige Fotos konnten geladen werden.", "Too few photos could be loaded."); stand(); return; }

    const proFoto = Math.max(0.45, Math.min(0.9, 16 / bilder.length)), blende = Math.min(0.3, proFoto * 0.4), abspann = 2.2;
    const dauer = bilder.length * proFoto + abspann;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d");
    const name = (g.name || "").slice(0, 40), sorte = (g.genetik || "").slice(0, 40), letzterTag = bilder[bilder.length - 1].tag;
    await document.fonts.ready;

    function zeichne(zeit) {
      c.fillStyle = "#0b120d"; c.fillRect(0, 0, W, H);
      const i = Math.min(bilder.length - 1, Math.floor(zeit / proFoto));
      if (zeit < bilder.length * proFoto) {
        const lokal = zeit - i * proFoto;
        bildMalen(c, bilder[i].bild, 1.04 + 0.05 * (lokal / proFoto), 1);
        if (i + 1 < bilder.length && lokal > proFoto - blende) bildMalen(c, bilder[i + 1].bild, 1.04, (lokal - (proFoto - blende)) / blende);
        // dunkle Verläufe oben und unten, damit Schrift lesbar bleibt
        let v = c.createLinearGradient(0, 0, 0, 520); v.addColorStop(0, "rgba(11,18,13,.85)"); v.addColorStop(1, "rgba(11,18,13,0)"); c.fillStyle = v; c.fillRect(0, 0, W, 520);
        v = c.createLinearGradient(0, H - 420, 0, H); v.addColorStop(0, "rgba(11,18,13,0)"); v.addColorStop(1, "rgba(11,18,13,.9)"); c.fillStyle = v; c.fillRect(0, H - 420, W, 420);
        const tag = Math.max(0, bilder[i].tag), woche = Math.floor(tag / 7) + 1;
        led(c, 80, 120, W - 160, Math.min(1, (zeit + proFoto) / (bilder.length * proFoto)));
        c.fillStyle = "#e9f2ea"; c.font = "700 132px Fraunces, Georgia, serif"; c.textBaseline = "alphabetic";
        c.fillText(t("Tag ", "Day ") + tag, 80, 320);
        c.fillStyle = "#9be15d"; c.font = "700 54px 'Source Sans 3', system-ui, sans-serif";
        c.fillText(t("Woche ", "Week ") + woche + (sorte ? " · " + sorte : ""), 84, 400);
        c.fillStyle = "#e9f2ea"; c.font = "700 44px 'Source Sans 3', system-ui, sans-serif";
        c.fillText("🌱 grow-rechner.com", 80, H - 110);
      } else {
        const a = Math.min(1, (zeit - bilder.length * proFoto) / 0.4);
        bildMalen(c, bilder[bilder.length - 1].bild, 1.09, 0.25);
        c.globalAlpha = a;
        led(c, 140, 700, W - 280, a);
        c.textAlign = "center"; c.fillStyle = "#e9f2ea"; c.font = "700 96px Fraunces, Georgia, serif";
        c.fillText(name || t("Mein Grow", "My grow"), W / 2, 860, W - 160);
        c.fillStyle = "#9be15d"; c.font = "700 56px 'Source Sans 3', system-ui, sans-serif";
        c.fillText(t(`${letzterTag} Tage in ${bilder.length} Bildern`, `${letzterTag} days in ${bilder.length} photos`), W / 2, 960, W - 160);
        c.fillStyle = "#c9dccd"; c.font = "600 44px 'Source Sans 3', system-ui, sans-serif";
        c.fillText(t("festgehalten mit dem Grow-Tagebuch auf", "tracked with the grow diary on"), W / 2, 1180, W - 160);
        c.fillStyle = "#e9f2ea"; c.font = "700 70px Fraunces, Georgia, serif";
        c.fillText("grow-rechner.com", W / 2, 1270, W - 160);
        c.textAlign = "left"; c.globalAlpha = 1;
      }
    }

    // Aufnahme in Echtzeit (MediaRecorder braucht laufende Bilder)
    zeichne(0);
    const strom = cv.captureStream(FPS);
    const rec = new MediaRecorder(strom, { mimeType: format, videoBitsPerSecond: 8000000 });
    const teile = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) teile.push(e.data); };
    const fertig = new Promise(ok => { rec.onstop = ok; });
    rec.start(250);
    const start = performance.now();
    $("zrInfo").textContent = t("Video wird erstellt … Bitte den Bildschirm anlassen.", "Creating video … Please keep the screen on.");
    await new Promise(ok => {
      const schritt = () => {
        const zeit = (performance.now() - start) / 1000;
        zeichne(Math.min(zeit, dauer));
        $("zrInfo").textContent = t("Video wird erstellt … ", "Creating video … ") + Math.min(100, Math.round(zeit / dauer * 100)) + " %";
        if (zeit < dauer) requestAnimationFrame(schritt); else ok();
      };
      requestAnimationFrame(schritt);
    });
    rec.stop(); await fertig;
    strom.getTracks().forEach(tr => tr.stop());
    bilder.forEach(b => b.bild.close && b.bild.close());

    videoBlob = new Blob(teile, { type: format.split(";")[0] });
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    videoUrl = URL.createObjectURL(videoBlob);
    const endung = format.startsWith("video/mp4") ? "mp4" : "webm";
    const datei = `zeitraffer-${(name || "grow").toLowerCase().replace(/[^a-z0-9äöüß]+/g, "-").replace(/^-|-$/g, "") || "grow"}.${endung}`;
    $("zrVideo").src = videoUrl;
    $("zrSpeichern").href = videoUrl; $("zrSpeichern").download = datei;
    $("zrTeilen").hidden = !(navigator.canShare && navigator.canShare({ files: [new File([videoBlob], datei, { type: videoBlob.type })] }));
    $("zrTeilen").dataset.datei = datei;
    $("zrWebm").hidden = endung !== "webm";
    $("zrErgebnis").hidden = false;
    stand(); $("zrInfo").textContent = t("Fertig! ", "Done! ") + (videoBlob.size / 1048576).toFixed(1) + " MB";
    $("zrErgebnis").scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  $("zrStart").addEventListener("click", () => erstellen().catch(x => { $("zrInfo").textContent = t("Das hat nicht geklappt: ", "That didn't work: ") + x.message; stand(); }));
  $("zrTeilen").addEventListener("click", async () => {
    if (!videoBlob) return;
    const f = new File([videoBlob], $("zrTeilen").dataset.datei, { type: videoBlob.type });
    try { await navigator.share({ files: [f], title: t("Mein Grow im Zeitraffer", "My grow in time-lapse"), text: "grow-rechner.com" }); } catch (x) {}
  });
  stand();
})();
