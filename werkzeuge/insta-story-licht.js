// Story „Licht messen mit dem Handy“ (1080 × 1920). Aufruf: node werkzeuge/insta-story-licht.js
// Braucht instagram/.lm-ergebnis.png (Screenshot vom Ergebnis auf licht-messen.html).
const { chromium } = require("playwright");
const path = require("path");
const R = path.resolve(__dirname, "..");
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:F;src:url(file://${R}/fonts/fraunces-latin-wght-normal.woff2);font-weight:300 900}
@font-face{font-family:S;src:url(file://${R}/fonts/source-sans-3-latin-600-normal.woff2);font-weight:600}
@font-face{font-family:S;src:url(file://${R}/fonts/source-sans-3-latin-700-normal.woff2);font-weight:700}
*{box-sizing:border-box}body{margin:0}
.s{width:1080px;height:1920px;position:relative;overflow:hidden;font-family:S;color:#e9f2ea;
 background:radial-gradient(620px 520px at 18% 10%,rgba(241,195,107,.28),transparent 70%),radial-gradient(640px 520px at 92% 70%,rgba(155,225,93,.18),transparent 70%),#0b120d}
.led{position:absolute;left:90px;top:300px;width:420px;height:12px;border-radius:12px;background:radial-gradient(circle,#f4ffe6 0 3px,transparent 4.2px) 0 50%/34px 12px repeat-x,linear-gradient(90deg,#9be15d,#d7f5a8 60%,#b197fc);box-shadow:0 0 26px rgba(155,225,93,.7)}
.dach{position:absolute;left:90px;top:350px;font-size:34px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#f1c36b}
h1{position:absolute;left:90px;right:90px;top:400px;margin:0;font-family:F;font-weight:700;font-size:104px;line-height:1.02;letter-spacing:-.02em}
h1 span{color:#9be15d}
.unter{position:absolute;left:90px;right:90px;top:640px;font-size:44px;line-height:1.35;color:#c9dccd}
.handy{position:absolute;left:90px;top:800px;width:470px;padding:16px;border-radius:52px;background:#1a261e;border:2px solid #34503f;box-shadow:0 40px 100px rgba(0,0,0,.6),0 0 70px rgba(155,225,93,.18)}
.handy img{width:100%;display:block;border-radius:38px}
.schritte{position:absolute;left:600px;right:70px;top:830px;display:flex;flex-direction:column;gap:30px}
.schritt{display:flex;gap:18px;align-items:flex-start;font-size:36px;line-height:1.3}
.schritt b{flex:none;width:62px;height:62px;border-radius:50%;background:#9be15d;color:#0b120d;display:grid;place-items:center;font-family:F;font-size:38px}
.tipp{position:absolute;left:90px;right:90px;top:1500px;font-size:34px;color:#9fb5a5;text-align:center}
.platz{position:absolute;left:240px;right:240px;top:1570px;height:110px;border:3px dashed rgba(155,225,93,.55);border-radius:28px;display:grid;place-items:center;font-size:30px;color:rgba(155,225,93,.8)}
</style><div class="s">
<div class="led"></div><div class="dach">Neu auf grow-rechner.com</div>
<h1>Licht messen<br><span>ohne Messgerät.</span></h1>
<div class="unter">Nur ein Blatt Papier und dein Handy. Kostenlos, ohne App.</div>
<div class="handy"><img src="file://${R}/instagram/.lm-ergebnis.png"></div>
<div class="schritte">
 <div class="schritt"><b>1</b><span>Weißes Papier auf Höhe der Pflanzen legen</span></div>
 <div class="schritt"><b>2</b><span>Schräg von der Seite fotografieren</span></div>
 <div class="schritt"><b>3</b><span>PPFD ablesen, Ecken auch messen</span></div>
</div>
<div class="tipp">Wie viel Licht kommt bei dir an? 👇</div>

</div>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const tmp = path.join(R, "instagram/.story-licht.html");
  require("fs").writeFileSync(tmp, html);
  await p.goto("file://" + tmp); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(R, "instagram/story-licht-messen.jpg"), type: "jpeg", quality: 90 });
  require("fs").unlinkSync(tmp); await b.close(); console.log("ok");
})();
