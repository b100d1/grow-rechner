// ============================================================
// GROW-RECHNER – Setup-Planer (DE + EN)
// ============================================================
// Aus Zeltgröße, Pflanzenzahl, Sorte und Medium entsteht eine komplette
// Einkaufsliste mit Richtpreisen, laufenden Kosten, Zeitplan und Ertrag.
// Die Formeln sind dieselben wie im Zelt-, Licht- und Stromkosten-Rechner.
// ============================================================

const EN = document.documentElement.lang === "en";
const US = () => EN && document.getElementById("einheit") && document.getElementById("einheit").value === "us";

// ---------- Texte ----------
const TX = EN ? {
  zelt: "Grow tent", led: "LED grow light", luefter: "Inline fan (EC, with speed control)", akf: "Carbon filter",
  schlauch: "Ducting + clamps", umluft: "Clip fan", toepfe: "Fabric pots", erde: "Soil (light-mix)", coco: "Coco coir", aio: "All-in-one soil (pre-fertilized)",
  duenger: "Nutrients (grow + bloom)", ph: "pH meter + pH down", ec: "EC meter", hygro: "Thermo-hygrometer",
  timer: "Timer", spritzen: "Syringes / measuring cup", haenge: "Light hangers (ratchets)",
  pflicht: "essential", sinnvoll: "recommended", optional: "optional",
  stueck: n => n + " ×", watt: (a, b) => `${a}–${b} W (real power draw)`, mm: (mm, m) => `${mm} mm · approx. ${m} m³/h`,
  akfTxt: (m, mm) => `min. ${m} m³/h · ${mm} mm`, toepfeTxt: (n, l) => `${n} × ${l} L`, erdeTxt: l => `approx. ${l} L`,
  zeitAuto: "Autoflower: approx. 10–12 weeks from seed to harvest, plus about 2 weeks drying.",
  zeitPhoto: "Photoperiod: approx. 4–6 weeks veg + 8–10 weeks flower, plus about 2 weeks drying.",
  ertragTxt: (a, b) => `${a}–${b} g`, proGramm: "per gram", cur: v => "$" + v, monat: "per month",
  kein: "–", gesamt: "Total (one-time)", laufend: "Per grow",
  shop: "Ansehen →"
} : {
  zelt: "Growzelt", led: "LED-Growlampe", luefter: "Rohrlüfter (EC, mit Drehzahlregler)", akf: "Aktivkohlefilter",
  schlauch: "Abluftschlauch + Schellen", umluft: "Clip-Ventilator", toepfe: "Stofftöpfe", erde: "Erde (Light-Mix)", coco: "Coco-Substrat", aio: "All-in-One-Erde (vorgedüngt)",
  duenger: "Dünger (Wachstum + Blüte)", ph: "pH-Messgerät + pH-Minus", ec: "EC-Messgerät", hygro: "Thermo-Hygrometer",
  timer: "Zeitschaltuhr", spritzen: "Dosierspritzen / Messbecher", haenge: "Lampenaufhängung (Rollen)",
  pflicht: "Pflicht", sinnvoll: "sinnvoll", optional: "optional",
  stueck: n => n + " ×", watt: (a, b) => `${a}–${b} W (echte Leistung)`, mm: (mm, m) => `${mm} mm · ca. ${m} m³/h`,
  akfTxt: (m, mm) => `mind. ${m} m³/h · ${mm} mm`, toepfeTxt: (n, l) => `${n} × ${l} Liter`, erdeTxt: l => `ca. ${l} Liter`,
  zeitAuto: "Autoflower: ca. 10–12 Wochen vom Samen bis zur Ernte, danach ca. 2 Wochen Trocknen.",
  zeitPhoto: "Photoperiodisch: ca. 4–6 Wochen Wachstum + 8–10 Wochen Blüte, danach ca. 2 Wochen Trocknen.",
  ertragTxt: (a, b) => `${a}–${b} g`, proGramm: "pro Gramm", cur: v => v + " €", monat: "pro Monat",
  kein: "–", gesamt: "Gesamt (einmalig)", laufend: "Pro Grow",
  shop: "Ansehen →"
};

// Partnerlink (nur deutsche Seite – grow-shop24 liefert nach Deutschland)
function shopLink(begriff) {
  if (EN) return "";
  return "https://www.grow-shop24.de/?ref=growrechner#fcee/mobile/m=and&q=" + encodeURIComponent(begriff).replace(/%20/g, "+");
}

// Konkrete Produkte mit aktuellem Preis (täglich aus dem grow-shop24-Feed, werkzeuge/preise_feed.py) – nur deutsche Seite
let PROD = null;
if (!EN) fetch("produkte-shop.json?t=" + new Date().toISOString().slice(0, 10)).then(r => r.ok ? r.json() : null)
  .then(d => { if (d && d.typen) { PROD = d; berechne(); } }).catch(() => {});
const TYP = { growbox: "zelt", led: "led", "aufhängung": "haenger", "ec rohrlüfter": "luefter", aktivkohlefilter: "filter", abluftschlauch: "schlauch",
  "clip ventilator": "umluft", stofftopf: "topf", erde: "erde", coco: "erde", "light mix": "erde", "ph messgerät": "ph", "ec messgerät": "ec", hygrometer: "hygro", zeitschaltuhr: "timer" };
function vorschlag(such, B) {
  const typ = TYP[such]; if (!PROD || !typ) return null;
  const L = (PROD.typen[typ] || []).filter(x => x.v), nah = (a, b, d) => Math.abs(a - b) <= d;
  let x = null, menge = 1;
  if (typ === "zelt") x = L.find(z => ((nah(z.b, B.b, 10) && nah(z.t, B.t, 10)) || (nah(z.b, B.t, 10) && nah(z.t, B.b, 10))) && nah(z.h, B.h, 25));
  else if (typ === "led") x = L.find(z => z.w >= B.wMin * 0.85 && z.w <= B.wMax * 1.15);
  else if (typ === "luefter") x = L.find(z => z.m3h >= B.luft * 0.9 && z.m3h <= B.luft * 3);
  else if (typ === "filter") x = L.find(z => z.m3h >= B.m3h && z.m3h <= B.m3h * 3 && z.mm === B.mm) || L.find(z => z.m3h >= B.m3h && z.m3h <= B.m3h * 3);
  else if (typ === "schlauch") x = L.find(z => z.mm === B.mm && z.m >= 3);
  else if (typ === "umluft") { x = L[0]; menge = B.umluftN; }
  else if (typ === "topf") { x = L.find(z => z.liter >= B.topfL); menge = B.pflanzen; }
  else if (typ === "erde") { x = L.find(z => z.art === (B.aio ? "all" : B.coco ? "coco" : "light")); menge = B.saecke; }
  else if (typ === "haenger") x = L.find(z => z.p >= 5);
  else x = L[0];
  return x ? { name: x.n, preis: x.p * menge, einzel: x.p, menge, link: x.l } : null;
}
const euro = n => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

// ---------- Hilfen ----------
const lies = id => parseFloat(document.getElementById(id).value) || 0;
const wert = id => document.getElementById(id).value;
const runde = (w, auf) => Math.round(w / auf) * auf;
const zahl = (w, s = 0) => w.toLocaleString(EN ? "en-US" : "de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });
const sicher = t => String(t).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
const interp = (x, pts) => {           // lineare Interpolation über [[x, y], …]
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// Dieselben Konstanten wie im Zelt-Rechner
const LUEFTER = [
  { mm: 100, m3h: 250, preis: [50, 90], watt: 25 },
  { mm: 125, m3h: 400, preis: [60, 110], watt: 30 },
  { mm: 150, m3h: 600, preis: [80, 150], watt: 45 },
  { mm: 200, m3h: 1000, preis: [120, 220], watt: 70 },
  { mm: 250, m3h: 1500, preis: [160, 280], watt: 110 }
];
const LED_EFFIZIENZ = 2.5, NUTZANTEIL = 0.85;

// ---------- Rechnen ----------
function berechne() {
  let b = lies("breite"), t = lies("tiefe"), h = lies("hoehe");
  if (US()) { b *= 2.54; t *= 2.54; h *= 2.54; }               // Zoll → cm
  const flaeche = b * t / 10000, volumen = flaeche * h / 100;
  const pflanzen = parseInt(wert("pflanzen"));
  const auto = wert("sorte") === "auto";
  const coco = wert("medium") === "coco";
  const aio = wert("medium") === "aio";          // vorgedüngte Erde: kein Dünger, kein pH-Messen
  const filter = document.getElementById("filter").checked;
  const preisKwh = lies("strompreis");

  // Licht (Blüte-Ziel 600–900 µmol/m²/s)
  const wattFuer = ziel => ziel * flaeche / (LED_EFFIZIENZ * NUTZANTEIL);
  const wMin = runde(wattFuer(600), 10), wMax = runde(wattFuer(900), 10), wMitte = (wMin + wMax) / 2;

  // Abluft
  let bedarf = volumen * 60;
  if (filter) bedarf *= 1.30;
  const mitReserve = bedarf * 1.25;
  const lf = LUEFTER.find(l => l.m3h >= mitReserve) || LUEFTER[LUEFTER.length - 1];

  // Töpfe & Substrat
  const proPflanze = flaeche / pflanzen;
  const topfL = Math.max(7, Math.min(40, runde(proPflanze * 40, 5) || 7));
  const substratL = Math.ceil(topfL * pflanzen * 1.15 / 10) * 10;
  const saecke = Math.ceil(substratL / 50);
  const umluftN = flaeche <= 0.7 ? 1 : flaeche <= 1.5 ? 2 : 3;

  // Einkaufsliste: [Name, Spezifikation, Preis min, Preis max, Stufe, Suchbegriff]
  const liste = [
    [TX.zelt, US() ? `${zahl(lies("breite"))} × ${zahl(lies("tiefe"))} × ${zahl(lies("hoehe"))} in` : `${zahl(b)} × ${zahl(t)} × ${zahl(h)} cm`,
      runde(interp(flaeche, [[0.36, 60], [0.64, 80], [1, 100], [1.44, 130], [2.25, 180]]), 5),
      runde(interp(flaeche, [[0.36, 100], [0.64, 130], [1, 170], [1.44, 220], [2.25, 300]]), 5), "pflicht", "growbox"],
    [TX.led, TX.watt(zahl(wMin), zahl(wMax)), runde(wMitte * 0.7, 10), runde(wMitte * 1.5, 10), "pflicht", "led"],
    [TX.haenge, "", 8, 15, "pflicht", "aufhängung"],
    [TX.luefter, TX.mm(lf.mm, zahl(lf.m3h)), lf.preis[0], lf.preis[1], "pflicht", "ec rohrlüfter"],
    [TX.akf, filter ? TX.akfTxt(zahl(runde(mitReserve, 50)), lf.mm) : "", filter ? runde(25 + lf.mm * 0.12, 5) : 0, filter ? runde(45 + lf.mm * 0.3, 5) : 0, filter ? "pflicht" : null, "aktivkohlefilter"],
    [TX.schlauch, `${lf.mm} mm`, 15, 30, "pflicht", "abluftschlauch"],
    [TX.umluft, TX.stueck(umluftN), 15 * umluftN, 30 * umluftN, "pflicht", "clip ventilator"],
    [TX.toepfe, TX.toepfeTxt(pflanzen, topfL), 4 * pflanzen, 8 * pflanzen, "pflicht", "stofftopf"],
    [aio ? TX.aio : coco ? TX.coco : TX.erde, TX.erdeTxt(substratL), saecke * (aio ? 28 : 12), saecke * (aio ? 40 : coco ? 20 : 22), "pflicht", aio ? "erde" : coco ? "coco" : "light mix"],
    [TX.duenger, "", 30, 70, aio ? null : "pflicht", "dünger"],
    [TX.ph, "", 25, 60, aio ? null : "pflicht", "ph messgerät"],
    [TX.ec, "", 20, 50, aio ? null : coco ? "pflicht" : "sinnvoll", "ec messgerät"],
    [TX.hygro, "", 10, 25, "pflicht", "hygrometer"],
    [TX.timer, "", 10, 20, "pflicht", "zeitschaltuhr"],
    [TX.spritzen, "", 5, 10, aio ? null : "sinnvoll", "spritze"]
  ].filter(z => z[4]);

  let summeMin = 0, summeMax = 0;
  liste.forEach(z => { summeMin += z[2]; summeMax += z[3]; });

  // Laufende Kosten pro Grow
  const wochen = auto ? 11 : 15;
  const lichtStunden = auto ? 11 * 7 * 18 : 5 * 7 * 18 + 9 * 7 * 12;
  const kwhLicht = wMitte * 0.95 * lichtStunden / 1000;      // LEDs laufen selten auf 100 %
  const kwhLuft = (lf.watt * 0.6 * 24 + umluftN * 15 * 24) * wochen * 7 / 1000;
  const stromEuro = (kwhLicht + kwhLuft) * preisKwh;
  const verbrauchEuro = aio ? saecke * 34 : saecke * 16 + 25; // Substrat (+ anteilig Dünger/pH-Minus)
  const growEuro = stromEuro + verbrauchEuro;

  // Ertrag (vorsichtig, für Einsteiger): 0,4–0,8 g pro Watt
  const ertragMin = runde(wMitte * 0.4, 10), ertragMax = runde(wMitte * 0.8, 10);

  const shopBedarf = { b, t, h, wMin, wMax, m3h: mitReserve, luft: lf.m3h, mm: lf.mm, topfL, pflanzen, umluftN, saecke, aio, coco };
  zeichne({ bedarf: shopBedarf, liste, summeMin, summeMax, stromEuro, verbrauchEuro, growEuro, wochen, auto, ertragMin, ertragMax, wMin, wMax, lf, topfL, flaeche, pflanzen });
}

// ---------- Anzeigen ----------
const HAKEN_KEY = "grow-rechner:" + location.pathname + ":haken";
const speicherAn = () => { try { return localStorage.getItem("grow-rechner:" + location.pathname + ":an") === "1"; } catch (e) { return false; } };
let haken = {};
try { if (speicherAn()) haken = JSON.parse(localStorage.getItem(HAKEN_KEY) || "{}"); } catch (e) { haken = {}; }

function zeichne(r) {
  const STUFE = { pflicht: TX.pflicht, sinnvoll: TX.sinnvoll, optional: TX.optional };
  const ul = document.getElementById("liste");
  let werbung = false, shopSumme = 0, mitShop = 0;
  ul.innerHTML = r.liste.map(([name, spec, pMin, pMax, stufe, such]) => {
    const v = vorschlag(such, r.bedarf);
    const link = v ? v.link : shopLink(such);
    if (link) werbung = true;
    shopSumme += v ? v.preis : (pMin + pMax) / 2; if (v) mitShop++;
    const id = "h-" + such.replace(/\W+/g, "-");
    return `<li class="einkauf${haken[id] ? " erledigt" : ""}">
      <label><input type="checkbox" data-haken="${id}"${haken[id] ? " checked" : ""}>
        <span class="einkauf-text"><b>${sicher(name)}</b>${spec ? `<small>${sicher(spec)}</small>` : ""}${v ? `<small class="einkauf-vorschlag">Vorschlag: ${sicher(v.name)}${v.menge > 1 ? ` (${v.menge} ×)` : ""}</small>` : ""}<em class="stufe stufe-${stufe}">${STUFE[stufe]}</em></span></label>
      <span class="einkauf-preis">${v ? euro(v.preis) : `${TX.cur(zahl(pMin))}–${TX.cur(zahl(pMax))}`}${link ? `<a href="${sicher(link)}" target="_blank" rel="sponsored nofollow noopener">${v ? "kaufen" : TX.shop}*</a>` : ""}</span>
    </li>`;
  }).join("");
  document.getElementById("werbehinweis").hidden = !werbung;
  const ss = document.getElementById("shopSumme");
  if (ss) { ss.hidden = !mitShop; if (mitShop) ss.innerHTML = `Mit den ${mitShop} Vorschlägen von grow-shop24 (Stand ${new Date(PROD.stand).toLocaleDateString("de-DE")}): <b>ca. ${TX.cur(zahl(runde(shopSumme, 5)))}</b>`; }
  const set = document.getElementById("komplettset");
  if (set) set.hidden = EN;

  const erledigt = r.liste.filter(z => haken["h-" + z[5].replace(/\W+/g, "-")]).length;
  document.getElementById("fortschritt").textContent = EN
    ? `${erledigt} of ${r.liste.length} ticked off`
    : `${erledigt} von ${r.liste.length} abgehakt`;
  document.getElementById("fortschrittBalken").style.width = (100 * erledigt / r.liste.length) + "%";

  document.getElementById("summe").innerHTML = `${TX.cur(zahl(runde(r.summeMin, 10)))} – ${TX.cur(zahl(runde(r.summeMax, 10)))}`;
  document.getElementById("strom").textContent = TX.cur(zahl(r.stromEuro));
  document.getElementById("stromMonat").textContent = TX.cur(zahl(r.stromEuro / (r.wochen / 4.33)));
  document.getElementById("verbrauch").textContent = TX.cur(zahl(r.verbrauchEuro));
  document.getElementById("grow").textContent = TX.cur(zahl(r.growEuro));
  document.getElementById("ertrag").textContent = TX.ertragTxt(zahl(r.ertragMin), zahl(r.ertragMax));
  const gramm = (r.ertragMin + r.ertragMax) / 2;
  document.getElementById("proGramm").textContent = gramm > 0 ? TX.cur(zahl(r.growEuro / gramm, 2)) : TX.kein;
  document.getElementById("zeitplan").textContent = r.auto ? TX.zeitAuto : TX.zeitPhoto;
  document.getElementById("tippPflanzen").textContent = r.flaeche / r.pflanzen < 0.2
    ? (EN ? "⚠️ Very little space per plant. Fewer, bigger plants usually yield just as much with less work."
          : "⚠️ Sehr wenig Platz pro Pflanze. Weniger, größere Pflanzen bringen meist genauso viel Ertrag, bei weniger Arbeit.")
    : (EN ? "✅ Good amount of space per plant." : "✅ Gute Aufteilung, jede Pflanze hat genug Platz.");

  // Übergabe an den Grow-Assistenten: Zelt, Lampe (Mitte der Empfehlung), Sorte und Medium vorausfüllen
  const start = document.getElementById("setupStart");
  if (start) {
    const b = Math.round(r.bedarf.b), t = Math.round(r.bedarf.t), h = Math.round(r.bedarf.h);
    const zelt = [60, 80, 100, 120].includes(b) && b === t ? `${b}x${t}` : "eigene";
    const q = new URLSearchParams({ neu: "", ort: "indoor", typ: r.auto ? "auto" : "photo", zelt, breite: b, tiefe: t, hoehe: h,
      watt: Math.round((r.wMin + r.wMax) / 2 / 10) * 10, medium: r.bedarf.coco ? "coco" : "erde" });
    start.href = (EN ? "start-grow.html?" : "grow-starten.html?") + q.toString();
  }
}

// Haken setzen (nur gespeichert, wenn „Werte merken“ aktiv ist)
document.getElementById("liste").addEventListener("change", e => {
  const id = e.target.dataset.haken; if (!id) return;
  if (e.target.checked) haken[id] = 1; else delete haken[id];
  try { if (speicherAn()) localStorage.setItem(HAKEN_KEY, JSON.stringify(haken)); } catch (err) {}
  berechne();
});

// „Zurücksetzen“ leert auch die Haken
document.addEventListener("click", e => {
  if (!e.target.closest(".zuruecksetzen")) return;
  haken = {};
  try { localStorage.removeItem(HAKEN_KEY); } catch (err) {}
  setTimeout(berechne, 50);
});

// Zeltgröße aus der Liste → Felder
document.getElementById("zelt").addEventListener("input", e => {
  if (e.target.value !== "eigene") {
    const [b, t, h] = e.target.value.split("x");
    document.getElementById("breite").value = b;
    document.getElementById("tiefe").value = t;
    document.getElementById("hoehe").value = h;
  }
  berechne();
});
for (const id of ["breite", "tiefe", "hoehe"]) document.getElementById(id).addEventListener("input", () => {
  document.getElementById("zelt").value = "eigene"; berechne();
});
for (const id of ["pflanzen", "sorte", "medium", "filter", "strompreis"]) document.getElementById(id).addEventListener("input", berechne);
// Direktlink mit Zeltgröße, z. B. setup-planer.html?zelt=80x80x160&pflanzen=2 (von den Zeltgrößen-Seiten)
(() => {
  const P = new URLSearchParams(location.search), z = P.get("zelt");
  if (z && /^\d{2,3}x\d{2,3}x\d{2,3}$/.test(z)) {
    const [b, t, h] = z.split("x"), sel = document.getElementById("zelt");
    document.getElementById("breite").value = b; document.getElementById("tiefe").value = t; document.getElementById("hoehe").value = h;
    sel.value = [...sel.options].some(o => o.value === z) ? z : "eigene";
  }
  const pf = P.get("pflanzen"); if (pf && /^[123]$/.test(pf)) document.getElementById("pflanzen").value = pf;
  const so = P.get("sorte"); if (so === "auto" || so === "photo") document.getElementById("sorte").value = so;
})();
berechne();
