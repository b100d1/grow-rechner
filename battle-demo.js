// ============================================================
// GROW-RECHNER – Battle-Demo im Tagebuch (tagebuch.html?demo, nur Deutsch)
// ============================================================
// Lädt einen Beispiel-Battle (Teilnehmer Nr. 07 mitten im Battle) in einen EIGENEN Speicher
// („gr-demo:tagebuch2“ und IndexedDB „grow-rechner-demo-fotos“). Echte Tagebücher bleiben unberührt.
// Die Daten liegen in battle-demo/tagebuch.json, die Fotos in battle-demo/f/<prüfwert>.jpg.
// Alle Daten werden so verschoben, dass „heute“ in der Demo immer derselbe Battle-Tag ist.
// Muss VOR tagebuch.js geladen werden (liest synchron).
// ============================================================
(function () {
  "use strict";
  if (document.documentElement.lang === "en" || !/[?&]demo\b/.test(location.search)) return;
  let d;
  try { const x = new XMLHttpRequest(); x.open("GET", "battle-demo/tagebuch.json?v=1", false); x.send(); d = JSON.parse(x.responseText); } catch (e) { return; }
  const TAG = 86400000;
  const iso = t => { const z = new Date(t); return `${z.getFullYear()}-${String(z.getMonth() + 1).padStart(2, "0")}-${String(z.getDate()).padStart(2, "0")}`; };
  const ab = s => { const [j, m, t] = s.split("-").map(Number); return new Date(j, m - 1, t).getTime(); };
  const heute = new Date(); heute.setHours(0, 0, 0, 0);
  const tage = Math.round((heute.getTime() - ab(d.heute)) / TAG), ms = tage * TAG;
  const sd = s => (typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s) ? iso(ab(s) + ms) : s);
  const sm = t => (typeof t === "number" ? t + ms : t);
  const D = d.D;
  for (const g of D.grows) {
    g.start = sd(g.start);
    const b = g.battle;
    if (b) {
      b.start = sd(b.start); b.bluete = sd(b.bluete); b.ok18 = sm(b.ok18); b.okRegeln = sm(b.okRegeln); b.okServer = sm(b.okServer);
      if (b.td) { b.td.datum = sd(b.td.datum); b.td.erfasst = sm(b.td.erfasst); }
      if (b.nurWasser) for (const k of Object.keys(b.nurWasser)) b.nurWasser[k] = sm(b.nurWasser[k]);
      if (b.gesendet) b.gesendet.zeit = sm(b.gesendet.zeit);
      b.siegel = {}; b.log = [];   // Wochen werden in der Demo neu versiegelt
      b.code = "demo"; b.demo = true;
    }
  }
  for (const e of D.eintraege) {
    e.datum = sd(e.datum); e.erstellt = sm(e.erstellt); if (e.geaendert) e.geaendert = sm(e.geaendert);
    if (e.battle) { e.battle.auf = sm(e.battle.auf); if (e.battle.sg) e.battle.sg = { ...e.battle.sg, t: sm(e.battle.sg.t) }; }
  }
  try {
    localStorage.setItem("gr-demo:tagebuch2", JSON.stringify(D));
    localStorage.setItem("gr-demo:tagebuch2-aktiv", d.aktiv);
    localStorage.setItem("grow-rechner:tagebuch-reiter", "battle");
  } catch (e) { return; }

  // Fotos in die Demo-Datenbank, danach neu zeichnen
  const fotos = d.fotos || [];
  const db = new Promise((ok, f) => { const r = indexedDB.open("grow-rechner-demo-fotos", 1); r.onupgradeneeded = () => r.result.createObjectStore("fotos"); r.onsuccess = () => ok(r.result); r.onerror = () => f(r.error); });
  Promise.all(fotos.map(async x => {
    const bl = await (await fetch(`battle-demo/f/${x.h}.jpg`)).blob();
    const d2 = await db;
    await new Promise(ok => { const tx = d2.transaction("fotos", "readwrite"); tx.objectStore("fotos").put(bl, x.key); tx.oncomplete = ok; tx.onerror = ok; });
  })).then(() => { if (window.TAGEBUCH) TAGEBUCH.alles(); }).catch(() => {});

  // Hinweis oben auf der Seite
  const zeigen = () => {
    const main = document.querySelector("main"); if (!main || document.getElementById("demoHinweis")) return;
    const box = document.createElement("section");
    box.className = "card bt-demo"; box.id = "demoHinweis";
    box.innerHTML = `<p style="margin:0"><b>🎬 Demo: So sieht der Battle-Modus für Teilnehmer aus.</b> Beispiel-Teilnehmer Nr. 07, mitten im Battle. Probier alles aus: Foto machen, Woche antippen, Story teilen. Nichts davon wird gespeichert oder gesendet, dein echtes Tagebuch bleibt unberührt.</p>
      <p style="margin:.6rem 0 0;display:flex;gap:.6rem;flex-wrap:wrap"><a class="teilen-knopf" href="battle-jury.html?demo">🏆 Zur Jury-Demo</a><a class="zuruecksetzen" href="tagebuch.html?demo">↺ Demo neu starten</a><a class="zuruecksetzen" href="living-soil-battle.html">So funktioniert's</a></p>`;
    main.insertBefore(box, main.firstChild);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", zeigen); else zeigen();
})();
