// ============================================================
// GROW-RECHNER – „Dein Grow-Jahr“: Jahresrückblick aus dem Grow-Tagebuch (DE + EN)
// ============================================================
// Wertet die Tagebuch-Daten eines Jahres aus und macht daraus Story-Bilder
// (1080 × 1920) und ein kurzes Video zum Teilen. Alles passiert im Browser.
// Daten kommen über window.TAGEBUCH aus tagebuch.js.
// ============================================================
(function () {
  "use strict";
  const karte = document.getElementById("growJahrKarte");
  if (!karte) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const W = 1080, H = 1920, FPS = 30;
  const MONATE = EN ? ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
    : ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const fmt = (n, s = 0) => Number(n).toLocaleString(EN ? "en-US" : "de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });
  const FORMATE = ["video/mp4;codecs=avc1.42E01E", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
  const format = window.MediaRecorder && HTMLCanvasElement.prototype.captureStream ? FORMATE.find(f => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(f)) : null;
  const jetzt = new Date();
  let jahr = jetzt.getMonth() === 0 ? jetzt.getFullYear() - 1 : jetzt.getFullYear();
  let videoUrl = null;

  // ---------- Auswertung ----------
  function auswerten(j) {
    const tb = window.TAGEBUCH, D = tb && tb.daten();
    if (!D) return null;
    const imJahr = d => d && d.slice(0, 4) === String(j);
    const eintraege = D.eintraege.filter(e => imJahr(e.datum));
    const growIds = new Set([...eintraege.map(e => e.grow), ...D.grows.filter(g => imJahr(g.start)).map(g => g.id)]);
    const grows = D.grows.filter(g => growIds.has(g.id));
    if (!grows.length && !eintraege.length) return null;
    const tage = new Set(eintraege.map(e => e.datum)).size;
    const fotos = eintraege.filter(e => e.foto);
    const proMonat = Array(12).fill(0); eintraege.forEach(e => proMonat[Number(e.datum.slice(5, 7)) - 1]++);
    const topMonat = proMonat.indexOf(Math.max(...proMonat));
    const proSorte = {};
    grows.forEach(g => { const s = (g.genetik || "").trim(); if (s) proSorte[s] = (proSorte[s] || 0) + eintraege.filter(e => e.grow === g.id).length + 1; });
    const sorten = Object.entries(proSorte).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const mittel = k => { const w = eintraege.map(e => e[k]).filter(v => v != null && isFinite(v)); return w.length ? w.reduce((a, b) => a + b, 0) / w.length : null; };
    const vpds = eintraege.map(e => e.vpd).filter(v => v != null && isFinite(v));
    const imBereich = vpds.length ? Math.round(vpds.filter(v => v >= 0.8 && v <= 1.6).length / vpds.length * 100) : null;
    const stecklinge = (D.genetiken || []).reduce((s, x) => s + (x.stecklinge || []).filter(st => imJahr(st.datum)).reduce((a, st) => a + (Number(st.anzahl) || 1), 0), 0);
    const kreuzungen = (D.genetiken || []).filter(x => x.art === "kreuzung" && imJahr(x.datum)).length;
    return { jahr: j, grows, eintraege, tage, fotos, topMonat, proMonat, sorten, temp: mittel("temp"), rf: mittel("rf"), imBereich, stecklinge, kreuzungen, controller: eintraege.filter(e => e.quelle === "controller").length };
  }

  // ---------- Zeichnen ----------
  const rund = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function grund(c, farbe2) {
    c.fillStyle = "#0b120d"; c.fillRect(0, 0, W, H);
    let g = c.createRadialGradient(240, 200, 0, 240, 200, 900); g.addColorStop(0, "rgba(155,225,93,.28)"); g.addColorStop(1, "rgba(155,225,93,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    g = c.createRadialGradient(900, 1600, 0, 900, 1600, 900); g.addColorStop(0, farbe2 || "rgba(177,151,252,.22)"); g.addColorStop(1, "rgba(177,151,252,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  function led(c, x, y, w) {
    const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#9be15d"); g.addColorStop(.6, "#d7f5a8"); g.addColorStop(1, "#b197fc");
    c.save(); c.shadowColor = "rgba(155,225,93,.8)"; c.shadowBlur = 24; c.fillStyle = g; rund(c, x, y, w, 12, 6); c.fill(); c.restore();
    c.fillStyle = "#f4ffe6"; for (let px = x + 14; px < x + w - 6; px += 34) { c.beginPath(); c.arc(px, y + 6, 3, 0, 7); c.fill(); }
  }
  const SERIF = "Fraunces, Georgia, serif", SANS = "'Source Sans 3', system-ui, sans-serif";
  function text(c, s, x, y, groesse, farbe, gewicht = 700, schrift = SANS, ausr = "left", max = W - 160) {
    c.font = `${gewicht} ${groesse}px ${schrift}`; c.fillStyle = farbe; c.textAlign = ausr; c.fillText(s, x, y, max); c.textAlign = "left";
  }
  function fuss(c, nr, gesamt) {
    text(c, "🌱 grow-rechner.com", 80, H - 110, 40, "#9fb5a5");
    for (let i = 0; i < gesamt; i++) { c.fillStyle = i === nr ? "#9be15d" : "rgba(255,255,255,.2)"; rund(c, W - 80 - (gesamt - i) * 34, H - 132, 22, 22, 11); c.fill(); }
  }
  function kachel(c, x, y, w, h, zahlText, label, farbe) {
    c.fillStyle = "rgba(19,29,22,.85)"; rund(c, x, y, w, h, 34); c.fill();
    c.strokeStyle = "rgba(155,225,93,.25)"; c.lineWidth = 2; rund(c, x, y, w, h, 34); c.stroke();
    text(c, zahlText, x + 40, y + h * 0.58, 120, farbe || "#e9f2ea", 700, SERIF, "left", w - 80);
    text(c, label, x + 44, y + h - 46, 40, "#9fb5a5", 600, SANS, "left", w - 80);
  }
  function folien(s, bilder) {
    const F = [];
    F.push(c => { grund(c); led(c, 80, 260, 520);
      text(c, t("Dein", "Your"), 80, 520, 120, "#e9f2ea", 700, SERIF);
      text(c, t("Grow-Jahr", "grow year"), 80, 660, 140, "#9be15d", 700, SERIF);
      text(c, String(s.jahr), 80, 900, 300, "#e9f2ea", 700, SERIF);
      text(c, t("Festgehalten im Grow-Tagebuch.", "Tracked in the grow diary."), 84, 1060, 48, "#c9dccd", 600); });
    F.push(c => { grund(c); text(c, t("In Zahlen", "By the numbers"), 80, 300, 90, "#e9f2ea", 700, SERIF);
      kachel(c, 80, 400, 440, 400, fmt(s.grows.length), s.grows.length === 1 ? "Grow" : "Grows", "#9be15d");
      kachel(c, 560, 400, 440, 400, fmt(s.tage), t("Tage dokumentiert", "days tracked"));
      kachel(c, 80, 840, 440, 400, fmt(s.eintraege.length), t("Einträge", "entries"));
      kachel(c, 560, 840, 440, 400, fmt(s.fotos.length), t("Fotos", "photos"), "#b197fc");
      const extra = [s.stecklinge ? `${fmt(s.stecklinge)} ${s.stecklinge === 1 ? t("Steckling", "clone") : t("Stecklinge", "clones")}` : "", s.kreuzungen ? `${fmt(s.kreuzungen)} ${s.kreuzungen === 1 ? t("eigene Kreuzung", "own cross") : t("eigene Kreuzungen", "own crosses")}` : "", s.controller ? `${fmt(s.controller)} ${t("Tage Controller-Daten", "days of controller data")}` : ""].filter(Boolean).join(" · ");
      if (extra) text(c, extra, 84, 1340, 44, "#c9dccd", 600); });
    if (s.sorten.length) F.push(c => { grund(c, "rgba(224,122,79,.2)"); text(c, t("Deine Sorten", "Your strains"), 80, 300, 90, "#e9f2ea", 700, SERIF);
      text(c, t("Lieblingssorte", "Favourite strain"), 84, 470, 44, "#9fb5a5", 600);
      text(c, s.sorten[0], 80, 600, 120, "#9be15d", 700, SERIF);
      s.sorten.slice(1, 5).forEach((n, i) => { c.fillStyle = "rgba(19,29,22,.85)"; rund(c, 80, 720 + i * 150, W - 160, 120, 30); c.fill(); text(c, n, 120, 800 + i * 150, 56, "#e9f2ea", 700); }); });
    if (s.temp != null || s.imBereich != null) F.push(c => { grund(c, "rgba(95,208,192,.2)"); text(c, t("Dein Klima", "Your climate"), 80, 300, 90, "#e9f2ea", 700, SERIF);
      let y = 420;
      if (s.temp != null) { kachel(c, 80, y, W - 160, 300, `${fmt(s.temp, 1)} °C`, t("Temperatur im Schnitt", "average temperature"), "#f1c36b"); y += 340; }
      if (s.rf != null) { kachel(c, 80, y, W - 160, 300, `${fmt(s.rf, 0)} %`, t("Luftfeuchte im Schnitt", "average humidity"), "#6aa8ff"); y += 340; }
      if (s.imBereich != null) { kachel(c, 80, y, W - 160, 300, `${s.imBereich} %`, t("der Messungen bei VPD 0,8–1,6 kPa", "of readings at VPD 0.8–1.6 kPa"), "#5fd0c0"); } });
    F.push(c => { grund(c); text(c, t("Dein aktivster Monat", "Your busiest month"), 80, 300, 70, "#e9f2ea", 700, SERIF);
      text(c, MONATE[s.topMonat], 80, 470, 130, "#9be15d", 700, SERIF);
      const max = Math.max(1, ...s.proMonat), bw = (W - 160) / 12;
      s.proMonat.forEach((n, i) => { const h = 500 * n / max; c.fillStyle = i === s.topMonat ? "#9be15d" : "rgba(155,225,93,.3)"; rund(c, 80 + i * bw + 6, 1150 - h, bw - 12, Math.max(h, 8), 10); c.fill();
        text(c, MONATE[i].slice(0, 1), 80 + i * bw + bw / 2, 1210, 36, "#9fb5a5", 600, SANS, "center"); });
      if (bilder.length) { const n = Math.min(3, bilder.length), gr = (W - 160 - (n - 1) * 24) / n;
        bilder.slice(-n).forEach((b, i) => { const x = 80 + i * (gr + 24), y = 1300; c.save(); rund(c, x, y, gr, gr * 1.2, 26); c.clip();
          const sk = Math.max(gr / b.width, gr * 1.2 / b.height); c.drawImage(b, x + (gr - b.width * sk) / 2, y + (gr * 1.2 - b.height * sk) / 2, b.width * sk, b.height * sk); c.restore(); }); } });
    F.push(c => { grund(c); led(c, 140, 640, W - 280);
      text(c, t("Was wird", "What will be"), W / 2, 820, 96, "#e9f2ea", 700, SERIF, "center");
      text(c, t(`${s.jahr + 1} dein bester`, `your best grow`), W / 2, 940, 96, "#9be15d", 700, SERIF, "center");
      text(c, t("Grow?", `in ${s.jahr + 1}?`), W / 2, 1060, 96, "#e9f2ea", 700, SERIF, "center");
      text(c, t("Rechner, Grow-Guide und Tagebuch:", "Calculators, grow guide and diary:"), W / 2, 1260, 44, "#c9dccd", 600, SANS, "center");
      text(c, "grow-rechner.com", W / 2, 1350, 76, "#e9f2ea", 700, SERIF, "center"); });
    return F;
  }

  async function fotosLaden(s) {
    const tb = window.TAGEBUCH, liste = s.fotos.slice(-3), out = [];
    for (const e of liste) { try { const b = await tb.fotoLaden(e.foto); if (b) out.push(await createImageBitmap(b)); } catch (x) {} }
    return out;
  }

  function stand() {
    const s = auswerten(jahr);
    $("gjJahr").textContent = jahr;
    $("gjStart").disabled = !s;
    $("gjInfo").textContent = s ? t(`${s.grows.length} ${s.grows.length === 1 ? "Grow" : "Grows"}, ${s.eintraege.length} Einträge und ${s.fotos.length} Fotos in ${jahr}.`, `${s.grows.length} grow${s.grows.length === 1 ? "" : "s"}, ${s.eintraege.length} entries and ${s.fotos.length} photos in ${jahr}.`)
      : t(`Für ${jahr} gibt es noch keine Einträge im Tagebuch.`, `No diary entries for ${jahr} yet.`);
  }
  document.addEventListener("tagebuch:neu", stand);

  async function erstellen() {
    const s = auswerten(jahr); if (!s) return;
    $("gjStart").disabled = true; $("gjErgebnis").hidden = true; $("gjInfo").textContent = t("Wird erstellt …", "Creating …");
    await document.fonts.ready;
    const bilder = await fotosLaden(s), F = folien(s, bilder);
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
    // Einzelbilder (PNG) für Story-Posts
    const pngs = [];
    for (let i = 0; i < F.length; i++) { F[i](c); fuss(c, i, F.length); pngs.push(await new Promise(ok => cv.toBlob(ok, "image/png"))); }
    $("gjBilder").innerHTML = pngs.map((b, i) => `<a href="${URL.createObjectURL(b)}" download="grow-jahr-${jahr}-${i + 1}.png"><img src="${URL.createObjectURL(b)}" alt="${t("Folie", "Slide")} ${i + 1}"></a>`).join("");
    karte._pngs = pngs;
    // Video: jede Folie 2,2 s mit Überblendung
    if (format) {
      const proFolie = 2.2, blende = 0.35, dauer = F.length * proFolie;
      const strom = cv.captureStream(FPS), rec = new MediaRecorder(strom, { mimeType: format, videoBitsPerSecond: 8000000 }), teile = [];
      rec.ondataavailable = e => { if (e.data && e.data.size) teile.push(e.data); };
      const fertig = new Promise(ok => { rec.onstop = ok; });
      const off = document.createElement("canvas"); off.width = W; off.height = H; const oc = off.getContext("2d");
      rec.start(250); const start = performance.now();
      await new Promise(ok => {
        const schritt = () => {
          const z = Math.min((performance.now() - start) / 1000, dauer), i = Math.min(F.length - 1, Math.floor(z / proFolie)), lokal = z - i * proFolie;
          F[i](c); fuss(c, i, F.length);
          if (i + 1 < F.length && lokal > proFolie - blende) { F[i + 1](oc); fuss(oc, i + 1, F.length); c.globalAlpha = (lokal - (proFolie - blende)) / blende; c.drawImage(off, 0, 0); c.globalAlpha = 1; }
          $("gjInfo").textContent = t("Video wird erstellt … ", "Creating video … ") + Math.round(z / dauer * 100) + " %";
          if (z < dauer) requestAnimationFrame(schritt); else ok();
        };
        requestAnimationFrame(schritt);
      });
      rec.stop(); await fertig; strom.getTracks().forEach(x => x.stop());
      const blob = new Blob(teile, { type: format.split(";")[0] }), endung = format.startsWith("video/mp4") ? "mp4" : "webm";
      if (videoUrl) URL.revokeObjectURL(videoUrl); videoUrl = URL.createObjectURL(blob);
      $("gjVideo").src = videoUrl; $("gjVideo").hidden = false;
      $("gjSpeichern").href = videoUrl; $("gjSpeichern").download = `grow-jahr-${jahr}.${endung}`; $("gjSpeichern").hidden = false;
      karte._video = new File([blob], `grow-jahr-${jahr}.${endung}`, { type: blob.type });
    }
    bilder.forEach(b => b.close && b.close());
    const teilbar = f => navigator.canShare && navigator.canShare({ files: f });
    $("gjTeilen").hidden = !(karte._video ? teilbar([karte._video]) : teilbar(pngs.map((b, i) => new File([b], `grow-jahr-${i + 1}.png`, { type: "image/png" }))));
    $("gjErgebnis").hidden = false; stand();
    $("gjInfo").textContent = t("Fertig! Tipp: Bilder einzeln antippen zum Speichern.", "Done! Tip: tap images to save them one by one.");
  }

  $("gjStart").addEventListener("click", () => erstellen().catch(x => { $("gjInfo").textContent = t("Das hat nicht geklappt: ", "That didn't work: ") + x.message; stand(); }));
  $("gjTeilen").addEventListener("click", async () => {
    const files = karte._video ? [karte._video] : (karte._pngs || []).map((b, i) => new File([b], `grow-jahr-${jahr}-${i + 1}.png`, { type: "image/png" }));
    try { await navigator.share({ files, title: t(`Mein Grow-Jahr ${jahr}`, `My grow year ${jahr}`), text: "grow-rechner.com" }); } catch (x) {}
  });
  $("gjVorher").addEventListener("click", () => { jahr--; stand(); });
  $("gjNachher").addEventListener("click", () => { if (jahr < jetzt.getFullYear()) { jahr++; stand(); } });
  stand();
})();
