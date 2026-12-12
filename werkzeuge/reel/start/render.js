// Rendert schnitt.html in Einzelbilder. Aufruf: node render.js <aufnahme-ordner> <ziel-ordner> [zeiten]
const { chromium } = require("playwright");
const fs = require("fs");
const [TMP, OUT, NURS] = process.argv.slice(2), NUR = NURS ? NURS.split(",").map(Number) : null;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const anz = d => fs.readdirSync(TMP + "/" + d).length;
  await p.addInitScript(x => Object.assign(window, x), { PC_DIR: TMP + "/pc", HANDY_DIR: TMP + "/handy", NPC: anz("pc"), NHANDY: anz("handy") });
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
