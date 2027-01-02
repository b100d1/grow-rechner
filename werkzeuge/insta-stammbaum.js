// Instagram-Serie „Woher kommt eigentlich …?“ (Karussells 1080×1350) aus dem Sorten-Lexikon
// Aufruf: node werkzeuge/insta-stammbaum.js [--video] [sorte-id …]   (ohne Angabe: alle in SERIE)
// --video: Stammbaum-Seite und eine weitere Seite zusätzlich als animiertes NN.mp4 (6 s). insta-posten.py postet es mit.
const { chromium } = require("playwright");
const fs = require("fs"), os = require("os"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const OUT = ROOT + "/instagram";
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "insta-sb-"));

// Daten aus sorten-daten.js
const window = {}; eval(fs.readFileSync(ROOT + "/sorten-daten.js", "utf8"));
const S = window.SORTEN;
const STAMMBAUM_JS = fs.readFileSync(ROOT + "/stammbaum.js", "utf8");

// Reihenfolge der Serie: [ordner, id, teil]
const SERIE = [["13-genetik-gelato", "gelato"], ["14-genetik-wedding-cake", "wedding-cake"], ["15-genetik-og-kush", "og-kush"], ["26-genetik-skunk-1", "skunk-1"], ["27-genetik-northern-lights", "northern-lights"], ["28-genetik-white-widow", "white-widow"], ["29-genetik-blue-dream", "blue-dream"], ["30-genetik-amnesia-haze", "amnesia-haze"]];

const LILA = "#5b3f73", CREME = "#f4efe4", TEXT = "#1e2620", GRUEN = "#2f5e3b";
const FARBE = { L: "#9a7b45", S: "#3f8a5f", P: "#c49a1c", Z: "#8d9b92" };
const ART = { L: "Landrasse", S: "Sorte", P: "Pheno / Schnitt", Z: "Zwischenkreuzung" };
const STAND = { g: "weithin gesichert", z: "laut Züchter", u: "umstritten" };
const LOGO = `<svg viewBox="0 0 32 32" width="46" height="46"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const name = id => S[id][0];
const kurzname = id => name(id).replace(/\s*\([^)]*\)$/, "");

const CSS = `
@font-face{font-family:F;src:url(file://${ROOT}/fonts/fraunces-latin-wght-normal.woff2);font-weight:300 900}
@font-face{font-family:S;src:url(file://${ROOT}/fonts/source-sans-3-latin-400-normal.woff2);font-weight:400}
@font-face{font-family:S;src:url(file://${ROOT}/fonts/source-sans-3-latin-600-normal.woff2);font-weight:600}
@font-face{font-family:S;src:url(file://${ROOT}/fonts/source-sans-3-latin-700-normal.woff2);font-weight:700}
:root{--card:#fffdf8;--text:${TEXT};--muted:#5d6559;--border:#e0d6c2;--accent:${GRUEN};--bg:${CREME}}
*{box-sizing:border-box}body{margin:0}
.s{width:1080px;height:1350px;padding:90px 88px 80px;display:flex;flex-direction:column;font-family:S;background:${CREME};color:${TEXT};position:relative;overflow:hidden}
.s.lila{background:${LILA};color:${CREME};padding-left:180px;padding-right:180px}/* Titelbild: sicherer Rand fürs Profilraster */
.kopf{display:flex;justify-content:space-between;align-items:center;font-family:F;font-weight:700;font-size:34px;color:${GRUEN}}
.lila .kopf{color:${CREME}}
.kopf .n{font-family:S;font-weight:600;font-size:26px;color:#8a8f80}.lila .kopf .n{color:rgba(244,239,228,.7)}
.marke{display:flex;align-items:center;gap:14px}
.inhalt{flex:1;display:flex;flex-direction:column;justify-content:center;min-height:0}
.dach{font-weight:700;font-size:30px;letter-spacing:.08em;text-transform:uppercase;color:#8e5fb0;margin-bottom:24px}
.lila .dach{color:#d9c3ea}
h1{font-family:F;font-weight:650;font-size:112px;line-height:1.0;margin:0 0 36px;letter-spacing:-.015em}
h1 em{font-style:normal;color:#e9cf7a}
h2{font-family:F;font-weight:620;font-size:66px;line-height:1.08;margin:0 0 26px;letter-spacing:-.01em}
p{font-size:42px;line-height:1.4;margin:0 0 22px;color:#3a423a}.lila p{color:rgba(244,239,228,.9)}
.fuss{display:flex;justify-content:space-between;align-items:center;font-size:28px;font-weight:600;color:#5d6559;border-top:2px solid #e0d6c2;padding-top:26px}
.lila .fuss{color:rgba(244,239,228,.8);border-color:rgba(244,239,228,.25)}
.wisch{color:#8e5fb0}.lila .wisch{color:#d9c3ea}
/* Stammbaum-Folie */
.ped{position:relative;display:flex;flex-direction:column;gap:96px;margin-top:24px}
.reihe{display:flex;justify-content:space-around;gap:22px}
.gruppe{display:flex;gap:18px;justify-content:center;flex:1}
.karte{position:relative;background:#fffdf8;border:3px solid var(--f);border-radius:22px;padding:20px 22px 18px 34px;min-width:0;flex:1;max-width:470px;box-shadow:0 6px 0 rgba(0,0,0,.04)}
.karte:before{content:"";position:absolute;left:12px;top:16px;bottom:16px;width:7px;border-radius:4px;background:var(--f)}
.karte b{display:block;font-family:F;font-weight:650;font-size:40px;line-height:1.08;color:${TEXT}}
.karte small{display:block;font-size:25px;color:#6a7267;margin-top:6px}
.klein .karte{padding:18px 14px 16px 30px}.klein .karte:before{left:10px;width:6px}.klein .karte b{font-size:32px;overflow-wrap:normal;hyphens:auto}.klein .karte small{font-size:22px}
.wurzel .karte{background:${GRUEN};border-color:${GRUEN};max-width:560px;flex:none;min-width:520px;text-align:center;padding:26px 30px}
.wurzel .karte:before{display:none}.wurzel .karte b{color:${CREME};font-size:54px}.wurzel .karte small{color:rgba(244,239,228,.85);font-size:28px}
.rolle{position:absolute;top:-24px;left:50%;transform:translateX(-50%);width:48px;height:48px;border-radius:50%;color:#fff;font-weight:700;font-size:28px;display:grid;place-items:center;z-index:3}
.leer{border-style:dashed;opacity:.65}
svg.linien{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.liste{margin:0;padding:0;list-style:none}
.liste li{display:flex;gap:26px;align-items:center;padding:24px 0;border-bottom:2px solid #e0d6c2}
.liste li i{flex:none;width:28px;height:28px;border-radius:7px;background:var(--f)}
.liste li b{font-family:F;font-weight:650;font-size:44px;display:block;line-height:1.1}
.liste li span{font-size:30px;color:#5d6559}
table{border-collapse:collapse;width:100%;font-size:38px}
td{padding:22px 6px;border-bottom:2px solid #e0d6c2;vertical-align:top}td:first-child{color:#5d6559;width:38%}td:last-child{font-weight:700;color:${TEXT}}
.hinweis{font-size:32px;line-height:1.4;color:#3a423a;background:#efe6f5;border-radius:18px;padding:26px 30px;margin-top:34px}
.baumbild{position:relative;height:640px;overflow:hidden;background:#efe8da;border-radius:22px;margin:6px 0 30px;-webkit-mask-image:linear-gradient(90deg,#000 70%,transparent);mask-image:linear-gradient(90deg,#000 70%,transparent)}.baumbild svg{position:absolute;left:0}

.knopf{display:inline-block;background:${LILA};color:#fff;font-weight:700;font-size:38px;padding:22px 36px;border-radius:14px}
.chips{display:flex;flex-wrap:wrap;gap:18px;margin-top:8px}
.chips span{font-family:F;font-weight:650;font-size:40px;padding:16px 28px;border-radius:999px;background:#fffdf8;border:3px solid #3f8a5f}
/* ---- Vorlage 2.0 (ab 01/2027): dunkler Grow-Room-Look wie die Seite und die Wissens-Karussells ---- */
.s{background:radial-gradient(70% 45% at 12% -6%,rgba(201,160,220,.16),transparent 70%),radial-gradient(60% 40% at 100% 0%,rgba(155,225,93,.08),transparent 70%),#0b120d;color:#e9f2ea}
.s:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 2px 2px,rgba(159,181,165,.13) 2px,transparent 0) 0 0/36px 36px;pointer-events:none}
.s>*{position:relative;z-index:1}
.s.lila{background:radial-gradient(85% 55% at 50% 32%,rgba(91,63,115,.95),transparent 75%),radial-gradient(60% 40% at 90% 100%,rgba(155,225,93,.12),transparent 70%),linear-gradient(180deg,#2a1f35,#0b120d 80%)}
.kopf,.lila .kopf{color:#e9f2ea}.marke svg{color:#9be15d}
.dach,.lila .dach{align-self:flex-start;color:#c9a0dc;padding:10px 22px;border:2px solid rgba(201,160,220,.45);border-radius:999px;background:rgba(201,160,220,.09);font-size:28px;letter-spacing:.1em}
h1 em{background:linear-gradient(90deg,#c9a0dc,#f3e6ff 55%,#9be15d);-webkit-background-clip:text;background-clip:text;color:transparent}
p{color:#9fb5a5}.lila p{color:rgba(233,242,234,.88)}
.fuss,.lila .fuss{color:#9fb5a5;border-color:#22342a;font-weight:700}
.wisch,.lila .wisch{color:#e9f2ea;background:#18261c;border:2px solid #22342a;border-radius:999px;padding:10px 26px}
.karte{background:linear-gradient(160deg,#18261c,#131d16);box-shadow:0 0 24px color-mix(in srgb,var(--f) 25%,transparent)}
.karte b{color:#e9f2ea}.karte small{color:#9fb5a5}
.wurzel .karte{background:linear-gradient(160deg,#2f5e3b,#1f4a2b);border-color:#9be15d;box-shadow:0 0 50px rgba(155,225,93,.3)}
svg.linien path{stroke:#4f6e57}
.liste li{border-color:#22342a}.liste li span{color:#9fb5a5}.liste li i{box-shadow:0 0 14px var(--f)}
td{border-color:#22342a}td:first-child{color:#9fb5a5}td:last-child{color:#e9f2ea}
.hinweis{color:#e9f2ea;background:linear-gradient(160deg,#18261c,#131d16);border:2px solid rgba(201,160,220,.4);border-left:10px solid #c9a0dc}
.chips span{background:#131d16;color:#e9f2ea;border-color:#3f8a5f}
.rand{position:absolute;right:0;top:50%;width:16px;height:220px;margin-top:-110px;border-radius:16px 0 0 16px;background:linear-gradient(180deg,#c9a0dc,#9be15d);box-shadow:0 0 40px #c9a0dc;opacity:.85;z-index:2}
.punkte{display:flex;gap:10px;align-items:center}.punkte i{width:14px;height:14px;border-radius:50%;background:rgba(233,242,234,.2)}.punkte i.an{width:42px;border-radius:8px;background:#c9a0dc}
.baumbild{height:560px}
`;

function folie(inhalt, { lila = false, nr, gesamt, extra = "" } = {}) {
  return `<!doctype html><html lang="de"><meta charset="utf-8"><style>${CSS}</style><div class="s${lila ? " lila" : ""}">
<div class="kopf"><div class="marke">${LOGO}Grow-Rechner</div><span class="punkte">${[...Array(gesamt)].map((_, i) => `<i${i + 1 === nr ? ' class="an"' : ""}></i>`).join("")}</span></div>
<div class="inhalt">${inhalt}</div>
<div class="fuss"><span>grow-rechner.com</span>${nr < gesamt ? `<span class="wisch">${nr === 1 ? "Wischen" : "Weiter"} →</span>` : '<span style="color:#9be15d">Speichern · Teilen</span>'}</div>${nr < gesamt ? '<div class="rand"></div>' : ""}</div>${extra}</html>`;
}

const eltern = id => { const [, , m, v] = S[id]; if (m && m === v) return [[m, "♀×♂"]]; return m && v ? [[m, "♀"], [v, "♂"]] : m ? [[m, ""]] : v ? [[v, ""]] : []; };
const ROLLE_F = { "♀": "#cf5f93", "♂": "#3f7fc4", "♀×♂": "#9457b0" };
const karte = (id, rolle, ref) => {
  if (!id) return `<div class="karte leer" style="--f:#bbb"${ref ? ` data-ref="${ref}"` : ""}>${rolle ? `<span class="rolle" style="background:${ROLLE_F[rolle]}">${rolle}</span>` : ""}<b>unbekannt</b><small>Eltern nicht bekannt</small></div>`;
  const [n, k, , , , z] = S[id];
  return `<div class="karte" style="--f:${FARBE[k]}"${ref ? ` data-ref="${ref}"` : ""}>${rolle ? `<span class="rolle" style="background:${ROLLE_F[rolle] || "#8d9b92"}">${rolle}</span>` : ""}<b>${esc(ref === "w" ? n : kurzname(id))}</b><small>${ART[k]}${z && k !== "Z" ? " · " + esc(z.split(",")[0].split(" / ")[0].split(" (")[0]) : ""}</small></div>`;
};

// Folie mit 3 Generationen (Großeltern oben, Pflanze unten), Linien per Skript
function pedigree(id) {
  const el = eltern(id);
  const oben = el.map(([e], i) => {
    const ge = eltern(e);
    return `<div class="gruppe">${ge.length ? ge.map(([g, r], j) => karte(g, r, `g${i}${j}`)).join("") : `<div class="karte leer" style="--f:#bbb" data-ref="g${i}0"><b>${S[e][1] === "L" ? "Landrasse" : "unbekannt"}</b><small>${S[e][1] === "L" ? "Ursprung der Linie" : "Herkunft nicht belegt"}</small></div>`}</div>`;
  }).join("");
  const mitte = el.map(([e, r], i) => `<div class="gruppe">${karte(e, r, `e${i}`)}</div>`).join("");
  return `<div class="ped"><svg class="linien"></svg>
    <div class="reihe klein">${oben}</div>
    <div class="reihe">${mitte}</div>
    <div class="reihe wurzel"><div class="gruppe">${karte(id, "", "w")}</div></div></div>
  <script>
    const p = document.querySelector(".ped"), sv = p.querySelector("svg"), pr = p.getBoundingClientRect();
    const r = k => { const e = p.querySelector('[data-ref="' + k + '"]'); return e && e.getBoundingClientRect(); };
    const linie = (a, b) => { if (!a || !b) return ""; const x1 = a.left + a.width / 2 - pr.left, y1 = a.bottom - pr.top, x2 = b.left + b.width / 2 - pr.left, y2 = b.top - pr.top - 24, m = (y1 + y2) / 2;
      return '<path d="M' + x1 + ' ' + y1 + 'C' + x1 + ' ' + m + ' ' + x2 + ' ' + m + ' ' + x2 + ' ' + y2 + '" fill="none" stroke="#b9ad97" stroke-width="5" stroke-linecap="round"/>'; };
    let h = "";
    for (let i = 0; i < 2; i++) { for (let j = 0; j < 2; j++) h += linie(r("g" + i + j), r("e" + i)); h += linie(r("e" + i), r("w")); }
    sv.innerHTML = h;
  </script>`;
}

function vorfahren(id, out = new Set()) { for (const [e] of eltern(id)) if (!out.has(e)) { out.add(e); vorfahren(e, out); } return out; }
function nachfahren(id, out = new Set()) { for (const k in S) if ((S[k][2] === id || S[k][3] === id) && !out.has(k)) { out.add(k); nachfahren(k, out); } return out; }

function beitrag(id) {
  const [n, k, m, v, st, z, b] = S[id];
  const v_ = [...vorfahren(id)];
  const wurzeln = v_.filter(x => S[x][1] === "L" || (!S[x][2] && !S[x][3]));
  const tiefe = (function t(x) { const e = eltern(x); return e.length ? 1 + Math.max(...e.map(([y]) => t(y))) : 0; })(id);
  const kinder = Object.keys(S).filter(x => (S[x][2] === id || S[x][3] === id) && S[x][1] !== "Z");
  const alle = [...nachfahren(id)].filter(x => S[x][1] !== "Z");
  const et = m && v ? (m === v ? `${kurzname(m)} × ${kurzname(m)}` : `${kurzname(m)} × ${kurzname(v)}`) : m ? kurzname(m) : "unbekannt";
  const folien = [];
  folien.push([{ lila: true }, `<div class="dach">Genetik-Serie</div><h1>Woher kommt eigentlich <em>${esc(kurzname(id))}</em>?</h1><p>${st === "u" ? "Die Herkunft ist umstritten. Hier ist die Version, die am häufigsten genannt wird, und was alles daraus entstanden ist." : `Ein Stammbaum über ${tiefe + 1} Generationen, bis zurück zu den Landrassen.`}</p>`]);
  folien.push([{}, `<div class="dach">Eltern &amp; Großeltern</div><h2>${esc(et)}</h2>${pedigree(id)}`]);
  folien.push([{}, `<div class="dach">Ganz am Anfang</div><h2>${wurzeln.length === 1 ? "Diese Linie" : `Diese ${wurzeln.length} Linien`} stecken drin</h2><ul class="liste">${wurzeln.map(x => `<li style="--f:${FARBE[S[x][1]]}"><i></i><div><b>${esc(name(x))}</b><span>${S[x][1] === "L" ? "Landrasse · " + esc(S[x][5]) : "Herkunft unbekannt · " + esc(S[x][5])}</span></div></li>`).join("")}</ul>`]);
  if (alle.length >= 2) folien.push([{}, `<div class="dach">Was daraus wurde</div><h2>${alle.length} Sorten im Lexikon haben ${esc(kurzname(id))} im Stammbaum</h2><div class="chips">${(kinder.length >= 3 ? kinder : alle).slice(0, 10).map(x => `<span${S[x][1] === "P" ? ' style="border-color:#c49a1c"' : ""}>${esc(kurzname(x))}</span>`).join("")}${alle.length > (kinder.length >= 3 ? kinder : alle).slice(0, 10).length ? `<span style="border-style:dashed;color:#5d6559">+ ${alle.length - (kinder.length >= 3 ? kinder : alle).slice(0, 10).length} weitere</span>` : ""}</div>`]);
  const notiz = (DE[id] || "");
  folien.push([{}, `<div class="dach">Steckbrief</div><h2>${esc(n)}</h2><table>
    <tr><td>Abstammung</td><td>${esc(et)}</td></tr>
    ${z ? `<tr><td>Herkunft</td><td>${esc(z)}</td></tr>` : ""}
    ${b ? `<tr><td>Blütezeit</td><td>ca. ${b} Wochen</td></tr>` : ""}
    <tr><td>Angabe</td><td>${STAND[st]}</td></tr></table>${notiz ? `<div class="hinweis">${esc(notiz)}</div>` : ""}`]);
  folien.push([{ lila: true, baum: true }, `<div class="dach">Der ganze Stammbaum</div><div class="baumbild" id="bb"></div><p style="font-size:38px;margin:0 0 16px">${v_.length >= 4 ? `Alle ${v_.filter(x => S[x][1] !== "Z").length} Vorfahren` : `Vorfahren${alle.length ? ` und alle ${alle.length} Nachkommen` : ""}`} anschauen, als Bild speichern oder in dein Grow-Tagebuch übernehmen: <b>Sorten-Lexikon, Link in der Bio</b></p><p style="font-size:38px;margin:0">Welche Sorte soll als Nächstes kommen? 👇</p>`]);
  return folien;
}

// kurze Zusätze aus sorten_daten (DE) für den Steckbrief
const DE = {};
{
  const txt = fs.readFileSync(ROOT + "/werkzeuge/sorten_daten.py", "utf8");
  for (const zeile of txt.split(/\n(?=s\()/)) {
    const id = (zeile.match(/^s\("([^"]+)"/) || [])[1]; if (!id) continue;
    const str = [...zeile.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(x => x[1]);
    // Reihenfolge: id, name, k, m?, v?, st?, z, j, b, de, en – de ist der vorletzte lange Text
    const lang = str.filter(x => x.length > 40);
    if (lang.length >= 2) DE[id] = lang[lang.length - 2];
  }
}

// Animierte Seite: der Stammbaum wächst Generation für Generation, Linien zeichnen sich, Listen und Chips poppen auf.
function animiereSeite(t) {
  const clamp = x => Math.max(0, Math.min(1, x)), eo = x => 1 - Math.pow(1 - clamp(x), 3), eb = x => { x = clamp(x); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };
  if (!window._teile) {
    const alle = [...document.querySelectorAll(".inhalt .dach, .inhalt h2, .inhalt > p, .ped .karte, .inhalt li, .chips span, .inhalt tr, .inhalt .hinweis, .baumbild")];
    window._teile = alle.filter(e => !alle.some(a => a !== e && a.contains(e)));
    window._linien = [...document.querySelectorAll("svg.linien path")].map(e => { const l = e.getTotalLength(); e.style.strokeDasharray = l; return [e, l]; });
  }
  window._teile.forEach((e, i) => { const p = clamp((t - 0.25 - i * 0.2) / 0.5); e.style.opacity = p > 0 ? Math.min(1, p * 2) : 0; e.style.transform = `translateY(${(1 - eo(p)) * 50}px) scale(${0.9 + 0.1 * eb(p)})`; });
  const start = 0.25 + window._teile.length * 0.2 * 0.5;
  window._linien.forEach(([e, l], i) => { e.style.strokeDashoffset = l * (1 - eo((t - start - i * 0.12) / 0.6)); });
  const rand = document.querySelector(".rand"); if (rand) rand.style.opacity = 0.5 + 0.45 * (Math.sin(t * 4) + 1) / 2;
}
async function videoSeite(p, ziel) {
  const { execFileSync } = require("child_process");
  const fr = fs.mkdtempSync(path.join(os.tmpdir(), "insta-sbv-"));
  for (let k = 0; k < 180; k++) {
    await p.evaluate(animiereSeite, k / 30);
    await p.screenshot({ path: `${fr}/${String(k).padStart(4, "0")}.jpg`, type: "jpeg", quality: 92 });
  }
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "30", "-i", `${fr}/%04d.jpg`, "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19", "-r", "30", "-c:a", "aac", "-b:a", "64k", "-shortest", "-movflags", "+faststart", ziel]);
  fs.rmSync(fr, { recursive: true, force: true });
}

(async () => {
  const args = process.argv.slice(2), VIDEO = args.includes("--video");
  const wahl = args.filter(a => !a.startsWith("--"));
  const serie = wahl.length ? SERIE.filter(([, id]) => wahl.includes(id)) : SERIE;
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [ordner, id] of serie) {
    const dir = `${OUT}/${ordner}`; fs.mkdirSync(dir, { recursive: true });
    const folien = beitrag(id);
    let videos = 0;
    for (let i = 0; i < folien.length; i++) {
      const [opt, html] = folien[i];
      const extra = opt.baum ? `<script>${"window.SORTEN=" + JSON.stringify(S)};</script><script>${STAMMBAUM_JS}</script><script>
        const sv = Stammbaum.svg(${JSON.stringify(id)}, Stammbaum.lexInfo(null)); const bb = document.getElementById("bb"); bb.innerHTML = sv;
        const e = bb.querySelector("svg"); const w = +e.getAttribute("width"), h = +e.getAttribute("height");
        const f = 1.75; e.setAttribute("width", w * f); e.setAttribute("height", h * f);
        const wr = e.querySelector(".sbv-knoten rect"); const wy = (+wr.getAttribute("y") + 25) * f;
        e.style.top = Math.min(0, Math.max(bb.clientHeight - h * f, bb.clientHeight / 2 - wy)) + "px";
        document.querySelectorAll(".sbv-linie,.sbv-knoten,.sbv-rolle").forEach(x => x.style.animation = "none");</script>` : "";
      fs.writeFileSync(TMP + "/folie.html", folie(html, { ...opt, nr: i + 1, gesamt: folien.length, extra }));
      await p.goto("file://" + TMP + "/folie.html", { waitUntil: "load" });
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(200);
      await p.evaluate(() => { for (const el of document.querySelectorAll(".s.lila h1")) { el.style.overflowWrap = "normal"; el.style.wordBreak = "keep-all"; let fs = parseFloat(getComputedStyle(el).fontSize), n = 0; while (el.scrollWidth > el.clientWidth + 1 && n++ < 40) { fs *= 0.95; el.style.fontSize = fs + "px"; } } });
      const nn = String(i + 1).padStart(2, "0");
      await p.screenshot({ path: `${dir}/${nn}.jpg`, type: "jpeg", quality: 90 });
      // Mit --video: Stammbaum-Seite plus „Was daraus wurde“ (sonst „Ganz am Anfang“) als Video, nie Titel- und Schlussseite
      const mitChips = folien.some(f => f[1].includes('class="chips"'));
      const passt = i > 0 && i < folien.length - 1 && await p.evaluate(mc => !!document.querySelector(".ped, .chips") || (!mc && !!document.querySelector(".inhalt .liste")), mitChips);
      if (VIDEO && passt && videos < 2) { await videoSeite(p, `${dir}/${nn}.mp4`); videos++; }
      else if (fs.existsSync(`${dir}/${nn}.mp4`)) fs.unlinkSync(`${dir}/${nn}.mp4`);
    }
    // alte, überzählige Folien entfernen
    for (const f of fs.readdirSync(dir)) if (/^\d\d\.(jpg|mp4)$/.test(f) && +f.slice(0, 2) > folien.length) fs.unlinkSync(`${dir}/${f}`);
    console.log(ordner, folien.length, "Folien");
  }
  await br.close();
  fs.rmSync(TMP, { recursive: true, force: true });
})();
