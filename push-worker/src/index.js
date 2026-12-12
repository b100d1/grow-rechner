// ============================================================
// GROW-RECHNER – Push-Worker für den täglichen Grow-Guide
// ============================================================
// Speichert nur die Push-Adresse des Browsers und die Uhrzeit (UTC-Stunde).
// Keine Grow-Daten, keine E-Mail. Die Nachricht selbst baut der Service Worker
// auf dem Handy aus den lokal gespeicherten Guide-Daten (leere Push-Nachricht).
//   POST /abo          {sub:{endpoint}, stunde: 0-23 (UTC)}   anmelden / Uhrzeit ändern
//   POST /abo/loeschen {endpoint}                             abmelden
//   POST /test         {endpoint}                             sofort eine Test-Nachricht
//   Cron jede Stunde: alle Abos dieser UTC-Stunde anstoßen
// Secrets: VAPID_PRIVATE (JWK als JSON), VAPID_PUBLIC (base64url, 65 Byte)
// ============================================================
const ERLAUBT = ["https://grow-rechner.com", "https://www.grow-rechner.com", "http://localhost:8765"];
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /^web\.push\.apple\.com$/, /\.push\.apple\.com$/, /\.notify\.windows\.com$/];
const SUBJECT = "mailto:info@grow-rechner.com";

const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const textB64u = s => b64u(new TextEncoder().encode(s));
async function hash(s) { return b64u(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))).slice(0, 32); }

function cors(req) {
  const o = req.headers.get("origin");
  return { "access-control-allow-origin": ERLAUBT.includes(o) ? o : ERLAUBT[0], "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type", "vary": "origin" };
}
const antwort = (req, daten, status = 200) => new Response(JSON.stringify(daten), { status, headers: { "content-type": "application/json", ...cors(req) } });

function pruefeEndpoint(e) {
  try {
    const u = new URL(e);
    return u.protocol === "https:" && e.length < 1000 && PUSH_HOSTS.some(r => r.test(u.hostname));
  } catch (x) { return false; }
}

let schluessel = null;
async function vapidJwt(env, endpoint) {
  if (!schluessel) schluessel = await crypto.subtle.importKey("jwk", JSON.parse(env.VAPID_PRIVATE), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const kopf = textB64u(JSON.stringify({ typ: "JWT", alg: "ES256" }));
  const inhalt = textB64u(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT }));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, schluessel, new TextEncoder().encode(kopf + "." + inhalt));
  return kopf + "." + inhalt + "." + b64u(sig);
}

async function senden(env, endpoint) {
  const r = await fetch(endpoint, {
    method: "POST",
    headers: { TTL: "43200", Urgency: "normal", "Content-Length": "0", Authorization: `vapid t=${await vapidJwt(env, endpoint)}, k=${env.VAPID_PUBLIC}` }
  });
  return r.status;
}

async function abmelden(env, endpoint) {
  const h = await hash(endpoint);
  const alt = await env.PUSH.get("s:" + h);
  if (alt !== null) await env.PUSH.delete(`h${alt}:${h}`);
  await env.PUSH.delete("s:" + h);
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
    const url = new URL(req.url);
    if (req.method === "GET" && url.pathname === "/") return antwort(req, { ok: true, dienst: "grow-rechner-push" });
    if (req.method !== "POST") return antwort(req, { fehler: "nur POST" }, 405);
    let d; try { d = await req.json(); } catch (e) { return antwort(req, { fehler: "kein JSON" }, 400); }
    const endpoint = (d.sub && d.sub.endpoint) || d.endpoint;
    if (!pruefeEndpoint(endpoint)) return antwort(req, { fehler: "ungültige Push-Adresse" }, 400);
    const h = await hash(endpoint);

    if (url.pathname === "/abo") {
      const stunde = Number(d.stunde);
      if (!Number.isInteger(stunde) || stunde < 0 || stunde > 23) return antwort(req, { fehler: "Stunde 0–23" }, 400);
      const alt = await env.PUSH.get("s:" + h);
      if (alt !== null && alt !== String(stunde)) await env.PUSH.delete(`h${alt}:${h}`);
      await env.PUSH.put("s:" + h, String(stunde));
      await env.PUSH.put(`h${stunde}:${h}`, endpoint);
      return antwort(req, { ok: true });
    }
    if (url.pathname === "/abo/loeschen") { await abmelden(env, endpoint); return antwort(req, { ok: true }); }
    if (url.pathname === "/test") {
      if (await env.PUSH.get("t:" + h)) return antwort(req, { fehler: "Bitte eine Minute warten." }, 429);
      await env.PUSH.put("t:" + h, "1", { expirationTtl: 60 });
      const status = await senden(env, endpoint);
      if (status === 404 || status === 410) await abmelden(env, endpoint);
      return antwort(req, { ok: status >= 200 && status < 300, status });
    }
    return antwort(req, { fehler: "unbekannt" }, 404);
  },

  async scheduled(event, env, ctx) {
    const stunde = new Date(event.scheduledTime).getUTCHours();
    let cursor, gesendet = 0, weg = 0;
    do {
      const l = await env.PUSH.list({ prefix: `h${stunde}:`, cursor });
      for (const k of l.keys) {
        const endpoint = await env.PUSH.get(k.name);
        if (!endpoint) continue;
        try {
          const s = await senden(env, endpoint);
          if (s === 404 || s === 410) { await abmelden(env, endpoint); weg++; } else if (s < 300) gesendet++;
        } catch (e) { /* nächster Versuch morgen */ }
      }
      cursor = l.list_complete ? null : l.cursor;
    } while (cursor);
    console.log(`Stunde ${stunde} UTC: ${gesendet} gesendet, ${weg} abgemeldet`);
  }
};
