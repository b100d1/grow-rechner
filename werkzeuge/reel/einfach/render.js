// Rendert einfach/schnitt.html in Einzelbilder. Aufruf: node render.js <ziel-ordner> [zeiten]
const { chromium } = require("playwright");
const fs = require("fs");
const [OUT, NURS] = process.argv.slice(2), NUR = NURS ? NURS.split(",").map(Number) : null;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const fehler = []; p.on("pageerror", e => fehler.push(e.message));
  await p.goto("file://" + __dirname + "/schnitt.html");
  await p.evaluate(() => document.fonts.ready);
  const DAUER = await p.evaluate(() => window.DAUER);
  fs.mkdirSync(OUT, { recursive: true });
  const FPS = 30, zeiten = NUR || [...Array(Math.round(DAUER * FPS)).keys()].map(i => i / FPS);
  for (let i = 0; i < zeiten.length; i++) {
    await p.evaluate(t => zeichne(t), zeiten[i]);
    await p.screenshot({ path: `${OUT}/${NUR ? "t" + zeiten[i] : String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90 });
  }
  console.log("ok", zeiten.length, fehler);
  await b.close();
})();
