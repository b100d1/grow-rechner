// Rendert ein Kurz-Reel. Aufruf: node render-kurz.js <typ | pfad/zur/datei.json> <ordner> [zeiten,kommagetrennt]
// JSON-Datei (Aufbau siehe kurz/beispiel.json): ab 01/2027 Vorlage 2.0 (reel-kurz2.html, Motion Graphics, Loop).
//   "stil": 1 im JSON oder Umgebungsvariable STIL=1 → alte Vorlage (reel-kurz.html, typ=liste).
// Schreibt zusätzlich <ordner>/takt.json (Schnitte, Pops, Zähler, Titelbild) für musik_kurz2.py.
const { chromium } = require("playwright");
const fs = require("fs");
const [TYP, OUT, NURS] = process.argv.slice(2), NUR = NURS ? NURS.split(",").map(Number) : null;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const fehler = []; p.on("pageerror", e => fehler.push(e.message));
  const json = TYP.endsWith(".json");
  const daten = json ? JSON.parse(fs.readFileSync(TYP, "utf8")) : null;
  const neu = json && String(daten.stil || process.env.STIL || "2") !== "1";
  if (json) await p.addInitScript(d => { window.DATEN = d; }, daten);
  // Schriften zuerst laden, dann erst die Vorlage aufbauen (sonst misst das Einpassen mit der Ersatzschrift)
  await p.goto("file://" + __dirname + (neu ? "/reel-kurz2.html" : "/reel-kurz.html?typ=" + (json ? "liste" : TYP)));
  await p.evaluate(() => document.fonts.ready);
  if (neu) { await p.reload(); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200); }
  fs.mkdirSync(OUT, { recursive: true });
  const FPS = 30, total = await p.evaluate(() => window.TOTAL || 12.5);
  const zeiten = NUR || [...Array(Math.round(total * FPS)).keys()].map(i => i / FPS);
  for (let i = 0; i < zeiten.length; i++) {
    await p.evaluate(t => zeichne(t), zeiten[i]);
    await p.screenshot({ path: `${OUT}/${NUR ? "t" + zeiten[i] : String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 92 });
  }
  if (neu) {
    const takt = await p.evaluate(() => window.TAKT);
    fs.writeFileSync(`${OUT}/takt.json`, JSON.stringify(takt));
    const warn = await p.evaluate(() => window.WARNUNGEN || []);
    if (warn.length) console.log("⚠", warn.join(", "));
  }
  console.log("ok", zeiten.length, "Bilder", (total).toFixed(2) + " s", fehler.length ? fehler : "");
  await b.close();
})();
