const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "light" });
  const p = await c.newPage();
  await p.route("https://grow-rechner-ki.grow-rechner-ki.workers.dev/**", r => r.fulfill({ status: 200,
    headers: { "content-type": "application/json", "access-control-allow-origin": "*" },
    body: JSON.stringify({ uebrig: 2, ergebnis: { pflanze_erkannt: true, foto_tipp: "",
      beschreibung: "Die unteren Blätter werden von unten nach oben gleichmäßig hellgelb, die Spitzen sind leicht braun.",
      symptome: [{ id: "s_gelb_unten", sicherheit: "hoch" }, { id: "s_spitzen", sicherheit: "mittel" }] } }) }));
  await p.goto("http://localhost:8765/diagnose.html"); await p.waitForTimeout(500);
  await p.check("#kiOk");
  await p.setInputFiles("#kiDatei", "/home/user/grow-rechner/bilder/grow-1.jpg");
  await p.waitForFunction(() => document.querySelector("#kiStatus li"), null, { timeout: 15000 });
  await p.waitForTimeout(800);
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
  const y = await p.evaluate(() => Math.round(document.querySelector("#kiKarte").getBoundingClientRect().top + scrollY));
  const e = await p.evaluate(() => Math.round(document.querySelector("#ergebnis").getBoundingClientRect().top + scrollY));
  await p.screenshot({ path: __dirname + "/ki.png", fullPage: true });
  console.log(JSON.stringify({ start: y, ende: e }));
  await b.close();
})();
