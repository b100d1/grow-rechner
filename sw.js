// ============================================================
// GROW-RECHNER – Offline-Speicher für die installierte App
// ============================================================
// Strategie "Netz zuerst": Online gibt es immer die neueste Version,
// offline wird die zuletzt gespeicherte Version angezeigt.
// Wird registriert, wenn die Seite als App installiert ist (siehe ui.js)
// oder die Grow-Guide-Push-Nachricht eingeschaltet wird (guide-push.js).
// ============================================================
importScripts("grow-guide-kern.js?v=4");
const GUIDE_CACHE = "grow-rechner-guide";
const CACHE = "grow-rechner-v174";
const DATEIEN = [
  "./", "index.html", "style.css", "fonts/fraunces-latin-wght-normal.woff2", "fonts/source-sans-3-latin-400-normal.woff2", "fonts/source-sans-3-latin-600-normal.woff2", "fonts/source-sans-3-latin-700-normal.woff2", "teilen.js", "ui.js", "empfehlungen.js", "duenger-vorlagen.js", "duenger-auswahl.js", "duenger-kalender.js",
  "vpd-rechner.html", "stromkosten-rechner.html", "duenger-rechner.html", "erntezeit-rechner.html",
  "licht-rechner.html", "zelt-rechner.html", "giess-rechner.html", "ec-rechner.html", "dwc-rechner.html", "dwc.js", "ertrags-rechner.html", "ertrag.js", "klima-rechner.html", "klima.js", "verein.html", "tagebuch.html", "tagebuch.js", "sorten-daten.js", "stammbaum.js", "grow-teilen.js", "grow-ansehen.js", "grow-ansehen.html", "sorten.html", "kreuzung.html", "kreuzung.js", "en/diary.html", "verein.js", "verein-kern.js", "qrcode.js", "kosten-rechner.html", "trocknungs-rechner.html", "kalender.js", "mein-grow.html", "diagnose.html", "en/my-grow.html", "en/diagnosis.html", "startseite.js", "start-v2.css", "start-v2.js", "grow-guide-kern.js", "grow-guide.js", "menue.js", "teilen-extra.js", "rechner-layout.js", "wegweiser.js", "animationen.js", "teilen-bild.js", "ueber-mich.html", "en/about.html", "en/guides.html", "wochenaufgaben.js", "grow-karte.js", "diagnose-bilder.js", "ratgeber.html", "ratgeber-growzelt-keller-winter.html", "ratgeber-wann-ernten.html", "ratgeber-bluetezeit.html", "ratgeber-growzelt-komplettset.html", "ratgeber-strom-sparen.html", "ratgeber-lichtzyklus.html", "ratgeber-autoflower-oder-photoperiodisch.html", "ratgeber-wurzelfaeule-dwc.html", "ratgeber-ec-wert.html", "ratgeber-erster-grow.html", "ki-foto.js", "setup-planer.html", "setup-planer.js", "en/setup-planner.html", "impressum.html", "datenschutz.html",
  "en/", "en/index.html", "en/vpd-calculator.html", "en/electricity-cost-calculator.html", "en/nutrient-calculator.html",
  "en/harvest-calculator.html", "en/light-calculator.html", "en/grow-tent-calculator.html", "en/privacy.html", "en/watering-calculator.html", "en/ec-calculator.html", "en/dwc-calculator.html", "en/grow-cost-calculator.html", "en/drying-calculator.html", "en/yield-calculator.html", "en/heating-cooling-calculator.html",
  "heute.html", "en/today.html", "guide-push.js", "frage.html", "en/ask.html", "frage.js", "zeitraffer.js", "verein-abgabebuch.html", "abgabebuch.js", "grow-jahr.js", "licht-messen.html", "en/light-meter.html", "einheiten.js", "strompreis.js", "trichom-check.js", "zeltwaechter.js", "sprache.js", "klima-live.js", "abzeichen.js", "meine-startseite.js", "neuigkeiten.js", "ble-sensor.js", "grow-bericht.js", "ernte-countdown.js", "verein-bericht.js", "fernblick.js", "waechter-tagebuch.js", "geruch.js", "lichtleck.js", "grow-zwilling.js", "wasser.js", "autopot.js", "sprach-eintrag.js", "nfc-topf.js", "lockout.js", "tagebuch-ordnung.js", "topf-waage.js", "zelt-laut.js", "stretch.js", "zelt-wetter.js", "gelbtafel.js", "grow-profil.js", "grow-assistent.js", "grow-willkommen.js", "cockpit.js", "cockpit-ordnung.js", "zelt-jetzt.js", "plan-beenden.js", "tagebuch-reiter.js", "willkommen-tour.js", "cockpit-extras.js", "cockpit-pflanze.js", "vorrat.js", "tagebuch-extras.js", "urlaubs-check.js", "urlaubs-check.html", "en/vacation-check.html", "datensicherung.js", "datensicherung-seite.js", "eigene-aufgaben.js", "berechnungen.js", "datensicherung.html", "en/backup.html", "grow-starten.html", "en/start-grow.html", "gelbtafel-zaehler.html", "en/sticky-trap-counter.html", "zelt-wetter.html", "en/tent-weather.html", "stretch-rechner.html", "en/stretch-calculator.html", "topf-waage.html", "zelt-lautstaerke.html", "en/pot-weight.html", "en/tent-noise.html", "leitstand.js", "geruchs-ampel.html", "lichtleck-scanner.html", "vereins-leitstand.html", "en/smell-forecast.html", "en/light-leak-scanner.html", "fernblick.html", "en/remote-view.html", "strompreis-lichtplan.html", "trichom-check.html", "zeltwaechter.html", "sprachsteuerung.html", "klima-live.html", "en/electricity-price-light-schedule.html", "en/trichome-check.html", "en/tent-guard.html", "en/voice-assistant.html", "en/live-climate.html", "licht-messen.js", "favicon.svg", "favicon-32.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "manifest.webmanifest", "rechner.html", "en/calculators.html", "mein-bereich.html", "en/my-area.html", "mein-bereich.js", "projekte.js", "cockpit-verlauf.js", "plan-kalender.js", "diagnose-tagebuch.js", "grow-lexikon.html", "en/grow-glossary.html", "funktionen.js", "ausruestung.js", "ausruestung.html", "battle-kern.js", "battle.js", "battle.css", "battle-jury.js", "battle-jury.html", "living-soil-battle.html", "battle-demo.js", "battle-film.js", "mp4-muxer.js"
];

self.addEventListener("install", e => {
  // Einzeln speichern: fehlt eine Datei, darf die Installation trotzdem nicht scheitern
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(DATEIEN.map(f => c.add(f)))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== GUIDE_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;   // z. B. Statistik nicht anfassen
  e.respondWith(
    fetch(e.request)
      .then(antwort => {
        const kopie = antwort.clone();
        caches.open(CACHE).then(c => c.put(e.request, kopie));
        return antwort;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

// ---------- Grow-Guide als tägliche Push-Nachricht ----------
// Der Server schickt eine leere Nachricht, der Text entsteht hier aus den lokal gespeicherten Guide-Daten.
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const tageZwischen = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);

// Zeltwerte der letzten 12 Stunden vom Fernblick-Worker (Kennung legt zelt-jetzt.js im Cockpit ab)
const FERN_URL = "https://grow-rechner-fern.grow-rechner-ki.workers.dev";
async function zeltZeile(en, phaseK) {
  let k = null;
  try { const r = await caches.match(location.origin + "/zelt-kennung.json", { cacheName: GUIDE_CACHE }); k = r && await r.json(); } catch (e) {}
  if (!k || !/^[a-z0-9]{16,40}$/.test(k.id || "")) return null;
  try {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 5000);
    const d = await (await fetch(FERN_URL + "/lesen?id=" + k.id, { cache: "no-store", signal: ctl.signal })).json();
    const alle = d.werte || [], jetzt = d.jetzt || Date.now(), letzt = alle[alle.length - 1];
    if (!letzt || jetzt - letzt.t > 30 * 60e3) return { warn: true, text: en ? "⚠️ Tent guard isn't sending." : "⚠️ Zeltwächter sendet nicht." };
    const w = alle.filter(p => p.t >= jetzt - 12 * 3600e3 && p.temp != null && p.rh != null);
    if (!w.length) return null;
    const f = n => Math.round(n), tMin = Math.min(...w.map(p => p.temp)), tMax = Math.max(...w.map(p => p.temp)), rhMax = Math.max(...w.map(p => p.rh));
    const rhGrenze = ["stretch", "bluete", "reife", "trocknen"].includes(phaseK) ? 60 : 72;
    const warn = tMax > 30 || tMin < 16 || rhMax > rhGrenze;
    return { warn, text: (warn ? "⚠️ " : "🌡️ ") + (en ? `Tent last 12 h: ${f(tMin)} to ${f(tMax)} °C, up to ${f(rhMax)} %` : `Zelt (12 Std.): ${f(tMin)} bis ${f(tMax)} °C, bis ${f(rhMax)} %`) };
  } catch (e) { return null; }
}

async function battleZeile() {
  try {
    const r = await caches.match(location.origin + "/battle-stand.json", { cacheName: GUIDE_CACHE });
    const d = r && await r.json(), jetzt = Date.now();
    const w = d && Array.isArray(d.wochen) ? d.wochen.find(x => jetzt >= x.beginn && jetzt < x.ende) : null;
    if (!w || (!w.fehlt && w.tagebuch) || w.ende - jetzt > 2 * 86400000) return null;
    const rest = w.ende - jetzt < 86400000 ? "endet heute Nacht" : "endet morgen";
    const was = [w.fehlt ? `${w.fehlt > 1 ? w.fehlt + " Fotos fehlen" : "1 Foto fehlt"}` : "", w.tagebuch ? "" : "Tagebuch-Eintrag fehlt"].filter(Boolean).join(", ");
    return `🏆 Battle Woche ${w.w} ${rest}: ${was}`;
  } catch (e) { return null; }
}

async function guideMeldung() {
  let daten = null;
  try { const r = await caches.match(location.origin + "/guide-daten.json", { cacheName: GUIDE_CACHE }); daten = r && await r.json(); } catch (e) {}
  const en = daten ? daten.lang === "en" : /^en/.test((self.navigator && navigator.language) || "");
  const url = en ? "en/today.html" : "heute.html";
  let titel = en ? "🌱 Your Grow Guide for today" : "🌱 Dein Grow-Guide für heute", text = en ? "Tap to see what's due in your grow today." : "Tippen und sehen, was heute in deinem Grow ansteht.", offen = 0;
  const s = daten && daten.s;
  let phaseK = null;
  if (s && s.beendet && s.trocknung && !s.trocknung.aus && self.GROWGUIDE && GROWGUIDE.trocknung) {
    // Nach der Ernte: Trocknen und Fermentieren
    const heute = iso(new Date()), tr = s.trocknung, erl = tr.erledigt || {};
    const r = GROWGUIDE.trocknung({ start: tr.start, glas: tr.glas, heute, lang: en ? "en" : "de" });
    phaseK = r.schritt < 2 ? "trocknen" : null;
    const aufgaben = r.aufgaben.filter(a => !(a.einmal && erl[a.id]) && erl[a.id] !== heute);
    offen = aufgaben.length;
    titel = (r.schritt < 2 ? "🌬️ " : "🫙 ") + (r.fertig ? (en ? "Curing done" : "Fertig fermentiert") : r.tagText);
    const wichtig = aufgaben.filter(a => !a.taeglich).concat(aufgaben.filter(a => a.taeglich));
    text = wichtig.slice(0, 3).map(a => a.titel).join(" · ") || (en ? "Nothing to do today." : "Heute nichts zu tun.");
  } else if (s && s.start && s.an !== false && self.GROWGUIDE) {
    const heute = iso(new Date());
    const r = GROWGUIDE.tag({ tage: tageZwischen(s.start, heute), auto: s.auto, outdoor: !!s.outdoor, startDatum: s.start, bluete: s.bluete ? tageZwischen(s.start, s.bluete) : null, medium: s.medium, lang: en ? "en" : "de" });
    phaseK = r.phase.k;
    const erl = s.erledigt || {};
    const aufgaben = r.aufgaben.filter(a => !(a.einmal && erl[a.id]) && erl[a.id] !== heute);
    offen = aufgaben.length;
    titel = "🌱 " + r.tagText;
    const wichtig = aufgaben.filter(a => !a.taeglich).concat(aufgaben.filter(a => a.taeglich));
    text = wichtig.slice(0, 3).map(a => a.titel).join(" · ") || (en ? "Nothing special today. Enjoy your plants!" : "Heute nichts Besonderes. Genieß deine Pflanzen!");
    // Gieß-Erinnerung (eigener Rhythmus aus dem Grow-Guide)
    if (s.giessAlle && (!s.giessZuletzt || tageZwischen(s.giessZuletzt, heute) >= s.giessAlle)) {
      text = (en ? "💧 Watering day! " : "💧 Heute gießen! ") + text; offen++;
    }
  }
  // Battle-Modus (battle.js legt battle-stand.json ab): fehlen kurz vor Wochenende Fotos oder Tagebuch, nach vorn
  const battle = await battleZeile();
  if (battle) { text = battle + " · " + text; offen++; }
  // Zeltwerte: Warnung nach vorn, sonst hinten anhängen
  const zelt = await zeltZeile(en, phaseK);
  if (zelt) text = zelt.warn ? zelt.text + " · " + text : text + " · " + zelt.text;
  try { if (self.navigator && navigator.setAppBadge) offen ? await navigator.setAppBadge(offen) : await navigator.clearAppBadge(); } catch (e) {}
  return self.registration.showNotification(titel, { body: text, icon: "icon-192.png", badge: "favicon-32.png", tag: "grow-guide", renotify: true, data: { url } });
}

self.addEventListener("push", e => e.waitUntil(guideMeldung()));

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const ziel = new URL((e.notification.data && e.notification.data.url) || "heute.html", self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(liste => {
    const offen = liste.find(c => c.url.split("#")[0] === ziel);
    return offen ? offen.focus() : clients.openWindow(ziel);
  }));
});
