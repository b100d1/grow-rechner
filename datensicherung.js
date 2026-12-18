// ============================================================
// GROW-RECHNER – Datensicherung (DE + EN)
// ============================================================
// Wird von menue.js auf jeder Seite nachgeladen. Macht drei Dinge:
//  1. Automatische Sicherung auf dem Gerät: einmal am Tag ein Abbild aller
//     Grow-Daten aus localStorage in IndexedDB („grow-rechner-sicherung“).
//     Die letzten 7 Tage bleiben, dazu je 5 Stände „vor dem Wiederherstellen“.
//  2. Bittet den Browser um dauerhaften Speicher (navigator.storage.persist),
//     damit z. B. Safari die Daten nicht nach 7 Tagen ohne Besuch löscht.
//  3. Dezente Erinnerung im Cockpit und Tagebuch, wenn die letzte
//     heruntergeladene Sicherung älter als 14 Tage ist.
// Auf datensicherung.html / en/backup.html kommt die Bedienung dazu:
// Datei herunterladen, Datei mit Vorschau wiederherstellen, Rückgängig,
// automatische Stände ansehen.
//
// Gesichert werden alle localStorage-Schlüssel, die mit „grow-rechner:“
// beginnen (plus „grow-wetter-ort“), und die Tagebuch-Fotos aus IndexedDB
// („grow-rechner-fotos“). Nicht enthalten: Zeltwächter-Bilder und
// Zeitraffer-Fotos (groß und nur ein Zwischenspeicher).
// Nichts verlässt das Gerät, außer der Nutzer lädt die Datei herunter.
// Dateiformat: { format: "grow-rechner-sicherung", version: 1, erstellt,
//   schluessel: { key: "Text wie in localStorage" }, fotos: { key: dataURL } }
// Alte Tagebuch-Sicherungen ({ grows, eintraege, … }) werden auch gelesen.
// ============================================================
(function () {
  "use strict";
  if (window.GR_SICHERUNG) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const META = "grow-rechner:sicherung";
  const FORMAT = "grow-rechner-sicherung";
  const WICHTIG = /^grow-rechner:(tagebuch2|tagebuch|guide|profil|projekte|vorrat|aufgaben|berechnungen|abgabebuch|verein|plan-beendet|waechter-tagebuch|gelbtafel|topfwaage|outdoor[\w-]*)$/;
  const AUTO_BEHALTEN = 7, IMPORT_BEHALTEN = 5;
  const heuteISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const sicher = s => String(s ?? "").replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));

  // ---------- localStorage ----------
  const gehoertDazu = k => !!k && k !== META && (k.indexOf("grow-rechner:") === 0 || k === "grow-wetter-ort");
  function datenLesen() {
    const d = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (gehoertDazu(k)) d[k] = localStorage.getItem(k);
      }
    } catch (e) {}
    return d;
  }
  const hatWichtiges = d => Object.keys(d).some(k => WICHTIG.test(k) && d[k] && d[k] !== "null" && d[k] !== "[]" && d[k] !== "{}");
  function metaLesen() { try { return JSON.parse(localStorage.getItem(META) || "{}") || {}; } catch (e) { return {}; } }
  function metaSchreiben(m) { try { localStorage.setItem(META, JSON.stringify(m)); } catch (e) {} }
  const json = s => { try { return JSON.parse(s); } catch (e) { return null; } };

  // Kurze Beschreibung eines Datenstands (für Vorschau und Liste)
  function zusammenfassen(d) {
    const tb = json(d["grow-rechner:tagebuch2"]) || {};
    const grows = Array.isArray(tb.grows) ? tb.grows : [];
    const eintraege = Array.isArray(tb.eintraege) ? tb.eintraege : [];
    const guide = json(d["grow-rechner:guide"]);
    let plan = null;
    if (guide && typeof guide === "object" && guide.start) {
      const [j, m, tg] = String(guide.start).split("-").map(Number);
      plan = t("gestartet am ", "started ") + new Date(j, (m || 1) - 1, tg || 1).toLocaleDateString(EN ? "en-GB" : "de-DE", { day: "numeric", month: "short", year: "numeric" });
    }
    const weitere = Object.keys(d).filter(k => !/^grow-rechner:(tagebuch2|guide)$/.test(k)).length;
    return { grows: grows.length, growNamen: grows.map(g => String(g.name || "Grow")), eintraege: eintraege.length, plan, weitere, schluessel: Object.keys(d).length };
  }

  // ---------- IndexedDB ----------
  function dbOeffnen(name, version, aufbau) {
    return new Promise((ok, nein) => {
      if (!window.indexedDB) return nein(new Error("idb"));
      let r;
      try { r = indexedDB.open(name, version); } catch (e) { return nein(e); }
      r.onupgradeneeded = () => aufbau(r.result);
      r.onsuccess = () => ok(r.result);
      r.onerror = () => nein(r.error);
      r.onblocked = () => nein(new Error("blocked"));
    });
  }
  // Fotos: gleiche Datenbank wie tagebuch.js, cockpit.js usw. (Version 1, Speicher „fotos“)
  const fotoDb = () => dbOeffnen("grow-rechner-fotos", 1, db => { if (!db.objectStoreNames.contains("fotos")) db.createObjectStore("fotos"); });
  const standDb = () => dbOeffnen("grow-rechner-sicherung", 1, db => { if (!db.objectStoreNames.contains("staende")) db.createObjectStore("staende", { keyPath: "id" }); });

  async function fotosLesen() {
    const db = await fotoDb();
    return new Promise(ok => {
      const aus = {};
      try {
        const st = db.transaction("fotos").objectStore("fotos");
        const r = st.openCursor();
        r.onsuccess = () => { const c = r.result; if (c) { if (c.value instanceof Blob) aus[String(c.key)] = c.value; c.continue(); } else ok(aus); };
        r.onerror = () => ok(aus);
      } catch (e) { ok(aus); }
    });
  }
  async function fotoSchluessel() {
    try {
      const db = await fotoDb();
      return await new Promise(ok => { try { const r = db.transaction("fotos").objectStore("fotos").getAllKeys(); r.onsuccess = () => ok((r.result || []).map(String)); r.onerror = () => ok([]); } catch (e) { ok([]); } });
    } catch (e) { return []; }
  }
  async function fotosSchreiben(fotos, nurFehlende) {
    const db = await fotoDb();
    const da = nurFehlende ? new Set(await fotoSchluessel()) : new Set();
    let n = 0;
    for (const [k, url] of Object.entries(fotos || {})) {
      if (da.has(k) || typeof url !== "string" || url.indexOf("data:image/") !== 0) continue;
      try {
        const blob = await (await fetch(url)).blob();
        await new Promise((ok, f) => { const tx = db.transaction("fotos", "readwrite"); tx.objectStore("fotos").put(blob, k); tx.oncomplete = ok; tx.onerror = () => f(tx.error); });
        n++;
      } catch (e) {}
    }
    return n;
  }

  async function staendeLesen() {
    try {
      const db = await standDb();
      const alle = await new Promise(ok => { try { const r = db.transaction("staende").objectStore("staende").getAll(); r.onsuccess = () => ok(r.result || []); r.onerror = () => ok([]); } catch (e) { ok([]); } });
      return alle.sort((a, b) => String(b.zeit).localeCompare(String(a.zeit)));
    } catch (e) { return []; }
  }
  async function standSpeichern(grund, daten) {
    const db = await standDb();
    const zeit = new Date().toISOString();
    // „auto“ und „vor-wechsel“ (Projektwechsel im Cockpit) höchstens einmal am Tag, damit sie keine anderen Stände verdrängen
    const eintrag = { id: grund === "auto" || grund === "vor-wechsel" ? grund + "-" + heuteISO() : grund + "-" + zeit, grund, zeit, daten };
    await new Promise((ok, f) => { const tx = db.transaction("staende", "readwrite"); tx.objectStore("staende").put(eintrag); tx.oncomplete = ok; tx.onerror = () => f(tx.error); });
    // Aufräumen: nur die neuesten behalten
    const alle = await staendeLesen();
    const weg = [...alle.filter(s => s.grund === "auto").slice(AUTO_BEHALTEN), ...alle.filter(s => s.grund === "vor-wechsel").slice(3),
      ...alle.filter(s => s.grund !== "auto" && s.grund !== "vor-wechsel").slice(IMPORT_BEHALTEN)];
    if (weg.length) await new Promise(ok => { const tx = db.transaction("staende", "readwrite"); weg.forEach(s => tx.objectStore("staende").delete(s.id)); tx.oncomplete = tx.onerror = () => ok(); });
    return eintrag;
  }
  async function standLoeschen(id) {
    const db = await standDb();
    await new Promise(ok => { const tx = db.transaction("staende", "readwrite"); tx.objectStore("staende").delete(id); tx.oncomplete = tx.onerror = () => ok(); });
  }

  // ---------- 1. Automatische Sicherung (einmal am Tag) ----------
  async function autoSicherung() {
    const m = metaLesen();
    if (m.auto === heuteISO()) return;
    const d = datenLesen();
    if (!hatWichtiges(d)) return;
    try {
      const alle = await staendeLesen();
      const letzte = alle.find(s => s.grund === "auto");
      if (!letzte || JSON.stringify(letzte.daten) !== JSON.stringify(d)) await standSpeichern("auto", d);
      const n = metaLesen(); n.auto = heuteISO(); n.seit = n.seit || heuteISO(); metaSchreiben(n);
    } catch (e) { /* ohne IndexedDB (z. B. privater Modus) einfach nichts tun */ }
  }

  // ---------- 2. Dauerhaften Speicher anfragen ----------
  // Firefox fragt dabei nach, deshalb dort nur auf Knopfdruck (Sicherungsseite).
  async function dauerhaftAnfragen(aufKnopfdruck) {
    try {
      if (!navigator.storage || !navigator.storage.persist) return null;
      if (await navigator.storage.persisted()) return true;
      if (!aufKnopfdruck && /Firefox\//.test(navigator.userAgent)) return false;
      return await navigator.storage.persist();
    } catch (e) { return null; }
  }

  // ---------- Datei bauen und herunterladen ----------
  const alsDataUrl = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(null); r.readAsDataURL(b); });
  async function dateiBauen(mitFotos) {
    const kopf = { format: FORMAT, version: 1, quelle: "grow-rechner.com", erstellt: new Date().toISOString(), schluessel: datenLesen() };
    // Große Datei in Teilen zusammensetzen, nicht als einen riesigen Text
    const teile = [JSON.stringify(kopf).slice(0, -1), ',"fotos":{'];
    let anzahl = 0;
    if (mitFotos) {
      let fotos = {};
      try { fotos = await fotosLesen(); } catch (e) {}
      for (const [k, b] of Object.entries(fotos)) {
        const url = await alsDataUrl(b);
        if (!url) continue;
        teile.push((anzahl ? "," : "") + JSON.stringify(k) + ":" + JSON.stringify(url));
        anzahl++;
      }
    }
    teile.push("}}");
    return { blob: new Blob(teile, { type: "application/json" }), fotos: anzahl };
  }
  function herunterladen(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  async function sichern(mitFotos) {
    const { blob, fotos } = await dateiBauen(mitFotos);
    herunterladen(blob, `grow-rechner-sicherung-${heuteISO()}.json`);
    const m = metaLesen(); m.download = new Date().toISOString(); m.mitFotos = !!mitFotos; delete m.spaeter; metaSchreiben(m);
    return { groesse: blob.size, fotos };
  }

  // ---------- Datei lesen und prüfen ----------
  // Gibt { schluessel, fotos, erstellt, alt } zurück oder wirft einen verständlichen Fehler.
  function dateiPruefen(text) {
    let x;
    try { x = JSON.parse(text); } catch (e) { throw new Error(t("Die Datei ist beschädigt oder keine Sicherung vom Grow-Rechner.", "The file is damaged or not a Grow Calculator backup.")); }
    if (x && x.format === FORMAT) {
      if (Number(x.version) > 1) throw new Error(t("Diese Sicherung stammt aus einer neueren Version. Lade die Seite neu und versuche es noch einmal.", "This backup is from a newer version. Reload the page and try again."));
      if (!x.schluessel || typeof x.schluessel !== "object") throw new Error(t("In der Sicherung fehlen die Daten.", "The backup has no data."));
      const schluessel = {};
      for (const [k, v] of Object.entries(x.schluessel)) if (gehoertDazu(k) && typeof v === "string") schluessel[k] = v;
      return { schluessel, fotos: x.fotos && typeof x.fotos === "object" ? x.fotos : {}, erstellt: x.erstellt || null, alt: false };
    }
    // Alte Tagebuch-Sicherung (Knopf im Tagebuch)
    if (x && Array.isArray(x.grows) && Array.isArray(x.eintraege)) {
      const fotos = x.fotos || {};
      const tb = { ...x }; delete tb.fotos; delete tb.quelle; delete tb.exportiert;
      return { schluessel: { "grow-rechner:tagebuch2": JSON.stringify(tb) }, fotos, erstellt: x.exportiert || null, alt: true };
    }
    throw new Error(t("Das ist keine Sicherung vom Grow-Rechner.", "This is not a Grow Calculator backup."));
  }

  // Tagebuch zusammenführen: was auf dem Gerät ist, bleibt; aus der Datei kommt nur Neues dazu.
  function tagebuchErgaenzen(geraetText, dateiText) {
    const g = json(geraetText), f = json(dateiText);
    if (!g || !Array.isArray(g.grows)) return dateiText;
    if (!f || !Array.isArray(f.grows)) return geraetText;
    const neu = { ...f, ...g };
    const vereinen = (a, b) => { const ids = new Set((a || []).map(x => String(x.id))); return (a || []).concat((b || []).filter(x => !ids.has(String(x.id)))); };
    neu.grows = vereinen(g.grows, f.grows);
    neu.eintraege = vereinen(g.eintraege, f.eintraege);
    if (Array.isArray(g.genetiken) || Array.isArray(f.genetiken)) neu.genetiken = vereinen(g.genetiken, f.genetiken);
    neu.ziele = { ...(f.ziele || {}), ...(g.ziele || {}) };
    return JSON.stringify(neu);
  }

  // Vorschau: was passiert beim Wiederherstellen?
  function vergleichen(datei) {
    const geraet = datenLesen();
    const neu = [], ersetzt = [], gleich = [];
    for (const [k, v] of Object.entries(datei.schluessel)) {
      if (!(k in geraet)) neu.push(k); else if (geraet[k] === v) gleich.push(k); else ersetzt.push(k);
    }
    const nurGeraet = Object.keys(geraet).filter(k => !(k in datei.schluessel));
    return { geraet: zusammenfassen(geraet), datei: zusammenfassen(datei.schluessel), neu, ersetzt, gleich, nurGeraet, geraetHatDaten: hatWichtiges(geraet), fotos: Object.keys(datei.fotos || {}).length };
  }

  // modus "ersetzen": Grow-Daten des Geräts werden genau wie in der Datei (Einstellungen
  //   ohne Gegenstück in der Datei bleiben). modus "ergaenzen": nichts wird überschrieben.
  async function wiederherstellen(datei, modus) {
    const vorher = datenLesen();
    let stand = null;
    if (hatWichtiges(vorher)) stand = await standSpeichern("vor-import", vorher).catch(() => null);
    if (hatWichtiges(vorher) && !stand) throw new Error(t("Die Sicherheitskopie vor dem Wiederherstellen ging nicht. Abgebrochen, es wurde nichts geändert.", "Could not make the safety copy before restoring. Cancelled, nothing was changed."));
    const schreiben = {};
    for (const [k, v] of Object.entries(datei.schluessel)) {
      if (modus === "ergaenzen") {
        if (k === "grow-rechner:tagebuch2" && k in vorher) schreiben[k] = tagebuchErgaenzen(vorher[k], v);
        else if (!(k in vorher)) schreiben[k] = v;
      } else schreiben[k] = v;
    }
    const entfernen = modus === "ersetzen" ? Object.keys(vorher).filter(k => WICHTIG.test(k) && !(k in datei.schluessel)) : [];
    try {
      for (const [k, v] of Object.entries(schreiben)) localStorage.setItem(k, v);
      entfernen.forEach(k => localStorage.removeItem(k));
    } catch (e) {
      // Speicher voll: alten Stand zurückschreiben, damit nichts halb übernommen ist
      try { for (const k of Object.keys(schreiben)) { if (k in vorher) localStorage.setItem(k, vorher[k]); else localStorage.removeItem(k); } } catch (x) {}
      throw new Error(t("Der Speicher im Browser ist voll. Es wurde nichts geändert. Lösche alte Grows oder Fotos und versuche es noch einmal.", "Browser storage is full. Nothing was changed. Delete old grows or photos and try again."));
    }
    let fotos = 0;
    try { fotos = await fotosSchreiben(datei.fotos, modus === "ergaenzen"); } catch (e) {}
    const m = metaLesen(); m.letzterImport = { zeit: new Date().toISOString(), stand: stand && stand.id }; metaSchreiben(m);
    return { geschrieben: Object.keys(schreiben).length, entfernt: entfernen.length, fotos, stand: stand && stand.id };
  }

  // Einen gespeicherten Stand zurückholen (z. B. „Rückgängig“). Fotos bleiben unberührt.
  async function standZurueck(id) {
    const alle = await staendeLesen();
    const s = alle.find(x => x.id === id);
    if (!s) throw new Error(t("Dieser Stand ist nicht mehr da.", "This snapshot no longer exists."));
    const jetzt = datenLesen();
    if (hatWichtiges(jetzt)) await standSpeichern("vor-import", jetzt);
    try {
      Object.keys(jetzt).filter(k => !(k in s.daten)).forEach(k => localStorage.removeItem(k));
      for (const [k, v] of Object.entries(s.daten)) localStorage.setItem(k, v);
    } catch (e) {
      try { for (const [k, v] of Object.entries(jetzt)) localStorage.setItem(k, v); } catch (x) {}
      throw new Error(t("Der Speicher im Browser ist voll. Es wurde nichts geändert.", "Browser storage is full. Nothing was changed."));
    }
    return s;
  }

  window.GR_SICHERUNG = {
    datenLesen, zusammenfassen, sichern, dateiBauen, dateiPruefen, vergleichen, wiederherstellen,
    staendeLesen, standZurueck, standLoeschen, metaLesen, dauerhaftAnfragen, hatWichtiges,
    schnappschuss: async grund => { const d = datenLesen(); return hatWichtiges(d) ? standSpeichern(grund || "vor-import", d) : null; }
  };

  // ---------- 3. Erinnerung im Cockpit und im Tagebuch ----------
  const SEITE = location.pathname.split("/").pop() || "index.html";
  const SICHERUNGSSEITE = EN ? "backup.html" : "datensicherung.html";
  const tageSeit = iso => iso ? Math.floor((Date.now() - new Date(iso).getTime()) / 86400000) : null;
  function erinnern() {
    if (!/^(heute|today|tagebuch|diary)\.html$/.test(SEITE)) return;
    const d = datenLesen();
    if (!hatWichtiges(d)) return;
    const m = metaLesen();
    const alter = tageSeit(m.download);
    const seit = tageSeit(m.seit);
    if (alter != null && alter < 14) return;
    if (alter == null && (seit == null || seit < 3)) return;      // ganz neue Nutzer nicht gleich am ersten Tag stören
    if (m.spaeter && tageSeit(m.spaeter) < 7) return;
    const main = document.querySelector("main");
    if (!main || document.getElementById("dsErinnerung")) return;
    const box = document.createElement("section");
    box.className = "card ds-erinnerung"; box.id = "dsErinnerung";
    box.innerHTML = `<p style="margin:0"><b>💾 ${alter == null ? t("Du hast noch keine Sicherung heruntergeladen.", "You haven't downloaded a backup yet.") : t(`Deine letzte Sicherung ist ${alter} Tage alt.`, `Your last backup is ${alter} days old.`)}</b>
      ${t("Deine Daten liegen nur in diesem Browser. Eine Sicherungsdatei schützt dich bei Handywechsel oder wenn der Browser Daten löscht.", "Your data only lives in this browser. A backup file protects you when you switch phones or the browser clears data.")}</p>
      <p style="margin:.6rem 0 0;display:flex;gap:.5rem;flex-wrap:wrap;align-items:center">
        <button type="button" class="teilen-knopf" id="dsJetzt">⬇ ${t("Jetzt sichern", "Back up now")}</button>
        <a href="${SICHERUNGSSEITE}">${t("Mehr zur Datensicherung", "More about backups")}</a>
        <button type="button" id="dsSpaeter" style="margin-left:auto">${t("Später", "Later")}</button>
        <span id="dsInfo" aria-live="polite" style="font-size:.9rem"></span></p>`;
    main.insertBefore(box, main.firstChild);
    box.querySelector("#dsSpaeter").addEventListener("click", () => { const n = metaLesen(); n.spaeter = new Date().toISOString(); metaSchreiben(n); box.remove(); });
    box.querySelector("#dsJetzt").addEventListener("click", async e => {
      e.target.disabled = true;
      try { await sichern(true); box.querySelector("#dsInfo").textContent = "✓ " + t("Gespeichert. Lege die Datei am besten in deine Cloud oder schick sie dir per Mail.", "Saved. Best keep the file in your cloud or email it to yourself."); setTimeout(() => box.remove(), 6000); }
      catch (x) { e.target.disabled = false; box.querySelector("#dsInfo").textContent = t("Das hat nicht geklappt. Versuch es auf der Seite Datensicherung.", "That didn't work. Try on the backup page."); }
    });
  }

  // ---------- Start ----------
  const spaeter = fn => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 1500));
  spaeter(() => {
    autoSicherung();
    if (hatWichtiges(datenLesen())) dauerhaftAnfragen(false);
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", erinnern); else erinnern();
})();
