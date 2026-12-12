// Nimmt eine echte Seite Bild für Bild auf (feste 30 fps, Animationen laufen im Takt mit).
// Aufruf: node aufnahme.js <url> <breite> <hoehe> <dsf> <sekunden> <ordner> [scrollplan]
// scrollplan: "t0:y0,t1:y1,..." (Sekunden:Pixel), dazwischen weich interpoliert
const { chromium } = require("playwright");
const fs = require("fs");
const [URL, W, H, DSF, SEK, OUT, PLAN] = process.argv.slice(2);
const plan = (PLAN || "0:0").split(",").map(s => s.split(":").map(Number));
const weich = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const scrollBei = t => {
  if (t <= plan[0][0]) return plan[0][1];
  for (let i = 1; i < plan.length; i++) if (t <= plan[i][0]) {
    const [t0, y0] = plan[i - 1], [t1, y1] = plan[i];
    return y0 + (y1 - y0) * weich((t - t0) / (t1 - t0));
  }
  return plan[plan.length - 1][1];
};
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: +DSF });
  const p = await c.newPage();
  await p.clock.install({ time: new Date("2026-12-12T12:00:00") });
  await p.addInitScript(() => { try { localStorage.setItem("grow-rechner:thema", "dark"); } catch (e) {} });
  await p.goto(URL, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  // Alle CSS-Animationen anhalten und selbst takten
  await p.evaluate(() => { window.__ani = new Map(); });
  fs.mkdirSync(OUT, { recursive: true });
  const FPS = 30, N = Math.round(+SEK * FPS);
  for (let i = 0; i < N; i++) {
    const t = i / FPS;
    await p.evaluate(([t, y]) => {
      window.scrollTo(0, y);
      for (const a of document.getAnimations()) {
        if (!__ani.has(a)) { __ani.set(a, t); a.pause(); }
        a.currentTime = (t - __ani.get(a)) * 1000;
      }
    }, [t, scrollBei(t)]);
    await p.clock.runFor(1000 / FPS);
    await p.screenshot({ path: `${OUT}/${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 92 });
  }
  console.log("ok", N);
  await b.close();
})();
