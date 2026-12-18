// ============================================================
// GROW-RECHNER – Insta-Planer: Instagram-Posts zu festen Zeiten veröffentlichen
// ============================================================
// Nutzt die offizielle "Instagram API mit Instagram-Login" (graph.instagram.com).
// Braucht ein Business- oder Creator-Konto, keine Facebook-Seite.
//
//   GET  /                 Verwaltungsseite (Passwort nötig für alle Aktionen)
//   GET  /m/<id>           Bild/Video öffentlich ausliefern (Instagram holt es hier ab)
//   POST /api/token        {token}                   Zugangsschlüssel speichern + prüfen
//   GET  /api/status                                 Konto, Schlüssel-Alter, Plan
//   POST /api/post         multipart: datei, text, zeit (ISO, UTC), art (BILD|REEL)
//   POST /api/loeschen     {id}
//   POST /api/jetzt        {id}                      Post sofort veröffentlichen
//   Cron alle 5 Minuten: fällige Posts veröffentlichen, Reels nachprüfen,
//                        Schlüssel alle 7 Tage verlängern (läuft sonst nach 60 Tagen ab)
//
// KV "INSTA":  token -> {wert, erneuert, nutzer, name}
//              post:<id> -> {id, zeit, text, art, status, fehler, container, mediaId, ...}
//              datei:<id> -> Bild/Video (Bytes, mit metadata.typ)
// Secret: ADMIN_PASSWORT
// ============================================================
const API = "https://graph.instagram.com";
const MAX_VERSUCHE = 3;

const json = (daten, status = 200) => new Response(JSON.stringify(daten), { status, headers: { "content-type": "application/json; charset=utf-8" } });
const neueId = () => crypto.randomUUID().replace(/-/g, "");

async function gleich(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  const u = new Uint8Array(x), v = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i];
  return d === 0;
}

async function ig(pfad, params = {}, methode = "GET") {
  const url = new URL(API + pfad);
  let init = { method: methode };
  if (methode === "GET") for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  else init.body = new URLSearchParams(params);
  const r = await fetch(url, init);
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.error) throw new Error(d.error?.message || `HTTP ${r.status}`);
  return d;
}

async function holeToken(env) {
  const t = await env.INSTA.get("token", "json");
  if (!t?.wert) throw new Error("Noch kein Zugangsschlüssel eingetragen.");
  return t;
}

async function allePosts(env) {
  const liste = [];
  let cursor;
  do {
    const r = await env.INSTA.list({ prefix: "post:", cursor });
    for (const k of r.keys) {
      const p = await env.INSTA.get(k.name, "json");
      if (p) liste.push(p);
    }
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
  return liste.sort((a, b) => a.zeit.localeCompare(b.zeit));
}

const speichere = (env, p) => env.INSTA.put("post:" + p.id, JSON.stringify(p));

// Schritt 1: Container anlegen. Bilder sind meist sofort fertig, Reels brauchen etwas.
async function starte(env, p, basis) {
  p.versuche = (p.versuche || 0) + 1;
  const t = await holeToken(env);
  const params = { caption: p.text, access_token: t.wert };
  if (p.art === "REEL") Object.assign(params, { media_type: "REELS", video_url: `${basis}/m/${p.id}`, share_to_feed: "true" });
  else params.image_url = `${basis}/m/${p.id}`;
  const c = await ig(`/${t.nutzer}/media`, params, "POST");
  p.container = c.id;
  p.status = "wird_verarbeitet";
  await speichere(env, p);
  await pruefeUndVeroeffentliche(env, p);
}

// Schritt 2: wenn der Container fertig ist, veröffentlichen
async function pruefeUndVeroeffentliche(env, p) {
  const t = await holeToken(env);
  const s = await ig(`/${p.container}`, { fields: "status_code,status", access_token: t.wert });
  if (s.status_code === "IN_PROGRESS") return;
  if (s.status_code === "ERROR" || s.status_code === "EXPIRED") throw new Error("Instagram konnte die Datei nicht verarbeiten: " + (s.status || s.status_code));
  const m = await ig(`/${t.nutzer}/media_publish`, { creation_id: p.container, access_token: t.wert }, "POST");
  p.mediaId = m.id;
  p.status = "veroeffentlicht";
  p.veroeffentlicht = new Date().toISOString();
  p.fehler = null;
  try {
    const info = await ig(`/${m.id}`, { fields: "permalink", access_token: t.wert });
    p.link = info.permalink;
  } catch (e) { /* Link ist nur Komfort */ }
  await speichere(env, p);
  // Datei wird nach dem Veröffentlichen nicht mehr gebraucht
  await env.INSTA.delete("datei:" + p.id);
}

async function bearbeite(env, p, basis) {
  try {
    if (p.status === "geplant") await starte(env, p, basis);
    else if (p.status === "wird_verarbeitet") await pruefeUndVeroeffentliche(env, p);
  } catch (e) {
    p.fehler = String(e.message || e);
    p.status = (p.versuche || 0) >= MAX_VERSUCHE ? "fehler" : "geplant";
    p.container = null;
    await speichere(env, p);
  }
  return p;
}

async function verlaengereToken(env, erzwingen = false) {
  const t = await env.INSTA.get("token", "json");
  if (!t?.wert) return;
  const alter = Date.now() - new Date(t.erneuert).getTime();
  if (!erzwingen && alter < 7 * 864e5) return;
  const d = await ig("/refresh_access_token", { grant_type: "ig_refresh_token", access_token: t.wert });
  t.wert = d.access_token;
  t.erneuert = new Date().toISOString();
  t.laeuftAb = new Date(Date.now() + (d.expires_in || 5184000) * 1000).toISOString();
  await env.INSTA.put("token", JSON.stringify(t));
}

async function api(req, env, url) {
  const pw = req.headers.get("x-passwort") || "";
  if (!env.ADMIN_PASSWORT || !(await gleich(pw, env.ADMIN_PASSWORT))) return json({ fehler: "Falsches Passwort" }, 401);
  const pfad = url.pathname;

  if (pfad === "/api/status") {
    const t = await env.INSTA.get("token", "json");
    return json({ konto: t ? { name: t.name, erneuert: t.erneuert, laeuftAb: t.laeuftAb } : null, posts: await allePosts(env) });
  }

  if (pfad === "/api/token" && req.method === "POST") {
    const { token } = await req.json();
    const wert = String(token || "").trim();
    if (wert.length < 20) return json({ fehler: "Das sieht nicht wie ein Schlüssel aus." }, 400);
    try {
      const me = await ig("/me", { fields: "user_id,username,account_type", access_token: wert });
      const t = { wert, erneuert: new Date().toISOString(), nutzer: me.user_id || me.id, name: me.username, typ: me.account_type };
      await env.INSTA.put("token", JSON.stringify(t));
      // Kurzlebige Schlüssel gleich in einen 60-Tage-Schlüssel tauschen, falls möglich
      try { await verlaengereToken(env, true); } catch (e) { /* ist schon langlebig oder noch zu frisch */ }
      return json({ ok: true, name: me.username, typ: me.account_type });
    } catch (e) {
      return json({ fehler: "Instagram lehnt den Schlüssel ab: " + e.message }, 400);
    }
  }

  if (pfad === "/api/post" && req.method === "POST") {
    const f = await req.formData();
    const datei = f.get("datei");
    const text = String(f.get("text") || "");
    const zeit = new Date(String(f.get("zeit") || ""));
    const art = f.get("art") === "REEL" ? "REEL" : "BILD";
    if (!datei || typeof datei === "string") return json({ fehler: "Bitte ein Bild oder Video auswählen." }, 400);
    if (isNaN(zeit)) return json({ fehler: "Bitte Datum und Uhrzeit angeben." }, 400);
    if (text.length > 2200) return json({ fehler: "Text ist zu lang (max. 2200 Zeichen)." }, 400);
    if (art === "BILD" && datei.type !== "image/jpeg") return json({ fehler: "Instagram nimmt über die Schnittstelle nur JPG-Bilder." }, 400);
    if (art === "REEL" && !/^video\/(mp4|quicktime)$/.test(datei.type)) return json({ fehler: "Reels bitte als MP4 oder MOV." }, 400);
    if (datei.size > 24 * 1024 * 1024) return json({ fehler: "Datei ist zu groß (max. 24 MB)." }, 400);
    const id = neueId();
    await env.INSTA.put("datei:" + id, await datei.arrayBuffer(), { metadata: { typ: datei.type } });
    const p = { id, zeit: zeit.toISOString(), text, art, status: "geplant", dateiname: datei.name, erstellt: new Date().toISOString() };
    await speichere(env, p);
    return json({ ok: true, post: p });
  }

  if (pfad === "/api/loeschen" && req.method === "POST") {
    const { id } = await req.json();
    await env.INSTA.delete("post:" + id);
    await env.INSTA.delete("datei:" + id);
    return json({ ok: true });
  }

  if (pfad === "/api/jetzt" && req.method === "POST") {
    const { id } = await req.json();
    const p = await env.INSTA.get("post:" + id, "json");
    if (!p) return json({ fehler: "Post nicht gefunden." }, 404);
    if (p.status === "fehler") { p.status = "geplant"; p.versuche = 0; }
    p.zeit = new Date().toISOString();
    await speichere(env, p);
    return json({ ok: true, post: await bearbeite(env, p, url.origin) });
  }

  return json({ fehler: "Unbekannt" }, 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/" || url.pathname === "/index.html") return new Response(SEITE, { headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" } });
    if (url.pathname.startsWith("/m/")) {
      const id = url.pathname.slice(3).replace(/\.\w+$/, "");
      const { value, metadata } = await env.INSTA.getWithMetadata("datei:" + id, "arrayBuffer");
      if (!value) return new Response("Nicht gefunden", { status: 404 });
      return new Response(value, { headers: { "content-type": metadata?.typ || "application/octet-stream", "cache-control": "no-store" } });
    }
    if (url.pathname.startsWith("/api/")) return api(req, env, url);
    return new Response("Nicht gefunden", { status: 404 });
  },

  async scheduled(event, env, ctx) {
    const basis = env.BASIS_URL;
    const jetzt = new Date().toISOString();
    for (const p of await allePosts(env)) {
      if ((p.status === "geplant" && p.zeit <= jetzt) || p.status === "wird_verarbeitet") await bearbeite(env, p, basis);
    }
    try { await verlaengereToken(env); } catch (e) { console.log("Token-Verlängerung:", e.message); }
  }
};

const SEITE = `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Insta-Planer · Grow Rechner</title>
<style>
:root{--g:#2e7d32;--h:#f4f7f4;--r:#c62828}
*{box-sizing:border-box}body{font-family:system-ui,sans-serif;margin:0;background:var(--h);color:#1b1b1b}
main{max-width:720px;margin:auto;padding:16px}h1{font-size:1.4rem}h2{font-size:1.1rem;margin-top:0}
.karte{background:#fff;border-radius:12px;padding:16px;margin:14px 0;box-shadow:0 1px 4px #0001}
label{display:block;margin:10px 0 4px;font-weight:600}input,textarea,select{width:100%;padding:10px;border:1px solid #ccc;border-radius:8px;font:inherit}
textarea{min-height:120px}button{background:var(--g);color:#fff;border:0;border-radius:8px;padding:10px 16px;font:inherit;cursor:pointer;margin-top:12px}
button.leise{background:#e0e0e0;color:#222}button.rot{background:var(--r)}
.post{display:flex;gap:12px;border-top:1px solid #eee;padding:12px 0}.post:first-child{border-top:0}
.post img,.post video{width:84px;height:84px;object-fit:cover;border-radius:8px;background:#ddd;flex:none}
.post .info{flex:1;min-width:0}.post p{margin:4px 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:.9rem;max-height:4.5em;overflow:hidden}
.marke{display:inline-block;font-size:.8rem;padding:2px 8px;border-radius:99px;background:#e8f5e9;color:var(--g)}
.marke.fehler{background:#ffebee;color:var(--r)}.marke.ok{background:var(--g);color:#fff}
.hinweis{font-size:.9rem;color:#555}.fehlertext{color:var(--r);font-size:.85rem}.versteckt{display:none}
</style></head><body><main>
<h1>📅 Insta-Planer</h1>
<div id="login" class="karte"><h2>Anmelden</h2><label for="pw">Passwort</label><input id="pw" type="password" autocomplete="current-password"><button onclick="anmelden()">Weiter</button><div id="loginfehler" class="fehlertext"></div></div>
<div id="app" class="versteckt">
<div class="karte"><h2>Instagram-Konto</h2><div id="konto" class="hinweis">…</div>
<details id="tokenbox"><summary>Zugangsschlüssel eintragen oder ersetzen</summary>
<label for="token">Schlüssel aus dem Meta-Entwicklerbereich</label><textarea id="token" style="min-height:70px" placeholder="IGAA…"></textarea>
<button onclick="tokenSpeichern()">Speichern und prüfen</button><div id="tokenmeldung" class="hinweis"></div></details></div>
<div class="karte"><h2>Neuen Post einplanen</h2>
<label for="art">Art</label><select id="art"><option value="BILD">Bild (JPG)</option><option value="REEL">Reel (Video, MP4)</option></select>
<label for="datei">Datei</label><input id="datei" type="file" accept="image/jpeg,video/mp4,video/quicktime">
<label for="text">Text mit Hashtags</label><textarea id="text" maxlength="2200"></textarea>
<label for="zeit">Wann? (deine Uhrzeit)</label><input id="zeit" type="datetime-local">
<button onclick="einplanen()">Einplanen</button><div id="planmeldung" class="hinweis"></div></div>
<div class="karte"><h2>Geplant</h2><div id="geplant" class="hinweis">Noch nichts geplant.</div></div>
<div class="karte"><h2>Schon veröffentlicht</h2><div id="fertig" class="hinweis">Noch nichts.</div></div>
<p class="hinweis">Der Planer schaut alle 5 Minuten nach. Ein Post erscheint also bis zu 5 Minuten nach der eingestellten Zeit.</p>
</div></main>
<script>
const $=id=>document.getElementById(id);
let pw=localStorage.getItem("insta-pw")||"";
const zeitText=iso=>new Date(iso).toLocaleString("de-DE",{weekday:"short",day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"})+" Uhr";
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
async function rufe(pfad,opt={}){opt.headers=Object.assign({"x-passwort":pw},opt.headers||{});const r=await fetch(pfad,opt);const d=await r.json().catch(()=>({fehler:"Antwort unlesbar"}));if(r.status===401){$("app").classList.add("versteckt");$("login").classList.remove("versteckt");}if(!r.ok)throw new Error(d.fehler||r.status);return d;}
async function anmelden(){pw=$("pw").value||pw;try{await laden();localStorage.setItem("insta-pw",pw);$("login").classList.add("versteckt");$("app").classList.remove("versteckt");}catch(e){$("loginfehler").textContent=e.message;}}
const STATUS={geplant:"geplant",wird_verarbeitet:"wird gerade hochgeladen",veroeffentlicht:"veröffentlicht",fehler:"Fehler"};
function karte(p){const vorschau=p.status==="veroeffentlicht"?"":(p.art==="REEL"?'<video src="/m/'+p.id+'" muted preload="metadata"></video>':'<img src="/m/'+p.id+'" alt="">');
const kl=p.status==="fehler"?"fehler":p.status==="veroeffentlicht"?"ok":"";
return '<div class="post">'+vorschau+'<div class="info"><span class="marke '+kl+'">'+(p.art==="REEL"?"Reel · ":"Bild · ")+STATUS[p.status]+'</span> <strong>'+zeitText(p.status==="veroeffentlicht"?p.veroeffentlicht:p.zeit)+'</strong><p>'+esc(p.text)+'</p>'
+(p.fehler?'<div class="fehlertext">'+esc(p.fehler)+'</div>':'')+(p.link?'<a href="'+esc(p.link)+'" target="_blank" rel="noopener">Auf Instagram ansehen</a>':'')
+(p.status!=="veroeffentlicht"?'<div><button class="leise" onclick="jetzt(\\''+p.id+'\\')">Jetzt posten</button> <button class="rot" onclick="loeschen(\\''+p.id+'\\')">Löschen</button></div>':'')+'</div></div>';}
async function laden(){const d=await rufe("/api/status");
$("konto").innerHTML=d.konto?'Verbunden mit <strong>@'+esc(d.konto.name)+'</strong>. Schlüssel zuletzt erneuert: '+zeitText(d.konto.erneuert)+'. Er wird automatisch verlängert.':'<span class="fehlertext">Noch kein Konto verbunden. Trag unten deinen Zugangsschlüssel ein.</span>';
if(!d.konto)$("tokenbox").open=true;
const offen=d.posts.filter(p=>p.status!=="veroeffentlicht"),fertig=d.posts.filter(p=>p.status==="veroeffentlicht").reverse();
$("geplant").innerHTML=offen.length?offen.map(karte).join(""):"Noch nichts geplant.";$("fertig").innerHTML=fertig.length?fertig.map(karte).join(""):"Noch nichts.";}
async function tokenSpeichern(){$("tokenmeldung").textContent="Prüfe …";try{const d=await rufe("/api/token",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({token:$("token").value})});$("token").value="";$("tokenmeldung").textContent="Klappt! Verbunden mit @"+d.name+" ("+d.typ+").";laden();}catch(e){$("tokenmeldung").innerHTML='<span class="fehlertext">'+esc(e.message)+'</span>';}}
async function einplanen(){const f=$("datei").files[0];if(!f){$("planmeldung").textContent="Bitte eine Datei auswählen.";return;}if(!$("zeit").value){$("planmeldung").textContent="Bitte Datum und Uhrzeit angeben.";return;}
const fd=new FormData();fd.append("datei",f);fd.append("text",$("text").value);fd.append("art",$("art").value);fd.append("zeit",new Date($("zeit").value).toISOString());
$("planmeldung").textContent="Lade hoch …";try{await rufe("/api/post",{method:"POST",body:fd});$("planmeldung").textContent="Eingeplant ✔";$("datei").value="";$("text").value="";$("zeit").value="";laden();}catch(e){$("planmeldung").innerHTML='<span class="fehlertext">'+esc(e.message)+'</span>';}}
async function jetzt(id){if(!confirm("Diesen Post jetzt sofort auf Instagram veröffentlichen?"))return;try{const d=await rufe("/api/jetzt",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id})});if(d.post.fehler)alert(d.post.fehler);}catch(e){alert(e.message);}laden();}
async function loeschen(id){if(!confirm("Post aus dem Plan löschen?"))return;await rufe("/api/loeschen",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id})});laden();}
$("art").onchange=()=>{$("datei").accept=$("art").value==="REEL"?"video/mp4,video/quicktime":"image/jpeg";};
if(pw)anmelden();
</script></body></html>`;
