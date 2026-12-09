// Rendert werbung2.html in Einzelbilder. Aufruf: node render-werbung2.js <ordner> [zeiten,kommagetrennt]
const { chromium } = require("playwright");
const fs = require("fs");
const OUT = process.argv[2], NUR = process.argv[3] ? process.argv[3].split(",").map(Number) : null;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const fehler = []; p.on("pageerror", e => fehler.push(e.message));
  await p.goto("file://" + __dirname + "/werbung2.html");
  await p.evaluate(() => document.fonts.ready);
  fs.mkdirSync(OUT, { recursive: true });
  const FPS = 30, zeiten = NUR || [...Array(20 * FPS).keys()].map(i => i / FPS);
  for (let i = 0; i < zeiten.length; i++) {
    await p.evaluate(t => zeichne(t), zeiten[i]);
    await p.screenshot({ path: `${OUT}/${NUR ? "t" + zeiten[i] : String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90 });
  }
  console.log("ok", zeiten.length, fehler);
  await b.close();
})();
