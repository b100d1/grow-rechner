// Teil der Battle-Demo (battle-demo/): neu bauen mit
//   node werkzeuge/battle_demo/varianten.js && node werkzeuge/battle_demo/gen-demo.js
// (lokaler Server auf Port 8765 muss laufen). Arbeitsordner: /tmp/battle-demo-bau
// Erzeugt die Demo-Daten (battle-demo/) mit einem echten Durchlauf durch Tagebuch und Server-Code
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const S = "/tmp/battle-demo-bau";
const ZIEL = "/home/user/grow-rechner/battle-demo";
const BILD = n => `${S}/demo-bilder/${n}.jpg`;
const BASE = "http://localhost:8765/";
const SIEGEL = "https://grow-rechner-siegel.grow-rechner-ki.workers.dev";
const fehler = [];
const b64u = buf => Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const KVD = new Map();
const KV = { async get(k, typ) { const v = KVD.get(k); if (v == null) return null; if (typ === "arrayBuffer") return v instanceof Uint8Array ? v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength) : new TextEncoder().encode(v).buffer; return typeof v === "string" ? v : new TextDecoder().decode(v); },
  async put(k, v) { KVD.set(k, typeof v === "string" ? v : new Uint8Array(v)); }, async delete(k) { KVD.delete(k); },
  async list({ prefix }) { return { keys: [...KVD.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }; } };
const TC = { "03": "demo-teilnehmer-drei", "07": "demo-teilnehmer-sieben", "11": "demo-teilnehmer-elf" };
const JC = { J1: "demo-jury-eins", J2: "demo-jury-zwei", J3: "demo-jury-drei" };
let WORKER, ENV, PUB, jetzt = Date.now();
const sha = async t => Buffer.from(await crypto.subtle.digest("SHA-256", typeof t === "string" ? new TextEncoder().encode(t) : t)).toString("hex");
function kanon(x) { if (x === undefined) return "null"; if (x === null || typeof x !== "object") return JSON.stringify(x); if (Array.isArray(x)) return "[" + x.map(kanon).join(",") + "]"; return "{" + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ":" + kanon(x[k])).join(",") + "}"; }
async function workerRufen(pfad, daten) { const echt = Date.now; Date.now = () => jetzt; try { const r = await WORKER.fetch(new Request(SIEGEL + pfad, { method: "POST", headers: { "content-type": "application/json", origin: "http://localhost:8765" }, body: JSON.stringify(daten) }), ENV); return { status: r.status, d: await r.json() }; } finally { Date.now = echt; } }

async function sitzung(profil, zeit, bild, mobil = true) {
  jetzt = new Date(zeit).getTime();
  const args = ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"];
  if (bild) { fs.copyFileSync(BILD(bild), `${S}/kamera.mjpeg`); args.push(`--use-file-for-fake-video-capture=${S}/kamera.mjpeg`); }
  const ctx = await chromium.launchPersistentContext(`${S}/profile/${profil}`, { args, viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, acceptDownloads: true });
  await ctx.addInitScript(k => { window.GR_SIEGEL_SCHLUESSEL = k; }, PUB);
  await ctx.route(/cloudflareinsights/, r => r.abort());
  await ctx.route(SIEGEL + "/**", async route => {
    const rq = route.request(), echt = Date.now; Date.now = () => jetzt;
    try { const a = await WORKER.fetch(new Request(rq.url(), { method: rq.method(), headers: { "content-type": "application/json", origin: "http://localhost:8765" }, body: rq.method() === "POST" ? rq.postData() : undefined }), ENV); route.fulfill({ status: a.status, headers: Object.fromEntries(a.headers), body: await a.text() }); }
    finally { Date.now = echt; }
  });
  const page = ctx.pages()[0] || await ctx.newPage();
  page.on("pageerror", e => fehler.push(`${profil} ${zeit}: ${e.message}`));
  page.on("dialog", d => d.accept());
  await page.clock.install({ time: jetzt }); await page.clock.setFixedTime(jetzt);
  await page.goto(BASE + "tagebuch.html"); await page.waitForTimeout(400);
  return { ctx, page };
}
const warten = (page, fn, arg) => page.waitForFunction(fn, arg, { polling: 100, timeout: 20000 });

async function anlegen(nr, insta) {
  const { ctx, page } = await sitzung(nr, "2026-10-10T10:00:00");
  await page.goto("about:blank"); await page.goto(BASE + "tagebuch.html#battle=" + encodeURIComponent(TC[nr])); await page.waitForSelector("#reiter-battle");
  await page.click("#ersterGrow").catch(() => page.click("#growNeu"));
  await page.evaluate(n => { TAGEBUCH.grow().name = "Battle Nr. " + n; TAGEBUCH.grow().genetik = ""; TAGEBUCH.speichern(); TAGEBUCH.alles(); }, nr);
  await page.click("#reiter-battle");
  await page.fill("#btName", "Living Soil Battle 2027"); await page.fill("#btStart", "2026-10-12"); await page.fill("#btWochen", "4"); await page.fill("#btTopf", { "03": "40", "07": "35", "11": "30" }[nr]);
  await page.fill("#btBluete", "2026-10-01"); if (insta) await page.fill("#btInsta", insta);
  await page.check("#btOk18"); await page.check("#btOkRegeln"); await page.click("#btAn"); await page.waitForSelector(".bt-status");
  await ctx.close();
}
async function foto(nr, zeit, art, bild, quelle = "kamera") {
  const { ctx, page } = await sitzung(nr, zeit, quelle === "kamera" ? bild : null);
  await page.waitForSelector(`[data-bt-kamera="${art}"]`);
  if (quelle === "kamera") {
    await page.click(`[data-bt-kamera="${art}"]`); await page.waitForSelector(".bt-kamera video");
    await warten(page, () => document.querySelector(".bt-kamera video").videoWidth > 0);
    await page.waitForTimeout(400);
    await page.click(".bt-kausloeser"); await page.waitForSelector(".bt-kja:not([hidden])"); await page.click(".bt-kja");
  } else {
    const t = new Date(zeit).getTime() / 1000 - 3600; fs.utimesSync(BILD(bild), t, t);
    await page.setInputFiles(`[data-bt-datei="${art}"]`, BILD(bild));
  }
  await warten(page, a => document.querySelector(`[data-bt-kamera="${a}"]`).closest(".bt-auf").classList.contains("bt-auf-ok"), art);
  await page.waitForTimeout(2600);   // automatisches Senden
  await ctx.close();
}
async function tag(nr, zeit, { notiz, wasser, temp, rf, nurWasser, td, code }) {
  const { ctx, page } = await sitzung(nr, zeit);
  if (code) {
    await page.click("#btPaket"); await page.waitForSelector("#btCodeWeg"); await page.check("#btPOk");
  }
  if (notiz) {
    await page.click("#reiter-heute");
    if (wasser) await page.fill("#eWasser", String(wasser)); if (temp) await page.fill("#eTemp", String(temp)); if (rf) await page.fill("#eRf", String(rf));
    await page.fill("#eNotiz", notiz); await page.click("#eSpeichern"); await page.waitForTimeout(400);
    await page.click("#reiter-battle");
  }
  if (nurWasser) { await page.waitForSelector("#btWasser"); if (await page.getAttribute("#btWasser", "aria-pressed") !== "true") await page.click("#btWasser"); await page.waitForTimeout(200); }
  if (td) { await page.click("#btTdAuf"); await page.fill("#btTdInhalt", td[0]); await page.fill("#btTdMenge", td[1]); await page.click("#btTdSpeichern"); await page.waitForTimeout(500); }
  await page.waitForTimeout(2600);
  const z = await page.textContent(".bt-zeile").catch(() => "");
  console.log(nr, zeit, (z || "").trim());
  await ctx.close();
}
async function schnappschuss(nr) {
  const { ctx, page } = await sitzung(nr, "2026-11-04T19:00:00");
  const d = await page.evaluate(async () => {
    const D = TAGEBUCH.daten(), g = TAGEBUCH.grow();
    const fotos = [];
    for (const e of D.eintraege) if (e.grow === g.id && e.foto && e.battle) { const bl = await TAGEBUCH.fotoLaden(e.foto); const u = new Uint8Array(await bl.arrayBuffer()); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); fotos.push({ key: e.foto, h: e.battle.h, b64: btoa(s) }); }
    return { D: { ...D, grows: [g], eintraege: D.eintraege.filter(e => e.grow === g.id) }, aktiv: g.id, fotos };
  });
  
  await ctx.close();
  return d;
}

(async () => {
  fs.rmSync(`${S}/profile`, { recursive: true, force: true });
  const key = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const j = await crypto.subtle.exportKey("jwk", key.publicKey); PUB = { kty: j.kty, crv: j.crv, x: j.x, y: j.y };
  fs.mkdirSync(S, { recursive: true }); fs.copyFileSync(path.join(__dirname, "../../siegel-worker/src/index.js"), `${S}/worker.mjs`);
  WORKER = (await import(`${S}/worker.mjs`)).default;
  const hj = async t => sha("grow-rechner-jury-v1|" + t), ht = async t => sha("grow-rechner-teilnehmer-v1|" + t);
  ENV = { SIEGEL_PRIVAT: JSON.stringify(await crypto.subtle.exportKey("jwk", key.privateKey)), BATTLE: KV,
    JURY: JSON.stringify({ J1: await hj(JC.J1), J2: await hj(JC.J2), J3: await hj(JC.J3) }),
    TEILNEHMER: JSON.stringify({ [await ht(TC["03"])]: "03", [await ht(TC["07"])]: "07", [await ht(TC["11"])]: "11" }) };

  await anlegen("03", "@demo.gruenling"); await anlegen("07", "@demo.wurzelwerk"); await anlegen("11", null);
  const W = ["2026-10-12", "2026-10-19", "2026-10-26", "2026-11-02"];
  const notizen = ["Gegossen, Erde schön feucht. Pflanze kräftig, Blüten setzen gut an.", "Etwa 2 Liter Wasser. Untere Blätter leicht hell, sonst alles gesund.", "Blüten werden dichter, Geruch kommt. Luftfeuchte etwas runter.", "Harz glitzert, erste Härchen werden braun. Nur noch Wasser."];
  for (const nr of ["03", "07", "11"]) await tag(nr, W[0] + "T09:00:00", { code: true });
  const t = ["t0", "t1", "t2"], N = { "03": 0, "07": 1, "11": 2 };
  for (let w = 1; w <= 4; w++) {
    const d = W[w - 1];
    for (const nr of ["03", "07", "11"]) {
      if (nr === "07" && w === 2) continue;                      // Nr. 07 lässt Woche 2 aus
      if (nr === "07" && w === 4) continue;                      // Woche 4 von Nr. 07 kommt nach dem Schnappschuss
      const b = `${t[N[nr]]}-w${w}`;
      await foto(nr, d + "T18:00:00", "pflanze", b + "-pflanze");
      if (!(nr === "11" && w === 3)) await foto(nr, d + "T18:05:00", "blatt", b + "-blatt", nr === "11" && w === 2 ? "datei" : "kamera");
      await foto(nr, d + "T18:10:00", "bluete", b + "-bluete");
      await tag(nr, d + "T18:20:00", { notiz: notizen[w - 1], wasser: [1.5, 2, 2, 1.5][w - 1], temp: [24.5, 25, 24, 23.5][w - 1], rf: [55, 52, 48, 45][w - 1], nurWasser: true, td: nr === "03" && w === 2 ? ["Wurmhumus", "2 Liter"] : nr === "07" && w === 3 ? ["Kompost und Steinmehl", "1,5 Liter"] : null });
    }
  }
  // Nr. 07: Woche 4 angefangen (nur Pflanze), dann Schnappschuss für die Teilnehmer-Demo
  await foto("07", "2026-11-04T18:00:00", "pflanze", "t1-w4-pflanze");
  const snap = await schnappschuss("07");
  await foto("07", "2026-11-06T18:00:00", "blatt", "t1-w4-blatt"); await foto("07", "2026-11-06T18:05:00", "bluete", "t1-w4-bluete");
  await tag("07", "2026-11-06T18:20:00", { notiz: notizen[3], wasser: 1.5, temp: 23.5, rf: 46, nurWasser: true });
  // Nach dem Battle: alles versiegeln und senden. Nr. 11 ändert danach noch einen Eintrag aus Woche 1.
  for (const nr of ["03", "07", "11"]) {
    const { ctx, page } = await sitzung(nr, "2026-11-09T10:00:00");
    if (nr === "11") {
      const id = await page.evaluate(() => TAGEBUCH.eintraegeVon(TAGEBUCH.grow().id).find(e => e.datum < "2026-10-19" && !e.battle).id);
      await page.click("#reiter-verlauf"); await page.click(".tb-aelter").catch(() => {});
      await page.click(`[data-bearbeiten="${id}"]`); await page.fill("#eNotiz", "Gegossen, Erde feucht. (Text später korrigiert)"); await page.click("#eSpeichern"); await page.waitForTimeout(800);
      await page.click("#reiter-battle");
    }
    await page.waitForTimeout(1200);
    await page.click("#btPaket"); await page.click("#btSenden"); await warten(page, () => /Gesendet/.test((document.querySelector("#btPInfo") || {}).textContent || ""));
    console.log(nr, "gesendet");
    await ctx.close();
  }
  // Jury-Bewertungen (vom Demo-Server unterschrieben)
  const runden = [["wachstum", 1], ["wachstum", 2], ["wachstum", 3], ["wachstum", 4], ["gesundheit", 2], ["gesundheit", 3], ["gesundheit", 4], ["budporn", 2], ["budporn", 3], ["budporn", 4]].map(([k, w]) => ({ k, w }));
  const basis = { "03": [8, 8.5, 8.5, 9, 8, 8.5, 8.5, 8, 9, 9.5], "07": [7.5, 7, 8, 8.5, 8, 8, 9, 7.5, 8.5, 9], "11": [7, 7.5, 7, 8, 7, 6.5, 7.5, 8, 7.5, 8.5] };
  const namen = { J1: "Anna", J2: "Ben", J3: "Chris" }, abw = { J1: 0, J2: -0.5, J3: 0.5 };
  const bewertungen = [];
  for (const juror of ["J1", "J2", "J3"]) {
    const punkte = {};
    for (const [nr, l] of Object.entries(basis)) { punkte[nr] = {}; l.forEach((v, i) => { punkte[nr][i] = Math.max(0, Math.min(10, v + abw[juror] * ((i + nr.length) % 2 ? 1 : -1))); }); }
    const h = await sha(kanon({ juror, runden, punkte }));
    const r = await workerRufen("/jury/unterschreiben", { pw: JC[juror], h });
    bewertungen.push({ format: "grow-rechner-battle-jury", v: 2, erstellt: jetzt, juror, name: namen[juror], runden, punkte: { [juror]: punkte }, h, sig: { t: r.d.t, s: r.d.s } });
  }
  // Dateien schreiben
  fs.rmSync(ZIEL, { recursive: true, force: true }); fs.mkdirSync(`${ZIEL}/f`, { recursive: true });
  const pakete = [...KVD.keys()].filter(k => k.startsWith("p:")).sort().map(k => JSON.parse(KVD.get(k)));
  for (const [k, v] of KVD) if (k.startsWith("f:")) fs.writeFileSync(`${ZIEL}/f/${k.split(":")[2]}.jpg`, v);
  for (const f of snap.fotos) fs.writeFileSync(`${ZIEL}/f/${f.h}.jpg`, Buffer.from(f.b64, "base64"));
  fs.writeFileSync(`${ZIEL}/jury.json`, JSON.stringify({ hinweis: "Beispieldaten für die Demo, keine echten Teilnehmer", schluessel: PUB, runden, pakete, bewertungen }));
  fs.writeFileSync(`${ZIEL}/tagebuch.json`, JSON.stringify({ hinweis: "Beispieldaten für die Demo", heute: "2026-11-04", D: snap.D, aktiv: snap.aktiv, fotos: snap.fotos.map(f => ({ key: f.key, h: f.h })) }));
  console.log("Pakete:", pakete.length, "Fotos:", fs.readdirSync(`${ZIEL}/f`).length, "jury.json KB:", Math.round(fs.statSync(`${ZIEL}/jury.json`).size / 1024));
  console.log(fehler.length ? "FEHLER:\n" + fehler.join("\n") : "Keine Fehler.");
})();
