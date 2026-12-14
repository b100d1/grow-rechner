// Rendert schnitt.html (Anleitungs-Reel) in Einzelbilder. Aufruf: node render.js <aufnahmen-ordner> <ziel-ordner> [zeiten]
const { chromium } = require("playwright");
const fs = require("fs");
const [TMP, OUT, NURS] = process.argv.slice(2), NUR = NURS ? NURS.split(",").map(Number) : null;
const DAUER = 38.5, KEYS = ["seite", "sensor", "fern", "fernblick", "alarm"];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const ordner = {}, anzahl = {};
  for (const k of KEYS) { ordner[k] = TMP + "/" + k; anzahl[k] = fs.readdirSync(TMP + "/" + k).length; }
  await p.addInitScript(x => { window.ORDNER = x.ordner; window.ANZAHL = x.anzahl; }, { ordner, anzahl });
  await p.goto("file://" + __dirname + "/schnitt.html");
  await p.evaluate(() => document.fonts.ready);
  fs.mkdirSync(OUT, { recursive: true });
  const FPS = 30, zeiten = NUR || [...Array(Math.round(DAUER * FPS)).keys()].map(i => i / FPS);
  for (let i = 0; i < zeiten.length; i++) {
    await p.evaluate(t => zeichne(t), zeiten[i]);
    await p.screenshot({ path: `${OUT}/${NUR ? "t" + zeiten[i] : String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90 });
  }
  console.log("ok", zeiten.length);
  await b.close();
})();
