// ============================================================
// GROW-RECHNER – Cockpit (heute.html / en/today.html), DE + EN
// Ergänzt den Grow-Guide um:
//   • Schnellzugriff: die häufigsten Handgriffe mit einem Tipp (Tagebuch, Dünger, Diagnose, Termine, Angaben)
//   • „Passt gerade“: die Werkzeuge, die in der aktuellen Phase wirklich helfen, mit einem Satz warum
// Liest grow-rechner:guide und grow-rechner:profil, braucht grow-guide-kern.js (GROWGUIDE). Schreibt nichts.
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

  const SCHNELL = [
    ["📝", t("Eintrag", "Log entry"), L("tagebuch")],
    trocknet ? null : ["🧪", t("Dünger heute", "Feed today"), L("duenger")],
    ["🔍", t("Problem?", "Problem?"), L("diagnose")],
    ["📅", t("Termine", "Dates"), L("meingrow")],
    indoor && p.waechter ? ["📱", t("Zeltwächter", "Tent guard"), L("waechter")] : null,
    ["✏️", t("Angaben / neu", "Details / new"), L("start")],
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
    <div class="ck-schnell">${SCHNELL.map(([sym, name, href]) => `<a href="${href}"><span aria-hidden="true">${sym}</span>${name}</a>`).join("")}</div>
    <h2 class="ck-unter">🧰 ${t("Passt gerade", "Useful right now")} <small>${r.phase.name}</small></h2>
    <ul class="ck-werkzeuge">${liste.map(([sym, name, warum, ziel]) => `<li><a href="${L(ziel)}"><span aria-hidden="true">${sym}</span><b>${name}</b><small>${warum}</small></a></li>`).join("")}</ul>`;
  platz.parentNode.insertBefore(karte, platz.nextSibling);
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
    .ck-werkzeuge a:hover{border-color:var(--accent)}.ck-werkzeuge span{grid-row:span 2;font-size:1.4rem}.ck-werkzeuge small{color:var(--muted);font-size:.8rem}`;
  document.head.appendChild(stil);
})();
