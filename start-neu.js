// ============================================================
// GROW-RECHNER – Suche auf der neuen Startseite (TEST)
// Durchsucht alle Rechner-Kacheln der Seite und zeigt Treffer unter dem Suchfeld.
// ============================================================
(function () {
  "use strict";
  const feld = document.getElementById("nSuche"), box = document.getElementById("nTreffer");
  if (!feld || !box) return;
  const EN = document.documentElement.lang === "en";
  const EXTRA = EN ? { "electricity-price-light-schedule.html": "power price tariff tibber octopus cheap hours timer schedule", "trichome-check.html": "loupe ripe amber milky harvest when ai photo", "tent-guard.html": "old phone camera light leak timer fan alarm monitor webcam time-lapse", "voice-assistant.html": "voice speak microphone hands free alexa siri", "live-climate.html": "bluetooth xiaomi sensor thermometer hygrometer humidity live", "nutrient-calculator.html": "ml gallon feeding fertilizer canna biobizz schedule", "grow-tent-calculator.html": "fan exhaust filter carbon inline cfm", "vpd-calculator.html": "humidity temperature climate rh", "light-calculator.html": "lamp led watt ppfd dli", "diagnosis.html": "yellow leaves deficiency mold spots sick", "watering-calculator.html": "water pot", "harvest-calculator.html": "harvest when ready flower", "heating-cooling-calculator.html": "heater cold warm winter summer", "ec-calculator.html": "ec ro water ppm", "electricity-cost-calculator.html": "power cost kwh", "diary.html": "notes photos csv controller vivosun" } : { "strompreis-lichtplan.html": "strom tarif tibber börse billig zeitschaltuhr uhrzeit sparen", "trichom-check.html": "lupe reif bernstein milchig ernte wann ki foto", "zeltwaechter.html": "altes handy kamera lichtleck zeitschaltuhr lüfter alarm überwachung webcam zeitraffer", "sprachsteuerung.html": "sprache stimme mikrofon sprechen hände alexa siri", "klima-live.html": "bluetooth xiaomi sensor thermometer hygrometer luftfeuchte live", "duenger-rechner.html": "ml kanne düngen nährstoffe canna biobizz plagron schema", "zelt-rechner.html": "lüfter abluft filter aktivkohle rohrlüfter", "vpd-rechner.html": "luftfeuchte luftfeuchtigkeit temperatur klima", "licht-rechner.html": "lampe led watt ppfd dli", "diagnose.html": "gelb blätter mangel schimmel flecken krank", "giess-rechner.html": "wasser gießen topf", "erntezeit-rechner.html": "ernte wann fertig blüte", "klima-rechner.html": "heizung kalt warm winter sommer keller", "ec-rechner.html": "ec osmose wasser ppm", "stromkosten-rechner.html": "strom kosten kwh", "tagebuch.html": "notizen fotos csv controller vivosun" };
  const alle = [...new Map([...document.querySelectorAll(".n-kachel")].map(a => [a.getAttribute("href"), a])).values()].map(a => ({
    href: a.getAttribute("href"), name: a.querySelector("b").textContent, text: a.querySelector(".n-text").textContent,
    such: (a.textContent + " " + (EXTRA[a.getAttribute("href")] || "")).toLowerCase()
  }));
  // Auch Ratgeber-Artikel und Diagnose-Stichwörter der Startseite finden (z. B. „gelbe Blätter“, „Spinnmilben“)
  const bekannt = new Set(alle.map(x => x.href));
  document.querySelectorAll(".n-artikel:not(.n-alle), .n-chips a").forEach(a => {
    const href = a.getAttribute("href"); if (!href || bekannt.has(href)) return; bekannt.add(href);
    const name = (a.querySelector("b") || a).textContent.trim(), art = a.classList.contains("n-artikel");
    alle.push({ href, name, text: art ? (EN ? "Guide" : "Ratgeber") : (EN ? "Diagnosis" : "Diagnose"), such: (a.textContent + (art ? "" : " diagnose diagnosis")).toLowerCase() });
  });
  // Einfache Wortstämme: „gelbe“ findet „gelb“, „Blättern“ findet „Blätter“
  const stamm = w => w.length > 4 ? w.replace(/(en|er|e|n|s)$/, "") : w;
  const sicher = s => String(s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  let wahl = 0, treffer = [];
  function zeigen() {
    const q = feld.value.trim().toLowerCase();
    if (!q) { box.hidden = true; return; }
    treffer = alle.filter(x => q.split(/\s+/).every(w => x.such.includes(w) || x.such.includes(stamm(w)))).slice(0, 6);
    wahl = 0;
    box.innerHTML = treffer.length ? treffer.map((x, i) => `<a href="${x.href}"${i === 0 ? ' class="aktiv"' : ""}><span><b>${sicher(x.name)}</b><small>${sicher(x.text)}</small></span></a>`).join("")
      : (EN ? `<p class="leer">No calculator found. Try "nutrients", "fan" or "humidity", or ask the AI:</p>` : `<p class="leer">Kein Rechner gefunden. Probier „Dünger“, „Lüfter“ oder „Luftfeuchte“, oder frag die KI:</p>`);
    // Immer als letzter Eintrag: die Frage direkt an „Frag den Grow-Rechner“ weitergeben
    const roh = feld.value.trim();
    box.innerHTML += `<a class="n-frag" href="${EN ? "ask.html" : "frage.html"}?q=${encodeURIComponent(roh)}"><span><b>🤖 ${EN ? "Ask the Grow Calculator" : "Frag den Grow-Rechner"}</b><small>„${sicher(roh.slice(0, 60))}“</small></span></a>`;
    box.hidden = false;
  }
  feld.addEventListener("input", zeigen);
  feld.addEventListener("keydown", e => {
    if (!box.hidden && !treffer.length && e.key === "Enter") { e.preventDefault(); const f = box.querySelector(".n-frag"); if (f) location.href = f.href; return; }
    if (box.hidden || !treffer.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); wahl = (wahl + (e.key === "ArrowDown" ? 1 : treffer.length - 1)) % treffer.length; [...box.querySelectorAll("a")].forEach((a, i) => a.classList.toggle("aktiv", i === wahl)); }
    if (e.key === "Enter") { e.preventDefault(); location.href = treffer[wahl].href; }
    if (e.key === "Escape") box.hidden = true;
  });
  document.addEventListener("click", e => { if (!e.target.closest(".n-suche")) box.hidden = true; });
})();

// ---------- Alle Werkzeuge: Reiter statt Kachelwand ----------
// Die Sprung-Chips zeigen jeweils nur einen Bereich. „Alle“ zeigt alles. Ohne JavaScript bleibt alles sichtbar.
(function () {
  const nav = document.querySelector(".n-sprung");
  if (!nav) return;
  const gruppen = [...nav.querySelectorAll('a[href^="#g-"]')].map(a => a.getAttribute("href").slice(1)).filter(id => id !== "g-alle");
  const KEY = "grow-rechner:start-reiter";
  function zeigen(id, scrollen) {
    document.body.classList.add("n-reiter-an");
    gruppen.forEach(g => { const el = document.getElementById(g); if (el) el.classList.toggle("n-aus", id !== "g-alle" && g !== id); });
    nav.querySelectorAll('a[href^="#g-"]').forEach(a => a.classList.toggle("n-aktiv", a.getAttribute("href") === "#" + id));
    try { localStorage.setItem(KEY, id); } catch (e) {}
    if (scrollen) { const t = document.getElementById("g-alle"); if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({ behavior: "smooth" }); }
  }
  nav.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#g-"]'); if (!a) return;
    e.preventDefault(); zeigen(a.getAttribute("href").slice(1), true);
  });
  let start = gruppen[0];
  try { const g = localStorage.getItem(KEY); if (g && (g === "g-alle" || gruppen.includes(g))) start = g; } catch (e) {}
  if (/^#g-/.test(location.hash) && (gruppen.includes(location.hash.slice(1)) || location.hash === "#g-alle")) start = location.hash.slice(1);
  zeigen(start, false);
})();
