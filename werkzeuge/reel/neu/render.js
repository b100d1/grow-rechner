// Rendert schnitt.html in Einzelbilder. Aufruf: node render.js <aufnahmen-ordner> <ziel-ordner> [zeiten]
const { chromium } = require("playwright");
const fs = require("fs");
const [TMP, OUT, NURS] = process.argv.slice(2), NUR = NURS ? NURS.split(",").map(Number) : null;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const ordner = {}, anzahl = {};
  // Optional: eigene Texte und Szenen (KONFIG=datei.json), sonst das Werbe-Reel
  const konfig = process.env.KONFIG ? JSON.parse(fs.readFileSync(process.env.KONFIG, "utf8")) : null;
  const keys = konfig ? konfig.szenen.map(s => s.k) : ["vpd", "guide", "licht", "ki"];
  for (const k of keys) { ordner[k] = TMP + "/" + k; anzahl[k] = fs.readdirSync(TMP + "/" + k).length; }
  await p.addInitScript(x => { window.ORDNER = x.ordner; window.ANZAHL = x.anzahl; window.KONFIG = x.konfig; }, { ordner, anzahl, konfig });
  await p.goto("file://" + __dirname + "/schnitt.html");
  await p.evaluate(() => document.fonts.ready);
  fs.mkdirSync(OUT, { recursive: true });
  const FPS = 30, zeiten = NUR || [...Array(Math.round(17.5 * FPS)).keys()].map(i => i / FPS);
  for (let i = 0; i < zeiten.length; i++) {
    await p.evaluate(t => zeichne(t), zeiten[i]);
    await p.screenshot({ path: `${OUT}/${NUR ? "t" + zeiten[i] : String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90 });
  }
  console.log("ok", zeiten.length);
  await b.close();
})();
