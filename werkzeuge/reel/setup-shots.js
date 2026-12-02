const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "light" });
  const p = await c.newPage();
  const y = s => p.evaluate(s => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY), s);
  const set = (s, v) => p.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, [s, v]);
  const out = {};
  for (const [name, zelt, pfl] of [["s60", "60x60x160", "1"], ["s80", "80x80x160", "2"], ["s120", "120x120x200", "3"]]) {
    await p.goto("http://localhost:8765/setup-planer.html"); await p.waitForTimeout(400);
    await set("#zelt", zelt); await set("#pflanzen", pfl); await p.waitForTimeout(300);
    out[name] = { summe: (await p.textContent("#summe")).trim(), grow: (await p.textContent("#grow")).trim(), ertrag: (await p.textContent("#ertrag")).trim(),
      erg: await y(".card.ergebnis"), liste: await y("#liste"), kenn: await y(".card.ergebnis .kennzahlen") };
    await p.screenshot({ path: `${__dirname}/${name}.png`, fullPage: true });
  }
  console.log(JSON.stringify(out));
  await b.close();
})();
