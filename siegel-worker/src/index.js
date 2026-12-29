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
    return json(req, { fehler: "unbekannt" }, 404);
  }
};
