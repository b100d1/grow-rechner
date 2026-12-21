// Täglicher Grow-Guide per Mail (Brevo, Liste "Grow-Plan", nur Kontakte mit TAEGLICH = ja)
// Für jeden Kontakt: Tag im Grow aus STARTDATUM, Aufgaben des Tages aus grow-guide-kern.js (dieselbe Logik wie
// der Grow-Guide auf der Startseite), Zeitstrahl über den ganzen Grow und die Düngermengen der Woche.
//
// Aufruf:
//   node werkzeuge/guide_versand.js --beispiel <ordner>        → Beispiel-Mails als HTML (nichts wird gesendet)
//   node werkzeuge/guide_versand.js --vorschau                 → HTML-Dateien in ./newsletter-vorschau/guide-*.html
//   node werkzeuge/guide_versand.js --test adresse@x.de        → eine Beispiel-Mail an diese Adresse
//   node werkzeuge/guide_versand.js --senden                   → an alle Kontakte mit TAEGLICH = ja
// Der API-Schlüssel wird vom Netzwerk-Proxy eingesetzt (Header api-key), er steht nirgends im Code.
const fs = require("fs"), path = require("path"), vm = require("vm");
const { execFileSync } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const CFG = JSON.parse(fs.readFileSync(__dirname + "/newsletter_config.json", "utf8"));
const GG = require(ROOT + "/grow-guide-kern.js");

const ctx = { console, Date, Math, Number, String, Array, Object, JSON, isFinite, window: {}, document: undefined };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(ROOT + "/duenger-vorlagen.js", "utf8") + "\nthis.VORLAGEN = VORLAGEN;", ctx);
vm.runInContext(fs.readFileSync(ROOT + "/verein-kern.js", "utf8") + "\nthis.VEREIN = VEREIN;", ctx);
const { VORLAGEN, VEREIN } = ctx;

const api = (methode, pfad, daten) => {
  const args = ["-s", "-X", methode, "https://api.brevo.com/v3" + pfad, "-H", "accept: application/json"];
  if (daten) args.push("-H", "content-type: application/json", "--data-binary", JSON.stringify(daten));
  const out = execFileSync("curl", args, { encoding: "utf8" });
  try { return out ? JSON.parse(out) : {}; } catch (e) { return { roh: out }; }
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const FARBEN = { keimen: "#cde3c9", keimling: "#9fc7a8", wachstum: "#5f9e6e", stretch: "#c9a227", bluete: "#b4542d", reife: "#5a3a5e", trocknen: "#8a8f80" };
const VEG_WOCHEN = 4;   // wie im Wochen-Newsletter: 4 Wochen Wachstum bis 12/12

const mediumVon = key => /hydro|aqua/.test(key) ? "hydro" : /coco/.test(key) ? "coco" : "erde";
const abs = u => "https://grow-rechner.com/" + u;

// Zeitstrahl als Tabelle (funktioniert in allen Mail-Programmen, ohne Bilder und SVG)
function zeitstrahl(r) {
  const ende = r.phasen[r.phasen.length - 1].bis;
  const pos = Math.min(99, Math.max(1, Math.round(r.tage / ende * 100)));
  const zellen = r.phasen.map(p => `<td style="width:${((p.bis - p.von) / ende * 100).toFixed(1)}%;height:12px;background:${FARBEN[p.k]};${p.k === r.phase.k ? "box-shadow:inset 0 0 0 2px #1e2620;" : ""}"></td>`).join("");
  const namen = r.phasen.map(p => `<td style="width:${((p.bis - p.von) / ende * 100).toFixed(1)}%;font-size:10px;color:${p.k === r.phase.k ? "#1e2620" : "#8a8f80"};font-weight:${p.k === r.phase.k ? "bold" : "normal"};padding-top:4px;overflow:hidden;white-space:nowrap">${["keimen", "wachstum", "bluete", "trocknen"].includes(p.k) || p.k === r.phase.k ? esc(p.name) : ""}</td>`).join("");
  return `<table role="presentation" style="width:100%;border-collapse:collapse;table-layout:fixed;margin:4px 0 0">
    <tr><td colspan="${r.phasen.length}" style="padding:0 0 3px"><div style="margin-left:${pos}%;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid #1e2620;transform:translateX(-7px)"></div></td></tr>
    <tr>${zellen}</tr><tr>${namen}</tr></table>`;
}

function mail(kontakt, heute = new Date()) {
  const a = kontakt.attributes || {};
  const key = CFG.duenger[String(a.DUENGER)];
  const typ = CFG.typ[String(a.TYP)] || "photo";
  const liter = Number(a.LITER) || 10;
  if (!a.STARTDATUM) return { fehler: "kein Startdatum" };
  const start = new Date(String(a.STARTDATUM).slice(0, 10) + "T12:00:00");
  const tage = Math.round((new Date(heute.getFullYear(), heute.getMonth(), heute.getDate(), 12) - start) / 864e5);
  if (tage < 0) return { fehler: "noch nicht gestartet" };
  const medium = key ? mediumVon(key) : "erde";
  const auto = /^auto/.test(typ), outdoor = /Out$/.test(typ);
  const r = GG.tag({ tage, auto, outdoor, startDatum: String(a.STARTDATUM).slice(0, 10), bluete: auto || outdoor ? null : VEG_WOCHEN * 7, medium, lang: "de" });
  if (r.tage > r.phasen[r.phasen.length - 1].bis) return { fehler: "Grow vorbei" };
  const sorte = a.SORTE ? String(a.SORTE).slice(0, 40) : "";

  // Düngermengen der aktuellen Woche (wie im Wochen-Newsletter)
  let duenger = "";
  if (key && VORLAGEN[key]) {
    const z = { vorlage: key, typ, start: String(a.STARTDATUM).slice(0, 10), veg: VEG_WOCHEN, bluete: 9, gesamt: 11, liter, wasser: "hart" };
    const s = VEREIN.stand(z);
    if (!s.nochNicht && !s.vorbei && s.zeile != null) {
      const mengen = VEREIN.mengen(z, s.zeile);
      const zeile = VORLAGEN[key].wochen[s.zeile];
      duenger = `<p style="margin:0 0 6px;font-weight:bold;color:#2f5e3b">🧪 Dünger diese Woche (${esc(zeile.de || "")}, ${liter.toLocaleString("de-DE")} Liter)</p>
        <table style="width:100%;border-collapse:collapse;font-size:15px">${mengen.length ? mengen.map(m => `<tr><td style="padding:7px 6px;border-bottom:1px solid #e0d6c2">${esc(m.name)}</td><td style="padding:7px 6px;border-bottom:1px solid #e0d6c2;text-align:right;font-weight:bold">${esc(m.menge)} ${esc(m.einheit)}</td></tr>`).join("") : `<tr><td style="padding:7px 6px">Diese Woche nur Wasser mit eingestelltem pH.</td></tr>`}</table>
        <p style="margin:10px 0 0"><a href="${abs(`duenger-rechner.html?vorlage=${encodeURIComponent(key)}&liter=${liter}`)}" style="color:#2f5e3b;font-weight:bold">Im Dünger-Rechner öffnen →</a></p>`;
    }
  }

  const aufgaben = r.aufgaben.map((x, i) => `<tr><td style="vertical-align:top;padding:12px 10px 12px 0;width:28px"><div style="width:26px;height:26px;border-radius:13px;background:${x.taeglich ? "#e7efe6" : "#2f5e3b"};color:${x.taeglich ? "#2f5e3b" : "#fff"};font-weight:bold;font-size:13px;line-height:26px;text-align:center">${i + 1}</div></td>
    <td style="padding:12px 0;border-bottom:1px solid #e0d6c2"><div style="font-weight:bold;font-size:16px">${esc(x.titel)}${x.taeglich ? ' <span style="font-size:11px;color:#3b7dd8;font-weight:bold">TÄGLICH</span>' : ""}</div>
    <div style="font-size:14px;line-height:1.5;color:#3a423a;margin-top:3px">${esc(x.text)}${x.link ? ` <a href="${abs(x.link)}" style="color:#2f5e3b">öffnen →</a>` : ""}</div></td></tr>`).join("");

  const betreff = `🌱 Tag ${r.tage + 1} · ${r.phase.name}: ${r.aufgaben[0] ? r.aufgaben[0].titel : "dein Grow heute"}`;
  const html = `<!doctype html><html lang="de"><body style="margin:0;background:#f4efe4;font-family:Arial,Helvetica,sans-serif;color:#1e2620">
<div style="max-width:560px;margin:0 auto;padding:20px 14px">
 <p style="font-size:15px;font-weight:bold;color:#2f5e3b;margin:0 0 14px">🌱 Grow-Rechner · Dein Grow-Guide</p>
 <div style="background:#2f5e3b;color:#f4efe4;border-radius:14px 14px 0 0;padding:20px 22px 16px">
  <p style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#cde3c9;font-weight:bold">Heute in deinem Grow${sorte ? " · " + esc(sorte) : ""}</p>
  <h1 style="margin:4px 0 2px;font-size:25px;line-height:1.2;color:#f4efe4">${esc(r.tagText)}</h1>
  <p style="margin:0;font-size:14px;color:#cde3c9">${esc(r.ernteText)} · ${auto ? "Autoflower" : "Photoperiodisch"}${outdoor ? " Outdoor" : ""}</p>
 </div>
 <div style="background:#fffdf8;padding:14px 22px 6px">${zeitstrahl(r)}</div>
 <div style="background:#fffdf8;border-radius:0 0 14px 14px;padding:6px 22px 18px">
  <p style="margin:10px 0 0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#b4542d;font-weight:bold">Das steht heute an</p>
  <table role="presentation" style="width:100%;border-collapse:collapse">${aufgaben}</table>
  <p style="margin:16px 0 0"><a href="https://grow-rechner.com/" style="display:inline-block;background:#2f5e3b;color:#fff;text-decoration:none;font-weight:bold;padding:11px 16px;border-radius:10px">Mit Skizzen auf der Seite ansehen</a></p>
 </div>
 ${duenger ? `<div style="background:#fffdf8;border-radius:14px;padding:18px 22px;margin-top:12px">${duenger}</div>` : ""}
 <p style="font-size:12px;color:#5d6559;line-height:1.5;margin:16px 4px 0">Richtwerte für Einsteiger, ${outdoor ? "gerechnet für draußen in der Mitte Deutschlands (Rausstellen ab Mitte Mai, Blüte ab Ende Juli)" : typ === "photo" ? "gerechnet mit 4 Wochen Wachstum bis zur Umstellung auf 12/12" : "gerechnet für eine Autoflower"}. Jede Pflanze ist anders, schau immer zuerst auf deine Pflanze. Alle Angaben ohne Gewähr.<br>
 Du bekommst diese Mail, weil du auf grow-rechner.com den täglichen Grow-Guide angemeldet hast. Nur noch die Mail am Montag? Antworte einfach mit „nur wöchentlich“.<br>
 <a href="{{ unsubscribe }}" style="color:#5d6559">Abmelden</a> · <a href="https://grow-rechner.com/datenschutz.html#newsletter" style="color:#5d6559">Datenschutz</a> · <a href="https://grow-rechner.com/impressum.html" style="color:#5d6559">Impressum</a></p>
</div></body></html>`;
  const text = [`Heute in deinem Grow: ${r.tagText}`, r.ernteText, "", "Das steht heute an:",
    ...r.aufgaben.map((x, i) => `${i + 1}. ${x.titel}: ${x.text}`), "", "Mit Skizzen ansehen: https://grow-rechner.com/", "",
    "Richtwerte für Einsteiger, ohne Gewähr.", "Abmelden: {{ unsubscribe }}"].join("\n");
  return { betreff, html, text, r };
}

function senden(an, m) {
  return api("POST", "/smtp/email", {
    sender: { name: "Grow-Rechner", email: CFG.absender }, to: [{ email: an }], replyTo: { email: CFG.absender },
    subject: m.betreff, htmlContent: m.html, textContent: m.text, tags: ["grow-guide-taeglich"],
    headers: { "List-Unsubscribe": "<mailto:info@grow-rechner.com?subject=Grow-Guide%20abmelden>" },
  });
}

function kontakte() {
  const alle = [];
  for (let off = 0; ; off += 500) {
    const r = api("GET", `/contacts/lists/${CFG.liste}/contacts?limit=500&offset=${off}`);
    const k = r.contacts || []; alle.push(...k);
    if (k.length < 500) break;
  }
  return alle.filter(k => !k.emailBlacklisted && !(k.listUnsubscribed || []).includes(CFG.liste) && k.attributes && k.attributes.TAEGLICH === true);
}

if (require.main === module) {
  const arg = process.argv.slice(2);
  const beispiel = (tage, duenger, typ = 1) => ({ email: "", attributes: { STARTDATUM: new Date(Date.now() - tage * 864e5).toISOString().slice(0, 10), DUENGER: duenger, LITER: 10, SORTE: "Gelato", TYP: typ, TAEGLICH: true } });
  if (arg[0] === "--beispiel") {
    fs.mkdirSync(arg[1], { recursive: true });
    [[2, 3], [24, 8], [33, 8], [55, 6], [80, 1], [40, 4, 2]].forEach(([t, d, ty], i) => { const m = mail(beispiel(t, d, ty)); fs.writeFileSync(`${arg[1]}/guide-${i + 1}.html`, m.html || m.fehler); console.log(m.betreff || m.fehler); });
  } else if (arg[0] === "--test") {
    const m = mail(beispiel(24, 8)); console.log(m.betreff); console.log(JSON.stringify(senden(arg[1], m)));
  } else if (arg[0] === "--vorschau" || arg[0] === "--senden") {
    const k = kontakte(); let ok = 0;
    if (arg[0] === "--vorschau") fs.mkdirSync("newsletter-vorschau", { recursive: true });
    for (const c of k) {
      const m = mail(c);
      if (m.fehler) { console.log("übersprungen:", m.fehler); continue; }
      if (arg[0] === "--vorschau") fs.writeFileSync(`newsletter-vorschau/guide-${ok + 1}.html`, m.html);
      else { const r = senden(c.email, m); if (!r.messageId) { console.log("Fehler:", JSON.stringify(r)); continue; } }
      ok++;
    }
    console.log(`${k.length} Kontakte mit täglichem Guide, ${ok} Mails ${arg[0] === "--senden" ? "gesendet" : "als Vorschau gespeichert"}`);
  } else console.log("Aufruf: --beispiel <ordner> | --vorschau | --test adresse | --senden");
}
module.exports = { mail };
