// ============================================================
// GROW-RECHNER – Offline-Speicher für die installierte App
// ============================================================
// Strategie "Netz zuerst": Online gibt es immer die neueste Version,
// offline wird die zuletzt gespeicherte Version angezeigt.
// Wird nur registriert, wenn die Seite als App installiert ist (siehe ui.js).
// ============================================================
const CACHE = "grow-rechner-v75";
const DATEIEN = [
  "./", "index.html", "style.css", "fonts/fraunces-latin-wght-normal.woff2", "fonts/source-sans-3-latin-400-normal.woff2", "fonts/source-sans-3-latin-600-normal.woff2", "fonts/source-sans-3-latin-700-normal.woff2", "teilen.js", "ui.js", "empfehlungen.js", "duenger-vorlagen.js", "duenger-auswahl.js", "duenger-kalender.js",
  "vpd-rechner.html", "stromkosten-rechner.html", "duenger-rechner.html", "erntezeit-rechner.html",
  "licht-rechner.html", "zelt-rechner.html", "giess-rechner.html", "ec-rechner.html", "dwc-rechner.html", "dwc.js", "ertrags-rechner.html", "ertrag.js", "klima-rechner.html", "klima.js", "verein.html", "tagebuch.html", "tagebuch.js", "sorten-daten.js", "stammbaum.js", "grow-teilen.js", "grow-ansehen.js", "grow-ansehen.html", "sorten.html", "kreuzung.html", "kreuzung.js", "en/diary.html", "verein.js", "verein-kern.js", "qrcode.js", "kosten-rechner.html", "trocknungs-rechner.html", "kalender.js", "mein-grow.html", "diagnose.html", "en/my-grow.html", "en/diagnosis.html", "startseite.js", "grow-guide-kern.js", "grow-guide.js", "menue.js", "teilen-extra.js", "rechner-layout.js", "wegweiser.js", "animationen.js", "teilen-bild.js", "ueber-mich.html", "en/about.html", "en/guides.html", "wochenaufgaben.js", "grow-karte.js", "diagnose-bilder.js", "ratgeber.html", "ratgeber-growzelt-keller-winter.html", "ratgeber-wann-ernten.html", "ratgeber-bluetezeit.html", "ratgeber-growzelt-komplettset.html", "ki-foto.js", "setup-planer.html", "setup-planer.js", "en/setup-planner.html", "impressum.html", "datenschutz.html",
  "en/", "en/index.html", "en/vpd-calculator.html", "en/electricity-cost-calculator.html", "en/nutrient-calculator.html",
  "en/harvest-calculator.html", "en/light-calculator.html", "en/grow-tent-calculator.html", "en/privacy.html", "en/watering-calculator.html", "en/ec-calculator.html", "en/dwc-calculator.html", "en/grow-cost-calculator.html", "en/drying-calculator.html", "en/yield-calculator.html", "en/heating-cooling-calculator.html",
  "favicon.svg", "favicon-32.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "manifest.webmanifest"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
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
