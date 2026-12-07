/* GROW-RECHNER – Grow teilen (DE + EN)
   Packt einen Grow aus dem Tagebuch in einen Link (#g=…) oder malt ihn als Bild.
   Kein Server: Die Daten stecken komprimiert im Link selbst, Fotos werden NICHT in den Link gepackt.
   Genutzt von tagebuch.js (Erstellen) und grow-ansehen.js (Anzeigen).
   Datenformat (v1): { v, n: Name, g: Genetik, m: Medium, s: Start, b: Blüte-Tag | null, no: Grow-Notiz,
     e: [[Tag, temp, rf, vpd, ec, ph, ppfd, wasser, notiz]], z: Zielwerte, a: Stammbaum [[name, art, mutterIndex, vaterIndex, generation, herkunft]] } */
(function () {
  "use strict";
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const MAX_EINTRAEGE = 150;

  // ---------- Link ----------
  const b64 = bytes => { let s = ""; bytes.forEach(b => (s += String.fromCharCode(b))); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  async function strom(bytes, art) {
    const s = new Blob([bytes]).stream().pipeThrough(art);
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  async function packen(daten) {
    const roh = new TextEncoder().encode(JSON.stringify(daten));
    if (typeof CompressionStream === "function") return "z" + b64(await strom(roh, new CompressionStream("deflate-raw")));
    return "j" + b64(roh);
  }
  async function entpacken(s) {
    const art = s[0], bytes = unb64(s.slice(1));
    const roh = art === "z" ? await strom(bytes, new DecompressionStream("deflate-raw")) : bytes;
    const d = JSON.parse(new TextDecoder().decode(roh));
    if (!d || d.v !== 1 || typeof d.n !== "string" || !Array.isArray(d.e)) throw new Error("ungültig");
    return d;
  }

  // Grow aus dem Tagebuch in das Teilen-Format bringen
  function ausTagebuch(D, g, optionen) {
    const tage = iso => Math.round((new Date(iso) - new Date(g.start)) / 864e5);
    const r = x => (x == null || x === "" || isNaN(x) ? null : Math.round(Number(x) * 100) / 100);
    const eintraege = D.eintraege.filter(e => e.grow === g.id).sort((a, b) => a.datum.localeCompare(b.datum)).slice(-MAX_EINTRAEGE)
      .map(e => { const z = [tage(e.datum), r(e.temp), r(e.rf), r(e.vpd), r(e.ec), r(e.ph), r(e.ppfd), r(e.wasser)];
        if (optionen.notizen && e.notiz) z.push(String(e.notiz).slice(0, 280)); return z; });
    const d = { v: 1, n: g.name.slice(0, 60), g: (g.genetik || "").slice(0, 60), m: g.medium || "", s: g.start, b: g.bluete ?? null, e: eintraege };
    if (optionen.notizen && g.notiz) d.no = String(g.notiz).slice(0, 500);
    const ziele = g.genetik && D.ziele && D.ziele[g.genetik.trim().toLowerCase()];
    if (ziele) d.z = ziele;
    // Stammbaum der Genetik (falls in der Bibliothek angelegt)
    if (optionen.stammbaum && Array.isArray(D.genetiken) && g.genetik) {
      const start = D.genetiken.find(x => x.name.trim().toLowerCase() === g.genetik.trim().toLowerCase());
      if (start) {
        const liste = [], index = new Map();
        (function auf(x, tiefe) {
          if (!x || index.has(x.id) || tiefe > 8 || liste.length >= 40) return;
          index.set(x.id, liste.length); liste.push(x);
          auf(D.genetiken.find(y => y.id === x.mutter), tiefe + 1); auf(D.genetiken.find(y => y.id === x.vater), tiefe + 1);
        })(start, 0);
        d.a = liste.map(x => [x.name.slice(0, 60), x.art, index.has(x.mutter) ? index.get(x.mutter) : -1, index.has(x.vater) ? index.get(x.vater) : -1, x.generation || "", (x.herkunft || "").slice(0, 60)]);
      }
    }
    return d;
  }

  // ---------- Bild ----------
  const FARBE = { gruen: "#2f5e3b", creme: "#f4efe4", karte: "#fffdf8", text: "#1e2620", grau: "#5d6559", linie: "#e0d6c2", akzent: "#b4542d" };
  function abgerundet(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function kuerzen(c, s, breite) { if (c.measureText(s).width <= breite) return s; while (s.length > 1 && c.measureText(s + "…").width > breite) s = s.slice(0, -1); return s + "…"; }
  const zahl = (w, s) => w == null ? "–" : Number(w).toLocaleString(EN ? "en-US" : "de-DE", { maximumFractionDigits: s });

  async function bild(d, foto) {
    await document.fonts.ready;
    const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d"), SER = '"Fraunces", Georgia, serif', SAN = '"Source Sans 3", system-ui, sans-serif';
    x.fillStyle = FARBE.creme; x.fillRect(0, 0, W, H);
    // Kopf
    x.fillStyle = FARBE.gruen; x.font = `700 34px ${SER}`; x.fillText(t("🌱 Grow-Rechner", "🌱 Grow Calculator"), 70, 92);
    x.fillStyle = FARBE.grau; x.font = `600 26px ${SAN}`; x.textAlign = "right"; x.fillText(t("Mein Grow-Tagebuch", "My grow diary"), W - 70, 92); x.textAlign = "left";
    let y = 130;
    // Foto
    if (foto) {
      try {
        const img = await createImageBitmap(foto), h = 470, w = W - 140, s = Math.max(w / img.width, h / img.height);
        x.save(); abgerundet(x, 70, y, w, h, 28); x.clip();
        x.drawImage(img, 70 + (w - img.width * s) / 2, y + (h - img.height * s) / 2, img.width * s, img.height * s); x.restore();
        y += h + 40;
      } catch (e) { y += 20; }
    } else y += 30;
    // Titel
    const letzter = d.e[d.e.length - 1], tag = letzter ? letzter[0] : 0;
    x.fillStyle = FARBE.text; x.font = `680 ${foto ? 74 : 92}px ${SER}`; x.fillText(kuerzen(x, d.n, W - 140), 70, y + (foto ? 60 : 80)); y += foto ? 100 : 125;
    x.fillStyle = FARBE.grau; x.font = `600 34px ${SAN}`;
    const phase = d.b != null && tag >= d.b ? t(`Blüte, Tag ${tag - d.b + 1}`, `flower, day ${tag - d.b + 1}`) : t("Wachstum", "veg");
    x.fillText(kuerzen(x, [d.g, t(`Tag ${tag + 1} · ${phase}`, `Day ${tag + 1} · ${phase}`)].filter(Boolean).join(" · "), W - 140), 70, y); y += 50;
    // Werte des letzten Eintrags
    const felder = [[1, t("Temperatur", "Temperature"), "°C", 1], [2, t("Luftfeuchte", "Humidity"), "%", 0], [3, "VPD", "kPa", 2], [4, "EC", "mS/cm", 2], [5, "pH", "", 1], [6, "PPFD", "µmol", 0]];
    const werte = letzter ? felder.filter(f => letzter[f[0]] != null).slice(0, 6) : [];
    const sp = 3, bw = (W - 140 - (sp - 1) * 20) / sp, bh = 130;
    werte.forEach((f, i) => {
      const bx = 70 + (i % sp) * (bw + 20), by = y + Math.floor(i / sp) * (bh + 20);
      x.fillStyle = FARBE.karte; abgerundet(x, bx, by, bw, bh, 20); x.fill();
      x.fillStyle = FARBE.grau; x.font = `600 24px ${SAN}`; x.fillText(f[1], bx + 24, by + 40);
      x.fillStyle = FARBE.gruen; x.font = `700 48px ${SER}`; x.fillText(zahl(letzter[f[0]], f[3]) + (f[2] ? " " : ""), bx + 24, by + 98);
      const wb = x.measureText(zahl(letzter[f[0]], f[3]) + " ").width;
      x.fillStyle = FARBE.grau; x.font = `600 24px ${SAN}`; x.fillText(f[2], bx + 24 + wb, by + 98);
    });
    if (werte.length) y += Math.ceil(werte.length / sp) * (bh + 20) + 10;
    // Kurve (VPD, sonst Temperatur)
    const k = d.e.some(e => e[3] != null) ? 3 : 1, pts = d.e.filter(e => e[k] != null);
    const rest = H - 140 - y;
    if (pts.length >= 2 && rest > 150) {
      const ch = Math.min(rest - 30, 300), cw = W - 140;
      x.fillStyle = FARBE.karte; abgerundet(x, 70, y, cw, ch, 20); x.fill();
      x.fillStyle = FARBE.grau; x.font = `600 24px ${SAN}`; x.fillText(k === 3 ? t("VPD im Verlauf", "VPD over time") : t("Temperatur im Verlauf", "Temperature over time"), 96, y + 42);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[k]);
      let a = Math.min(...ys), b = Math.max(...ys); if (a === b) { a -= 1; b += 1; }
      const X = v => 96 + (v - Math.min(...xs)) / (Math.max(...xs) - Math.min(...xs) || 1) * (cw - 52), Y = v => y + ch - 30 - (v - a) / (b - a) * (ch - 90);
      x.strokeStyle = FARBE.gruen; x.lineWidth = 6; x.lineJoin = "round"; x.beginPath();
      pts.forEach((p, i) => (i ? x.lineTo(X(p[0]), Y(p[k])) : x.moveTo(X(p[0]), Y(p[k])))); x.stroke();
      if (d.b != null && d.b >= Math.min(...xs) && d.b <= Math.max(...xs)) { x.strokeStyle = FARBE.akzent; x.lineWidth = 3; x.setLineDash([10, 8]); x.beginPath(); x.moveTo(X(d.b), y + 56); x.lineTo(X(d.b), y + ch - 24); x.stroke(); x.setLineDash([]); }
      y += ch + 20;
    }
    // Abstammung
    if (d.a && d.a[0] && (d.a[0][2] >= 0 || d.a[0][3] >= 0) && y < H - 170) {
      const e = [d.a[0][2], d.a[0][3]].filter(i => i >= 0).map(i => d.a[i][0]);
      x.fillStyle = FARBE.text; x.font = `600 30px ${SAN}`;
      x.fillText(kuerzen(x, t("Abstammung: ", "Lineage: ") + (e.length === 2 && e[0] !== e[1] ? e.join(" × ") : e[0]), W - 140), 70, y + 34);
    }
    // Fuß
    x.fillStyle = FARBE.gruen; x.fillRect(0, H - 100, W, 100);
    x.fillStyle = "#fff"; x.font = `700 32px ${SAN}`; x.fillText("grow-rechner.com", 70, H - 38);
    x.font = `600 26px ${SAN}`; x.textAlign = "right"; x.fillText(t("Kostenloses Grow-Tagebuch", "Free grow diary"), W - 70, H - 38); x.textAlign = "left";
    return new Promise(res => c.toBlob(res, "image/png"));
  }

  async function teilenOderLaden(blob, name) {
    const datei = new File([blob], name, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [datei] })) { try { await navigator.share({ files: [datei] }); return "geteilt"; } catch (e) { if (e.name === "AbortError") return "abbruch"; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); return "geladen";
  }

  window.GrowTeilen = { packen, entpacken, ausTagebuch, bild, teilenOderLaden };
})();
