// Rendert Vorschaubilder (1200×630) für Link-Vorschauen. Aufruf: node werkzeuge/vorschau_render.js <auftrag.json>
// Auftrag: [{datei, h1, zeile, dach, lang, thema}] → vorschau/<datei>
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const FARBE = { klima: "#2d6a6a", licht: "#9a7a12", abluft: "#2d6a6a", duenger: "#b4542d", mangel: "#b4542d", giessen: "#3b7dd8", ernte: "#5a3a5e", setup: "#2f5e3b", genetik: "#5b3f73", outdoor: "#9a7a12", verein: "#2f5e3b" };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const LOGO = `<svg viewBox="0 0 32 32" width="64" height="64"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>`;
const html = a => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:F;src:url(file://${ROOT}/fonts/fraunces-latin-wght-normal.woff2);font-weight:300 900}
@font-face{font-family:S;src:url(file://${ROOT}/fonts/source-sans-3-latin-600-normal.woff2);font-weight:600}
@font-face{font-family:S;src:url(file://${ROOT}/fonts/source-sans-3-latin-700-normal.woff2);font-weight:700}
*{box-sizing:border-box}body{margin:0}
.s{width:1200px;height:630px;background:#f4efe4;color:#1e2620;display:flex;font-family:S;position:relative;overflow:hidden}
.band{width:28px;background:${FARBE[a.thema] || "#2f5e3b"}}
.in{flex:1;padding:60px 70px 54px;display:flex;flex-direction:column}
.marke{display:flex;align-items:center;gap:14px;font-family:F;font-weight:700;font-size:38px;color:#2f5e3b}
h1{font-family:F;font-weight:700;font-size:${a.h1.length > 60 ? 62 : a.h1.length > 38 ? 72 : 84}px;line-height:1.05;letter-spacing:-.015em;margin:auto 0 22px;color:#1e2620}
p{font-size:32px;line-height:1.35;margin:0 0 30px;color:#4a5248;max-width:980px}
.fuss{display:flex;justify-content:space-between;align-items:center;font-size:28px;font-weight:700;color:${FARBE[a.thema] || "#2f5e3b"}}
.fuss span:last-child{background:${FARBE[a.thema] || "#2f5e3b"};color:#fff;padding:10px 22px;border-radius:12px}
</style><div class="s"><div class="band"></div><div class="in"><div class="marke">${LOGO}${esc(a.dach)}</div>
<h1>${esc(a.h1)}</h1><p>${esc(a.zeile)}</p>
<div class="fuss"><span>grow-rechner.com</span><span>${a.lang === "en" ? "Free · no sign-up" : "Kostenlos · ohne Anmeldung"}</span></div></div></div>`;
(async () => {
  const auftraege = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const tmp = path.join(path.dirname(process.argv[2]), ".vorschau.html");
  for (const a of auftraege) {
    fs.writeFileSync(tmp, html(a));
    await p.goto("file://" + tmp); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(ROOT, "vorschau", a.datei), type: "jpeg", quality: 82 });
  }
  fs.unlinkSync(tmp); await b.close();
  console.log("Vorschaubilder:", auftraege.length);
})();
