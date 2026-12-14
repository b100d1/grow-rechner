// Nimmt eine Seite Bild für Bild mit Aktionen auf (feste 30 fps, Animationen und Uhr im Takt).
// Aufruf: node aufnahme.js <szene.json> <ordner>
// szene.json: { url, breite, hoehe, dsf, sekunden, speicher: {key: wert}, vorbereitung: "js", aktionen: [[sek, "js"], ...], ki: {antwort, links} }
const { chromium } = require("playwright");
const fs = require("fs");
const [DATEI, OUT] = process.argv.slice(2);
const S = JSON.parse(fs.readFileSync(DATEI, "utf8"));
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: S.breite || 390, height: S.hoehe || 844 }, deviceScaleFactor: S.dsf || 2 });
  const p = await c.newPage();
  if (S.ki) await p.route("**/frage", r => r.fulfill({ status: 200, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify({ antwort: S.ki.antwort, links: S.ki.links, uebrig: 9 }) }));
  await p.route("**/beacon.min.js", r => r.fulfill({ status: 200, body: "" }));
  await p.addInitScript(sp => { try { localStorage.setItem("grow-rechner:thema", "dark"); localStorage.setItem("grow-rechner:neu-gesehen", "999"); for (const [k, v] of Object.entries(sp || {})) localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch (e) {} }, S.speicher || {});
  await p.clock.install({ time: new Date("2026-12-14T12:00:00") });
  await p.goto(S.url, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.clock.runFor(1500);   // Seite fertig aufbauen lassen (menue, animationen …)
  if (S.vorbereitung) { await p.evaluate(S.vorbereitung); await p.clock.runFor(300); }
  await p.evaluate(() => { window.__ani = new Map(); window.__t0 = 0; });
  fs.mkdirSync(OUT, { recursive: true });
  const FPS = 30, N = Math.round(S.sekunden * FPS), offen = [...(S.aktionen || [])];
  for (let i = 0; i < N; i++) {
    const t = i / FPS;
    while (offen.length && offen[0][0] <= t) { const [, js] = offen.shift(); await p.evaluate(js); }
    await p.evaluate(t => {
      for (const a of document.getAnimations()) {
        if (!__ani.has(a)) { __ani.set(a, t); a.pause(); }
        a.currentTime = (t - __ani.get(a)) * 1000;
      }
    }, t);
    await p.clock.runFor(1000 / FPS);
    await p.screenshot({ path: `${OUT}/${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90 });
  }
  console.log("ok", N, S.url);
  await b.close();
})();
