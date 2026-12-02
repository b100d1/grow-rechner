// ============================================================
// GROW-RECHNER – Düngeschemata der Hersteller (Vorlagen für den Dünger-Rechner)
// ============================================================
// Alle Mengen in ml pro Liter Wasser (Werte "pro 10 Liter" aus den Tabellen sind durch 10 geteilt).
// Jede Mengenliste hat einen Eintrag pro Zeile in "wochen".
//   null            = in dieser Woche nicht verwenden
//   [min, max]      = Bereich
//   {hart, weich}   = abhängig von der Wasserhärte (nur Vorlagen mit wasser: true)
//   {spray: x}      = nur als Blattspray, x ml pro Liter Sprühwasser
//   "spray"         = nur als Blattspray (ohne Mengenangabe in der Tabelle)
// optional: true    = Zusatzstoff, nur sichtbar mit "Optionale Zusatzstoffe anzeigen"
//
// Quellen (offizielle Herstellertabellen, abgelesen von den Bildern):
//   DutchPro Düngetabellen V6.1 ohne extra CO2 · BioBizz Düngerschema DE 2020 ·
//   CANNA Terra / Coco / Hydro Dosierschema · Plagron Zuchtschema PL-23-083/04/DE ·
//   Hesi Zuchtschema Erde/Coco/Hydro · Advanced Nutrients Top Shelf pH Perfect Recipe (Global)
// ============================================================

const _ = null;
const T = (de, en) => ({ de, en });

// ---------- Wochen-/Phasenlisten ----------
const WOCHEN_DUTCHPRO = [
  T("Wachstum – Woche 1", "Veg – week 1"), T("Wachstum – Woche 2", "Veg – week 2"),
  T("Blüte – Woche 1", "Flower – week 1"), T("Blüte – Woche 2", "Flower – week 2"), T("Blüte – Woche 3", "Flower – week 3"),
  T("Blüte – Woche 4", "Flower – week 4"), T("Blüte – Woche 5", "Flower – week 5"), T("Blüte – Woche 6", "Flower – week 6"),
  T("Blüte – Woche 7", "Flower – week 7"), T("Blüte – Woche 8", "Flower – week 8"), T("Spülen", "Flush")
].map((w, i) => ({ ...w, typ: i < 2 ? "veg" : i < 10 ? "bluete" : "spuelen" }));

// BioBizz und Plagron zählen die Wochen durchgehend (1–2 Wachstum, 3–10 Blüte, 11 nur Wasser)
const WOCHEN_DURCHGEHEND = Array.from({ length: 11 }, (_x, i) => {
  const typ = i < 2 ? "veg" : i < 10 ? "bluete" : "spuelen";
  const de = { veg: "Wachstum", bluete: "Blüte", spuelen: "nur Wasser / Spülen" }[typ];
  const en = { veg: "veg", bluete: "flower", spuelen: "plain water / flush" }[typ];
  return { de: `Woche ${i + 1} · ${de}`, en: `Week ${i + 1} · ${en}`, typ };
});

// CANNA arbeitet mit Phasen statt festen Wochen
const PHASEN_CANNA = [
  { ...T("Erste Wurzelbildung (3–5 Tage, 18 h Licht)", "First rooting (3–5 days, 18 h light)"), typ: "veg" },
  { ...T("Wachstum 1 (0–3 Wochen, 18 h Licht)", "Veg 1 (0–3 weeks, 18 h light)"), typ: "veg" },
  { ...T("Wachstum 2 (2–4 Wochen, 12 h Licht)", "Veg 2 (2–4 weeks, 12 h light)"), typ: "veg" },
  { ...T("Blüte 1 – Streckung (2–3 Wochen)", "Flower 1 – stretch (2–3 weeks)"), typ: "bluete" },
  { ...T("Blüte 2 – Blüten werden kompakter (1 Woche)", "Flower 2 – buds get denser (1 week)"), typ: "bluete" },
  { ...T("Blüte 3 – Blüten werden schwerer (2–3 Wochen)", "Flower 3 – buds gain weight (2–3 weeks)"), typ: "bluete" },
  { ...T("Blüte 4 – Reifung (1–2 Wochen, 10–12 h Licht)", "Flower 4 – ripening (1–2 weeks, 10–12 h light)"), typ: "bluete" }
];

// ---------- wiederkehrende Bausteine ----------
const NOTIZ_AB = T("A und B immer in gleicher Menge – nie unverdünnt miteinander mischen",
                   "Always equal amounts of A and B – never mix them undiluted");
const NOTIZ_AB_EC = T("A und B immer in gleicher Menge – mit der kleineren Menge starten und bis zum Ziel-EC erhöhen",
                      "Always equal amounts of A and B – start low and increase to the target EC");
const HINWEIS_EC_04 = T("Die EC-Werte enthalten Leitungswasser mit EC 0,4. Bei anderem Wasser die Differenz entsprechend anpassen.",
                        "EC values include tap water with an EC of 0.4. Adjust accordingly for other water.");

// DutchPro (gemeinsam für Erde und Hydro/Coco)
const DP_BASIS = [
  { name: "Silica",      ml: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, _] },
  { name: "Multi Total", ml: [2, _, 1, _, 1, _, 1, _, 1, _, _], notiz: { 0: T("zum Angießen", "for the first watering") } },
  { name: "Take Root",   ml: [1, 1, 1, 1, _, _, _, _, _, _, _] },
  { name: "Explode",     ml: [_, _, _, _, 0.5, 0.5, 1, 1, 1.5, 1.5, _] }
];
const DP_OPTIONAL = [
  { name: "Quantum Massive", ml: [_, _, _, _, _, 0.5, 0.5, 0.5, 0.5, 0.5, _], einheit: "g", optional: true },
  { name: "Amino Strength",  ml: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, _], optional: true, notiz: T("nur 1× pro Woche", "once a week only") },
  { name: "Calmag",          ml: [...Array(10).fill([0.1, 1]), _], optional: true, notiz: T("nach Bedarf", "as needed") },
  { name: "Leaf Green",      ml: ["spray", "spray", "spray", "spray", _, _, _, _, _, _, _], optional: true,
    notiz: T("1× pro Woche als Blattspray – nicht in die Gießkanne", "once a week as a foliar spray – not in the watering can") },
  { name: "Keep it Clean",   ml: Array(11).fill(0.1), optional: true }
];
function dutchpro(ab, ecBluete) {
  const abVeg = [ab, ab, _, _, _, _, _, _, _, _, _], abBluete = [_, _, ab, ab, ab, ab, ab, ab, ab, ab, _];
  return { ab: { veg: abVeg, bluete: abBluete },
           ec: { hart: ["1,8 – 2,0", "1,8 – 2,0", ...Array(8).fill(ecBluete.hart), _],
                 weich: ["1,8 – 2,0", "1,8 – 2,0", ...Array(8).fill(ecBluete.weich), _] } };
}
const DP_ERDE = dutchpro({ hart: [2, 3.5], weich: [2, 5] }, { hart: "1,8 – 2,3", weich: "1,8 – 2,4" });
const DP_HYDRO = dutchpro({ hart: [2, 4], weich: [2, 5] }, { hart: "1,8 – 2,4", weich: "1,8 – 2,4" });

// BioBizz
const BB_HINWEISE = [
  T("Laut BioBizz erst düngen, wenn die Pflanze 10–15 cm groß ist oder 2–4 Blätter hat. Lieber zu vorsichtig als zu viel.",
    "BioBizz recommends starting to feed when the plant is 10–15 cm (4–6 in) tall or has 2–4 leaves. Better too little than too much."),
  T("Alg-A-Mic, Acti-Vera und Fish-Mix können bis zur 2. Blühwoche auch 1–3× pro Woche als Blattdünger gesprüht werden.",
    "Alg-A-Mic, Acti-Vera and Fish-Mix can also be sprayed as foliar feed 1–3× a week until week 2 of flower.")
];
const BB_FISH_NOTIZ = T("kann laut BioBizz in der Wachstumsphase Bio-Grow ersetzen – zur Blüte zu Bio-Grow wechseln",
                        "can replace Bio-Grow during veg according to BioBizz – switch to Bio-Grow when flowering starts");
const BB_CALMAG_NOTIZ = T("Vorbeugung bei Osmose-/weichem Wasser; bei Mangel laut BioBizz etwas mehr",
                          "prevention with RO/soft water; slightly more if deficient according to BioBizz");
function biobizz(staerkeGrow, mitAlgAMic, calmag) {
  const g = staerkeGrow;
  const p = [
    { name: "Root-Juice", ml: [4, _, _, _, _, _, _, _, _, _, _] },
    { name: "Bio-Grow",   ml: [_, ...g, _] },
    { name: "Bio-Bloom",  ml: [_, _, 1, 2, 2, 3, 3, 4, 4, 4, _] },
    { name: "Top-Max",    ml: [_, _, 1, 1, 1, 1, 1, 4, 4, 4, _] },
    { name: "Fish-Mix",   ml: [_, ...g, _], optional: true, notiz: BB_FISH_NOTIZ },
    { name: "Bio-Heaven", ml: [2, 2, 2, 2, 3, 4, 4, 5, 5, 5, _], optional: true }
  ];
  if (mitAlgAMic) p.push({ name: "Alg-A-Mic", ml: [_, _, 1, 2, 2, 3, 3, 4, 4, 4, _], optional: true });
  p.push({ name: "Acti-Vera", ml: [2, 2, 2, 2, 3, 4, 4, 5, 5, 5, _], optional: true });
  p.push({ name: "CalMag", ml: [...calmag, _], optional: true, notiz: BB_CALMAG_NOTIZ });
  return p;
}
const BB_GROW_LIGHT = [2, 2, 2, 3, 3, 4, 4, 4, 4];   // Woche 2–10
const BB_GROW_ALL   = [1, 1, 1, 1, 1, 1, 1, 1, 1];
const BB_CALMAG_ERDE = [0.3, 0.3, 0.3, 0.3, 0.3, 0.5, 0.5, 0.8, 0.8, 0.8];
const BB_CALMAG_COCO = [0.5, 0.5, 0.5, 0.5, 0.5, 1, 1, 1, 1, 1];

// CANNA (Werte pro 10 l aus der Tabelle → pro Liter)
function canna(basis) {
  return [
    ...basis,
    { name: "Rhizotonic",  ml: [4, 2, 2, 0.5, 0.5, 0.5, _] },
    { name: "Cannazym",    ml: [_, 2.5, 2.5, 2.5, 2.5, 2.5, [2.5, 5]],
      notiz: { 6: T("bei wiederverwendetem Substrat laut CANNA bis 5 ml/l", "up to 5 ml/l with reused substrate according to CANNA") } },
    { name: "Cannaboost",  ml: [_, _, 2, [2, 4], [2, 4], [2, 4], [2, 4]], optional: true,
      notiz: T("Standard 2 ml/l, für mehr Blühkraft laut CANNA bis 4 ml/l", "standard 2 ml/l, up to 4 ml/l for more flower power according to CANNA") },
    { name: "PK 13/14",    ml: [_, _, _, _, 1.5, _, _] }
  ];
}
const CANNA_HINWEISE = [HINWEIS_EC_04, T("Die Dauer jeder Phase hängt von Sorte und Pflanze ab.", "The length of each phase depends on strain and plant.")];

// Plagron (Werte pro 10 l aus der Tabelle → pro Liter)
const PL = {
  powerRoots:  { name: "Power Roots",      ml: [1, 1, 1, 1, 1, _, _, _, _, _, _], optional: true },
  pureZym:     { name: "Pure Zym",         ml: [1, 1, 1, 1, 1, 1, _, _, _, _, _], optional: true },
  greenSens:   { name: "Green Sensation",  ml: [_, _, _, _, _, 1, 1, 1, 1, 1, _], optional: true },
  sugarRoyal:  { name: "Sugar Royal",      ml: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, _], optional: true },
  powerBuds:   { name: "Power Buds",       ml: [_, _, 1, 1, 1, 1, 1, 1, 1, 1, _], optional: true },
  hydroRoots:  { name: "Hydro Roots",      ml: [1, 1, 1, 1, 1, _, _, _, _, _, _], optional: true },
  vitaRace:    { name: "Vita Race",        ml: [{ spray: 3 }, { spray: 3 }, { spray: 5 }, { spray: 5 }, { spray: 5 }, _, _, _, _, _, _], optional: true,
                 notiz: T("laut Plagron nur 1× pro Woche als Spray – nicht in die Gießkanne", "once a week as a spray only according to Plagron – not in the watering can") }
};
const PL_HINWEISE = [T("Laut Plagron Nahrung bei jeder Bewässerung. Um die Wachstumsphase zu verlängern, die Dosierung von Woche 2 wiederholen.",
                       "According to Plagron, feed with every watering. To extend veg, repeat the week 2 dose.")];
const PL_TERRA_ZUSATZ = [PL.powerRoots, PL.pureZym, PL.greenSens, PL.sugarRoyal, PL.powerBuds];
const PL_NATURAL_ZUSATZ = [PL.powerRoots, PL.pureZym, PL.greenSens, PL.sugarRoyal, PL.vitaRace];


// Hesi (Werte pro 10 l → pro Liter). Spalten: Steckling, Wachstum 1–2, Blüte 1–7, Woche 8 Spülen
const WOCHEN_HESI = [
  { ...T("Steckling / Keimling (18 h Licht)", "Clone / seedling (18 h light)"), typ: "veg" },
  { ...T("Wachstum – Woche 1", "Veg – week 1"), typ: "veg" }, { ...T("Wachstum – Woche 2", "Veg – week 2"), typ: "veg" },
  ...[1, 2, 3, 4, 5, 6, 7].map(n => ({ ...T(`Blüte – Woche ${n}`, `Flower – week ${n}`), typ: "bluete" })),
  { ...T("Blüte – Woche 8 · Spülen", "Flower – week 8 · flush"), typ: "spuelen" }
];
const HESI_BOOSTER = [
  { name: "Wurzel Complex", ml: [5, 5, 5, 5, _, _, _, _, _, _, _], optional: true, notiz: T("Starter & gegen Stress", "starter & against stress") },
  { name: "SuperVit", ml: [...Array(10).fill(1 / 4.5), _], einheit: T("Tropfen", "drops"), optional: true,
    notiz: T("regelmäßig 1 Tropfen auf 4,5 l Wasser für extra Energie", "regularly 1 drop per 4.5 l of water for extra energy") },
  { name: "PowerZyme", ml: [...Array(10).fill(2), _], optional: true,
    notiz: T("laut Hesi 1–2× pro Woche, zusammen mit Dünger und Boostern", "1–2× a week according to Hesi, together with nutrients and boosters") },
  { name: "Boost", ml: [_, _, _, 2, _, _, 2, 2, 2, 2, _], optional: true, notiz: T("beschleunigt die Blüte", "speeds up flowering") }
];
const HESI_PK = { name: "PK 13/14", ml: [_, _, _, _, _, _, 0.25, 0.5, 0.75, 1.5, _] };
const HESI_HINWEISE = [T("Licht laut Hesi: 18 Stunden bis zum Ende der Wachstumsphase, ab der Blüte 12 Stunden.",
                         "Light according to Hesi: 18 hours until the end of veg, 12 hours from flowering.")];

// Advanced Nutrients – Rezept "Top Shelf pH Perfect Grow, Micro, Bloom" (Global)
const WOCHEN_AN = [
  ...[1, 2, 3, 4].map(n => ({ ...T(`Wachstum – Woche ${n} (18 h Licht)`, `Grow – week ${n} (18 h light)`), typ: "veg" })),
  ...[1, 2, 3, 4, 5, 6, 7].map(n => ({ ...T(`Blüte – Woche ${n} (12 h Licht)`, `Bloom – week ${n} (12 h light)`), typ: "bluete" })),
  { ...T("Blüte – Woche 8 · Spülen", "Bloom – week 8 · flush"), typ: "spuelen" }
];
const AN_BASIS = [1, 2, 3, 4, 4, 4, 4, 4, 4, 4, 4, _];

// ============================================================
// DIE VORLAGEN
// ============================================================
const VORLAGEN = {
  // ---------- DutchPro ----------
  "dutchpro-erde": {
    marke: "DutchPro", titel: T("DutchPro – Erde (Soil)", "DutchPro – Soil"), medium: T("Erde", "soil"),
    wochen: WOCHEN_DUTCHPRO, start: 2, wasser: true, ph: "5,8 – 6,5", ec: DP_ERDE.ec,
    produkte: [
      { name: "Grow Soil A", ml: DP_ERDE.ab.veg }, { name: "Grow Soil B", ml: DP_ERDE.ab.veg, notiz: NOTIZ_AB_EC },
      { name: "Bloom Soil A", ml: DP_ERDE.ab.bluete }, { name: "Bloom Soil B", ml: DP_ERDE.ab.bluete, notiz: NOTIZ_AB_EC },
      ...DP_BASIS, ...DP_OPTIONAL
    ],
    quelle: T("offizielle DutchPro-Düngetabelle V6.1 (ohne extra CO₂)", "official DutchPro feeding chart V6.1 (without extra CO₂)")
  },
  "dutchpro-hydro": {
    marke: "DutchPro", titel: T("DutchPro – Hydro/Coco", "DutchPro – Hydro/Coco"), medium: T("Hydro/Coco", "hydro/coco"),
    wochen: WOCHEN_DUTCHPRO, start: 2, wasser: true, ph: "5,8 – 6,2", ec: DP_HYDRO.ec,
    produkte: [
      { name: "Grow Hydro/Coco A", ml: DP_HYDRO.ab.veg }, { name: "Grow Hydro/Coco B", ml: DP_HYDRO.ab.veg, notiz: NOTIZ_AB_EC },
      { name: "Bloom Hydro/Coco A", ml: DP_HYDRO.ab.bluete }, { name: "Bloom Hydro/Coco B", ml: DP_HYDRO.ab.bluete, notiz: NOTIZ_AB_EC },
      ...DP_BASIS, ...DP_OPTIONAL
    ],
    quelle: T("offizielle DutchPro-Düngetabelle V6.1 (ohne extra CO₂)", "official DutchPro feeding chart V6.1 (without extra CO₂)")
  },

  // ---------- BioBizz ----------
  // ---------- Vorgedüngte All-in-One-Erde (kein Dünger nötig) ----------
  "aio-erde": {
    marke: T("Vorgedüngte Erde", "Pre-fertilized soil"), titel: T("All-in-One-Erde – nur gießen (z. B. The Dope Mix)", "All-in-one soil – just water (e.g. The Dope Mix)"), medium: T("Erde", "soil"),
    wochen: WOCHEN_DURCHGEHEND, start: 2, ohneDuenger: true, produkte: [],
    hinweise: [
      T("Gießen nach Gewicht: erst gießen, wenn der Topf deutlich leichter ist. Dauerhaft nasse Erde lockt Trauermücken an.",
        "Water by weight: only water when the pot is clearly lighter. Constantly wet soil attracts fungus gnats."),
      T("Gegen Trauermücken helfen Gelbtafeln, die obere Erdschicht abtrocknen lassen und Nützlinge wie Nematoden.",
        "Against fungus gnats: yellow sticky traps, let the top layer dry out, and beneficials like nematodes."),
      T("Praxistipp vom CSC Gronau: Die Erde reicht dort rund 6 Monate ohne Nachdüngen. Gebrauchte Erde enthält weniger Nährstoffe und eignet sich gut für die Anzucht von Jungpflanzen.",
        "Tip from practice (CSC Gronau): the soil lasts about 6 months there without extra feeding. Used soil has fewer nutrients and works well for raising young plants."),
      T("Zeigen die Pflanzen in der späten Blüte deutlichen Mangel, ist eine leichte Nachdüngung möglich. Herstellerangaben beachten.",
        "If plants show clear deficiencies in late flower, light extra feeding is possible. Follow the manufacturer's guidance.")
    ],
    quelle: T("Herstellerangaben vorgedüngter Komplett-Erden (z. B. The Dope Mix von Highland Hum: „Plant. Water. Enjoy.“)",
              "manufacturer information for pre-fertilized all-in-one soils (e.g. The Dope Mix by Highland Hum)")
  },

  "biobizz-lightmix": {
    marke: "BioBizz", titel: T("BioBizz – Light-Mix (Erde)", "BioBizz – Light-Mix (soil)"), medium: T("Erde", "soil"),
    wochen: WOCHEN_DURCHGEHEND, start: 2, ph: "6,2 – 6,5",
    produkte: biobizz(BB_GROW_LIGHT, true, BB_CALMAG_ERDE), hinweise: BB_HINWEISE,
    quelle: T("offizielles BioBizz-Düngerschema (DE 2020), Schema für Light-Mix/Coco-Mix", "official BioBizz feeding schedule (2020), Light-Mix/Coco-Mix chart")
  },
  "biobizz-cocomix": {
    marke: "BioBizz", titel: T("BioBizz – Coco-Mix", "BioBizz – Coco-Mix"), medium: T("Coco", "coco"),
    wochen: WOCHEN_DURCHGEHEND, start: 2, ph: "6,2 – 6,5",
    produkte: biobizz(BB_GROW_LIGHT, true, BB_CALMAG_COCO),
    hinweise: [...BB_HINWEISE, T("Bei Coco empfiehlt BioBizz, den pH-Wert anzupassen und ein Enzymprodukt (z. B. Acti-Vera) zu verwenden.",
                                 "For coco, BioBizz recommends adjusting pH and using an enzyme product (e.g. Acti-Vera).")],
    quelle: T("offizielles BioBizz-Düngerschema (DE 2020), Schema für Light-Mix/Coco-Mix", "official BioBizz feeding schedule (2020), Light-Mix/Coco-Mix chart")
  },
  "biobizz-allmix": {
    marke: "BioBizz", titel: T("BioBizz – All-Mix (vorgedüngte Erde)", "BioBizz – All-Mix (pre-fertilized soil)"), medium: T("Erde", "soil"),
    wochen: WOCHEN_DURCHGEHEND, start: 2, ph: "6,2 – 6,5",
    produkte: biobizz(BB_GROW_ALL, false, BB_CALMAG_ERDE), hinweise: BB_HINWEISE,
    quelle: T("offizielles BioBizz-Düngerschema (DE 2020), Schema für All-Mix", "official BioBizz feeding schedule (2020), All-Mix chart")
  },

  // ---------- CANNA ----------
  "canna-terra": {
    marke: "CANNA", titel: T("CANNA Terra (Erde)", "CANNA Terra (soil)"), medium: T("Erde", "soil"),
    wochen: PHASEN_CANNA, start: 3, ph: "5,8 – 6,2", phasen: true,
    ec: ["0,8 – 1,2", "1,1 – 1,5", "1,3 – 1,7", "1,6 – 2,0", "1,9 – 2,3", "1,4 – 1,8", "0,4"],
    produkte: canna([
      { name: "Terra Vega",   ml: [[1.5, 3.5], [3, 5], [3.5, 5.5], _, _, _, _] },
      { name: "Terra Flores", ml: [_, _, _, [5, 7], [5, 7], [4, 6], _] }
    ]),
    hinweise: CANNA_HINWEISE, quelle: T("offizielles CANNA-Terra-Dosierschema", "official CANNA Terra feeding chart")
  },
  "canna-coco": {
    marke: "CANNA", titel: T("CANNA Coco A+B", "CANNA Coco A+B"), medium: T("Coco", "coco"),
    wochen: PHASEN_CANNA, start: 3, ph: "5,5 – 6,2", phasen: true,
    ec: ["1,1 – 1,5", "1,3 – 1,7", "1,5 – 1,9", "1,8 – 2,2", "2,0 – 2,4", "1,4 – 1,8", "0,4"],
    produkte: canna([
      { name: "Coco A", ml: [[1.5, 2.5], [2, 3], [2.5, 3.5], [3, 4], [3, 4], [2, 3], _] },
      { name: "Coco B", ml: [[1.5, 2.5], [2, 3], [2.5, 3.5], [3, 4], [3, 4], [2, 3], _], notiz: NOTIZ_AB }
    ]),
    hinweise: CANNA_HINWEISE, quelle: T("offizielles CANNA-Coco-Dosierschema", "official CANNA Coco feeding chart")
  },
  "canna-hydro": {
    marke: "CANNA", titel: T("CANNA Hydro Vega/Flores", "CANNA Hydro Vega/Flores"), medium: T("Hydro", "hydro"),
    wochen: PHASEN_CANNA, start: 3, ph: "5,2 – 6,2", phasen: true,
    ec: ["1,1 – 1,5", "1,3 – 1,7", "1,6 – 2,0", "1,8 – 2,2", "1,9 – 2,3", "1,4 – 1,8", "0,4"],
    produkte: canna([
      { name: "Hydro Vega A",   ml: [[1, 2], [1.5, 2.5], [2, 3], _, _, _, _] },
      { name: "Hydro Vega B",   ml: [[1, 2], [1.5, 2.5], [2, 3], _, _, _, _], notiz: NOTIZ_AB },
      { name: "Hydro Flores A", ml: [_, _, _, [2.5, 3.5], [2.5, 3.5], [1.5, 2.5], _] },
      { name: "Hydro Flores B", ml: [_, _, _, [2.5, 3.5], [2.5, 3.5], [1.5, 2.5], _], notiz: NOTIZ_AB }
    ]),
    hinweise: CANNA_HINWEISE, quelle: T("offizielles CANNA-Hydro-Dosierschema", "official CANNA Hydro feeding chart")
  },

  // ---------- Hesi ----------
  "hesi-erde": {
    marke: "Hesi", titel: T("Hesi – Erde", "Hesi – Soil"), medium: T("Erde", "soil"),
    wochen: WOCHEN_HESI, start: 3,
    produkte: [
      { name: "TNT Complex",    ml: [2.5, 5, 5, _, _, _, _, _, _, _, _] },
      { name: "Blüh Complex",   ml: [_, _, _, 5, 5, 5, 5, 5, 5, 5, _] },
      { name: "Phosphor Plus",  ml: [_, _, _, _, _, _, 2.5, 2.5, 2.5, 2.5, _] },
      ...HESI_BOOSTER
    ],
    hinweise: HESI_HINWEISE, quelle: T("offizielles Hesi-Zuchtschema Erde", "official Hesi soil grow schedule")
  },
  "hesi-coco": {
    marke: "Hesi", titel: T("Hesi – Coco", "Hesi – Coco"), medium: T("Coco", "coco"),
    wochen: WOCHEN_HESI, start: 3,
    produkte: [
      { name: "TNT Complex", ml: [2.5, 5, 5, _, _, _, _, _, _, _, _] },
      { name: "Coco",        ml: [_, _, _, 5, 5, 5, 5, 5, 5, 5, _] },
      HESI_PK, ...HESI_BOOSTER
    ],
    hinweise: HESI_HINWEISE, quelle: T("offizielles Hesi-Zuchtschema Coco", "official Hesi coco grow schedule")
  },
  "hesi-hydro": {
    marke: "Hesi", titel: T("Hesi – Hydro", "Hesi – Hydro"), medium: T("Hydro", "hydro"),
    wochen: WOCHEN_HESI, start: 3,
    produkte: [
      { name: "Hydro Wuchs", ml: [2.5, 5, 5, _, _, _, _, _, _, _, _] },
      { name: "Hydro Blüte", ml: [_, _, _, 5, 5, 5, 5, 5, 5, 5, _] },
      HESI_PK, ...HESI_BOOSTER
    ],
    hinweise: HESI_HINWEISE, quelle: T("offizielles Hesi-Zuchtschema Hydro", "official Hesi hydro grow schedule")
  },

  // ---------- Advanced Nutrients ----------
  "advanced-ph-perfect": {
    marke: "Advanced Nutrients", titel: T("Advanced Nutrients – pH Perfect Grow/Micro/Bloom", "Advanced Nutrients – pH Perfect Grow/Micro/Bloom"),
    medium: T("alle Medien", "all media"), wochen: WOCHEN_AN, start: 4,
    produkte: [
      { name: "pH Perfect Grow",  ml: AN_BASIS },
      { name: "pH Perfect Micro", ml: AN_BASIS },
      { name: "pH Perfect Bloom", ml: AN_BASIS },
      { name: "B-52",            ml: [2, 2, 2, 2, _, _, 2, 2, 2, 2, 2, _], optional: true },
      { name: "Voodoo Juice",    ml: [2, 2, _, _, 2, 2, _, _, _, _, _, _], optional: true },
      { name: "Bud Ignitor",     ml: [_, _, _, _, 2, 2, _, _, _, _, _, _], optional: true },
      { name: "Big Bud",         ml: [_, _, _, _, _, 2, 2, 2, 2, _, _, _], optional: true },
      { name: "Overdrive",       ml: [_, _, _, _, _, _, _, _, _, 2, 2, _], optional: true },
      { name: "Bud Candy",       ml: [_, _, _, _, 2, 2, 2, 2, 2, 2, 2, _], optional: true },
      { name: "Flawless Finish", ml: [_, _, _, _, _, _, _, _, _, _, _, 2], optional: true }
    ],
    hinweise: [
      T("Woche 1 kann laut Advanced Nutrients für Stecklinge und Sämlinge wiederholt werden. Für eine längere Wachstumsphase Woche 4 wiederholen.",
        "According to Advanced Nutrients, week 1 can be repeated for clones and seedlings. For a longer veg period, repeat week 4."),
      T("Dauert die Blüte länger als 8 Wochen, Blütewoche 4 wiederholen. Bei verbrannten Blattspitzen den Grunddünger um 25 % reduzieren.",
        "If flowering runs longer than 8 weeks, repeat bloom week 4. If you see tip burn, reduce base nutrients by 25%.")
    ],
    quelle: T("offizielles Advanced-Nutrients-Rezept „Top Shelf pH Perfect Grow, Micro, Bloom“ (Global)", "official Advanced Nutrients “Top Shelf pH Perfect Grow, Micro, Bloom” recipe (Global)")
  },

  // ---------- Plagron ----------
  "plagron-terra-lightmix": {
    marke: "Plagron", titel: T("Plagron Terra – mit Lightmix", "Plagron Terra – with Lightmix"), medium: T("Erde", "soil"),
    wochen: WOCHEN_DURCHGEHEND, start: 2, ph: "5,5 – 6,5",
    ec: ["1,0", "1,6", "1,6", "1,6", "1,6", "1,8", "1,9", "2,0", "2,0", "2,0", _],
    produkte: [
      { name: "Terra Grow",  ml: [2.5, 5, _, _, _, _, _, _, _, _, _] },
      { name: "Terra Bloom", ml: [_, _, 5, 5, 5, 4, 4.5, 5, 5, 5, _] },
      ...PL_TERRA_ZUSATZ
    ],
    hinweise: [HINWEIS_EC_04, ...PL_HINWEISE], quelle: T("offizielles Plagron-Zuchtschema 100 % Terra", "official Plagron 100% Terra grow schedule")
  },
  "plagron-terra-growmix": {
    marke: "Plagron", titel: T("Plagron Terra – mit Growmix (vorgedüngt)", "Plagron Terra – with Growmix (pre-fertilized)"), medium: T("Erde", "soil"),
    wochen: WOCHEN_DURCHGEHEND, start: 3, ph: "5,5 – 6,5",
    ec: ["0,6", "0,6", "0,6", "1,6", "1,6", "1,8", "1,9", "2,0", "2,0", "2,0", _],
    produkte: [
      { name: "Terra Bloom", ml: [_, _, _, 5, 5, 4, 4.5, 5, 5, 5, _] },
      ...PL_TERRA_ZUSATZ
    ],
    hinweise: [HINWEIS_EC_04, T("Growmix ist vorgedüngt: Laut Plagron gibt es in den ersten 3 Wochen keinen Grunddünger.",
                                "Growmix is pre-fertilized: according to Plagron, no base nutrient in the first 3 weeks."), ...PL_HINWEISE],
    quelle: T("offizielles Plagron-Zuchtschema 100 % Terra", "official Plagron 100% Terra grow schedule")
  },
  "plagron-natural-promix": {
    marke: "Plagron", titel: T("Plagron Natural (Alga) – mit Promix", "Plagron Natural (Alga) – with Promix"), medium: T("Erde", "soil"),
    wochen: WOCHEN_DURCHGEHEND, start: 2, ph: "5,5 – 6,5",
    produkte: [
      { name: "Alga Grow",  ml: [2, 4, _, _, _, _, _, _, _, _, _] },
      { name: "Alga Bloom", ml: [_, _, 4, 4, 4, 3, 3.5, 4, 4, 4, _] },
      ...PL_NATURAL_ZUSATZ
    ],
    hinweise: PL_HINWEISE, quelle: T("offizielles Plagron-Zuchtschema 100 % Natural", "official Plagron 100% Natural grow schedule")
  },
  "plagron-natural-allmix": {
    marke: "Plagron", titel: T("Plagron Natural (Alga) – mit Allmix/Royalmix/Batmix", "Plagron Natural (Alga) – with Allmix/Royalmix/Batmix"), medium: T("Erde", "soil"),
    wochen: WOCHEN_DURCHGEHEND, start: 4, ph: "5,5 – 6,5",
    produkte: [
      { name: "Alga Bloom", ml: [_, _, _, _, 4, 3, 3.5, 4, 4, 4, _] },
      ...PL_NATURAL_ZUSATZ
    ],
    hinweise: [T("Allmix, Royalmix und Batmix sind stark vorgedüngt: Laut Plagron gibt es erst ab Woche 5 Grunddünger.",
                 "Allmix, Royalmix and Batmix are heavily pre-fertilized: according to Plagron, base nutrient only from week 5."), ...PL_HINWEISE],
    quelle: T("offizielles Plagron-Zuchtschema 100 % Natural", "official Plagron 100% Natural grow schedule")
  },
  "plagron-coco": {
    marke: "Plagron", titel: T("Plagron Cocos A+B", "Plagron Cocos A+B"), medium: T("Coco", "coco"),
    wochen: WOCHEN_DURCHGEHEND, start: 2, ph: "5,5 – 6,5",
    ec: ["1,3", "1,5", "1,7", "1,9", "2,1", "2,5", "2,5", "2,5", "2,5", "2,5", _],
    produkte: [
      { name: "Cocos A", ml: [1.5, 2, 2.5, 3, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5, _] },
      { name: "Cocos B", ml: [1.5, 2, 2.5, 3, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5, _], notiz: NOTIZ_AB },
      ...PL_TERRA_ZUSATZ
    ],
    hinweise: [HINWEIS_EC_04, T("Werte für Handbewässerung. Für Bewässerungssysteme empfiehlt Plagron Hydro Roots statt Power Roots/Pure Zym/Sugar Royal.",
                                "Values for hand watering. For irrigation systems Plagron recommends Hydro Roots instead of Power Roots/Pure Zym/Sugar Royal."), ...PL_HINWEISE],
    quelle: T("offizielles Plagron-Zuchtschema 100 % Coco", "official Plagron 100% Coco grow schedule")
  },
  "plagron-hydro": {
    marke: "Plagron", titel: T("Plagron Hydro A+B", "Plagron Hydro A+B"), medium: T("Hydro", "hydro"),
    wochen: WOCHEN_DURCHGEHEND, start: 2, ph: "5,5 – 6,5",
    ec: ["1,4", "1,6", "1,8", "1,9", "2,0", "2,3", "2,3", "2,3", "2,3", "2,3", _],
    produkte: [
      { name: "Hydro A", ml: [1.4, 1.6, 1.8, 2, 2.2, 2.5, 2.5, 2.5, 2.5, 2.5, _] },
      { name: "Hydro B", ml: [1.4, 1.6, 1.8, 2, 2.2, 2.5, 2.5, 2.5, 2.5, 2.5, _], notiz: NOTIZ_AB },
      PL.hydroRoots, PL.greenSens, PL.powerBuds
    ],
    hinweise: [HINWEIS_EC_04, ...PL_HINWEISE], quelle: T("offizielles Plagron-Zuchtschema 100 % Hydro", "official Plagron 100% Hydro grow schedule")
  }
};

// ============================================================
// Anzeige (wird von duenger-rechner.html und en/nutrient-calculator.html genutzt)
// ============================================================

// Auswahlliste der Vorlagen, nach Marke gruppiert
function vorlageOptionen(lang) {
  const marken = {};
  for (const [key, v] of Object.entries(VORLAGEN)) {
    const m = typeof v.marke === "object" ? v.marke[lang] : v.marke;
    (marken[m] = marken[m] || []).push(`<option value="${key}">${v.titel[lang]}</option>`);
  }
  return Object.entries(marken).map(([m, opts]) => `<optgroup label="${m}">${opts.join("")}</optgroup>`).join("");
}

// Auswahlliste der Wochen/Phasen einer Vorlage
function vorlageWochen(key, lang) {
  return VORLAGEN[key].wochen.map((w, i) => `<option value="${i}">${w[lang]}</option>`).join("");
}

// Ergebnis berechnen: liefert { titelWoche, html, hinweis }
// o = { liter (immer in Litern), woche, wasser, optional, lang: "de"|"en" }
function vorlageBerechnen(key, o) {
  const v = VORLAGEN[key], en = o.lang === "en";
  const L = x => (x ? x[o.lang] : "");
  const fmt = n => en ? n.toFixed(1) : n.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const komma = s => en ? s.replace(/,/g, ".") : s;
  const sicher = t => String(t).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const gross = t => `<b style="font-size:1.4rem">${t}</b>`;
  const zeile = (name, menge, notiz) => `
    <div style="padding:.6rem 0;border-bottom:1px solid var(--border)">
      <div class="balken-kopf" style="align-items:baseline"><span>${sicher(name)}</span><span>${menge}</span></div>
      ${notiz ? `<div class="ideal" style="margin:0;font-size:.85rem">${sicher(notiz)}</div>` : ""}
    </div>`;
  const wasserWert = x => (x && typeof x === "object" && !Array.isArray(x) && "hart" in x) ? x[o.wasser] : x;

  const w = v.wochen[o.woche] ? o.woche : v.start;
  const woche = v.wochen[w];
  const spray = en ? "foliar spray" : "Blattspray";

  const zeilen = [];
  let hatOptionale = false;
  for (const p of v.produkte) {
    const x = wasserWert(p.ml[w]);
    if (x === null || x === undefined) continue;
    if (p.optional) { hatOptionale = true; if (!o.optional) continue; }
    const einheit = typeof p.einheit === "object" ? p.einheit[o.lang] : (p.einheit || "ml");
    let menge;
    if (x === "spray") menge = spray;
    else if (typeof x === "object" && !Array.isArray(x) && "spray" in x) menge = `${spray} · ${fmt(x.spray)} ml/l`;
    else if (Array.isArray(x)) menge = `${gross(fmt(x[0] * o.liter) + "–" + fmt(x[1] * o.liter))} ${einheit}`;
    else menge = `${gross(fmt(x * o.liter))} ${einheit}`;
    const notiz = p.notiz ? (p.notiz.de ? p.notiz : p.notiz[w]) : null;
    zeilen.push(zeile(p.name, menge, L(notiz)));
  }

  if (v.ohneDuenger) {                     // vorgedüngte Erde: nur Wasser
    const h0 = (v.hinweise || []).map(x => "ℹ️ " + L(x));
    h0.push(`<small class="ideal">${en ? "Source:" : "Quelle:"} ${L(v.quelle)}. ${en ? "No guarantee." : "Ohne Gewähr."}</small>`);
    return {
      titelWoche: L(woche),
      html: `<p style="font-size:1.15rem"><strong>${en ? "No nutrients needed – just water." : "Kein Dünger nötig – nur Wasser."}</strong></p>` +
            `<p class="ideal">${en ? `The soil already contains everything for a full grow (good all-in-one soils last about 4–6 months). Plain tap water is fine, no pH adjustment needed. For ${fmt(o.liter)} liters: just water.`
                                   : `Die Erde enthält schon alles für einen kompletten Grow (gute All-in-One-Erden reichen etwa 4–6 Monate). Normales Leitungswasser reicht, pH-Einstellen ist nicht nötig. Für ${fmt(o.liter)} Liter: einfach nur Wasser.`}</p>`,
      hinweis: h0.join("<br>")
    };
  }

  let html;
  if (woche.typ === "spuelen") {
    html = `<p><strong>${en ? "Plain water only." : "Nur klares Wasser."}</strong> ` +
           (en ? `${v.marke} recommends no nutrients in this week` : `In dieser Woche gibt es laut ${v.marke} keinen Dünger mehr`) +
           (zeilen.length ? (en ? ", only:" : ", nur noch:") : ".") + "</p>" + zeilen.join("");
  } else {
    html = zeilen.length ? zeilen.join("") :
      `<p class="ideal">${en ? "No nutrients in this week according to the manufacturer." : "Laut Hersteller in dieser Woche kein Dünger."}</p>`;
  }

  const h = [];
  if (woche.typ === "spuelen") {
    h.push(en ? "💧 Check the pH of your water when flushing too." : "💧 Den pH-Wert des Wassers auch beim Spülen prüfen.");
  } else {
    const ec = v.ec ? (Array.isArray(v.ec) ? v.ec[w] : v.ec[o.wasser][w]) : null;
    const ziele = [];
    if (ec) ziele.push(`${en ? "Target EC" : "Ziel-EC"}: <strong>${komma(ec)}</strong>`);
    if (v.ph) ziele.push(`${en ? "Target pH" : "Ziel-pH"}: <strong>${komma(v.ph)}</strong>`);
    if (ziele.length) h.push("🎯 " + ziele.join(" · "));
    h.push(en ? "💉 Add each product to the water separately and stir. Adjust pH last."
              : "💉 Jedes Produkt einzeln ins Wasser geben und umrühren. pH erst ganz zum Schluss einstellen.");
  }
  (v.hinweise || []).forEach(x => h.push("ℹ️ " + L(x)));
  if (hatOptionale && !o.optional) h.push(en ? "➕ You can show optional additives above." : "➕ Optionale Zusatzstoffe kannst du oben einblenden.");
  h.push(`<small class="ideal">${en ? "Source:" : "Quelle:"} ${L(v.quelle)}. ${en ? "Manufacturer guidelines, no guarantee." : "Richtwerte des Herstellers, ohne Gewähr."}</small>`);

  return { titelWoche: L(woche), html, hinweis: h.join("<br>") };
}

// ============================================================
// Verbindung zum Erntezeit-Rechner: aktuelle Woche automatisch vorschlagen
// ============================================================
// Liest nur Werte, die der Besucher im Erntezeit-Rechner selbst mit
// "Werte auf diesem Gerät merken" gespeichert hat (localStorage, bleibt auf dem Gerät).
function growPlanLesen() {
  let roh = null;
  try {
    const basis = location.pathname.replace(/(en\/)?[^/]*$/, "");
    for (const pfad of [basis + "erntezeit-rechner.html", basis + "en/harvest-calculator.html"]) {
      if (localStorage.getItem("grow-rechner:" + pfad + ":an") === "1") {
        roh = localStorage.getItem("grow-rechner:" + pfad);
        if (roh) break;
      }
    }
  } catch (e) { return null; }
  if (!roh) return null;
  const q = new URLSearchParams(roh), k = q.get("keimdatum");
  if (!k) return null;
  const [j, m, t] = k.split("-").map(Number);
  const h = new Date();
  const tage = Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - new Date(j, m - 1, t)) / 86400000);
  const auto = q.get("typ") === "auto";
  // Gleiches Modell wie im Erntezeit-Rechner: Autoflower blühen ab Tag 28
  const veg = auto ? 28 : (parseInt(q.get("wachstum")) || 5) * 7;
  const ernte = auto ? (parseInt(q.get("gesamt")) || 11) * 7 : veg + (parseInt(q.get("bluete")) || 9) * 7;
  return { tage, veg, ernte };
}

// Welche Zeile der Vorlage passt zum heutigen Tag?
function growPlanWoche(key, plan) {
  if (!plan || plan.tage < 0 || !VORLAGEN[key]) return null;
  const v = VORLAGEN[key];
  const zeilen = typ => v.wochen.map((w, i) => (w.typ === typ ? i : -1)).filter(i => i >= 0);
  const vegI = zeilen("veg"), bluI = zeilen("bluete"), spI = zeilen("spuelen");
  const inBluete = plan.tage >= plan.veg;
  const woche = Math.floor((inBluete ? plan.tage - plan.veg : plan.tage) / 7) + 1;
  const rest = plan.ernte - plan.tage;
  let index;
  if (v.phasen) {            // CANNA: Phasen statt Wochen
    if (!inBluete) index = plan.tage < 5 ? 0 : 1;
    else if (rest <= 10) index = 6;
    else index = woche <= 2 ? 2 : woche <= 4 ? 3 : woche === 5 ? 4 : woche <= 7 ? 5 : 6;
  } else if (spI.length && rest <= 7) index = spI[0];
  else if (!inBluete) index = vegI[Math.min(woche, vegI.length) - 1];   // längeres Wachstum: letzte Wachstumswoche wiederholen
  else index = bluI[Math.min(woche, bluI.length) - 1];
  return { index, tage: plan.tage, inBluete, woche, vorbei: rest < 0 };
}
