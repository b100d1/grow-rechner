// ============================================================
// GROW-RECHNER – Ergebnis als Bild teilen (DE + EN)
// ============================================================
// Fügt neben "Ergebnis teilen" einen Knopf "Als Bild teilen" ein. Er malt das Ergebnis
// als quadratische Karte (1080 × 1080, passt für WhatsApp und Instagram-Story) und öffnet
// am Handy das Teilen-Menü, am PC wird das Bild heruntergeladen. Nichts wird hochgeladen.
// Muss NACH teilen.js geladen werden.
// ============================================================
(function () {
  const leiste = document.querySelector(".teilen-leiste");
  const karte = document.querySelector(".card.ergebnis") || (leiste && leiste.closest(".card"));
  if (!leiste || !karte) return;
  const EN = document.documentElement.lang === "en";
  const T = EN ? { knopf: "🖼 Share as image", fertig: "✓ Image saved", marke: "Grow Calculator" }
               : { knopf: "🖼 Als Bild teilen", fertig: "✓ Bild gespeichert", marke: "Grow-Rechner" };

  const knopf = document.createElement("button");
  knopf.type = "button";
  knopf.className = "teilen-knopf teilen-bild";
  knopf.textContent = T.knopf;
  leiste.insertBefore(knopf, leiste.querySelector(".teilen-info"));
  const info = leiste.querySelector(".teilen-info");

  const text = el => (el ? el.innerText.replace(/\s+/g, " ").trim() : "");
  const sichtbar = el => el && el.offsetParent !== null && text(el) && text(el) !== "–";

  // Was steht im Ergebnis? Großer Wert, Status, bis zu 6 Zeilen
  function lesenErgebnis() {
    const titel = text(document.querySelector("header h1")) || document.title;
    const gross = [...karte.querySelectorAll(".vpd-wert, .gross-wert")].filter(sichtbar).slice(0, 2).map(text);
    const status = [...karte.querySelectorAll(".status")].filter(sichtbar).slice(0, 2).map(text);
    let zeilen = [...karte.querySelectorAll("#ergebnis .balken-kopf")].filter(sichtbar)
      .map(z => [text(z.children[0]), text(z.children[1])]);
    if (!zeilen.length) zeilen = [...karte.querySelectorAll(".kennzahl")].filter(sichtbar)
      .map(k => [text(k.querySelector("small")), text(k.querySelector("b"))]).filter(([a, b]) => a && b && b !== "–");
    const notiz = text([...karte.querySelectorAll(".ideal, .tipp, #tipp")].find(sichtbar)) || "";
    return { titel, gross, status, zeilen: zeilen.slice(0, 6), notiz };
  }

  function umbrechen(ctx, satz, breite) {
    const woerter = satz.split(" "), out = [];
    let zeile = "";
    for (const w of woerter) {
      const test = zeile ? zeile + " " + w : w;
      if (ctx.measureText(test).width > breite && zeile) { out.push(zeile); zeile = w; } else zeile = test;
    }
    if (zeile) out.push(zeile);
    return out;
  }

  async function malen() {
    const e = lesenErgebnis();
    try { await Promise.all(["700 60px Fraunces", "600 30px 'Source Sans 3'", "400 30px 'Source Sans 3'"].map(f => document.fonts.load(f))); } catch (x) {}
    const S = 1080, c = document.createElement("canvas");
    c.width = S; c.height = S;
    const g = c.getContext("2d");
    const F = (gewicht, px, serif) => `${gewicht} ${px}px ${serif ? "Fraunces, Georgia, serif" : "'Source Sans 3', Arial, sans-serif"}`;
    // Hintergrund
    g.fillStyle = "#f4efe4"; g.fillRect(0, 0, S, S);
    g.fillStyle = "#2f5e3b"; g.fillRect(0, 0, S, 150);
    g.fillStyle = "#f4efe4"; g.font = F(700, 52, true); g.textBaseline = "middle";
    g.fillText(T.marke, 70, 78);
    // Titel
    let y = 230;
    g.fillStyle = "#b4542d"; g.font = F(700, 30); g.textBaseline = "alphabetic";
    g.fillText((EN ? "MY RESULT" : "MEIN ERGEBNIS"), 70, y);
    y += 70;
    g.fillStyle = "#1e2620"; g.font = F(700, 62, true);
    for (const z of umbrechen(g, e.titel, S - 140).slice(0, 2)) { g.fillText(z, 70, y); y += 72; }
    y += 20;
    // Großer Wert (+ Status)
    if (e.gross.length) {
      const breite = (S - 140) / e.gross.length;
      e.gross.forEach((w, i) => {
        const x = 70 + i * breite;
        g.fillStyle = "#1e2620"; g.font = F(700, e.gross.length > 1 ? 96 : 130, true);
        g.fillText(w, x, y + (e.gross.length > 1 ? 90 : 120));
        if (e.status[i]) {
          g.font = F(700, 34);
          const tw = g.measureText(e.status[i]).width + 44, sy = y + (e.gross.length > 1 ? 130 : 165);
          g.fillStyle = /zu |too |hoch|niedrig|kalt|warm|low|high/i.test(e.status[i]) ? "#d9682a" : "#22a04b";
          g.beginPath(); g.roundRect ? g.roundRect(x, sy, tw, 58, 12) : g.rect(x, sy, tw, 58); g.fill();
          g.fillStyle = "#ffffff"; g.fillText(e.status[i], x + 22, sy + 41);
        }
      });
      y += e.gross.length > 1 ? 230 : 270;
    }
    // Zeilen
    g.font = F(600, 36);
    for (const [a, b] of e.zeilen) {
      if (y > S - 190) break;
      g.fillStyle = "#e0d6c2"; g.fillRect(70, y - 46, S - 140, 2);
      g.fillStyle = "#4e5a50"; g.font = F(400, 36); g.fillText(a.slice(0, 34), 70, y);
      g.fillStyle = "#1e2620"; g.font = F(700, 40, true);
      const bw = g.measureText(b).width; g.fillText(b, S - 70 - bw, y);
      y += 70;
    }
    if (!e.zeilen.length && e.notiz && y < S - 220) {
      g.fillStyle = "#4e5a50"; g.font = F(400, 34);
      for (const z of umbrechen(g, e.notiz, S - 140).slice(0, 3)) { g.fillText(z, 70, y); y += 46; }
    }
    // Fuß
    g.fillStyle = "#2f5e3b"; g.fillRect(0, S - 120, S, 120);
    g.fillStyle = "#f4efe4"; g.font = F(700, 40); g.textBaseline = "middle";
    g.fillText(EN ? "Calculate yours free:" : "Selbst ausrechnen, kostenlos:", 70, S - 60);
    g.font = F(700, 44, true);
    const dom = "grow-rechner.com", dw = g.measureText(dom).width;
    g.fillText(dom, S - 70 - dw, S - 60);
    return new Promise(r => c.toBlob(r, "image/png"));
  }

  knopf.addEventListener("click", async () => {
    knopf.disabled = true;
    try {
      const blob = await malen();
      const name = (document.title.split("|")[0].trim().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^A-Za-z0-9 -]+/g, "").replace(/\s+/g, "-") || "grow-rechner") + ".png";
      const datei = new File([blob], name, { type: "image/png" });
      const url = location.origin + location.pathname + (window.GrowWerte ? "?" + window.GrowWerte.lesen() : "");
      if (navigator.canShare && navigator.canShare({ files: [datei] })) {
        try { await navigator.share({ files: [datei], title: document.title, text: url }); return; }
        catch (x) { if (x.name === "AbortError") return; }
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      info.textContent = T.fertig; setTimeout(() => info.textContent = "", 4000);
    } finally { knopf.disabled = false; }
  });
})();
