// ============================================================
// GROW-RECHNER – Battle-Kern (nur Deutsch, für tagebuch.html und battle-jury.html)
// ============================================================
// Gemeinsame Bausteine für den Battle-Modus:
//   • Battle-Wochen aus Battle-Start und Wochenzahl (Woche 1 = Tag 1 bis 7 ab Start)
//   • Pflicht-Fotos je Woche nach §9: ganze Pflanze, Blatt von oben, ab der Blüte die Hauptblüte
//   • Prüfwerte (SHA-256) für Fotos und Wochen, Wochen als Kette (jede Woche enthält den Prüfwert der Vorwoche)
//   • Siegel vom Siegel-Worker (siegel-worker/): Server-Zeit + Unterschrift über den Prüfwert.
//     Damit lässt sich ohne Server prüfen, dass ein Foto oder eine Woche spätestens zu dieser Zeit fertig war.
//   • Battle-Paket bauen (Teilnehmer) und prüfen (Jury)
// Ehrlich gesagt: fälschungsarm, nicht fälschungssicher. Wer schummelt, fällt auf (spätes Siegel,
// geänderter Prüfwert, Gerätezeit weicht ab), kann es aber nicht unsichtbar machen.
// Paketformat: { format: "grow-rechner-battle", v: 1, erstellt, teilnehmer: {nr, insta}, battle: {...},
//   wochen: [{ w, von, bis, phase, pflicht, inhalt, h, siegel, status }], fotos: { prüfwert: dataURL }, log, pruefsumme }
// ============================================================
(function () {
  "use strict";
  const SIEGEL_URL = "https://grow-rechner-siegel.grow-rechner-ki.workers.dev";
  const SCHLUESSEL = { kty: "EC", crv: "P-256", x: "8u-Ap6OMuVme2r-yGJpKYALc0rV5tCwV_Kxsfb1bucU", y: "HiVpHNO4XEaPmU_VqkCA_pn0wwOoHFIa89W-0f1BJV8" };
  const TAG = 86400000;
  const ARTEN = [
    { k: "pflanze", name: "Ganze Pflanze", kurz: "Pflanze", sym: "🌿", tipp: "Ganze Pflanze von vorn. Immer derselbe Abstand und dieselbe Höhe wie letzte Woche." },
    { k: "blatt", name: "Blatt von oben", kurz: "Blatt", sym: "🍃", tipp: "Ein gesundes Blatt aus der Mitte, gerade von oben." },
    { k: "bluete", name: "Hauptblüte nah", kurz: "Hauptblüte", sym: "🌸", tipp: "Immer dieselbe Hauptblüte, ganz nah und scharf." }
  ];
  const DUENGER = /d[üu]ng|booster|additiv|zusatz|pk ?13|bloom|grow ?a|bio ?grow|bio ?bloom|top ?max|enzym|melasse|tee\b|komposttee|wurmtee|mykorr|hum(in|us)s[äa]ure|calmag|cal-?mag|stimulat/i;

  // ---------- Datum ----------
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const ab = s => { const [j, m, t] = s.split("-").map(Number); return new Date(j, m - 1, t); };   // lokale Mitternacht
  const plusTage = (s, n) => { const d = ab(s); d.setDate(d.getDate() + n); return iso(d); };
  const kurz = s => ab(s).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
  const lang = s => ab(s).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
  const zeit = ms => new Date(ms).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

  // ---------- Wochen ----------
  // b = { start: "JJJJ-MM-TT", wochen: Zahl }. bis = erster Tag NACH der Woche, ende = Zeitpunkt (ms) Mitternacht danach
  function wochen(b) {
    if (!b || !/^\d{4}-\d\d-\d\d$/.test(b.start || "")) return [];
    const n = Math.max(1, Math.min(40, +b.wochen || 16)), out = [];
    for (let w = 1; w <= n; w++) { const von = plusTage(b.start, (w - 1) * 7), bis = plusTage(b.start, w * 7); out.push({ w, von, bis, ende: ab(bis).getTime(), beginn: ab(von).getTime() }); }
    return out;
  }
  function wocheVon(b, s) { return wochen(b).find(x => s >= x.von && s < x.bis) || null; }
  function aktuelleWoche(b, jetzt = Date.now()) {
    const l = wochen(b); if (!l.length) return { vorher: true, woche: null };
    if (jetzt < l[0].beginn) return { vorher: true, woche: null, tage: Math.ceil((l[0].beginn - jetzt) / TAG) };
    const w = l.find(x => jetzt >= x.beginn && jetzt < x.ende);
    return w ? { woche: w } : { vorbei: true, woche: null };
  }
  // Blüte: ab der Woche, in der die Blüte beginnt (bluete = Datum JJJJ-MM-TT, Beginn 12/12 oder erste Blütenstände)
  const inBluete = (b, w) => !!(b && b.bluete && b.bluete < w.bis);
  const pflicht = (b, w) => inBluete(b, w) ? ["pflanze", "blatt", "bluete"] : ["pflanze", "blatt"];

  // ---------- Prüfwerte ----------
  const hex = buf => [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, "0")).join("");
  async function sha(daten) {
    const bytes = typeof daten === "string" ? new TextEncoder().encode(daten) : daten instanceof Blob ? new Uint8Array(await daten.arrayBuffer()) : daten;
    return hex(await crypto.subtle.digest("SHA-256", bytes));
  }
  // JSON mit sortierten Schlüsseln, damit derselbe Inhalt immer denselben Prüfwert ergibt
  function kanon(x) {
    if (x === undefined) return "null";
    if (x === null || typeof x !== "object") return JSON.stringify(x);
    if (Array.isArray(x)) return "[" + x.map(kanon).join(",") + "]";
    return "{" + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ":" + kanon(x[k])).join(",") + "}";
  }

  // ---------- Siegel ----------
  const b64uBytes = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), c => c.charCodeAt(0));
  async function siegelHolen(h, art) {
    if (!navigator.onLine && navigator.onLine !== undefined) return null;
    try {
      const ctl = new AbortController(), uhr = setTimeout(() => ctl.abort(), 7000);
      const r = await fetch(SIEGEL_URL + "/siegel", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ h, a: art }), signal: ctl.signal, cache: "no-store" });
      clearTimeout(uhr);
      if (!r.ok) return null;
      const d = await r.json();
      return d && typeof d.t === "number" && typeof d.s === "string" && (await siegelPruefen(h, art, d)) ? { t: d.t, s: d.s } : null;
    } catch (e) { return null; }
  }
  let pubKey = null;
  async function siegelPruefen(h, art, sg) {
    if (!sg || typeof sg.t !== "number" || typeof sg.s !== "string") return false;
    try {
      pubKey = pubKey || await crypto.subtle.importKey("jwk", window.GR_SIEGEL_SCHLUESSEL || SCHLUESSEL, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
      return await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pubKey, b64uBytes(sg.s), new TextEncoder().encode(`grow-rechner-siegel|1|${art}|${h}|${sg.t}`));
    } catch (e) { return false; }
  }

  // Jury-Bewertungen: der Server unterschreibt "grow-rechner-jury|1|<J1..J10>|<Prüfwert>|<Zeit>"
  async function juryPruefen(juror, h, sg) {
    if (!sg || typeof sg.t !== "number" || typeof sg.s !== "string" || !/^J\d{1,2}$/.test(juror || "")) return false;
    try {
      pubKey = pubKey || await crypto.subtle.importKey("jwk", window.GR_SIEGEL_SCHLUESSEL || SCHLUESSEL, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
      return await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pubKey, b64uBytes(sg.s), new TextEncoder().encode(`grow-rechner-jury|1|${juror}|${h}|${sg.t}`));
    } catch (e) { return false; }
  }
  async function juryAnfrage(pfad, daten) {
    const ctl = new AbortController(), uhr = setTimeout(() => ctl.abort(), 10000);
    try {
      const r = await fetch(SIEGEL_URL + pfad, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(daten), signal: ctl.signal, cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      return { ok: r.ok, status: r.status, ...d };
    } catch (e) { return { ok: false, status: 0 }; } finally { clearTimeout(uhr); }
  }

  // ---------- Woche aus dem Tagebuch ----------
  // Battle-Fotos: Einträge mit e.battle = { art, auf (Aufnahme, ms), quelle: "kamera"|"datei", h (Prüfwert Foto), sg (Siegel) }
  const r2 = v => v == null || v === "" || isNaN(v) ? null : Math.round(Number(v) * 100) / 100;
  function eintragKanon(e) {
    return { id: String(e.id), datum: e.datum, temp: r2(e.temp), rf: r2(e.rf), ec: r2(e.ec), ph: r2(e.ph), ppfd: r2(e.ppfd), wasser: r2(e.wasser),
      notiz: String(e.notiz || "").slice(0, 2000), erstellt: e.erstellt || null, geaendert: e.geaendert || null,
      foto: e.battle ? { art: e.battle.art, auf: e.battle.auf || null, quelle: e.battle.quelle || "", h: e.battle.h || null } : null };
  }
  function wocheInhalt(g, eintraege, w, vorH) {
    const b = g.battle;
    const ein = eintraege.filter(e => e.grow === g.id && e.datum >= w.von && e.datum < w.bis).sort((a, c) => a.datum.localeCompare(c.datum) || String(a.id).localeCompare(String(c.id)));
    const td = b.td && b.td.datum >= w.von && b.td.datum < w.bis ? { datum: b.td.datum, inhalt: b.td.inhalt, menge: b.td.menge } : null;
    return { nr: String(b.nr || ""), w: w.w, von: w.von, bis: w.bis, vor: vorH || "", eintraege: ein.map(eintragKanon), td, nurWasser: !!(b.nurWasser && b.nurWasser[w.w]) };
  }
  // Was ist in einer Woche da? (für Anzeige im Tagebuch und auf der Jury-Seite gleich)
  function wocheStand(b, w, inhaltEintraege) {
    const fotos = {}; inhaltEintraege.forEach(e => { if (e.foto && e.foto.art) fotos[e.foto.art] = e; });   // das neueste Foto je Art zählt
    const p = pflicht(b, w), fehlt = p.filter(a => !fotos[a]);
    const tagebuch = inhaltEintraege.some(e => !e.foto && (e.notiz || ["temp", "rf", "ec", "ph", "ppfd", "wasser"].some(k => e[k] != null)));
    return { pflicht: p, fotos, fehlt, tagebuch };
  }

  // ---------- Paket prüfen (Jury) ----------
  function dataUrlBytes(u) {
    const i = u.indexOf(","); const s = atob(u.slice(i + 1)); const a = new Uint8Array(s.length);
    for (let k = 0; k < s.length; k++) a[k] = s.charCodeAt(k); return a;
  }
  async function paketPruefen(p) {
    const fehler = [], hinweise = [];
    if (!p || p.format !== "grow-rechner-battle" || p.v !== 1 || !Array.isArray(p.wochen)) throw new Error("Kein Battle-Paket");
    // Prüfergebnisse (pr, _…) hängen nach dem Prüfen am Paket, gehören aber nicht zur Prüfsumme
    const sauber = JSON.parse(JSON.stringify(p, (k, v) => (k === "pr" || k.startsWith("_") ? undefined : v)));   // _server, _empfangen, _pr: nur intern
    const { pruefsumme, ...rest } = sauber;
    const summeOk = pruefsumme === await sha(kanon(rest));
    if (!summeOk) fehler.push("Prüfsumme stimmt nicht: Die Datei wurde nach dem Erstellen verändert oder ist beschädigt.");
    const fotoOk = {};
    for (const [h, url] of Object.entries(p.fotos || {})) { try { fotoOk[h] = (await sha(dataUrlBytes(url))) === h; } catch (e) { fotoOk[h] = false; } if (!fotoOk[h]) fehler.push("Ein Foto passt nicht zu seinem Prüfwert (verändert)."); }
    const b = p.battle || {};
    let vorH = "";
    for (const w of p.wochen) {
      w.pr = { inhaltOk: false, siegelOk: false, siegelSpaet: null, kette: true, fotos: [] };
      if (w.inhalt) {
        const h = await sha(kanon(w.inhalt));
        w.pr.hJetzt = h;
        if (w.siegel) {
          w.pr.inhaltOk = h === w.siegel.h;
          w.pr.siegelOk = await siegelPruefen(w.siegel.h, "woche", w.siegel.sg);
          if (w.siegel.sg && w.pr.siegelOk) w.pr.siegelSpaet = w.siegel.sg.t - ab(w.bis).getTime();
          if (w.inhalt.vor !== vorH) w.pr.kette = false;
          vorH = w.siegel.h;
        }
        for (const e of w.inhalt.eintraege) if (e.foto && e.foto.h) {
          const sg = (w.fotoSiegel || {})[e.foto.h];
          const ok = sg ? await siegelPruefen(e.foto.h, "foto", sg) : false;
          w.pr.fotos.push({ h: e.foto.h, art: e.foto.art, da: !!(p.fotos && p.fotos[e.foto.h]), echt: fotoOk[e.foto.h] !== false, siegel: ok ? sg.t : null, spaet: ok ? sg.t - ab(w.bis).getTime() : null, abweichung: ok && e.foto.auf ? Math.abs(sg.t - e.foto.auf) : null, quelle: e.foto.quelle, auf: e.foto.auf });
        }
      }
    }
    return { summeOk, fehler, hinweise };
  }

  window.BATTLE = { SIEGEL_URL, ARTEN, DUENGER, TAG, iso, ab, plusTage, kurz, lang, zeit, wochen, wocheVon, aktuelleWoche, inBluete, pflicht, sha, kanon, siegelHolen, siegelPruefen, eintragKanon, wocheInhalt, wocheStand, paketPruefen, dataUrlBytes, juryPruefen, juryAnfrage };
})();
