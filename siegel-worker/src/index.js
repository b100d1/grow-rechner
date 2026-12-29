// ============================================================
// GROW-RECHNER – Siegel-Worker (Battle-Modus)
// ============================================================
// POST /siegel {h: "64 Hex-Zeichen (SHA-256)", a: "foto" | "woche"}
//   → {t: Serverzeit in ms, s: Unterschrift (base64url, ECDSA P-256 / SHA-256)}
// Unterschrieben wird der Text  "grow-rechner-siegel|1|<a>|<h>|<t>".
// Damit kann die Jury später ohne Server prüfen: Dieser Prüfwert (Foto oder
// Woche) war spätestens zu dieser Zeit da. Gespeichert wird hier nichts.
// GET /schluessel → öffentlicher Schlüssel (JWK)
// POST /jury/anmelden {pw} → {juror: "J1".."J10"}   (403 bei falschem Passwort)
// POST /jury/unterschreiben {pw, h} → {juror, t, s}  Unterschrift über "grow-rechner-jury|1|<juror>|<h>|<t>"
// POST /battle/pruefen {code} · /battle/hochladen {code, paket} · /battle/foto {code, h, daten} · /battle/loeschen {code}
// POST /battle/liste {pw} · /battle/foto-lesen {pw, nr, h}   (Jury)
// ============================================================
const ERLAUBT = ["https://grow-rechner.com", "https://www.grow-rechner.com", "http://localhost:8765"];
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function cors(req) {
  const o = req.headers.get("origin");
  return { "access-control-allow-origin": ERLAUBT.includes(o) ? o : ERLAUBT[0], "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type", "vary": "origin", "cache-control": "no-store" };
}
const json = (req, d, status = 200) => new Response(JSON.stringify(d), { status, headers: { "content-type": "application/json", ...cors(req) } });
let schluessel = null;
async function privat(env) {
  if (!schluessel) schluessel = await crypto.subtle.importKey("jwk", JSON.parse(env.SIEGEL_PRIVAT), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  return schluessel;
}
const SALZ = "grow-rechner-jury-v1|";
const hexS = buf => [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, "0")).join("");
async function jurorVon(env, pw) {
  if (!pw || !env.JURY) return null;
  const h = hexS(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(SALZ + pw)));
  let liste; try { liste = JSON.parse(env.JURY); } catch (e) { return null; }
  for (const [id, x] of Object.entries(liste)) if (x === h) return id;
  return null;
}
export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
    const url = new URL(req.url);
    if (req.method === "GET" && url.pathname === "/schluessel") {
      const j = JSON.parse(env.SIEGEL_PRIVAT);
      return json(req, { kty: j.kty, crv: j.crv, x: j.x, y: j.y });
    }
    if (req.method === "POST" && url.pathname === "/siegel") {
      let d; try { d = await req.json(); } catch (e) { return json(req, { fehler: "json" }, 400); }
      const h = String(d && d.h || ""), a = String(d && d.a || "");
      if (!/^[0-9a-f]{64}$/.test(h) || !/^(foto|woche)$/.test(a)) return json(req, { fehler: "ungueltig" }, 400);
      const t = Date.now();
      const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, await privat(env), new TextEncoder().encode(`grow-rechner-siegel|1|${a}|${h}|${t}`));
      return json(req, { t, s: b64u(sig) });
    }
    // ---------- Jury: Anmelden und Bewertungen unterschreiben ----------
    // Secret JURY = {"J1": "<sha256(SALZ + Passwort)>", …}. Die Passwörter selbst stehen nirgends im Code.
    if (req.method === "POST" && (url.pathname === "/jury/anmelden" || url.pathname === "/jury/unterschreiben")) {
      let d; try { d = await req.json(); } catch (e) { return json(req, { fehler: "json" }, 400); }
      const pw = String(d && d.pw || "").slice(0, 200);
      await new Promise(r => setTimeout(r, 400));   // bremst Raten
      const juror = await jurorVon(env, pw);
      if (!juror) return json(req, { fehler: "passwort" }, 403);
      if (url.pathname === "/jury/anmelden") return json(req, { juror });
      const h = String(d.h || "");
      if (!/^[0-9a-f]{64}$/.test(h)) return json(req, { fehler: "ungueltig" }, 400);
      const t = Date.now();
      const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, await privat(env), new TextEncoder().encode(`grow-rechner-jury|1|${juror}|${h}|${t}`));
      return json(req, { juror, t, s: b64u(sig) });
    }
    // ---------- Battle-Pakete auf dem Server (KV „BATTLE“) ----------
    if (req.method === "POST" && url.pathname.startsWith("/battle/")) return battle(req, env, url.pathname.slice(8));
    return json(req, { fehler: "unbekannt" }, 404);
  }
};

// Teilnehmer laden ihr Paket hoch (mit Teilnehmer-Code), die Jury liest (mit Jury-Code).
// Secret TEILNEHMER = {"<sha256(SALZ_T + Code)>": "Startnummer", …}. Das Paket wird nur unter der
// Startnummer gespeichert, die zum Code gehört. Alles läuft automatisch ab (60 Tage nach Battle-Ende).
// Schlüssel in KV:  i:<nr> = Liste der Pakete {k, erstellt, empfangen}   p:<nr>:<erstellt> = Paket ohne Fotos
//                   f:<nr>:<prüfwert> = Foto (JPEG-Bytes)
const SALZ_T = "grow-rechner-teilnehmer-v1|";
const MAX_PAKETE = 30, MAX_FOTO = 4 * 1024 * 1024, MAX_PAKET = 2 * 1024 * 1024;
async function nrVon(env, code) {
  if (!code || !env.TEILNEHMER) return null;
  const h = hexS(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(SALZ_T + code)));
  try { return JSON.parse(env.TEILNEHMER)[h] || null; } catch (e) { return null; }
}
const b64Bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const bytesB64 = u => { let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const fotoHashes = p => [...new Set((p.wochen || []).flatMap(w => ((w.inhalt && w.inhalt.eintraege) || []).map(e => e.foto && e.foto.h).filter(h => /^[0-9a-f]{64}$/.test(h || ""))))];
function ablauf(p) {
  // 60 Tage nach Battle-Ende, höchstens 1 Jahr ab heute, mindestens 2 Tage
  const jetzt = Math.floor(Date.now() / 1000);
  const start = Date.parse((p.battle && p.battle.start) || "") / 1000;
  const ende = isFinite(start) ? start + Math.min(40, +(p.battle.wochen) || 16) * 7 * 86400 : jetzt;
  return Math.max(jetzt + 2 * 86400, Math.min(jetzt + 365 * 86400, ende + 60 * 86400));
}
async function battle(req, env, was) {
  if (!env.BATTLE) return json(req, { fehler: "kein Speicher" }, 503);
  const text = await req.text();
  if (text.length > MAX_PAKET * 1.4 + 1000) return json(req, { fehler: "zu gross" }, 413);
  let d; try { d = JSON.parse(text); } catch (e) { return json(req, { fehler: "json" }, 400); }
  await new Promise(r => setTimeout(r, 150));
  // --- Teilnehmer ---
  if (was === "pruefen" || was === "hochladen" || was === "foto" || was === "loeschen") {
    const nr = await nrVon(env, String(d.code || "").trim().slice(0, 200));
    if (!nr) return json(req, { fehler: "code" }, 403);
    if (was === "pruefen") return json(req, { nr });
    const index = JSON.parse(await env.BATTLE.get("i:" + nr) || "[]");
    if (was === "loeschen") {
      for (const x of index) { await env.BATTLE.delete(x.k); }
      let cursor;
      do { const l = await env.BATTLE.list({ prefix: `f:${nr}:`, cursor }); for (const k of l.keys) await env.BATTLE.delete(k.name); cursor = l.list_complete ? null : l.cursor; } while (cursor);
      await env.BATTLE.delete("i:" + nr);
      return json(req, { ok: true, nr });
    }
    if (was === "hochladen") {
      const p = d.paket;
      if (!p || p.format !== "grow-rechner-battle" || p.v !== 1 || !Array.isArray(p.wochen) || typeof p.erstellt !== "number") return json(req, { fehler: "paket" }, 400);
      if (String(p.teilnehmer && p.teilnehmer.nr) !== String(nr)) return json(req, { fehler: "nummer", nr }, 409);
      p.fotos = {};
      const roh = JSON.stringify(p); if (roh.length > MAX_PAKET) return json(req, { fehler: "zu gross" }, 413);
      const exp = ablauf(p), k = `p:${nr}:${p.erstellt}`;
      await env.BATTLE.put(k, roh, { expiration: exp });
      const neu = index.filter(x => x.k !== k).concat({ k, erstellt: p.erstellt, empfangen: Date.now() }).slice(-MAX_PAKETE);
      for (const alt of index.filter(x => !neu.some(y => y.k === x.k))) await env.BATTLE.delete(alt.k);
      await env.BATTLE.put("i:" + nr, JSON.stringify(neu), { expiration: exp });
      const vorhanden = new Set((await env.BATTLE.list({ prefix: `f:${nr}:` })).keys.map(x => x.name.split(":")[2]));
      return json(req, { ok: true, nr, fehlt: fotoHashes(p).filter(h => !vorhanden.has(h)) });
    }
    if (was === "foto") {
      const h = String(d.h || "");
      if (!/^[0-9a-f]{64}$/.test(h) || typeof d.daten !== "string") return json(req, { fehler: "ungueltig" }, 400);
      const bytes = b64Bytes(d.daten);
      if (bytes.length > MAX_FOTO) return json(req, { fehler: "zu gross" }, 413);
      if (hexS(await crypto.subtle.digest("SHA-256", bytes)) !== h) return json(req, { fehler: "pruefwert" }, 400);
      const letzt = index[index.length - 1]; if (!letzt) return json(req, { fehler: "erst paket" }, 409);
      const p = JSON.parse(await env.BATTLE.get(letzt.k) || "null");
      if (!p || !fotoHashes(p).includes(h)) return json(req, { fehler: "fremd" }, 409);   // nur Fotos aus dem eigenen Paket
      const exp = ablauf(p);
      await env.BATTLE.put(`f:${nr}:${h}`, bytes, { expiration: exp });
      return json(req, { ok: true });
    }
  }
  // --- Jury ---
  const juror = await jurorVon(env, String(d.pw || "").slice(0, 200));
  if (!juror) return json(req, { fehler: "passwort" }, 403);
  if (was === "liste") {
    const nrs = (await env.BATTLE.list({ prefix: "i:" })).keys.map(k => k.name.slice(2));
    const pakete = [];
    for (const nr of nrs) {
      const index = JSON.parse(await env.BATTLE.get("i:" + nr) || "[]");
      for (const x of index) { const p = await env.BATTLE.get(x.k); if (p) pakete.push({ nr, empfangen: x.empfangen, paket: JSON.parse(p) }); }
    }
    return json(req, { juror, pakete });
  }
  if (was === "foto-lesen") {
    const nr = String(d.nr || "").slice(0, 10), h = String(d.h || "");
    if (!/^[0-9a-f]{64}$/.test(h)) return json(req, { fehler: "ungueltig" }, 400);
    const b = await env.BATTLE.get(`f:${nr}:${h}`, "arrayBuffer");
    if (!b) return json(req, { fehler: "fehlt" }, 404);
    return json(req, { daten: bytesB64(new Uint8Array(b)) });
  }
  return json(req, { fehler: "unbekannt" }, 404);
}
