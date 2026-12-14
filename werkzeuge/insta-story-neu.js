// Story-Serie „Neu im Grow-Rechner“: 6 Story-Bilder (1080 × 1920) mit echtem Screenshot der Funktion.
// Aufruf im Projektordner (lokaler Server auf Port 8765): node werkzeuge/insta-story-neu.js
// Ergebnis: instagram/story-neu-1-zeltwaechter.jpg … story-neu-6-klima-live.jpg
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const R = path.resolve(__dirname, "..");
const URL = "http://localhost:8765/";
const heute = new Date(), iso = d => d.toISOString().slice(0, 10), vor = n => iso(new Date(Date.now() - n * 864e5));

const SERIE = [
  { datei: "1-zeltwaechter", farbe: "155,225,93", dach: "Neu · 1 von 6", titel: "Dein altes Handy<br><span>bewacht dein Zelt.</span>",
    unter: "Lichtlecks, Zeitschaltuhr, Lüfter, Stromausfall. Alarm direkt aufs eigene Handy.",
    schritte: ["Altes Handy ins Zelt legen", "Seite öffnen, Lichtplan eintragen", "Start tippen, fertig"], frage: "Liegt bei dir auch ein altes Handy rum? 👇",
    seite: "zeltwaechter.html", vorher: async p => { await p.evaluate(async () => { for (const [a, t] of [["start", "Zeltwächter gestartet"], ["aus", "Licht aus um 00:00"], ["leck", "Licht mitten in der Dunkelphase (02:14)! Zeitschaltuhr oder offenes Zelt?"], ["an", "Licht an um 06:00"], ["info", "Dunkelphase vorbei: 6 h 0 min, 1× Licht erkannt. Protokoll ansehen!"]]) { await WAECHTER_TEST.protokoll(a, t); await new Promise(r => setTimeout(r, 30)); } }); await p.waitForTimeout(300); await zu(p, "#zwLog", 160); } },
  { datei: "2-trichom-check", farbe: "177,151,252", dach: "Neu · 2 von 6", titel: "Wann ernten?<br><span>Die KI schaut hin.</span>",
    unter: "Foto durch die Lupe, die KI schätzt klar, milchig, bernstein und die Tage bis zur Ernte.",
    schritte: ["Clip-Lupe aufs Handy", "Foto von der Blüte machen", "Reife und Tage ablesen"], frage: "Wie prüfst du den Erntezeitpunkt? 👇",
    seite: "trichom-check.html", vorher: async p => {
      await p.evaluate(() => TRICHOM_TEST.anzeigen({ trichome_erkannt: true, klar: 10, milchig: 78, bernstein: 12, tage_min: 3, tage_max: 6, beschreibung: "Fast alle Köpfe sind milchig, die ersten werden bernsteinfarben.", foto_tipp: "" }, 2));
      await p.evaluate(() => { document.getElementById("tcErgebnis").hidden = false; }); await zu(p, "#tcErgebnis", 60); } },
  { datei: "3-giess-erinnerung", farbe: "90,160,240", dach: "Neu · 3 von 6", titel: "Nie wieder<br><span>Gießen vergessen.</span>",
    unter: "Rhythmus im Grow-Guide einstellen. Am Gießtag steht es in deiner Push-Nachricht am Morgen.",
    schritte: ["Grow-Guide öffnen", "Gieß-Erinnerung wählen", "„Gegossen ✓“ tippen"], frage: "Wie oft gießt du gerade? 👇",
    seite: "heute.html", speicher: { "grow-rechner:guide": { an: true, start: vor(40), auto: false, outdoor: false, medium: "erde", bluete: null, erledigt: {}, giessAlle: 3, giessZuletzt: vor(3) } },
    vorher: async p => { await zu(p, ".gg", 10); } },
  { datei: "4-meine-startseite", farbe: "241,195,107", dach: "Neu · 4 von 6", titel: "Deine Rechner.<br><span>Ganz oben.</span>",
    unter: "Lieblingsrechner auf die Startseite legen, Bereiche ausblenden. Ohne Konto.",
    schritte: ["Auf einer Rechner-Seite ☆ tippen", "Oder auf der Startseite „Anpassen“", "Fertig: alles mit einem Tipp"], frage: "Welchen Rechner nutzt du am meisten? 👇",
    seite: "", speicher: { "grow-rechner:startseite-de": { kacheln: [{ h: "duenger-rechner.html", n: "Dünger-Rechner" }, { h: "vpd-rechner.html", n: "VPD-Rechner" }, { h: "zeltwaechter.html", n: "Zeltwächter" }], aus: [] } },
    vorher: async p => { await p.waitForTimeout(800); await zu(p, "#meineStartseite", 40); } },
  { datei: "5-sprachsteuerung", farbe: "155,225,93", dach: "Neu · 5 von 6", titel: "Hände voll Erde?<br><span>Einfach fragen.</span>",
    unter: "„Wie viel Dünger für 10 Liter in Woche 5?“ Die Seite rechnet und liest es dir vor.",
    schritte: ["Mikrofon tippen", "Frage laut stellen", "Antwort hören, weitermachen"], frage: "Was würdest du im Zelt fragen? 👇",
    seite: "sprachsteuerung.html", vorher: async p => {
      await p.evaluate(() => { const s = document.getElementById("spVorlage"); s.value = "biobizz-lightmix"; document.getElementById("spVorlesen").checked = false; });
      for (const f of ["Wie viel Dünger für 10 Liter in Woche 5?", "VPD bei 25 Grad und 60 Prozent"]) { await p.fill("#spText", f); await p.click("#spForm button"); await p.waitForTimeout(200); }
      await zu(p, "#spMic", 60); } },
  { datei: "6-klima-live", farbe: "90,208,192", dach: "Neu · 6 von 6", titel: "VPD live<br><span>vom 5-€-Sensor.</span>",
    unter: "Xiaomi-Thermometer per Bluetooth verbinden. Temperatur, Luftfeuchte und VPD sofort am Handy.",
    schritte: ["Sensor ins Zelt hängen", "„Sensor verbinden“ tippen", "Werte live sehen"], frage: "Womit misst du dein Klima? 👇",
    seite: "klima-live.html", vorher: async p => {
      await p.evaluate(() => { const real = Date.now; let t = real() - 3600e3; Date.now = () => t; for (let i = 0; i < 60; i++) { t += 60e3; KLIMA_LIVE_TEST.neuerWert(24.6 + Math.sin(i / 9) * 0.8, 58 - Math.sin(i / 7) * 3, 2.98); } Date.now = real; });
      await p.evaluate(() => { document.getElementById("klInfo").textContent = ""; document.getElementById("klVerbinden").disabled = false; }); await p.waitForTimeout(700); await zu(p, "#klimaLive", 20); } },
];

async function zu(p, sel, rand) { await p.evaluate(([s, r]) => { const e = document.querySelector(s); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - r); }, [sel, rand]); await p.waitForTimeout(300); }

function story(x, bild) {
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:F;src:url(file://${R}/fonts/fraunces-latin-wght-normal.woff2);font-weight:300 900}
@font-face{font-family:S;src:url(file://${R}/fonts/source-sans-3-latin-600-normal.woff2);font-weight:600}
@font-face{font-family:S;src:url(file://${R}/fonts/source-sans-3-latin-700-normal.woff2);font-weight:700}
*{box-sizing:border-box}body{margin:0}
.s{width:1080px;height:1920px;position:relative;overflow:hidden;font-family:S;color:#e9f2ea;
 background:radial-gradient(620px 520px at 18% 10%,rgba(${x.farbe},.30),transparent 70%),radial-gradient(640px 520px at 92% 70%,rgba(177,151,252,.18),transparent 70%),#0b120d}
.led{position:absolute;left:90px;top:230px;width:420px;height:12px;border-radius:12px;background:radial-gradient(circle,#f4ffe6 0 3px,transparent 4.2px) 0 50%/34px 12px repeat-x,linear-gradient(90deg,#9be15d,#d7f5a8 60%,#b197fc);box-shadow:0 0 26px rgba(155,225,93,.7)}
.dach{position:absolute;left:90px;top:280px;font-size:34px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgb(${x.farbe})}
h1{position:absolute;left:90px;right:80px;top:330px;margin:0;font-family:F;font-weight:700;font-size:98px;line-height:1.03;letter-spacing:-.02em}
h1 span{color:rgb(${x.farbe})}
.unter{position:absolute;left:90px;right:90px;top:570px;font-size:40px;line-height:1.35;color:#c9dccd}
.handy{position:absolute;left:90px;top:760px;width:470px;padding:16px;border-radius:52px;background:#1a261e;border:2px solid #34503f;box-shadow:0 40px 100px rgba(0,0,0,.6),0 0 70px rgba(${x.farbe},.22)}
.handy img{width:100%;height:880px;object-fit:cover;object-position:top;display:block;border-radius:38px}
.schritte{position:absolute;left:600px;right:60px;top:800px;display:flex;flex-direction:column;gap:34px}
.schritt{display:flex;gap:18px;align-items:flex-start;font-size:36px;line-height:1.28}
.schritt b{flex:none;width:62px;height:62px;border-radius:50%;background:rgb(${x.farbe});color:#0b120d;display:grid;place-items:center;font-family:F;font-size:38px}
.url{position:absolute;left:600px;right:60px;top:1500px;font-family:F;font-size:40px;font-weight:700;color:#d7f5a8}
.tipp{position:absolute;left:90px;right:90px;top:1720px;font-size:36px;color:#c9dccd;text-align:center}
</style><div class="s"><div class="led"></div><div class="dach">${x.dach}</div><h1>${x.titel}</h1><div class="unter">${x.unter}</div>
<div class="handy"><img src="file://${bild}"></div>
<div class="schritte">${x.schritte.map((s, i) => `<div class="schritt"><b>${i + 1}</b><span>${s}</span></div>`).join("")}</div>
<div class="url">grow-rechner.com</div>
<div class="tipp">${x.frage}</div></div>`;
}

(async () => {
  const b = await chromium.launch();
  for (const x of SERIE) {
    const c = await b.newContext({ viewport: { width: 390, height: 730 }, deviceScaleFactor: 2.4 });
    await c.addInitScript(sp => { try { localStorage.setItem("grow-rechner:thema", "dark"); localStorage.setItem("grow-rechner:neu-gesehen", "999"); for (const [k, v] of Object.entries(sp)) localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, x.speicher || {});
    const p = await c.newPage();
    await p.route("**/beacon.min.js", r => r.fulfill({ status: 200, body: "" }));
    await p.goto(URL + x.seite, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
    await p.evaluate(() => document.querySelectorAll(".ani-warte").forEach(e => e.classList.remove("ani-warte", "ani-da")));
    await x.vorher(p);
    await p.evaluate(() => document.querySelectorAll(".ani-warte").forEach(e => e.classList.remove("ani-warte", "ani-da")));
    const bild = path.join(R, `instagram/.story-neu-${x.datei}.png`);
    await p.screenshot({ path: bild });
    await c.close();
    const s = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    const tmp = path.join(R, "instagram/.story-neu.html"); fs.writeFileSync(tmp, story(x, bild));
    await s.goto("file://" + tmp); await s.evaluate(() => document.fonts.ready); await s.waitForTimeout(300);
    await s.screenshot({ path: path.join(R, `instagram/story-neu-${x.datei}.jpg`), type: "jpeg", quality: 90 });
    await s.close(); fs.unlinkSync(tmp); fs.unlinkSync(bild);
    console.log("ok", x.datei);
  }
  await b.close();
})();
