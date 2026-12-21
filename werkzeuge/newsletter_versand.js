// Wöchentlicher Grow-Plan per Mail (Brevo, Liste "Grow-Plan")
// Für jeden bestätigten Kontakt: Woche aus STARTDATUM berechnen, Düngermengen für LITER aus dem Schema DUENGER,
// persönliche Mail über die Brevo-API (Transaktions-Mail) von info@grow-rechner.com.
//
// Aufruf:
//   node werkzeuge/newsletter_versand.js --vorschau            → HTML-Dateien in ./newsletter-vorschau/ (nichts wird gesendet)
//   node werkzeuge/newsletter_versand.js --test adresse@x.de   → eine Beispiel-Mail an diese Adresse
//   node werkzeuge/newsletter_versand.js --senden              → an alle Kontakte der Liste
// Der API-Schlüssel wird vom Netzwerk-Proxy eingesetzt (Header api-key), er steht nirgends im Code.
const fs = require("fs"), path = require("path"), vm = require("vm");
const { execFileSync } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const CFG = JSON.parse(fs.readFileSync(__dirname + "/newsletter_config.json", "utf8"));

// Rechner-Logik der Website laden (dieselben Daten wie Dünger-Rechner und Vereins-Planer)
const ctx = { console, Date, Math, Number, String, Array, Object, JSON, isFinite, window: {}, document: undefined };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(ROOT + "/duenger-vorlagen.js", "utf8") + "\nthis.VORLAGEN = VORLAGEN; this.growPlanWoche = growPlanWoche;", ctx);
vm.runInContext(fs.readFileSync(ROOT + "/verein-kern.js", "utf8") + "\nthis.VEREIN = VEREIN;", ctx);
const { VORLAGEN, VEREIN } = ctx;

const api = (methode, pfad, daten) => {
  const args = ["-s", "-X", methode, "https://api.brevo.com/v3" + pfad, "-H", "accept: application/json"];
  if (daten) args.push("-H", "content-type: application/json", "--data-binary", JSON.stringify(daten));
  const out = execFileSync("curl", args, { encoding: "utf8" });
  try { return out ? JSON.parse(out) : {}; } catch (e) { return { roh: out }; }
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const L = x => (x && typeof x === "object" ? x.de : x);

function tippDerWoche(s, z) {
  const rest = s.ernte - s.tage;
  if (z.outdoor && z.typ === "photo" && !s.inBluete && s.veg - s.tage <= 7) return "Ende Juli werden die Nächte lang genug, dann stellt deine Pflanze draußen von selbst auf Blüte um. Training jetzt abschließen und einen Stab oder ein Netz zum Stützen vorbereiten.";
  if (z.typ === "photo" && !s.inBluete && s.veg - s.tage <= 7) return "Nächste Woche ist laut Plan die Umstellung auf 12/12. Vorher noch einmal entlauben und Triebe gleichmäßig verteilen, in der Blüte streckt sich die Pflanze oft auf das Doppelte.";
  if (rest <= 7 && rest >= 0) return "Die letzte Woche: Trichome mit einer Lupe prüfen. Sind die meisten milchig und die ersten bernsteinfarben, ist Erntezeit. Die Narben allein sind kein verlässliches Zeichen.";
  if (rest <= 14) return "Spülphase: nur noch Wasser mit eingestelltem pH oder das Spülmittel aus deinem Schema. Luftfeuchte jetzt auf 40–50 % senken, damit kein Schimmel entsteht.";
  if (s.inBluete && s.woche <= 2) return "Streckphase: Die Pflanze wächst jetzt noch kräftig in die Höhe. Lampenabstand im Auge behalten und die Luftfeuchte Richtung 50 % senken.";
  if (s.inBluete) return "Blüte: Luftfeuchte bei 45–55 % halten, nachts besonders. Ein Umluft-Ventilator zwischen den Pflanzen beugt Schimmel vor.";
  if (s.tage < 14) return "Die ersten Tage: wenig Licht, wenig Wasser, viel Geduld. Die Wurzeln brauchen jetzt vor allem Luft. Erst gießen, wenn der Topf leichter ist.";
  return z.typ === "photo" ? "Wachstum: Jetzt ist die beste Zeit für LST oder Toppen. Luftfeuchte 55–70 %, VPD um 0,8–1,2 kPa." : "Wachstum: Jetzt ist die beste Zeit für LST, also den Haupttrieb sanft herunterbinden. Autoflower besser nicht toppen, das kostet sie Tage. Luftfeuchte 55–70 %, VPD um 0,8–1,2 kPa.";
}

function mail(kontakt) {
  const a = kontakt.attributes || {};
  const key = CFG.duenger[String(a.DUENGER)];
  const typRoh = CFG.typ[String(a.TYP)] || "photo";
  const outdoor = /Out$/.test(typRoh), typ = /^auto/.test(typRoh) ? "auto" : "photo";
  const liter = Number(a.LITER) || 10;
  if (!key || !VORLAGEN[key] || !a.STARTDATUM) return { fehler: "unvollständig" };
  const v = VORLAGEN[key];
  const start = String(a.STARTDATUM).slice(0, 10);
  // Outdoor-Photo: Blüte beginnt von selbst um den 31.7. (Mitte Deutschland), also Wachstum bis dahin
  let veg = 4;
  if (outdoor && typ === "photo") { const st = new Date(start + "T12:00:00"); veg = Math.max(3, Math.round((new Date(st.getFullYear(), 6, 31, 12) - st) / (7 * 864e5))); }
  const z = { vorlage: key, typ, outdoor, start, veg, bluete: 9, gesamt: veg + 7, liter, wasser: "hart" };
  const s = VEREIN.stand(z);
  if (s.nochNicht) return { fehler: "noch nicht gestartet" };
  if (s.vorbei || s.zeile == null) return { fehler: "Grow vorbei" };
  const zeile = v.wochen[s.zeile];
  const mengen = VEREIN.mengen(z, s.zeile);
  const phase = s.inBluete ? `Blüte, Woche ${s.woche}` : `Wachstum, Woche ${s.woche}`;
  const sorte = a.SORTE ? String(a.SORTE).slice(0, 40) : "";
  // Nächste Änderung im Plan
  const bloecke = VEREIN.plan(z), heute = new Date();
  const naechster = bloecke.find(b => b.von > heute && b.zeile !== s.zeile);
  const tabelle = mengen.length
    ? mengen.map(m => `<tr><td style="padding:10px 8px;border-bottom:1px solid #e0d6c2">${esc(m.name)}</td><td style="padding:10px 8px;border-bottom:1px solid #e0d6c2;text-align:right;font-weight:700;color:#2f5e3b">${esc(m.menge)} ${esc(m.einheit)}</td></tr>`).join("")
    : `<tr><td style="padding:10px 8px">Diese Woche nur Wasser mit eingestelltem pH-Wert.</td></tr>`;
  const link = `https://grow-rechner.com/duenger-rechner.html?vorlage=${encodeURIComponent(key)}&liter=${liter}`;
  const betreff = `Dein Grow-Plan: Tag ${s.tage + 1} · ${phase}${sorte ? " · " + sorte : ""}`;
  const html = `<!doctype html><html lang="de"><body style="margin:0;background:#f4efe4;font-family:Arial,Helvetica,sans-serif;color:#1e2620">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
 <p style="font-size:15px;font-weight:bold;color:#2f5e3b;margin:0 0 18px">🌱 Grow-Rechner</p>
 <div style="background:#fffdf8;border-radius:14px;padding:24px">
  <p style="margin:0 0 4px;font-size:13px;letter-spacing:.05em;text-transform:uppercase;color:#b4542d;font-weight:bold">Dein Plan für diese Woche</p>
  <h1 style="margin:0 0 6px;font-size:26px;line-height:1.2">Tag ${s.tage + 1} · ${phase}</h1>
  <p style="margin:0 0 18px;color:#5d6559;font-size:15px">${esc(L(v.titel))}${sorte ? " · " + esc(sorte) : ""} · ${typ === "auto" ? "Autoflower" : "Photoperiodisch"}${outdoor ? " Outdoor" : ""}</p>
  <p style="margin:0 0 8px;font-weight:bold">${esc(zeile.de || "")} – für ${liter.toLocaleString("de-DE")} Liter Wasser:</p>
  <table style="width:100%;border-collapse:collapse;font-size:16px">${tabelle}</table>
  ${v.ph ? `<p style="margin:14px 0 0;font-size:15px">Ziel-pH: <b>${esc(v.ph)}</b>. pH immer erst ganz zum Schluss einstellen.</p>` : ""}
  ${naechster ? `<p style="margin:14px 0 0;font-size:15px;color:#5d6559">Nächste Änderung ab <b>${naechster.von.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })}</b>: ${esc(naechster.titel)}</p>` : ""}
  <p style="margin:22px 0 0"><a href="${link}" style="display:inline-block;background:#2f5e3b;color:#fff;text-decoration:none;font-weight:bold;padding:12px 18px;border-radius:10px">Im Dünger-Rechner öffnen</a></p>
 </div>
 <div style="background:#fffdf8;border-radius:14px;padding:20px 24px;margin-top:14px">
  <p style="margin:0 0 6px;font-weight:bold;color:#2f5e3b">💡 Tipp der Woche</p>
  <p style="margin:0;font-size:15px;line-height:1.5">${tippDerWoche(s, z)}</p>
 </div>
 <p style="font-size:12px;color:#5d6559;line-height:1.5;margin:18px 4px 0">Berechnet ${typ === "photo" ? "mit 4 Wochen Wachstum bis zur Umstellung auf 12/12" : "für eine Autoflower"} nach dem Schema des Herstellers. Alle Angaben ohne Gewähr. Du bekommst diese Mail, weil du dich auf grow-rechner.com für den Grow-Plan angemeldet hast.<br>
 <a href="{{ unsubscribe }}" style="color:#5d6559">Abmelden</a> · <a href="mailto:info@grow-rechner.com?subject=Grow-Plan%20abmelden" style="color:#5d6559">per Mail abmelden</a> · <a href="https://grow-rechner.com/datenschutz.html#newsletter" style="color:#5d6559">Datenschutz</a> · <a href="https://grow-rechner.com/impressum.html" style="color:#5d6559">Impressum</a><br>
 Grow-Rechner · grow-rechner.com</p>
</div></body></html>`;
  const text = [`Dein Plan für diese Woche: Tag ${s.tage + 1} · ${phase}`, `${L(v.titel)}${sorte ? " · " + sorte : ""}`, "",
    `${zeile.de || ""} – für ${liter.toLocaleString("de-DE")} Liter Wasser:`,
    ...(mengen.length ? mengen.map(m => `- ${m.name}: ${m.menge} ${m.einheit}`) : ["- diese Woche nur Wasser mit eingestelltem pH-Wert"]),
    v.ph ? `Ziel-pH: ${v.ph}` : "", naechster ? `Nächste Änderung ab ${naechster.von.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })}: ${naechster.titel}` : "", "",
    `Tipp der Woche: ${tippDerWoche(s, z)}`, "", `Im Dünger-Rechner öffnen: ${link}`, "",
    "Du bekommst diese Mail, weil du dich auf grow-rechner.com für den Grow-Plan angemeldet hast.",
    "Abmelden: {{ unsubscribe }}", "Datenschutz: https://grow-rechner.com/datenschutz.html · Impressum: https://grow-rechner.com/impressum.html"].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
  return { betreff, html, text, s };
}

function senden(an, m) {
  return api("POST", "/smtp/email", {
    sender: { name: "Grow-Rechner", email: CFG.absender }, to: [{ email: an }], replyTo: { email: CFG.absender },
    subject: m.betreff, htmlContent: m.html, textContent: m.text, tags: ["grow-plan"],
    headers: { "List-Unsubscribe": "<mailto:info@grow-rechner.com?subject=Grow-Plan%20abmelden>" },
  });
}

function kontakte() {
  const alle = [];
  for (let off = 0; ; off += 500) {
    const r = api("GET", `/contacts/lists/${CFG.liste}/contacts?limit=500&offset=${off}`);
    const k = r.contacts || []; alle.push(...k);
    if (k.length < 500) break;
  }
  return alle.filter(k => !k.emailBlacklisted && !(k.listUnsubscribed || []).includes(CFG.liste));
}

const arg = process.argv.slice(2);
const beispiel = (tage, duenger, typ = 1) => ({ email: "", attributes: { STARTDATUM: new Date(Date.now() - tage * 864e5).toISOString().slice(0, 10), DUENGER: duenger, LITER: 10, SORTE: "Gelato", TYP: typ } });
if (arg[0] === "--beispiel") {        // nur Datei schreiben: --beispiel <ordner>
  fs.mkdirSync(arg[1], { recursive: true });
  [[10, 3], [26, 8], [45, 8], [75, 6], [86, 1], [40, 35, 3], [30, 30, 4]].forEach(([t, d, ty], i) => { const m = mail(beispiel(t, d, ty)); fs.writeFileSync(`${arg[1]}/beispiel-${i + 1}.html`, m.html || m.fehler); console.log(m.betreff || m.fehler); });
} else if (arg[0] === "--test") {
  const m = mail(beispiel(45, 8)); console.log(m.betreff); console.log(JSON.stringify(senden(arg[1], m)));
} else if (arg[0] === "--nur") {       // nur an einen Kontakt der Liste, mit seinen echten Angaben
  const c = kontakte().find(k => k.email.toLowerCase() === String(arg[1] || "").toLowerCase());
  if (!c) console.log("Kontakt nicht in der Liste");
  else { const m = mail(c); console.log(m.betreff || m.fehler); if (!m.fehler) console.log(JSON.stringify(senden(c.email, m))); }
} else if (arg[0] === "--vorschau" || arg[0] === "--senden") {
  const k = kontakte(); let ok = 0;
  if (arg[0] === "--vorschau") fs.mkdirSync("newsletter-vorschau", { recursive: true });
  for (const c of k) {
    const m = mail(c);
    if (m.fehler) { console.log("übersprungen:", m.fehler); continue; }
    if (arg[0] === "--vorschau") fs.writeFileSync(`newsletter-vorschau/${ok + 1}.html`, m.html);
    else { const r = senden(c.email, m); if (!r.messageId) { console.log("Fehler:", JSON.stringify(r)); continue; } }
    ok++;
  }
  console.log(`${k.length} Kontakte, ${ok} Mails ${arg[0] === "--senden" ? "gesendet" : "als Vorschau gespeichert"}`);
} else console.log("Aufruf: --vorschau | --test adresse | --senden");
