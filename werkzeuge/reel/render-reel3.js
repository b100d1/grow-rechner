const { chromium } = require("playwright");
const fs = require("fs");
const D = __dirname;
const R = { a: [1426, 1626], b: [1426, 1626], c: [1426, 1626], d: [2509, 3300], e: [1560, 1900] };
const f = 2 * 796 / 780;
const B = {};
["a", "b", "c", "d", "e"].forEach((k, i) => B[i + 1] = [R[k][0] * f - 60, R[k][1] * f - 420]);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.addInitScript(x => { window.BEREICH = x; }, B);
  await p.goto("file://" + D + "/reel3.html");
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  fs.mkdirSync(D + "/frames-reel3", { recursive: true });
  const FPS = 30, N = 17.5 * FPS;
  const nur = process.argv[2] ? process.argv[2].split(",").map(Number) : null;
  for (let i = 0; i < N; i++) {
    if (nur && !nur.includes(i)) continue;
    await p.evaluate(t => zeichne(t), i / FPS);
    await p.screenshot({ path: `${D}/frames-reel3/${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90 });
  }
  await b.close();
  console.log("ok");
})();
