// Story „Altes Handy als Zeltwächter“ mit Aufbau-Skizze (1080 × 1920).
// Aufruf: node werkzeuge/insta-story-zeltwaechter.js → instagram/story-zeltwaechter-anleitung.jpg
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs");
const { skizze } = require("./zelt-skizze.js");
const R = path.resolve(__dirname, "..");
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:F;src:url(file://${R}/fonts/fraunces-latin-wght-normal.woff2);font-weight:300 900}
@font-face{font-family:S;src:url(file://${R}/fonts/source-sans-3-latin-600-normal.woff2);font-weight:600}
@font-face{font-family:S;src:url(file://${R}/fonts/source-sans-3-latin-700-normal.woff2);font-weight:700}
*{box-sizing:border-box}body{margin:0}
.s{width:1080px;height:1920px;position:relative;overflow:hidden;font-family:S;color:#e9f2ea;
 background:radial-gradient(640px 520px at 16% 8%,rgba(155,225,93,.28),transparent 70%),radial-gradient(640px 560px at 92% 78%,rgba(177,151,252,.2),transparent 70%),#0b120d}
.led{position:absolute;left:80px;top:150px;width:420px;height:12px;border-radius:12px;background:radial-gradient(circle,#f4ffe6 0 3px,transparent 4.2px) 0 50%/34px 12px repeat-x,linear-gradient(90deg,#9be15d,#d7f5a8 60%,#b197fc);box-shadow:0 0 26px rgba(155,225,93,.7)}
.dach{position:absolute;left:80px;top:196px;font-size:32px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#f1c36b}
h1{position:absolute;left:80px;right:70px;top:244px;margin:0;font-family:F;font-weight:700;font-size:96px;line-height:1.02;letter-spacing:-.02em}
h1 span{color:#9be15d}
.sk{position:absolute;left:40px;top:500px;width:700px}
.schritte{position:absolute;left:720px;right:40px;top:560px;display:flex;flex-direction:column;gap:34px}
.schritt{display:flex;gap:14px;align-items:flex-start;font-size:31px;line-height:1.22}
.schritt b{flex:none;width:52px;height:52px;border-radius:50%;background:#f1c36b;color:#0b120d;display:grid;place-items:center;font-family:F;font-size:30px}
.url{position:absolute;left:80px;right:80px;top:1440px;font-family:F;font-size:46px;font-weight:700;color:#d7f5a8}
.tipp{position:absolute;left:80px;right:80px;top:1520px;font-size:34px;color:#c9dccd}
.platz{position:absolute;left:300px;right:300px;top:1640px;height:110px;border:3px dashed rgba(155,225,93,.45);border-radius:28px;display:grid;place-items:center;font-size:28px;color:rgba(155,225,93,.7)}
</style><div class="s"><div class="led"></div><div class="dach">Anleitung · Zeltwächter</div>
<h1>Altes Handy<br><span>bewacht dein Zelt.</span></h1>
<div class="sk">${skizze({ schritte: 4, welle: 0.3, schwarz: true, schrift: 1.2 })}</div>
<div class="schritte">
 <div class="schritt"><b>1</b><span>Handy an die Stange, Kabel dran</span></div>
 <div class="schritt"><b>2</b><span>Zeltwächter öffnen, Lichtplan rein</span></div>
 <div class="schritt"><b>3</b><span>Thermometer verbinden</span></div>
 <div class="schritt"><b>4</b><span>Fernblick an, QR scannen</span></div>
 <div class="schritt"><b>5</b><span>Start tippen, fertig</span></div>
</div>
<div class="url">grow-rechner.com/zeltwaechter.html</div>
<div class="tipp">Lichtlecks, Klima, Stromausfall: Alarm aufs eigene Handy. Kostenlos, ohne App.</div>
<div class="platz">Link-Sticker hier</div>
</div>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const tmp = path.join(R, "instagram/.story-zw.html"); fs.writeFileSync(tmp, html);
  await p.goto("file://" + tmp); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.evaluate(() => { const p = document.querySelector(".platz"); p.style.display = "none"; });   // Platzhalter nur als Hinweis beim Gestalten
  await p.screenshot({ path: path.join(R, "instagram/story-zeltwaechter-anleitung.jpg"), type: "jpeg", quality: 90 });
  fs.unlinkSync(tmp); await b.close(); console.log("ok");
})();
