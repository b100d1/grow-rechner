const { chromium } = require("playwright"); const fs = require("fs"); const D = __dirname;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto("file://" + D + "/zahlen.html"); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  fs.mkdirSync(D + "/frames-zahlen", { recursive: true }); const nur = process.argv[2] ? process.argv[2].split(",").map(Number) : null;
  for (let i = 0; i < 450; i++) { if (nur && !nur.includes(i)) continue; await p.evaluate(t => zeichne(t), i / 30);
    await p.screenshot({ path: `${D}/frames-zahlen/${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90 }); }
  await b.close(); console.log("ok"); })();
