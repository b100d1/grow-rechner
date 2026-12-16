// ============================================================
// GROW-RECHNER – Fernblick (Cloudflare Worker + Durable Objects)
// ============================================================
// Der Zeltwächter (altes Handy im Zelt) schickt alle paar Minuten Messwerte:
//   POST /schreiben  { id, key, temp?, rh?, licht?, meldung? }
// Ein privater Link zeigt sie von überall:
//   GET  /lesen?id=…  → { jetzt, werte: [{t,temp,rh,licht,lux}], meldungen: [{t,text}] }
// Die Zeltwächter-Box (ESP32, werkzeuge/zeltwaechter-box) schickt ohne Browser, also ohne Origin:
//   POST /geraet            { id, key, temp?, rh?, lux?, licht?, meldung? }
//   POST /geraet/foto?id=…&key=…&n=1|2   JPEG roh im Body
// Jede id hat ein eigenes Durable Object mit SQLite. Wer zuerst schreibt, legt den
// Schreib-Schlüssel fest (nur als SHA-256 gespeichert). Werte werden nach 3 Tagen gelöscht.
// Keine Namen, keine Konten, keine IP-Adressen.
// ============================================================
import { DurableObject } from "cloudflare:workers";

const HERKUNFT = ["https://grow-rechner.com", "https://www.grow-rechner.com", "http://localhost:8765"];
const HALTEN = 3 * 864e5;
const ID_RE = /^[a-z0-9]{16,40}$/;

const zahlOderNull = (x, min, max) => { const n = Number(x); return x === null || x === undefined || x === "" || !isFinite(n) ? null : Math.min(max, Math.max(min, n)); };
async function hash(text) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export class Kanal extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT);
      CREATE TABLE IF NOT EXISTS werte (t INTEGER PRIMARY KEY, temp REAL, rh REAL, licht INTEGER);
      CREATE TABLE IF NOT EXISTS meldungen (t INTEGER PRIMARY KEY, text TEXT);
      CREATE TABLE IF NOT EXISTS foto (n INTEGER PRIMARY KEY, t INTEGER, bild TEXT);`);
    // Spalte für die Lichtstärke der Box (ältere Kanäle haben sie noch nicht)
    if (!this.sql.exec("PRAGMA table_info(werte)").toArray().some(s => s.name === "lux")) this.sql.exec("ALTER TABLE werte ADD COLUMN lux INTEGER");
  }
  async schreiben(d) {
    const kh = await hash(String(d.key || ""));
    const alt = this.sql.exec("SELECT v FROM meta WHERE k = 'key'").toArray()[0];
    if (alt && alt.v !== kh) return { status: 403, daten: { fehler: "schluessel" } };
    if (!alt) this.sql.exec("INSERT INTO meta (k, v) VALUES ('key', ?)", kh);
    const jetzt = Date.now();
    const letzt = this.sql.exec("SELECT MAX(t) AS t FROM werte").toArray()[0];
    const meldung = typeof d.meldung === "string" ? d.meldung.replace(/[\u0000-\u001f<>]/g, "").slice(0, 200) : "";
    if (meldung) this.sql.exec("INSERT OR REPLACE INTO meldungen (t, text) VALUES (?, ?)", jetzt, meldung);
    if (!letzt || !letzt.t || jetzt - letzt.t >= 50e3) {
      const lux = zahlOderNull(d.lux, 0, 200000);
      this.sql.exec("INSERT OR REPLACE INTO werte (t, temp, rh, licht, lux) VALUES (?, ?, ?, ?, ?)", jetzt,
        zahlOderNull(d.temp, -20, 60), zahlOderNull(d.rh, 0, 100), d.licht === true ? 1 : d.licht === false ? 0 : null, lux === null ? null : Math.round(lux));
    } else if (!meldung) return { status: 429, daten: { fehler: "zu_oft" } };
    this.sql.exec("DELETE FROM werte WHERE t < ?", jetzt - HALTEN);
    this.sql.exec("DELETE FROM meldungen WHERE t < ?", jetzt - HALTEN);
    return { status: 200, daten: { ok: true } };
  }
  async fotoSchreiben(d) {
    const kh = await hash(String(d.key || ""));
    const alt = this.sql.exec("SELECT v FROM meta WHERE k = 'key'").toArray()[0];
    if (alt && alt.v !== kh) return { status: 403, daten: { fehler: "schluessel" } };
    if (!alt) this.sql.exec("INSERT INTO meta (k, v) VALUES ('key', ?)", kh);
    const bild = String(d.bild || "");
    if (!/^[A-Za-z0-9+/=]+$/.test(bild) || bild.length < 500 || bild.length > 200000) return { status: 400, daten: { fehler: "bild" } };
    const n = d.kamera === 2 ? 2 : 1;                       // zweites Handy = zweiter Blickwinkel
    const letzt = this.sql.exec("SELECT t FROM foto WHERE n = ?", n).toArray()[0];
    if (letzt && Date.now() - letzt.t < 9 * 60e3) return { status: 429, daten: { fehler: "zu_oft" } };
    this.sql.exec("INSERT OR REPLACE INTO foto (n, t, bild) VALUES (?, ?, ?)", n, Date.now(), bild);
    return { status: 200, daten: { ok: true } };
  }
  fotoLesen(n) {
    const f = this.sql.exec("SELECT t, bild FROM foto WHERE n = ?", n === 2 ? 2 : 1).toArray()[0];
    if (!f || Date.now() - f.t > HALTEN) return null;
    return f;
  }
  lesen() {
    const seit = Date.now() - 864e5;
    const werte = this.sql.exec("SELECT t, temp, rh, licht, lux FROM werte WHERE t >= ? ORDER BY t", seit).toArray()
      .map(w => { if (w.lux === null) delete w.lux; return w; });
    const meldungen = this.sql.exec("SELECT t, text FROM meldungen ORDER BY t DESC LIMIT 10").toArray();
    const da = !!this.sql.exec("SELECT v FROM meta WHERE k = 'key'").toArray()[0];
    const fo = n => { const f = this.sql.exec("SELECT t FROM foto WHERE n = ?", n).toArray()[0]; return f && Date.now() - f.t <= HALTEN ? f.t : null; };
    return { jetzt: Date.now(), da, werte, meldungen, foto: fo(1), foto2: fo(2) };
  }
  loeschen(key) {
    return hash(String(key || "")).then(kh => {
      const alt = this.sql.exec("SELECT v FROM meta WHERE k = 'key'").toArray()[0];
      if (!alt || alt.v !== kh) return false;
      this.sql.exec("DELETE FROM werte; DELETE FROM meldungen; DELETE FROM meta; DELETE FROM foto;");
      return true;
    });
  }
}

function antwort(daten, status, cors) {
  return new Response(JSON.stringify(daten), { status, headers: { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": cors, "vary": "Origin", "cache-control": "no-store" } });
}

export default {
  async fetch(req, env) {
    const herkunft = req.headers.get("origin") || "";
    const erlaubt = HERKUNFT.includes(herkunft);
    const cors = erlaubt ? herkunft : HERKUNFT[0];
    if (req.method === "OPTIONS") return new Response(null, { status: erlaubt ? 204 : 403, headers: { "access-control-allow-origin": cors, "access-control-allow-methods": "GET, POST", "access-control-allow-headers": "content-type", "access-control-max-age": "86400" } });
    const url = new URL(req.url);
    try {
      if (url.pathname === "/lesen" && req.method === "GET") {
        const id = url.searchParams.get("id") || "";
        if (!ID_RE.test(id)) return antwort({ fehler: "id" }, 400, cors);
        const stub = env.KANAL.get(env.KANAL.idFromName(id));
        return antwort(await stub.lesen(), 200, cors);
      }
      if (url.pathname === "/foto" && req.method === "GET") {
        const id = url.searchParams.get("id") || "";
        if (!ID_RE.test(id)) return antwort({ fehler: "id" }, 400, cors);
        const f = await env.KANAL.get(env.KANAL.idFromName(id)).fotoLesen(Number(url.searchParams.get("n")) || 1);
        if (!f) return antwort({ fehler: "kein_foto" }, 404, cors);
        const bytes = Uint8Array.from(atob(f.bild), c => c.charCodeAt(0));
        return new Response(bytes, { headers: { "content-type": "image/jpeg", "access-control-allow-origin": cors, "vary": "Origin", "cache-control": "no-store", "x-foto-zeit": String(f.t), "access-control-expose-headers": "x-foto-zeit" } });
      }
      // Zeltwächter-Box: kein Browser, daher keine Origin-Prüfung. Schutz ist der Schreib-Schlüssel.
      if (url.pathname === "/geraet" && req.method === "POST") {
        let d; try { d = await req.json(); } catch { return antwort({ fehler: "ungueltig" }, 400, cors); }
        if (!ID_RE.test(String(d.id || "")) || String(d.key || "").length < 20 || String(d.key || "").length > 80) return antwort({ fehler: "id" }, 400, cors);
        const r = await env.KANAL.get(env.KANAL.idFromName(d.id)).schreiben(d);
        return antwort(r.daten, r.status, cors);
      }
      if (url.pathname === "/geraet/foto" && req.method === "POST") {
        const id = url.searchParams.get("id") || "", key = url.searchParams.get("key") || "";
        if (!ID_RE.test(id) || key.length < 20 || key.length > 80) return antwort({ fehler: "id" }, 400, cors);
        const bytes = new Uint8Array(await req.arrayBuffer());
        if (bytes.length < 400 || bytes.length > 150000 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return antwort({ fehler: "bild" }, 400, cors);
        let bin = "";
        for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
        const r = await env.KANAL.get(env.KANAL.idFromName(id)).fotoSchreiben({ key, bild: btoa(bin), kamera: Number(url.searchParams.get("n")) === 2 ? 2 : 1 });
        return antwort(r.daten, r.status, cors);
      }
      if ((url.pathname === "/schreiben" || url.pathname === "/loeschen" || url.pathname === "/foto") && req.method === "POST") {
        if (!erlaubt) return antwort({ fehler: "nicht_erlaubt" }, 403, cors);
        let d; try { d = await req.json(); } catch { return antwort({ fehler: "ungueltig" }, 400, cors); }
        if (!ID_RE.test(String(d.id || "")) || String(d.key || "").length < 20 || String(d.key || "").length > 80) return antwort({ fehler: "id" }, 400, cors);
        const stub = env.KANAL.get(env.KANAL.idFromName(d.id));
        if (url.pathname === "/loeschen") return antwort({ ok: await stub.loeschen(d.key) }, 200, cors);
        if (url.pathname === "/foto") { const r = await stub.fotoSchreiben(d); return antwort(r.daten, r.status, cors); }
        const r = await stub.schreiben(d);
        return antwort(r.daten, r.status, cors);
      }
    } catch (e) {
      return antwort({ fehler: "server" }, 500, cors);
    }
    return antwort({ fehler: "nicht_gefunden" }, 404, cors);
  },
};
