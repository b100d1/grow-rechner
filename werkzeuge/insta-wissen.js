// Wissens-Karussells (1080×1350), Vorlage 2.0: dunkler Grow-Room-Look der Seite, Titelfolie leuchtet in der Themenfarbe (siehe instagram/PLAN.md)
// Aufruf: node werkzeuge/insta-wissen.js [--video] [ordner …]   (ohne Angabe: alle; --video: bis zu 2 Diagramm-Seiten zusätzlich als animiertes NN.mp4)
const { chromium } = require("playwright");
const fs = require("fs"), os = require("os"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const OUT = ROOT + "/instagram";
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "insta-w-"));
const LOGO = `<svg viewBox="0 0 32 32" width="46" height="46"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>`;

// ---------------------------------------------------------------- Vorlage 2.0 (ab 01/2027): dunkler Grow-Room-Look der Seite
// Themenfarben: [Titel-Leuchten, Akzent hell]. Die Titelfolie leuchtet in der Themenfarbe (Profilraster bleibt farbig sortiert).
const THEMA = {
  klima: ["#2d6a6a", "#5fd0c0"], licht: ["#c9a227", "#f0c75e"], duenger: ["#b4542d", "#e98a5f"],
  giessen: ["#3b7dd8", "#6cb8ff"], wissen: ["#2f5e3b", "#9be15d"], ernte: ["#5a3a5e", "#c9a0dc"],
};
const { svgIcon, iconFuer } = require("./insta-icons.js");
const ICON_JS = fs.readFileSync(__dirname + "/insta-icons.js", "utf8");

const CSS = (t) => { const [tief, acc] = THEMA[t]; return `
@font-face{font-family:F;src:url(file://${ROOT}/fonts/fraunces-latin-wght-normal.woff2);font-weight:300 900}
@font-face{font-family:S;src:url(file://${ROOT}/fonts/source-sans-3-latin-400-normal.woff2);font-weight:400}
@font-face{font-family:S;src:url(file://${ROOT}/fonts/source-sans-3-latin-600-normal.woff2);font-weight:600}
@font-face{font-family:S;src:url(file://${ROOT}/fonts/source-sans-3-latin-700-normal.woff2);font-weight:700}
:root{--bg:#0b120d;--card:#131d16;--card2:#18261c;--text:#e9f2ea;--muted:#9fb5a5;--border:#22342a;--violett:#b197fc;--acc:${acc};--tief:${tief}}
*{box-sizing:border-box}body{margin:0;background:#000}
.s{width:1080px;height:1350px;padding:84px 88px 76px;display:flex;flex-direction:column;font-family:S;color:var(--text);position:relative;overflow:hidden;
  background:radial-gradient(70% 45% at 12% -6%,color-mix(in srgb,var(--acc) 16%,transparent),transparent 70%),radial-gradient(60% 40% at 100% 0%,rgba(177,151,252,.11),transparent 70%),var(--bg)}
.s:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 2px 2px,rgba(159,181,165,.13) 2px,transparent 0) 0 0/36px 36px;pointer-events:none}
.s>*{position:relative;z-index:1}
.s.t{padding-left:180px;padding-right:180px;background:radial-gradient(85% 55% at 50% 30%,color-mix(in srgb,var(--tief) 85%,transparent),transparent 75%),radial-gradient(60% 40% at 90% 100%,rgba(177,151,252,.16),transparent 70%),linear-gradient(180deg,color-mix(in srgb,var(--tief) 45%,#0b120d),#0b120d 80%)}
.s.g{background:radial-gradient(80% 50% at 50% 100%,rgba(155,225,93,.2),transparent 70%),radial-gradient(60% 40% at 0% 0%,rgba(177,151,252,.12),transparent 70%),var(--bg)}
.deko{position:absolute;right:-40px;top:150px;color:var(--acc);opacity:.11;z-index:0}
.t .deko{right:auto;left:50%;top:auto;bottom:-70px;transform:translateX(-50%);opacity:.07}
.kopf{display:flex;justify-content:space-between;align-items:center;font-family:F;font-weight:700;font-size:34px;color:var(--text)}
.marke{display:flex;align-items:center;gap:14px}.marke svg{color:#9be15d}
.punkte{display:flex;gap:10px;align-items:center}.punkte i{width:14px;height:14px;border-radius:50%;background:rgba(233,242,234,.2)}.punkte i.an{width:42px;border-radius:8px;background:var(--acc)}
.inhalt{flex:1;display:flex;flex-direction:column;justify-content:center;min-height:0}
.dach{align-self:flex-start;font-weight:700;font-size:28px;letter-spacing:.1em;text-transform:uppercase;color:var(--acc);margin-bottom:26px;padding:10px 22px;border:2px solid color-mix(in srgb,var(--acc) 45%,transparent);border-radius:999px;background:color-mix(in srgb,var(--acc) 9%,transparent)}
.t .dach{align-self:center}
.big{font-family:F;font-weight:800;font-size:250px;line-height:.9;letter-spacing:-.035em;margin-bottom:26px;background:linear-gradient(90deg,var(--acc),#eaffd0 60%,var(--violett));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 40px color-mix(in srgb,var(--acc) 35%,transparent))}
.t .inhalt{text-align:center;align-items:center}
h1{font-family:F;font-weight:720;font-size:104px;line-height:1.02;margin:0 0 30px;letter-spacing:-.02em}
h2{font-family:F;font-weight:700;font-size:70px;line-height:1.06;margin:0 0 28px;letter-spacing:-.015em}
p{font-size:42px;line-height:1.42;margin:0 0 22px;color:var(--muted)}.t p{color:rgba(233,242,234,.88)}
b{color:var(--text)}
.nr{width:118px;height:118px;border-radius:50%;display:grid;place-items:center;font-family:F;font-weight:800;font-size:66px;color:#0b120d;background:var(--acc);box-shadow:0 0 0 10px color-mix(in srgb,var(--acc) 18%,transparent),0 0 50px color-mix(in srgb,var(--acc) 40%,transparent);margin-bottom:34px}
.tipp{display:flex;gap:24px;align-items:flex-start;font-size:36px;line-height:1.38;background:linear-gradient(160deg,var(--card2),var(--card));border:2px solid var(--border);border-left:10px solid var(--acc);border-radius:22px;padding:26px 30px;margin-top:18px;color:var(--text)}
.tipp svg{flex:none;color:var(--acc);margin-top:2px}
.fuss{display:flex;justify-content:space-between;align-items:center;font-size:28px;font-weight:700;color:var(--muted);border-top:2px solid var(--border);padding-top:24px}
.wisch{display:flex;align-items:center;gap:14px;color:var(--text);background:var(--card2);border:2px solid var(--border);border-radius:999px;padding:10px 14px 10px 26px}
.wisch span{display:flex}.wisch span svg:nth-child(1){opacity:.35}.wisch span svg:nth-child(2){opacity:.65;margin-left:-22px}.wisch span svg:nth-child(3){margin-left:-22px;color:var(--acc)}
.rand{position:absolute;right:0;top:50%;width:16px;height:220px;margin-top:-110px;border-radius:16px 0 0 16px;background:linear-gradient(180deg,var(--acc),var(--violett));box-shadow:0 0 40px var(--acc);opacity:.85;z-index:2}
.liste{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:16px}
.liste li{font-size:38px;line-height:1.3;padding:22px 26px 22px 100px;position:relative;background:linear-gradient(160deg,var(--card2),var(--card));border:2px solid var(--border);border-radius:22px;color:var(--text)}
.liste li:before{content:"";position:absolute;left:24px;top:50%;margin-top:-26px;width:52px;height:52px;border-radius:50%;background:var(--acc);color:#0b120d;font-weight:800;font-size:28px;display:grid;place-items:center}
.liste.check li:before{content:"✓"}
.liste.zahl{counter-reset:z}.liste.zahl li:before{counter-increment:z;content:counter(z);font-family:F}
table{border-collapse:separate;border-spacing:0 12px;width:100%;font-size:38px}
td{padding:22px 26px;background:linear-gradient(160deg,var(--card2),var(--card));border-top:2px solid var(--border);border-bottom:2px solid var(--border)}
td:first-child{border-left:2px solid var(--border);border-radius:20px 0 0 20px}td:last-child{border-right:2px solid var(--border);border-radius:0 20px 20px 0;text-align:right;font-weight:800;font-family:F;color:var(--acc);font-size:42px}
tr.summe td{background:color-mix(in srgb,var(--acc) 16%,var(--card));border-color:var(--acc);font-size:46px}
.vpd{border-spacing:5px;font-size:27px;text-align:center}.vpd th{font-weight:700;color:var(--muted);padding:8px 4px;font-size:25px}.vpd td{border:0!important;border-radius:8px!important;padding:15px 2px;text-align:center;font-weight:700;font-family:S;font-size:27px}
.leg{display:flex;flex-wrap:wrap;gap:12px 22px;font-size:27px;margin-top:22px;color:var(--muted)}.leg span{display:flex;align-items:center;gap:10px}.leg i{width:30px;height:30px;border-radius:7px;display:inline-block}
.stufen{display:flex;flex-direction:column;gap:18px;margin-top:10px}
.stufe{display:grid;grid-template-columns:1fr auto;align-items:center;background:linear-gradient(160deg,var(--card2),var(--card));border:2px solid var(--border);border-radius:22px;padding:26px 30px;border-left:12px solid var(--f);position:relative}
.stufe b{font-family:F;font-size:46px;font-weight:700}.stufe span{font-size:30px;color:var(--muted);display:block;margin-top:4px}.stufe em{font-style:normal;font-family:F;font-weight:800;font-size:54px;color:var(--f);filter:brightness(1.25)}
.spur{grid-column:1/-1;height:14px;border-radius:14px;background:rgba(233,242,234,.08);margin-top:18px;position:relative}.spur i{position:absolute;top:0;bottom:0;border-radius:14px;background:var(--f);filter:brightness(1.2);box-shadow:0 0 18px var(--f)}
td .spur{margin-top:12px}
.inhalt>svg,.inhalt>div>svg:not([pathLength]){background:#f4efe4;border-radius:22px}
/* Schlussfolie: Speichern, Teilen, Link */
.url{align-self:flex-start;display:inline-block;background:#9be15d;color:#0b120d;border-radius:999px;padding:24px 50px;font-weight:700;font-size:54px;margin:14px 0 26px;box-shadow:0 0 0 12px rgba(155,225,93,.14),0 20px 60px rgba(155,225,93,.3)}
.aktionen{display:flex;gap:18px;margin-bottom:26px}
.aktion{display:flex;align-items:center;gap:14px;font-size:34px;font-weight:700;background:var(--card2);border:2px solid var(--border);border-radius:999px;padding:16px 28px;color:var(--text)}.aktion svg{color:#9be15d}
.frage{font-size:40px;font-weight:700;line-height:1.3;background:linear-gradient(160deg,var(--card2),var(--card));border:2px solid color-mix(in srgb,var(--violett) 45%,var(--border));border-radius:24px;padding:26px 32px;color:var(--text)}
`; };

const CHEVRON = `<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>`;
function folie(t, html, { art = "", nr, gesamt, icon }) {
  const text = html.replace(/<[^>]+>/g, " ");
  const deko = art === "g" ? "" : `<div class="deko">${svgIcon(icon || iconFuer((html.match(/<h[12][^>]*>(.*?)<\/h[12]>/) || [])[1] + " " + text.slice(0, 200)), art === "t" ? 520 : 380, "", 2.6)}</div>`;
  return `<!doctype html><meta charset="utf-8"><style>${CSS(t)}</style><div class="s ${art}">${deko}
<div class="kopf"><div class="marke">${LOGO}Grow-Rechner</div><span class="punkte">${[...Array(gesamt)].map((_, i) => `<i${i + 1 === nr ? ' class="an"' : ""}></i>`).join("")}</span></div>
<div class="inhalt">${html}</div>
<div class="fuss"><span>grow-rechner.com</span>${nr < gesamt ? `<span class="wisch">${nr === 1 ? "Wischen" : "Weiter"}<span>${CHEVRON}${CHEVRON}${CHEVRON}</span></span>` : `<span style="color:#9be15d">Speichern · Teilen</span>`}</div>
${nr < gesamt ? '<div class="rand"></div>' : ""}</div>
<script>${ICON_JS}</script>
<script>
// Diagramme statt Textwüste: Bereiche wie "300–600" in Stufen und Tabellen als Balken auf einer gemeinsamen Skala zeigen
// Großschrift im Dachzeile-Etikett: µ bleibt µ (sonst wird aus µmol ein MMOL)
document.querySelectorAll(".dach").forEach(d => { if (d.textContent.includes("µ") && !d.children.length) { d.style.textTransform = "none"; d.textContent = [...d.textContent].map(c => c === "µ" ? c : c.toUpperCase()).join(""); } });
(function(){
  const lies = s => { const m = String(s).replace(/\\./g, "").match(/(\\d+(?:,\\d+)?)\\s*[–-]\\s*(\\d+(?:,\\d+)?)/); return m ? [parseFloat(m[1].replace(",", ".")), parseFloat(m[2].replace(",", "."))] : null; };
  const einheit = s => (String(s).match(/[a-zA-Z%°µ]+\\S*\\s*$/) || [""])[0].trim();
  function balken(zeilen, wert, ziel) {
    const w = zeilen.map(z => lies(wert(z)));
    if (w.length < 2 || w.some(x => !x) || new Set(zeilen.map(z => einheit(wert(z)))).size > 1) return;
    const max = Math.max(...w.map(x => x[1])) * 1.1;
    zeilen.forEach((z, i) => { const d = document.createElement("div"); d.className = "spur"; d.innerHTML = '<i style="left:' + (w[i][0] / max * 100) + '%;width:' + ((w[i][1] - w[i][0]) / max * 100) + '%"></i>'; ziel(z).appendChild(d); });
  }
  document.querySelectorAll(".stufen").forEach(s => { const z = [...s.querySelectorAll(".stufe")]; balken(z, x => x.querySelector("em").textContent, x => x); });
  document.querySelectorAll("table:not(.vpd)").forEach(t => { const z = [...t.querySelectorAll("tr")].filter(r => !r.classList.contains("summe") && r.cells.length === 2);
    const farben = ["#9be15d", "#5fd0c0", "#f0c75e", "#e98a5f", "#c9a0dc", "#6cb8ff"];
    balken(z, r => r.cells[1].textContent, r => { r.cells[0].style.setProperty("--f", farben[z.indexOf(r) % 6]); return r.cells[0]; }); });
})();
</script>`;
}
const punkt = (nr, titel, text, tipp) => `<div class="nr">${nr}</div><h2>${titel}</h2><p>${text}</p>${tipp ? `<div class="tipp">${svgIcon("birne", 48)}<div>${tipp}</div></div>` : ""}`;
const schluss = (dach, titel, text, frage) => [{ art: "g" }, `<div class="dach">${dach}</div><h2>${titel}</h2><p>${text}</p>
  <span class="url">grow-rechner.com</span>
  <div class="aktionen"><span class="aktion">${svgIcon("lesezeichen", 40)} Speichern</span><span class="aktion">${svgIcon("senden", 40)} Teilen</span><span class="aktion" style="color:var(--muted)">Link in der Bio</span></div>
  <div class="frage">${frage}</div>`];

// VPD-Tabelle (Blatt 2 °C kühler als die Luft)
function vpdTabelle() {
  const svp = T => 0.6108 * Math.exp(17.27 * T / (T + 237.3));
  const temps = [20, 22, 24, 26, 28, 30], rfs = [40, 45, 50, 55, 60, 65, 70, 75];
  const farbe = v => v < 0.4 ? ["#cfe0fa", "#1e2620"] : v < 0.8 ? ["#d8ecd2", "#1e2620"] : v < 1.2 ? ["#5f9e6e", "#fff"] : v < 1.6 ? ["#e2b93b", "#1e2620"] : ["#d9776a", "#fff"];
  const z = v => v.toFixed(2).replace(".", ",");
  let h = `<table class="vpd"><tr><th>°C ↓ / RF →</th>${rfs.map(r => `<th>${r} %</th>`).join("")}</tr>`;
  for (const T of temps) h += `<tr><th>${T} °C</th>${rfs.map(r => { const v = svp(T - 2) - svp(T) * r / 100; const [bg, c] = farbe(v); return `<td style="background:${bg};color:${c}">${z(Math.max(v, 0))}</td>`; }).join("")}</tr>`;
  return h + `</table><div class="leg"><span><i style="background:#d8ecd2"></i>0,4–0,8 Steckling</span><span><i style="background:#5f9e6e"></i>0,8–1,2 Wachstum</span><span><i style="background:#e2b93b"></i>1,2–1,6 Blüte</span><span><i style="background:#cfe0fa"></i>zu feucht</span><span><i style="background:#d9776a"></i>zu trocken</span></div>`;
}

const BEITRAEGE = {
  "16-gelbe-blaetter": ["duenger", [
    [{ art: "t" }, `<div class="dach">Pflanze krank?</div><div class="big">4</div><h1>Gründe für gelbe Blätter</h1><p>Und wie du sie auseinanderhältst.</p>`],
    [{}, punkt("1", "Stickstoffmangel", "Fängt <b>unten</b> an: Die ältesten Blätter werden gleichmäßig hellgelb, dann wandert es nach oben.", "In den letzten Wochen der Blüte ist das normal. Da holt sich die Pflanze die Reserven aus den Blättern.")],
    [{}, punkt("2", "Falscher pH-Wert", "Es ist genug Dünger da, aber die Wurzeln kommen nicht ran. Typisch: Flecken und Gelb an ganz verschiedenen Stellen.", "Erst pH messen, dann nachdüngen. Erde 6,0–7,0, Coco und Hydro 5,5–6,5.")],
    [{}, punkt("3", "Zu viel gegossen", "Blätter hängen prall nach unten und vergilben, die Erde ist tagelang nass. Die Wurzeln bekommen keine Luft.", "Topf anheben: Erst gießen, wenn er deutlich leichter ist.")],
    [{}, punkt("4", "Zu viel Licht", "Gelb oder bleich nur <b>ganz oben</b>, direkt unter der Lampe. Die unteren Blätter sind grün.", "Lampe höher hängen oder dimmen. Der Licht-Rechner sagt dir den passenden Abstand.")],
    schluss("Unsicher?", "Einfach ein Foto machen", "Die Mangel-Diagnose auf grow-rechner.com: Symptome antippen oder Foto hochladen, die KI nennt mögliche Ursachen und was du tun kannst.", "Welche Ursache hattest du schon? 👇"),
  ]],
  "17-luftfeuchte-bluete": ["klima", [
    [{ art: "t" }, `<div class="dach">Klima · Blüte</div><div class="big">50 %</div><h1>Schimmel in der Blüte vermeiden</h1><p>Warum die Luftfeuchte jetzt runter muss.</p>`],
    [{}, `<div class="dach">Das Problem</div><h2>Dichte Blüten + feuchte Luft = Grauschimmel</h2><p>Botrytis wächst von innen. Wenn man ihn sieht, ist es oft schon zu spät. Je dichter die Blüten, desto wichtiger trockene Luft.</p>`],
    [{}, `<div class="dach">Zielwerte Luftfeuchte</div><div class="stufen">
      <div class="stufe" style="--f:#5f9e6e"><div><b>Wachstum</b><span>Blätter verdunsten viel</span></div><em>55–70 %</em></div>
      <div class="stufe" style="--f:#e2b93b"><div><b>Blüte</b><span>ab Woche 3</span></div><em>45–55 %</em></div>
      <div class="stufe" style="--f:#d9776a"><div><b>Letzte 2 Wochen</b><span>dichteste Blüten</span></div><em>40–50 %</em></div></div>`],
    [{}, punkt("!", "Nachts aufpassen", "Licht aus → Temperatur fällt → die Luftfeuchte steigt, oft um 10–15 %. Genau dann entsteht Schimmel.", "Abluft nachts weiterlaufen lassen. Ein Min/Max-Hygrometer zeigt dir, was nachts wirklich passiert.")],
    [{}, `<div class="dach">3 Tipps</div><ul class="liste check"><li>Umluft-Ventilator, der <b>zwischen</b> den Pflanzen durchbläst</li><li>Untere, dünne Triebe entfernen, damit Luft durchkommt</li><li>Entfeuchter in den Raum stellen, nicht ins Zelt. Das Zelt saugt die trockene Luft an</li></ul>`],
    schluss("Dein Klima prüfen", "VPD- und Klima-Rechner", "Temperatur und Luftfeuchte eintragen, und du siehst sofort, ob es für deine Phase passt.", "Wie hoch ist deine Luftfeuchte nachts? 👇"),
  ]],
  "18-vpd-tabelle": ["klima", [
    [{ art: "t" }, `<div class="dach">Zum Speichern 📌</div><div class="big">VPD</div><h1>Die Tabelle für dein Zelt</h1><p>Temperatur und Luftfeuchte ablesen, Feld suchen, fertig.</p>`],
    [{}, `<div class="dach">VPD in kPa · Blatt 2 °C kühler</div>${vpdTabelle()}`],
    [{}, `<div class="dach">So liest du sie</div><ul class="liste zahl"><li>Temperatur im Zelt ablesen (Zeile)</li><li>Luftfeuchte ablesen (Spalte)</li><li>Farbe prüfen: passt sie zu deiner Phase?</li><li>Zu hoch → Luftfeuchte rauf oder Temperatur runter. Zu niedrig → umgekehrt</li></ul>`],
    schluss("Genauer geht's online", "VPD-Rechner", "Mit deiner Blatt-Temperatur, für jede Phase, direkt am Handy.", "Welcher Wert steht gerade bei dir? 👇"),
  ]],
  "19-strom": ["licht", [
    [{ art: "t" }, `<div class="dach">Stromkosten</div><div class="big">~45 €</div><h1>So viel Strom frisst ein Zelt im Monat</h1><p>Beispiel: 200-W-LED, Abluft, 0,35 € pro kWh.</p>`],
    [{}, `<div class="dach">Wachstum · 18 Std. Licht</div><table><tr><td>LED 200 W × 18 h</td><td>3,6 kWh</td></tr><tr><td>Abluft 30 W × 24 h</td><td>0,72 kWh</td></tr><tr><td>pro Tag</td><td>1,51 €</td></tr><tr class="summe"><td>pro Monat</td><td>≈ 45 €</td></tr></table>`],
    [{}, `<div class="dach">Blüte · 12 Std. Licht</div><table><tr><td>LED 200 W × 12 h</td><td>2,4 kWh</td></tr><tr><td>Abluft 30 W × 24 h</td><td>0,72 kWh</td></tr><tr><td>pro Tag</td><td>1,09 €</td></tr><tr class="summe"><td>pro Monat</td><td>≈ 33 €</td></tr></table><p style="margin-top:26px">Die Blüte ist günstiger, weil das Licht 6 Stunden kürzer brennt.</p>`],
    [{}, `<div class="dach">So sparst du</div><ul class="liste check"><li>Mit der <b>echten</b> Leistung rechnen, nicht mit der Zahl auf der Packung</li><li>Abluft mit Drehzahlregler statt Vollgas</li><li>Heizmatte im Winter mit einrechnen, sie läuft oft 24 Stunden</li><li>Gute LED statt alter NDL: gleiches Licht, viel weniger Watt</li></ul>`],
    schluss("Für dein Zelt", "Stromkosten-Rechner", "Lampe, Lüfter und deinen Strompreis eintragen. Du siehst Kosten pro Tag, Monat und Grow.", "Wie viel zahlst du pro kWh? 👇"),
  ]],
  "20-duenger-mischen": ["duenger", [
    [{ art: "t" }, `<div class="dach">Düngen</div><div class="big">1–6</div><h1>Die richtige Reihenfolge beim Mischen</h1><p>Sonst blockieren sich die Nährstoffe.</p>`],
    [{}, `<div class="dach">Schritt für Schritt</div><ul class="liste zahl"><li>Wasser auf ca. 20 °C bringen</li><li><b>CalMag</b> zuerst, bei weichem oder Osmose-Wasser</li><li><b>A</b> rein, umrühren, dann <b>B</b>. Nie unverdünnt zusammenkippen</li><li>Zusätze wie Wurzel- oder Blütestimulator</li><li><b>EC</b> messen</li><li><b>pH</b> ganz zum Schluss einstellen</li></ul>`],
    [{}, punkt("!", "Warum pH zuletzt?", "Jeder Dünger verändert den pH-Wert. Wer zuerst den pH einstellt und dann düngt, liegt am Ende daneben.", "Nach jedem Schritt kurz umrühren. Das dauert 10 Sekunden und verhindert Ausflockungen.")],
    schluss("Wie viel ml?", "Dünger-Rechner", "24 Düngeschemata von CANNA, BioBizz, Plagron, Hesi, Athena und Co., umgerechnet auf deine Kanne oder deinen Tank.", "In welcher Reihenfolge mischst du? 👇"),
  ]],
  "21-ppfd": ["licht", [
    [{ art: "t" }, `<div class="dach">Licht</div><div class="big">PPFD</div><h1>Wie viel Licht braucht deine Pflanze?</h1><p>Nicht die Watt zählen, sondern was ankommt.</p>`],
    [{}, `<div class="dach">PPFD in µmol/m²/s</div><div class="stufen">
      <div class="stufe" style="--f:#9fc7a8"><div><b>Steckling & Sämling</b><span>sanft anfangen</span></div><em>100–300</em></div>
      <div class="stufe" style="--f:#5f9e6e"><div><b>Wachstum</b><span>18 Std. Licht</span></div><em>300–600</em></div>
      <div class="stufe" style="--f:#e2b93b"><div><b>Blüte</b><span>12 Std., ohne CO₂</span></div><em>600–900</em></div></div>`],
    [{}, `<div class="dach">Und DLI?</div><h2>Die Lichtmenge pro Tag</h2><p>DLI = PPFD × Stunden × 0,0036</p><table><tr><td>Wachstum: 450 × 18 h</td><td>≈ 29 mol</td></tr><tr><td>Blüte: 750 × 12 h</td><td>≈ 32 mol</td></tr></table><p style="margin-top:24px">Deshalb reicht in der Blüte mehr Leistung pro Stunde: Es gibt 6 Stunden weniger Licht.</p>`],
    [{}, `<div class="dach">3 Tipps</div><ul class="liste check"><li>Am Rand kommt oft nur die Hälfte an. Mitte und Ecken getrennt betrachten</li><li>Zu nah = helle, gelbe Spitzen oben</li><li>Mit dem Dimmer langsam steigern statt sofort 100 %</li></ul>`],
    schluss("Für deine Lampe", "Licht-Rechner", "PPFD und DLI für deine Lampe und deine Zeltgröße, mit passendem Abstand.", "Mit wie viel Prozent läuft deine Lampe? 👇"),
  ]],
  "22-zu-viel-giessen": ["giessen", [
    [{ art: "t" }, `<div class="dach">Gießen</div><div class="big">5</div><h1>Zeichen, dass du zu viel gießt</h1><p>Fehler Nummer 1 bei Anfängern.</p>`],
    [{}, `<div class="dach">Erkennst du was?</div><ul class="liste zahl"><li>Blätter hängen <b>prall</b> nach unten (bei Durst hängen sie schlaff)</li><li>Erde ist nach 3 Tagen noch nass</li><li>Kleine schwarze Fliegen: <b>Trauermücken</b></li><li>Untere Blätter werden gelb, Wachstum stockt</li><li>Erde riecht muffig</li></ul>`],
    [{}, punkt("✓", "Die Lösung", "Weniger oft gießen, dafür richtig: so viel, bis unten etwas herausläuft. Dann warten, bis der Topf deutlich leichter ist.", "Stoff- oder Airpots trocknen schneller ab und verzeihen Fehler eher.")],
    schluss("Wie viel pro Topf?", "Gieß-Rechner", "Wassermenge passend zu Topfgröße, Medium und Phase.", "Wie oft gießt du gerade? 👇"),
  ]],
  "23-wochencheck": ["wissen", [
    [{ art: "t" }, `<div class="dach">Zum Speichern 📌</div><div class="big">5 Min.</div><h1>Der Sonntags-Check fürs Zelt</h1><p>6 Dinge, die du einmal pro Woche prüfst.</p>`],
    [{}, `<div class="dach">Checkliste</div><ul class="liste check"><li>Min/Max am Hygrometer ablesen (Tag <b>und</b> Nacht)</li><li>pH und EC vom Gießwasser messen</li><li>Blattunterseiten auf Schädlinge prüfen</li><li>Abstand Lampe zu Pflanzenspitzen</li><li>Abluft und Filter: läuft alles, riecht es draußen?</li><li>Ein Foto machen, gleicher Winkel wie letzte Woche</li></ul>`],
    [{}, punkt("💡", "Warum das Foto?", "Im Vergleich Woche für Woche siehst du Probleme, die dir täglich nicht auffallen: Vergilben, Streckung, Verfärbungen.", "Werte und Fotos im Grow-Tagebuch eintragen. Dann siehst du den Verlauf als Kurve.")],
    schluss("Alles an einem Ort", "Grow-Tagebuch", "Werte, Fotos, eigene Zielwerte pro Sorte und der Vergleich mit deinem letzten Grow. Bleibt nur auf deinem Handy.", "Was prüfst du jede Woche? 👇"),
  ]],
  "24-stecklinge": ["wissen", [
    [{ art: "t" }, `<div class="dach">Mutterpflanze</div><div class="big">5</div><h1>Schritte zum eigenen Steckling</h1><p>Deine beste Pflanze einfach weiterführen.</p>`],
    [{}, `<div class="dach">So geht's</div><ul class="liste zahl"><li>Trieb mit 2–3 Blattknoten, ca. <b>10–15 cm</b>, schräg abschneiden</li><li>Untere Blätter entfernen, große Blätter halbieren</li><li>Schnittstelle in Bewurzelungsgel tauchen</li><li>In feuchten Steinwollwürfel oder Erde stecken</li><li>Unter eine Haube: <b>80–90 % Luftfeuchte</b>, 22–25 °C, wenig Licht</li></ul>`],
    [{}, punkt("⏱", "Geduld", "Nach etwa 10–14 Tagen kommen die ersten Wurzeln. Haube dann Stück für Stück öffnen, damit sich die Pflanze an trockenere Luft gewöhnt.", "Nicht mehr als 1–2 Mal am Tag lüften und nicht düngen, bis Wurzeln da sind.")],
    [{}, `<div class="dach">Neu im Grow-Tagebuch</div><h2>Mutterpflanzen & Stammbaum</h2><p>Mutterpflanze anlegen, jeden Schnitt eintragen und mit einem Tipp einen neuen Grow aus dem Steckling starten. Eigene Kreuzungen siehst du als Stammbaum über mehrere Generationen.</p><div class="tipp">Mutterpflanzen zählen mit: Im privaten Anbau sind höchstens 3 Pflanzen pro Person erlaubt.</div>`],
    schluss("Probier's aus", "Grow-Tagebuch", "Kostenlos, ohne Konto, alle Daten bleiben auf deinem Handy.", "Hast du schon mal Stecklinge geschnitten? 👇"),
  ]],
};

Object.assign(BEITRAEGE, require("./insta-wissen-2.js")({ punkt, schluss }));

// Animierte Seite (Vorlage 2.0, nur mit --video): Inhalte bauen sich nacheinander auf, Balken wachsen, 6 s.
// Ergebnis NN.mp4 neben NN.jpg; insta-posten.py postet dann das Video (Seite 1 bleibt immer ein Bild).
function animiereSeite(t) {
  const clamp = x => Math.max(0, Math.min(1, x)), eo = x => 1 - Math.pow(1 - clamp(x), 3), eb = x => { x = clamp(x); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };
  if (!window._teile) {
    const alle = [...document.querySelectorAll(".inhalt .dach, .inhalt .big, .inhalt h1, .inhalt .nr, .inhalt h2, .inhalt > p, .inhalt li, .inhalt .stufe, .inhalt tr, .inhalt .tipp, .inhalt .url, .inhalt .aktion, .inhalt .frage, .inhalt .leg, .inhalt > svg")];
    window._teile = alle.filter(e => !alle.some(a => a !== e && a.contains(e)));
    window._spuren = [...document.querySelectorAll(".spur i")].map(e => [e, parseFloat(e.style.width)]);
  }
  window._teile.forEach((e, i) => { const p = clamp((t - 0.25 - i * 0.17) / 0.5); e.style.opacity = p > 0 ? Math.min(1, p * 2) : 0; e.style.transform = `translateY(${(1 - eo(p)) * 60}px) scale(${0.94 + 0.06 * eb(p)})`; });
  const ende = 0.25 + window._teile.length * 0.17;
  window._spuren.forEach(([e, w], i) => { e.style.width = (w * eo((t - ende * 0.6 - i * 0.15) / 0.8)) + "%"; });
  const deko = document.querySelector(".deko"); if (deko) deko.style.transform = `translateY(${Math.sin(t * 1.3) * 12}px) rotate(${Math.sin(t * 0.9) * 4}deg)`;
  const rand = document.querySelector(".rand"); if (rand) rand.style.opacity = 0.5 + 0.45 * (Math.sin(t * 4) + 1) / 2;
  document.querySelectorAll(".wisch span").forEach(x => x.style.transform = `translateX(${(t * 20) % 10}px)`);
}
async function videoSeite(p, ziel) {
  const { execFileSync } = require("child_process");
  const fr = fs.mkdtempSync(path.join(os.tmpdir(), "insta-v-"));
  const FPS = 30, DAUER = 6;
  for (let k = 0; k < FPS * DAUER; k++) {
    await p.evaluate(animiereSeite, k / FPS);
    await p.screenshot({ path: `${fr}/${String(k).padStart(4, "0")}.jpg`, type: "jpeg", quality: 92 });
  }
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", `${fr}/%04d.jpg`, "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19", "-r", String(FPS), "-c:a", "aac", "-b:a", "64k", "-shortest", "-movflags", "+faststart", ziel]);
  fs.rmSync(fr, { recursive: true, force: true });
}

(async () => {
  const args = process.argv.slice(2), VIDEO = args.includes("--video");
  const wahl = args.filter(a => !a.startsWith("--"));
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [ordner, [t, folien]] of Object.entries(BEITRAEGE)) {
    if (wahl.length && !wahl.includes(ordner)) continue;
    const dir = `${OUT}/${ordner}`; fs.mkdirSync(dir, { recursive: true });
    let videos = 0;
    for (let i = 0; i < folien.length; i++) {
      fs.writeFileSync(TMP + "/f.html", folie(t, folien[i][1], { ...folien[i][0], nr: i + 1, gesamt: folien.length }));
      await p.goto("file://" + TMP + "/f.html", { waitUntil: "load" });
      await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
      // Titelbild: zu breite Wörter (Profilraster schneidet ab) durch kleinere Schrift einpassen
      await p.evaluate(() => {
        for (const el of document.querySelectorAll(".s.t h1, .s.t .big")) {
          el.style.overflowWrap = "normal"; el.style.wordBreak = "keep-all"; el.style.hyphens = "manual";
          let fs = parseFloat(getComputedStyle(el).fontSize), n = 0;
          const breit = () => { const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect(), e = el.getBoundingClientRect(); return el.scrollWidth > el.clientWidth + 1 || b.left < e.left - 1 || b.right > e.right + 1; };
          while (breit() && n++ < 40) { fs *= 0.95; el.style.fontSize = fs + "px"; }
        }
      });
      const ueber = await p.evaluate(() => { const i = document.querySelector(".inhalt"); return i.scrollHeight > i.clientHeight + 2; });
      if (ueber) console.log("  ⚠ zu viel Inhalt:", ordner, i + 1);
      const nn = String(i + 1).padStart(2, "0");
      await p.screenshot({ path: `${dir}/${nn}.jpg`, type: "jpeg", quality: 90 });
      // Mit --video: höchstens 2 Seiten mit Diagramm/Liste als Video (nicht Titel- und Schlussseite)
      const diagramm = i > 0 && i < folien.length - 1 && await p.evaluate(() => !!document.querySelector(".inhalt .stufen, .inhalt table, .inhalt .liste, .inhalt .nr"));
      if (VIDEO && (diagramm && videos < 2 || folien[i][0].video)) { await videoSeite(p, `${dir}/${nn}.mp4`); videos++; }
      else if (fs.existsSync(`${dir}/${nn}.mp4`)) fs.unlinkSync(`${dir}/${nn}.mp4`);
    }
    for (const f of fs.readdirSync(dir)) if (/^\d\d\.(jpg|mp4)$/.test(f) && +f.slice(0, 2) > folien.length) fs.unlinkSync(`${dir}/${f}`);
    console.log(ordner, folien.length, "Folien");
  }
  await br.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();
