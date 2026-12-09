// Rendert reel-kurz.html. Aufruf: node render-kurz.js <typ> <ordner> [zeiten,kommagetrennt]
const { chromium } = require("playwright");
const fs = require("fs");
const [TYP, OUT, NURS] = process.argv.slice(2), NUR = NURS ? NURS.split(",").map(Number) : null;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const fehler = []; p.on("pageerror", e => fehler.push(e.message));
  await p.goto("file://" + __dirname + "/reel-kurz.html?typ=" + TYP);
  await p.evaluate(() => document.fonts.ready);
  fs.mkdirSync(OUT, { recursive: true });
  const FPS = 30, zeiten = NUR || [...Array(Math.round(12.5 * FPS)).keys()].map(i => i / FPS);
  for (let i = 0; i < zeiten.length; i++) {
    await p.evaluate(t => zeichne(t), zeiten[i]);
    await p.screenshot({ path: `${OUT}/${NUR ? "t" + zeiten[i] : String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90 });
  }
  console.log("ok", zeiten.length, fehler);
  await b.close();
})();
