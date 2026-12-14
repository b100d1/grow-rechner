// ============================================================
// GROW-RECHNER – Fernblick (Cloudflare Worker + Durable Objects)
// ============================================================
// Der Zeltwächter (altes Handy im Zelt) schickt alle paar Minuten Messwerte:
//   POST /schreiben  { id, key, temp?, rh?, licht?, meldung? }
// Ein privater Link zeigt sie von überall:
//   GET  /lesen?id=…  → { jetzt, werte: [{t,temp,rh,licht}], meldungen: [{t,text}] }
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
      CREATE TABLE IF NOT EXISTS meldungen (t INTEGER PRIMARY KEY, text TEXT);`);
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
      this.sql.exec("INSERT OR REPLACE INTO werte (t, temp, rh, licht) VALUES (?, ?, ?, ?)", jetzt,
        zahlOderNull(d.temp, -20, 60), zahlOderNull(d.rh, 0, 100), d.licht === true ? 1 : d.licht === false ? 0 : null);
    } else if (!meldung) return { status: 429, daten: { fehler: "zu_oft" } };
    this.sql.exec("DELETE FROM werte WHERE t < ?", jetzt - HALTEN);
    this.sql.exec("DELETE FROM meldungen WHERE t < ?", jetzt - HALTEN);
    return { status: 200, daten: { ok: true } };
  }
  lesen() {
    const seit = Date.now() - 864e5;
    const werte = this.sql.exec("SELECT t, temp, rh, licht FROM werte WHERE t >= ? ORDER BY t", seit).toArray();
    const meldungen = this.sql.exec("SELECT t, text FROM meldungen ORDER BY t DESC LIMIT 10").toArray();
    const da = !!this.sql.exec("SELECT v FROM meta WHERE k = 'key'").toArray()[0];
    return { jetzt: Date.now(), da, werte, meldungen };
  }
  loeschen(key) {
    return hash(String(key || "")).then(kh => {
      const alt = this.sql.exec("SELECT v FROM meta WHERE k = 'key'").toArray()[0];
      if (!alt || alt.v !== kh) return false;
      this.sql.exec("DELETE FROM werte; DELETE FROM meldungen; DELETE FROM meta;");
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
      if ((url.pathname === "/schreiben" || url.pathname === "/loeschen") && req.method === "POST") {
        if (!erlaubt) return antwort({ fehler: "nicht_erlaubt" }, 403, cors);
        let d; try { d = await req.json(); } catch { return antwort({ fehler: "ungueltig" }, 400, cors); }
        if (!ID_RE.test(String(d.id || "")) || String(d.key || "").length < 20 || String(d.key || "").length > 80) return antwort({ fehler: "id" }, 400, cors);
        const stub = env.KANAL.get(env.KANAL.idFromName(d.id));
        if (url.pathname === "/loeschen") return antwort({ ok: await stub.loeschen(d.key) }, 200, cors);
        const r = await stub.schreiben(d);
        return antwort(r.daten, r.status, cors);
      }
    } catch (e) {
      return antwort({ fehler: "server" }, 500, cors);
    }
    return antwort({ fehler: "nicht_gefunden" }, 404, cors);
  },
};
