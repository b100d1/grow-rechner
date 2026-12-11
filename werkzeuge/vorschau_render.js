// Rendert Vorschaubilder (1200×630) für Link-Vorschauen. Aufruf: node werkzeuge/vorschau_render.js <auftrag.json>
// Auftrag: [{datei, h1, zeile, dach, lang, thema}] → vorschau/<datei>
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
// Akzentfarben je Thema, hell genug für den dunklen Grow-Room-Look
const FARBE = { klima: "#5fd0c0", licht: "#f1c36b", abluft: "#5fd0c0", duenger: "#e07a4f", mangel: "#e07a4f", giessen: "#6aa8ff", ernte: "#c9a2f0", setup: "#9be15d", genetik: "#b197fc", outdoor: "#f1c36b", verein: "#9be15d" };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const LOGO = `<svg viewBox="0 0 32 32" width="64" height="64"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>`;
const html = a => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:F;src:url(file://${ROOT}/fonts/fraunces-latin-wght-normal.woff2);font-weight:300 900}
@font-face{font-family:S;src:url(file://${ROOT}/fonts/source-sans-3-latin-600-normal.woff2);font-weight:600}
@font-face{font-family:S;src:url(file://${ROOT}/fonts/source-sans-3-latin-700-normal.woff2);font-weight:700}
*{box-sizing:border-box}body{margin:0}
.s{width:1200px;height:630px;background:radial-gradient(520px 340px at 18% 0%,rgba(155,225,93,.22),transparent 70%),radial-gradient(480px 320px at 92% 8%,rgba(177,151,252,.2),transparent 70%),#0b120d;color:#e9f2ea;display:flex;font-family:S;position:relative;overflow:hidden}
.band{width:16px;background:${FARBE[a.thema] || "#9be15d"};box-shadow:0 0 40px ${FARBE[a.thema] || "#9be15d"}}
.in{flex:1;padding:60px 70px 54px;display:flex;flex-direction:column}
.marke{display:flex;align-items:center;gap:14px;font-family:F;font-weight:700;font-size:38px;color:#9be15d}
h1{font-family:F;font-weight:700;font-size:${a.h1.length > 60 ? 62 : a.h1.length > 38 ? 72 : 84}px;line-height:1.05;letter-spacing:-.015em;margin:auto 0 22px;color:#e9f2ea}
p{font-size:32px;line-height:1.35;margin:0 0 30px;color:#a9bfae;max-width:980px}
.fuss{display:flex;justify-content:space-between;align-items:center;font-size:28px;font-weight:700;color:${FARBE[a.thema] || "#9be15d"}}
.fuss span:last-child{background:${FARBE[a.thema] || "#9be15d"};color:#0b120d;padding:10px 22px;border-radius:12px}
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
