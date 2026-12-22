// Nimmt die Handy-Screenshots für werbung3.html neu auf (dunkles Design, 390 px breit, doppelte Auflösung).
// Vorher im Projektordner: python3 -m http.server 8765. Aufruf: node werkzeuge/reel/werbung3-shots.js
// Ergebnis: werkzeuge/reel/werbung3/<name>.jpg (ein Bildschirm hoch, plus etwas Luft nach unten für die Kamerafahrt)
const { chromium } = require("playwright");
const fs = require("fs");
const OUT = __dirname + "/werbung3";
const D = "http://localhost:8765/";
const W = 390, H = 1180;   // etwas höher als ein Handy, damit das Bild im Rahmen langsam nach oben fahren kann

// Beispiel-Tagebuch (neutrale Namen, keine Sorten)
const tage = [];
for (let i = 0; i < 16; i++) {
  const d = new Date(Date.UTC(2026, 8, 1 + i * 4));
  tage.push({ id: "e" + i, grow: "g", datum: d.toISOString().slice(0, 10), temp: +(23 + Math.sin(i / 2) * 1.5).toFixed(1), rf: Math.round(62 - i * 1.2), vpd: +(0.8 + i * 0.03).toFixed(2), ec: +(0.8 + i * 0.06).toFixed(1), ph: +(6.1 + Math.sin(i) * 0.15).toFixed(1), wasser: +(1 + i * 0.12).toFixed(1), hoehe: Math.round(6 + i * i * 0.35 + i * 2) });
}
const TAGEBUCH = { v: 1, grows: [{ id: "g", name: "Winter-Grow", medium: "erde", start: "2026-09-01", bluete: 28 }], eintraege: tage };

const AUFNAHMEN = [
  { name: "duenger", url: "duenger-rechner.html?vorlage=biobizz-allmix",
    vor: `(()=>{const l=document.getElementById('liter');l.value='10';l.dispatchEvent(new Event('input',{bubbles:true}));})()`, ziel: "#ergebnis", abstand: 260 },
  { name: "vpd", url: "vpd-rechner.html",
    vor: `(()=>{const s=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));};s('temp','26');s('rh','55');})()`, ziel: "#temp", abstand: 140 },
  { name: "zeltwaechter", url: "zeltwaechter.html", ziel: "header h1", abstand: 150 },
  { name: "tagebuch", url: "tagebuch.html", speicher: { "grow-rechner:tagebuch2": TAGEBUCH, "grow-rechner:tagebuch2-aktiv": "g" },
    vor: `document.querySelector('[data-reiter-knopf="verlauf"]').click()`, ziel: "#kurve", abstand: 330 },
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  for (const a of AUFNAHMEN) {
    const c = await b.newContext({ viewport: { width: W, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark" });
    const p = await c.newPage();
    const fehler = []; p.on("pageerror", e => fehler.push(e.message));
    await p.route("**/beacon.min.js", r => r.fulfill({ status: 200, body: "" }));
    await p.addInitScript(sp => { try { localStorage.setItem("grow-rechner:thema", "dark"); localStorage.setItem("grow-rechner:neu-gesehen", "999"); for (const [k, v] of Object.entries(sp || {})) localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch (e) {} }, a.speicher || {});
    await p.goto(D + a.url, { waitUntil: "load" });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(800);
    await p.evaluate(() => document.querySelectorAll(".ani-warte").forEach(e => e.classList.remove("ani-warte", "ani-da")));
    if (a.vor) await p.evaluate(a.vor);
    await p.waitForTimeout(600);
    // Hinweise, Cookie-Leisten und schwebende Knöpfe ausblenden, damit nur die Seite zu sehen ist
    await p.addStyleTag({ content: ".toast,.hinweis-leiste,#neuHinweis,.installieren,.cookie,.fab,.anzeige-box{display:none!important} *{animation-duration:0s!important;transition:none!important}" });
    const y = await p.evaluate(([s, ab]) => { const e = document.querySelector(s); return e ? Math.max(0, Math.round(e.getBoundingClientRect().top + scrollY - ab)) : 0; }, [a.ziel, a.abstand]);
    await p.setViewportSize({ width: W, height: H });
    await p.evaluate(y => scrollTo(0, y), y);
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${OUT}/${a.name}.jpg`, type: "jpeg", quality: 92 });
    console.log(a.name, "y=" + y, fehler.length ? fehler : "ok");
    await c.close();
  }
  await b.close();
})();
