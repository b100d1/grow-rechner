// Instagram-Beiträge (1080×1350) im Design der Webseite rendern
const { chromium } = require("playwright");
const fs = require("fs");
const ROOT = "/home/user/grow-rechner";
const OUT = ROOT + "/instagram";
fs.mkdirSync(OUT, { recursive: true });

const LOGO = `<svg viewBox="0 0 32 32" width="ICON" height="ICON"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>`;
const logo = s => LOGO.replace(/ICON/g, s);

const CSS = `
@font-face{font-family:F;src:url(file://${ROOT}/fonts/fraunces-latin-wght-normal.woff2);font-weight:300 900}
@font-face{font-family:S;src:url(file://${ROOT}/fonts/source-sans-3-latin-400-normal.woff2);font-weight:400}
@font-face{font-family:S;src:url(file://${ROOT}/fonts/source-sans-3-latin-600-normal.woff2);font-weight:600}
@font-face{font-family:S;src:url(file://${ROOT}/fonts/source-sans-3-latin-700-normal.woff2);font-weight:700}
*{box-sizing:border-box}body{margin:0}
.s{width:1080px;height:1350px;padding:90px 88px 80px;display:flex;flex-direction:column;font-family:S;background:#f4efe4;color:#1e2620;position:relative;overflow:hidden}
.s.gruen{background:#2f5e3b;color:#f4efe4}
.kopf{display:flex;justify-content:space-between;align-items:center;font-family:F;font-weight:700;font-size:34px;color:#2f5e3b}
.gruen .kopf{color:#f4efe4}
.kopf span.n{font-family:S;font-weight:600;font-size:26px;color:#8a8f80}
.gruen .kopf span.n{color:rgba(244,239,228,.7)}
.marke{display:flex;align-items:center;gap:14px}
.inhalt{flex:1;display:flex;flex-direction:column;justify-content:center}
.dach{font-weight:700;font-size:30px;letter-spacing:.08em;text-transform:uppercase;color:#b4542d;margin-bottom:26px}
.gruen .dach{color:#e2b49a}
h1{font-family:F;font-weight:650;font-size:104px;line-height:1.02;margin:0 0 34px;letter-spacing:-.015em}
h2{font-family:F;font-weight:620;font-size:70px;line-height:1.08;margin:0 0 30px;letter-spacing:-.01em}
p{font-size:44px;line-height:1.42;margin:0 0 24px;color:#3a423a}
.gruen p{color:rgba(244,239,228,.88)}
b{color:#1e2620}.gruen b{color:#fff}
.fuss{display:flex;justify-content:space-between;align-items:center;font-size:28px;font-weight:600;color:#5d6559;border-top:2px solid #e0d6c2;padding-top:26px}
.gruen .fuss{color:rgba(244,239,228,.8);border-color:rgba(244,239,228,.25)}
.wisch{color:#b4542d}.gruen .wisch{color:#e2b49a}
.nr{font-family:F;font-weight:700;font-size:200px;line-height:.9;color:#b4542d;margin-bottom:10px}
table{border-collapse:collapse;width:100%;font-size:42px;margin-top:10px}
td{padding:22px 10px;border-bottom:2px solid #e0d6c2}td:last-child{text-align:right;font-weight:700;color:#2f5e3b}
.liste{margin:0;padding:0;list-style:none}.liste li{font-size:44px;line-height:1.35;padding:20px 0 20px 56px;position:relative;border-bottom:2px solid #e0d6c2}
.liste li:before{content:"";position:absolute;left:4px;top:34px;width:22px;height:22px;border-radius:5px;background:#b4542d}
.balken{display:flex;flex-direction:column;gap:22px;margin-top:20px}
.zeile{display:grid;grid-template-columns:290px 1fr;align-items:center;gap:24px;font-size:36px;font-weight:600}
.zeile i{display:block;height:70px;border-radius:10px;font-style:normal;color:#fff;font-size:34px;display:flex;align-items:center;padding-left:22px}
.foto{position:absolute;inset:0;background-size:cover;background-position:center}
.foto+.dunkel{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,23,18,.0) 35%,rgba(20,23,18,.85))}
.ueberfoto{position:relative;z-index:2;color:#f4efe4;display:flex;flex-direction:column;height:100%}
.ueberfoto .kopf{color:#f4efe4}.ueberfoto p{color:rgba(244,239,228,.9)}
.knopf{display:inline-block;background:#b4542d;color:#fff;font-weight:700;font-size:40px;padding:22px 40px;border-radius:12px;margin-top:20px}
`;

function folie(html, { gruen = false, nr, gesamt, foto } = {}) {
  const kopf = `<div class="kopf"><div class="marke">${logo(46)}Grow-Rechner</div>${gesamt ? `<span class="n">${nr}/${gesamt}</span>` : ""}</div>`;
  const fuss = `<div class="fuss"><span>grow-rechner.com</span>${gesamt && nr < gesamt ? '<span class="wisch">Wischen →</span>' : ""}</div>`;
  if (foto) return `<div class="s"><div class="foto" style="background-image:url(file://${foto})"></div><div class="dunkel"></div><div class="ueberfoto">${kopf}<div class="inhalt" style="justify-content:flex-end">${html}</div>${fuss.replace('class="fuss"', 'class="fuss" style="color:rgba(244,239,228,.85);border-color:rgba(244,239,228,.3)"')}</div></div>`;
  return `<div class="s${gruen ? " gruen" : ""}"${nr === 1 ? ' style="padding-left:180px;padding-right:180px"' : ""}>${kopf}<div class="inhalt">${html}</div>${fuss}</div>`;
}

const B = ROOT + "/bilder/";
const beitraege = [
  ["01-vorstellung", [
    [{ gruen: true }, `<div class="dach">Neu hier</div><h1>Kostenlose Rechner für deinen Grow</h1><p>Dünger in ml, VPD, Licht, Abluft, Gießen, Strom und Mangel-Diagnose. Ohne Anmeldung, direkt am Handy.</p>`],
    [{}, `<div class="dach">Was du findest</div><ul class="liste"><li><b>Setup-Planer:</b> komplette Einkaufsliste für dein Zelt</li><li><b>Dünger-Rechner</b> mit BioBizz, CANNA, Plagron & Co.</li><li><b>VPD-Rechner</b> mit farbiger Tabelle</li><li><b>Mangel-Diagnose:</b> Symptome antippen, Ursache finden</li><li><b>Mein Grow:</b> dein Grow-Tag und Tagebuch</li></ul>`],
    [{ gruen: true }, `<div class="dach">Wer dahintersteckt</div><h2>Gebaut von einem Hobby-Grower für Hobby-Grower.</h2><p>Kostenlos, ohne Werbebanner, ohne Anmeldung. Und es kommen ständig neue Rechner dazu.</p><div><span class="knopf">Link in der Bio</span></div>`],
  ]],
  ["02-vpd-erklaert", [
    [{ gruen: true }, `<div class="dach">Klima</div><h1>VPD einfach erklärt</h1><p>Warum Temperatur und Luftfeuchte zusammengehören.</p>`],
    [{}, `<h2>Was ist VPD?</h2><p>VPD (Dampfdruckdefizit) sagt, wie stark die Luft an deinen Pflanzen „zieht“.</p><p><b>Zu niedrig:</b> Die Pflanze verdunstet kaum, nimmt wenig Nährstoffe auf, Schimmelgefahr.</p><p><b>Zu hoch:</b> Stress, die Pflanze schließt ihre Spaltöffnungen und wächst langsamer.</p>`],
    [{}, `<h2>Zielwerte je Phase</h2><div class="balken"><div class="zeile">Keimling<i style="background:#5f8fb0;width:45%">0,4–0,8 kPa</i></div><div class="zeile">Wachstum<i style="background:#2f5e3b;width:70%">0,8–1,2 kPa</i></div><div class="zeile">Blüte<i style="background:#b4542d;width:95%">1,0–1,5 kPa</i></div></div><p style="margin-top:40px">Beispiel Wachstum: 25 °C bei 60 % Luftfeuchte ≈ 0,9 kPa ✔</p>`],
    [{ gruen: true }, `<h2>Rechne deinen VPD in 10 Sekunden aus</h2><p>Temperatur und Luftfeuchte eingeben, Phase wählen, fertig. Mit Blatttemperatur und Farbtabelle.</p><div><span class="knopf">grow-rechner.com</span></div>`],
  ]],
  ["03-anfaengerfehler", [
    [{ gruen: true }, `<div class="dach">Erster Grow?</div><h1>5 Fehler, die fast jeder Anfänger macht</h1><p>Und wie du sie vermeidest.</p>`],
    [{}, `<div class="nr">1</div><h2>Zu viel gießen</h2><p>Wurzeln brauchen Luft. Erst gießen, wenn der Topf deutlich leichter ist. Dann so viel, dass unten etwas herausläuft.</p>`],
    [{}, `<div class="nr">2</div><h2>Falscher pH-Wert</h2><p>Stimmt der pH nicht, kann die Pflanze den Dünger nicht aufnehmen. Erde: <b>6,0–6,8</b>. Coco: <b>5,6–6,2</b>.</p>`],
    [{}, `<div class="nr">3</div><h2>Zu viel Dünger</h2><p>Verbrannte Blattspitzen sind das typische Zeichen. Lieber mit halber Dosis anfangen und langsam steigern.</p>`],
    [{}, `<div class="nr">4</div><h2>Zu wenig Licht</h2><p>Lange, dünne Stängel („Spargeln“) zeigen Lichtmangel. Lampe näher ran oder stärker einstellen.</p>`],
    [{}, `<div class="nr">5</div><h2>Falsches Klima</h2><p>Zu feucht bringt Schimmel, zu trocken bremst das Wachstum. Ein Hygrometer im Zelt kostet 10 € und spart viel Ärger.</p>`],
  ]],
  ["04-led-watt", [
    [{ gruen: true }, `<div class="dach">Licht</div><h1>Wie viel Watt LED für dein Zelt?</h1><p>Echte Leistungsaufnahme, nicht die Werbeangabe.</p>`],
    [{}, `<h2>Für die Blüte</h2><table><tr><td>60 × 60 cm</td><td>100–150 W</td></tr><tr><td>80 × 80 cm</td><td>180–270 W</td></tr><tr><td>100 × 100 cm</td><td>280–420 W</td></tr><tr><td>120 × 120 cm</td><td>410–610 W</td></tr><tr><td>150 × 150 cm</td><td>640–950 W</td></tr></table><p style="margin-top:30px;font-size:32px">Gerechnet mit 600–900 µmol/m²/s und einer guten LED (ca. 2,5 µmol/J).</p>`],
    [{ gruen: true }, `<h2>Tipp</h2><p>Achte auf die <b>echte Leistung</b> in Watt. „1000 W“ auf der Packung heißt bei vielen Billig-LEDs nur 100 W aus der Steckdose.</p><p>Genau nachrechnen mit PPFD und DLI:</p><div><span class="knopf">grow-rechner.com</span></div>`],
  ]],
  ["05-ph-wert", [
    [{ gruen: true }, `<div class="dach">Düngen</div><h1>Der pH-Wert entscheidet alles</h1><p>Warum deine Pflanze trotz Dünger Mangel zeigen kann.</p>`],
    [{}, `<h2>Die Zielwerte</h2><table><tr><td>Erde</td><td>pH 6,0–6,8</td></tr><tr><td>Coco</td><td>pH 5,6–6,2</td></tr><tr><td>Hydro</td><td>pH 5,5–6,0</td></tr></table><p style="margin-top:34px">Liegt der pH daneben, sind Nährstoffe „gesperrt“. Die Pflanze zeigt Mangel, obwohl genug im Wasser ist.</p>`],
    [{}, `<h2>So machst du es richtig</h2><ul class="liste"><li>Erst alle Dünger ins Wasser, umrühren</li><li><b>Dann</b> pH messen</li><li>Mit pH-Minus in kleinen Schritten korrigieren</li><li>pH-Messgerät regelmäßig kalibrieren</li></ul>`],
  ]],
  ["06-abluft", [
    [{ gruen: true }, `<div class="dach">Abluft</div><h1>Welcher Lüfter passt zu deinem Zelt?</h1><p>Mit Aktivkohlefilter und 25 % Reserve.</p>`],
    [{}, `<h2>Rohrdurchmesser</h2><table><tr><td>60 × 60 × 160</td><td>100 mm</td></tr><tr><td>80 × 80 × 160</td><td>100 mm</td></tr><tr><td>100 × 100 × 200</td><td>100–125 mm</td></tr><tr><td>120 × 120 × 200</td><td>125 mm</td></tr><tr><td>150 × 150 × 200</td><td>150 mm</td></tr></table><p style="margin-top:30px;font-size:32px">Faustregel: Luft im Zelt etwa einmal pro Minute austauschen.</p>`],
    [{ gruen: true }, `<h2>3 Tipps</h2><p><b>Abluft oben, Zuluft unten.</b> Warme Luft steigt nach oben.</p><p><b>EC-Lüfter mit Regler</b> sind leiser und sparen Strom.</p><p><b>Filter und Lüfter</b> brauchen denselben Anschluss.</p>`],
  ]],
  ["07-trichome", [
    [{ foto: B + "grow-3.jpg" }, `<div class="dach" style="color:#e2b49a">Aus meinem Zelt</div><h2 style="color:#f4efe4">Wann ist Erntezeit?</h2><p>Die Härchen sagen wenig. Die Trichome sagen alles.</p>`],
    [{}, `<h2>Trichome mit der Lupe prüfen</h2><div class="balken"><div class="zeile">Klar<i style="background:#9aa79a;width:60%">noch warten</i></div><div class="zeile">Milchig<i style="background:#2f5e3b;width:80%">Höhepunkt</i></div><div class="zeile">Bernstein<i style="background:#b4542d;width:95%">eher beruhigend</i></div></div><p style="margin-top:40px">Auf den Blüten schauen, nicht auf den Zuckerblättern. Eine Lupe mit 60x reicht.</p>`],
  ]],
  ["08-giessen", [
    [{ gruen: true }, `<div class="dach">Gießen</div><h1>Die Wiege-Methode</h1><p>Nie wieder raten, ob deine Pflanze Wasser braucht.</p>`],
    [{}, `<h2>So geht's</h2><ul class="liste"><li>Topf nach dem Gießen anheben: <b>schwer</b></li><li>Jeden Tag kurz anheben</li><li>Fühlt er sich <b>deutlich leichter</b> an: gießen</li><li>So viel, dass unten 10–20 % herauslaufen</li></ul>`],
    [{ gruen: true }, `<h2>Wie viel Wasser für deinen Topf?</h2><p>Topfgröße, Erde oder Coco, Phase: Der Gieß-Rechner sagt dir die Menge und wann es wieder so weit ist.</p><div><span class="knopf">grow-rechner.com</span></div>`],
  ]],
  ["09-was-kostet-growbox", [
    [{ gruen: true }, `<div class="dach">Kosten</div><h1>Was kostet eine Growbox wirklich?</h1><p>Beispiel: 80 × 80 cm, 2 Pflanzen, Autoflower in Erde.</p>`],
    [{}, `<h2>Einmalig</h2><table><tr><td>Zelt</td><td>80–130 €</td></tr><tr><td>LED 180–270 W</td><td>160–340 €</td></tr><tr><td>Lüfter + Filter</td><td>85–165 €</td></tr><tr><td>Töpfe, Erde, Dünger</td><td>70–130 €</td></tr><tr><td>Messgeräte & Kleinkram</td><td>80–170 €</td></tr></table><p style="margin-top:30px"><b>Gesamt: ca. 480–980 €</b></p>`],
    [{}, `<h2>Pro Grow</h2><table><tr><td>Strom (0,35 €/kWh)</td><td>ca. 120 €</td></tr><tr><td>Erde & Dünger</td><td>ca. 40 €</td></tr><tr><td>Ertrag (realistisch)</td><td>90–180 g</td></tr></table><p style="margin-top:30px">Richtwerte. Komplettsets sind oft günstiger als Einzelteile.</p>`],
    [{ gruen: true }, `<h2>Rechne dein eigenes Setup aus</h2><p>Zeltgröße eingeben und die komplette Einkaufsliste mit Kosten, Strom und Zeitplan bekommen.</p><div><span class="knopf">Setup-Planer auf grow-rechner.com</span></div>`],
  ]],
];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [name, folien] of beitraege) {
    const ordner = `${OUT}/${name}`;
    fs.mkdirSync(ordner, { recursive: true });
    for (let i = 0; i < folien.length; i++) {
      const [opt, html] = folien[i];
      fs.writeFileSync(__dirname + "/folie.html", `<!doctype html><meta charset="utf-8"><style>${CSS}</style>` + folie(html, { ...opt, nr: i + 1, gesamt: folien.length > 1 ? folien.length : 0 }));
      await p.goto("file://" + __dirname + "/folie.html", { waitUntil: "load" });
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(150);
      await p.screenshot({ path: `${ordner}/${String(i + 1).padStart(2, "0")}.jpg`, type: "jpeg", quality: 90 });
    }
  }
  // Profilbild 1080×1080
  const q = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  fs.writeFileSync(__dirname + "/profil.html", `<!doctype html><meta charset="utf-8"><style>body{margin:0}</style><div style="width:1080px;height:1080px;background:#2f5e3b;color:#f4efe4;display:grid;place-items:center">${logo(620)}</div>`);
  await q.goto("file://" + __dirname + "/profil.html");
  await q.screenshot({ path: `${OUT}/profilbild.jpg`, type: "jpeg", quality: 92 });
  await b.close();
  console.log("fertig");
})();
