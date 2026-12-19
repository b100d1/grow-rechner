// ============================================================
// GROW-RECHNER – Cockpit (heute.html / en/today.html), DE + EN
// Ergänzt den Grow-Guide um:
//   • Schnellzugriff: die häufigsten Handgriffe mit einem Tipp (Foto, Eintrag, Messwerte, Termin, Rechner, Dünger, Diagnose, Angaben)
//   • „Passt gerade“: die Werkzeuge, die in der aktuellen Phase wirklich helfen, mit einem Satz warum
// Liest grow-rechner:guide und grow-rechner:profil, braucht grow-guide-kern.js (GROWGUIDE).
// Schreibt nur bei „📷 Foto von heute“ (Tagebuch-Eintrag) und beim Schließen der Einführung (grow-rechner:cockpit-tour).
// Steht unter dem Grow-Guide (#ggPlatz), damit die Aufgaben von heute oben bleiben.
// ============================================================
// Erinnerungen (Push + App-Symbol) stehen zugeklappt in <details id="ggErinnern">:
// bei Links auf #ggPush / #ggSymbol (auch von anderen Seiten) automatisch aufklappen.
(function () {
  const box = document.getElementById("ggErinnern");
  if (!box) return;
  const auf = () => { if (/^#gg(Push|Symbol|Erinnern)$/.test(location.hash)) { box.open = true; const z = document.querySelector(location.hash); if (z) setTimeout(() => z.scrollIntoView({ block: "start" }), 50); } };
  auf(); window.addEventListener("hashchange", auf);
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest('a[href$="#ggPush"],a[href$="#ggSymbol"]'); if (a) box.open = true; }, true);
})();

(function () {
  "use strict";
  const platz = document.getElementById("ggPlatz");
  if (!platz || !window.GROWGUIDE) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const s = lies("grow-rechner:guide"), p = lies("grow-rechner:profil") || {};
  if (!s || !s.start) return;
  // Beendeter Grow („Grow beenden“): nur während der geführten Trocknung (guide.trocknung, GROWGUIDE.trocknung) weiter zeigen
  const trocknet = !!(s.beendet && s.trocknung && !s.trocknung.aus && GROWGUIDE.trocknung);
  if (s.beendet ? !trocknet : !s.an) return;

  const heute = (() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); })();
  const tageZwischen = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const tage = tageZwischen(s.start, heute);
  if (tage < 0) return;
  const r = trocknet
    ? { phase: { k: "trocknen", name: GROWGUIDE.trocknung({ start: s.trocknung.start, glas: s.trocknung.glas, heute, lang: EN ? "en" : "de" }).tagText } }
    : GROWGUIDE.tag({ tage, auto: s.auto, outdoor: !!s.outdoor, startDatum: s.start, bluete: s.bluete ? tageZwischen(s.start, s.bluete) : null, medium: s.medium, lang: EN ? "en" : "de" });
  const phase = r.phase.k, indoor = !s.outdoor;

  // Seitennamen DE / EN
  const L = n => (EN ? {
    tagebuch: "diary.html", duenger: "nutrient-calculator.html", diagnose: "diagnosis.html", meingrow: "my-grow.html", start: "start-grow.html",
    vpd: "vpd-calculator.html", giess: "watering-calculator.html", licht: "light-calculator.html", stretch: "stretch-calculator.html", trichom: "trichome-check.html",
    ernte: "harvest-calculator.html", trocknen: "drying-calculator.html", waage: "pot-weight.html", gelb: "sticky-trap-counter.html", wetter: "tent-weather.html", waechter: "tent-guard.html",
  } : {
    tagebuch: "tagebuch.html", duenger: "duenger-rechner.html", diagnose: "diagnose.html", meingrow: "mein-grow.html", start: "grow-starten.html",
    vpd: "vpd-rechner.html", giess: "giess-rechner.html", licht: "licht-rechner.html", stretch: "stretch-rechner.html", trichom: "trichom-check.html",
    ernte: "erntezeit-rechner.html", trocknen: "trocknungs-rechner.html", waage: "topf-waage.html", gelb: "gelbtafel-zaehler.html", wetter: "zelt-wetter.html", waechter: "zeltwaechter.html",
  })[n];

  // Etappe 2: Eintrag, Messwerte, Termin, Rechner direkt erreichbar („Termin“ öffnet das Formular „Eigene Aufgabe“, cockpit-verlauf.js)
  const SCHNELL = [
    ["📝", t("Eintrag", "Log entry"), L("tagebuch") + "#eNotiz"],
    ["🌡️", t("Messwerte", "Readings"), L("tagebuch") + "#eTemp"],
    trocknet ? null : ["📌", t("Termin", "Add date"), "#cvTermine", "termin"],
    ["🧮", t("Rechner", "Calculators"), EN ? "calculators.html" : "rechner.html"],
    trocknet ? null : ["🧪", t("Dünger heute", "Feed today"), L("duenger")],
    ["🔍", t("Problem?", "Problem?"), L("diagnose")],
    indoor && p.waechter ? ["📱", t("Zeltwächter", "Tent guard"), L("waechter")] : null,
    ["✏️", t("Angaben / neu", "Details / new"), L("start")],
    trocknet ? null : ["🏁", t("Beenden", "End grow"), "#ggVerwalten"],
  ].filter(Boolean);

  // Werkzeuge je Phase: [Symbol, Name, warum jetzt, Seite]
  const W = {
    vpd: ["🌡️", t("VPD-Rechner", "VPD calculator"), t("Passt Luftfeuchte zur Temperatur?", "Does humidity match the temperature?"), "vpd"],
    giess: ["💧", t("Gieß-Rechner", "Watering calculator"), t("Wie viel Wasser pro Topf?", "How much water per pot?"), "giess"],
    waage: ["⚖️", t("Topf-Waage", "Pot weight"), t("Gießen nach Gewicht statt nach Gefühl.", "Water by weight instead of guessing."), "waage"],
    licht: ["💡", t("Licht-Rechner", "Light calculator"), t("Richtiger Abstand zur Lampe.", "Right distance to the light."), "licht"],
    stretch: ["📏", t("Stretch-Rechner", "Stretch calculator"), t("Passt sie nach der Umstellung unter die Lampe?", "Will it fit under the light after the flip?"), "stretch"],
    duenger: ["🧪", t("Dünger-Rechner", "Nutrient calculator"), t("Die Menge für diese Woche.", "This week's amount."), "duenger"],
    gelb: ["🪤", t("Gelbtafel-Zähler", "Sticky trap counter"), t("Schädlinge früh erkennen.", "Spot pests early."), "gelb"],
    trichom: ["🔬", t("Trichom-Check", "Trichome check"), t("Ist sie reif? Foto genügt.", "Is it ripe? A photo is enough."), "trichom"],
    ernte: ["🌾", t("Erntezeit-Rechner", "Harvest calculator"), t("Wann ist sie fertig?", "When will it be ready?"), "ernte"],
    trocknen: ["🍂", t("Trocknungs-Rechner", "Drying calculator"), t("Richtig trocknen und fermentieren.", "Dry and cure properly."), "trocknen"],
    wetter: ["🌦️", t("Zelt-Wetterbericht", "Tent weather forecast"), t("Wird es die nächsten Tage zu kalt oder heiß?", "Too cold or hot in the next days?"), "wetter"],
  };
  const JE_PHASE = {
    keimen: ["giess", "vpd", "wetter"],
    keimling: ["giess", "vpd", indoor ? "licht" : "wetter"],
    wachstum: ["duenger", "giess", indoor ? "licht" : "gelb", s.auto || !indoor ? "waage" : "stretch"],
    stretch: ["duenger", indoor ? "stretch" : "waage", "vpd", "gelb"],
    bluete: ["duenger", "vpd", "gelb", "ernte"],
    reife: ["trichom", "ernte", "duenger", "trocknen"],
    trocknen: trocknet ? ["trocknen"] : ["trocknen", "trichom"],
  };
  const liste = (JE_PHASE[phase] || []).map(k => W[k]).filter(Boolean);

  const karte = document.createElement("section");
  karte.className = "card ck-karte";
  karte.id = "cockpit";
  karte.innerHTML = `
    <h2 style="margin-top:0">⚡ ${t("Schnellzugriff", "Quick access")}</h2>
    <div class="ck-schnell"><label class="ck-foto"><input type="file" accept="image/*" capture="environment" hidden><span aria-hidden="true">📷</span>${t("Foto von heute", "Today's photo")}</label>${SCHNELL.map(([sym, name, href, cv]) => `<a href="${href}"${cv ? ` data-cv="${cv}"` : ""}><span aria-hidden="true">${sym}</span>${name}</a>`).join("")}</div>
    <p class="ck-info" role="status" hidden></p>
    <h2 class="ck-unter">🧰 ${t("Passt gerade", "Useful right now")} <small>${r.phase.name}</small></h2>
    <ul class="ck-werkzeuge">${liste.map(([sym, name, warum, ziel]) => `<li><a href="${L(ziel)}"><span aria-hidden="true">${sym}</span><b>${name}</b><small>${warum}</small></a></li>`).join("")}</ul>`;
  platz.parentNode.insertBefore(karte, platz.nextSibling);
  // Der Schnellzugriff ersetzt die feste Linkliste „Direkt ausrechnen“ am Seitenende (bleibt für Besucher ohne Grow)
  const listeAus = () => { const l = document.querySelector("main > section.card.passende"); if (l) l.hidden = true; };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", listeAus); else listeAus();

  // ---------- 📷 Foto von heute: Kamera auf, Foto als Tagebuch-Eintrag speichern (gleiche Daten wie tagebuch.js) ----------
  const fotoInput = karte.querySelector(".ck-foto input"), info = karte.querySelector(".ck-info");
  const zeigeInfo = html => { info.innerHTML = html; info.hidden = false; };
  const verkleinern = datei => new Promise((ok, f) => {
    const img = new Image();
    img.onload = () => { const sk = Math.min(1, 1200 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * sk); c.height = Math.round(img.height * sk); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(b => b ? ok(b) : f(new Error("Bild")), "image/jpeg", 0.8); URL.revokeObjectURL(img.src); };
    img.onerror = f; img.src = URL.createObjectURL(datei);
  });
  const fotoDb = () => new Promise((ok, nein) => {
    if (!window.indexedDB) return nein(new Error("idb"));
    const q = indexedDB.open("grow-rechner-fotos", 1);
    q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains("fotos")) q.result.createObjectStore("fotos"); };
    q.onsuccess = () => ok(q.result); q.onerror = () => nein(q.error);
  });
  fotoInput.addEventListener("change", async () => {
    const datei = fotoInput.files[0]; if (!datei) return;
    const D = lies("grow-rechner:tagebuch2");
    let aktiv = null; try { aktiv = localStorage.getItem("grow-rechner:tagebuch2-aktiv"); } catch (e) {}
    const g = D && Array.isArray(D.grows) ? (D.grows.find(x => x.id === aktiv) || D.grows[D.grows.length - 1]) : null;
    if (!g) { zeigeInfo(t(`Du hast noch keinen Grow im <a href="${L("tagebuch")}">Tagebuch</a>. Leg dort zuerst einen an.`, `You have no grow in the <a href="${L("tagebuch")}">diary</a> yet. Create one there first.`)); fotoInput.value = ""; return; }
    zeigeInfo(t("Foto wird gespeichert …", "Saving photo …"));
    D.eintraege = Array.isArray(D.eintraege) ? D.eintraege : [];
    const eid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const e = { id: eid, grow: g.id, datum: heute, temp: null, rf: null, vpd: null, versatz: 2, ec: null, ph: null, ppfd: null, wasser: null, notiz: t("📷 Foto aus dem Cockpit", "📷 Photo from the cockpit") };
    try {
      const blob = await verkleinern(datei), db = await fotoDb();
      await new Promise((ok, f) => { const tx = db.transaction("fotos", "readwrite"); tx.objectStore("fotos").put(blob, "f-" + eid); tx.oncomplete = ok; tx.onerror = () => f(tx.error); });
      e.foto = "f-" + eid;
    } catch (err) { zeigeInfo(t("Das Foto konnte nicht gespeichert werden. Versuch es im Tagebuch.", "The photo could not be saved. Try it in the diary.")); fotoInput.value = ""; return; }
    D.eintraege.push(e);
    try { localStorage.setItem("grow-rechner:tagebuch2", JSON.stringify(D)); }
    catch (err) { zeigeInfo(t("Speichern nicht möglich. Ist der Speicher voll?", "Could not save. Is storage full?")); fotoInput.value = ""; return; }
    const name = String(g.name || "").replace(/[<>&"]/g, "");
    zeigeInfo(t(`✅ Foto bei „${name}“ im Tagebuch gespeichert. <a href="${L("tagebuch")}">Ansehen →</a>`, `✅ Photo saved to “${name}” in your diary. <a href="${L("tagebuch")}">View →</a>`));
    fotoInput.value = "";
  });

  // ---------- Kurze Einführung beim ersten Öffnen (einmal, dann nie wieder) ----------
  const TOUR = "grow-rechner:cockpit-tour";
  let gesehen = false; try { gesehen = !!localStorage.getItem(TOUR); } catch (e) { gesehen = true; }
  if (!gesehen && !trocknet) {
    const tour = document.createElement("section");
    tour.className = "card ck-tour"; tour.id = "ckTour";
    tour.innerHTML = `<h2 style="margin-top:0">👋 ${t("So funktioniert dein Cockpit", "How your cockpit works")}</h2>
      <ol>
        <li><b>${t("Heute", "Today")}:</b> ${t("Hier stehen die Aufgaben für heute. Abhaken, fertig.", "Your tasks for today. Tick them off, done.")}</li>
        <li><b>${t("Plan &amp; Termine", "Plan &amp; dates")}:</b> ${t("Alle Termine und die Düngung für den ganzen Grow.", "All dates and feeding for the whole grow.")}</li>
        <li><b>${t("Schnellzugriff", "Quick access")}:</b> ${t("Mit „📷 Foto von heute“ landet ein Foto mit einem Fingertipp im Tagebuch.", "“📷 Today's photo” puts a photo in your diary with one tap.")}</li>
      </ol>
      <button type="button" class="ck-tour-ok">${t("Verstanden", "Got it")}</button>`;
    const reiter = document.querySelector(".cockpit-reiter");
    (reiter || platz).parentNode.insertBefore(tour, reiter ? reiter.nextSibling : platz);
    tour.querySelector(".ck-tour-ok").addEventListener("click", () => { try { localStorage.setItem(TOUR, "1"); } catch (e) {} tour.remove(); });
  }
  // Aufgaben von heute zuerst: Grow-Zwilling und Ernte-Countdown kommen unter den Schnellzugriff
  let nach = karte;
  for (const el of [document.querySelector(".zw-box"), document.getElementById("countdown")]) {
    if (el && el.parentNode) { nach.parentNode.insertBefore(el, nach.nextSibling); nach = el; }
  }

  const stil = document.createElement("style");
  stil.textContent = `.ck-schnell{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:.5rem}
    .ck-schnell a{display:flex;flex-direction:column;align-items:center;gap:.2rem;padding:.75rem .3rem;border:1px solid var(--border);border-radius:14px;text-decoration:none;color:var(--text);font-size:.88rem;font-weight:600;text-align:center}
    .ck-schnell a:hover{border-color:var(--accent)}.ck-schnell span{font-size:1.5rem;line-height:1.1}
    .ck-unter{margin:1.4rem 0 .6rem}.ck-unter small{font-size:.8rem;font-weight:400;color:var(--muted);margin-left:.4rem}
    .ck-werkzeuge{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:.5rem}
    .ck-werkzeuge a{display:grid;grid-template-columns:auto 1fr;column-gap:.6rem;align-items:center;padding:.65rem .8rem;border:1px solid var(--border);border-radius:14px;text-decoration:none;color:var(--text)}
    .ck-werkzeuge a:hover{border-color:var(--accent)}.ck-werkzeuge span{grid-row:span 2;font-size:1.4rem}.ck-werkzeuge small{color:var(--muted);font-size:.8rem}
    .ck-schnell .ck-foto{display:flex;flex-direction:column;align-items:center;gap:.2rem;padding:.75rem .3rem;border:1px solid var(--accent);border-radius:14px;color:var(--text);font-size:.88rem;font-weight:600;text-align:center;cursor:pointer;background:rgba(155,225,93,.08)}
    .ck-info{margin:.7rem 0 0;font-size:.92rem}
    .ck-tour{border:1px solid var(--accent)}.ck-tour ol{margin:.4rem 0 .9rem;padding-left:1.3rem}.ck-tour li{margin:.35rem 0}`;
  document.head.appendChild(stil);
})();
