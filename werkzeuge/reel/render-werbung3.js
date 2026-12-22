// Rendert werbung3.html in Einzelbilder (30 fps, 36 s).
// Aufruf: node render-werbung3.js <ordner> [zeiten,kommagetrennt]   (mit Zeiten: nur Probebilder t<zeit>.jpg)
// Optional: TEIL=k/n rendert nur jedes n-te Stück (für parallele Läufe).
const { chromium } = require("playwright");
const fs = require("fs");
const OUT = process.argv[2], NUR = process.argv[3] ? process.argv[3].split(",").map(Number) : null;
const [K, N] = (process.env.TEIL || "0/1").split("/").map(Number);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const fehler = []; p.on("pageerror", e => fehler.push(e.message));
  await p.goto("file://" + __dirname + "/werbung3.html");
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  fs.mkdirSync(OUT, { recursive: true });
  const FPS = 30, ALLE = Math.round(36 * FPS);
  const liste = NUR ? NUR.map(z => [z, "t" + z]) : [...Array(ALLE).keys()].filter(i => Math.floor(i * N / ALLE) === K).map(i => [i / FPS, String(i).padStart(4, "0")]);
  for (const [t, name] of liste) {
    await p.evaluate(t => zeichne(t), t);
    await p.screenshot({ path: `${OUT}/${name}.jpg`, type: "jpeg", quality: 92 });
  }
  console.log("ok", liste.length, fehler);
  await b.close();
})();
