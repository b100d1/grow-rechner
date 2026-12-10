const { chromium } = require("playwright"); const fs = require("fs");
const R = "/home/user/grow-rechner";
const LOGO = s => `<svg viewBox="0 0 32 32" width="${s}" height="${s}"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/></svg>`;
const CSS = `@font-face{font-family:F;src:url(file://${R}/fonts/fraunces-latin-wght-normal.woff2);font-weight:300 900}
@font-face{font-family:S;src:url(file://${R}/fonts/source-sans-3-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:S;src:url(file://${R}/fonts/source-sans-3-latin-400-normal.woff2);font-weight:400}
body{margin:0}.s{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:S;display:flex;flex-direction:column;padding:90px 180px 80px;box-sizing:border-box}/* sicherer Rand fürs Profilraster */
.k{display:flex;justify-content:space-between;align-items:center;font-family:F;font-weight:700;font-size:34px;position:relative;z-index:2}
.m{display:flex;gap:14px;align-items:center}.in{flex:1;display:flex;flex-direction:column;justify-content:flex-end;position:relative;z-index:2}
.d{font-weight:700;font-size:30px;letter-spacing:.1em;text-transform:uppercase;margin-bottom:22px}
h1{font-family:F;font-weight:680;font-size:110px;line-height:1;margin:0 0 30px;letter-spacing:-.015em}
p{font-size:42px;line-height:1.35;margin:0;opacity:.9}
.big{font-family:F;font-weight:800;font-size:260px;line-height:.9;letter-spacing:-.03em}
.foto{position:absolute;inset:0;background-size:cover;background-position:center}
.ov{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.15) 20%,rgba(0,0,0,.78))}`;
const kopf = c => `<div class="k" style="color:${c}"><div class="m">${LOGO(46)}Grow-Rechner</div></div>`;
const C = {
  ph: `<div class="s" style="background:#b4542d;color:#fbf1e8">${kopf("#fbf1e8").replace('</div></div>','</div><span style="font-family:S;font-weight:700;font-size:26px;opacity:.75">1/3</span></div>')}<div class="in" style="justify-content:center"><div class="d" style="color:#f6cdb4">Düngen</div><div class="big" style="font-size:220px;margin-bottom:40px">pH 6,0</div><h1 style="font-size:100px">Der pH-Wert entscheidet alles</h1><p>Warum deine Pflanze trotz Dünger Mangel zeigen kann.</p></div><div style="display:flex;justify-content:space-between;font-size:28px;font-weight:700;border-top:2px solid rgba(251,241,232,.3);padding-top:26px;opacity:.85;position:relative;z-index:2"><span>grow-rechner.com</span><span>Wischen →</span></div></div>`,
  abluft: `<div class="s" style="background:#2d6a6a;color:#eaf4ef">${kopf("#eaf4ef")}<div class="in" style="justify-content:center"><div class="d" style="color:#9fd8cf">Klima · Abluft</div><h1>Welcher Lüfter passt zu deinem Zelt?</h1><p>Mit Aktivkohlefilter und 25 % Reserve.</p></div></div>`,
  giessen: `<div class="s" style="background:#f4efe4;color:#1e2620">${kopf("#2f5e3b")}<div class="in" style="justify-content:center"><div class="d" style="color:#3b7dd8">Gießen</div><div class="big" style="color:#3b7dd8">1×</div><h1 style="font-size:96px">Topf anheben statt raten</h1><p>Die Wiege-Methode in 3 Schritten.</p></div></div>`,
  trocknen: `<div class="s" style="background:#5a3a5e;color:#f6eef8">${kopf("#f6eef8")}<div class="in" style="justify-content:center"><div class="d" style="color:#e2c4ef">Nach der Ernte · Anzeige</div><div class="big" style="color:#e2c4ef;font-size:200px">60/60</div><h1>Netz oder Beutel?</h1><p>So trocknest du richtig.</p></div></div>`,
  kosten: `<div class="s" style="background:#2f5e3b;color:#f4efe4">${kopf("#f4efe4")}<div class="in" style="justify-content:center"><div class="d" style="color:#f1c36b">Kosten · aus meinem Zelt</div><div class="big" style="color:#f1c36b;white-space:nowrap">480 €</div><h1 style="font-size:92px">Was kostet eine Growbox wirklich?</h1></div></div>`,
  reel: `<div class="s" style="background:#c9a227;color:#1e2620">${kopf("#1e2620")}<div class="in" style="justify-content:center"><div class="d">Reel · Klima</div><div class="big">0,91</div><h1 style="font-size:100px">VPD in 15 Sekunden</h1></div></div>`
};
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [n, h] of Object.entries(C).filter(([n]) => (process.argv.length > 2 ? process.argv.slice(2) : ["ph"]).includes(n))) { fs.writeFileSync(__dirname + "/c.html", `<!doctype html><meta charset=utf-8><style>${CSS}</style>${h}`);
    await p.goto("file://" + __dirname + "/c.html"); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); await p.evaluate(() => { for (const el of document.querySelectorAll("h1,.big")) { el.style.overflowWrap = "normal"; let fs = parseFloat(getComputedStyle(el).fontSize), n = 0; while (el.scrollWidth > el.clientWidth + 1 && n++ < 40) { fs *= 0.95; el.style.fontSize = fs + "px"; } } });
    await p.screenshot({ path: `${__dirname}/${n}.jpg`, type: "jpeg", quality: 88 }); }
  await b.close(); })();
