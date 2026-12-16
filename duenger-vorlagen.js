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
//   CANNA Terra / Coco / Hydro / Aqua / BIOCANNA (canna-de.com, Stand 12/2026) · Terra Aquatica TriPart · Athena Pro Program with Fade (metrisch) · Plagron Zuchtschema PL-23-083/04/DE ·
//   Hesi Zuchtschema Erde/Coco/Hydro · Advanced Nutrients Top Shelf pH Perfect Recipe (Global) ·
//   Mills Mischanleitung Leitungswasser/Osmosewasser und Mills Organisch (mills-nutrients.com, 12/2026) ·
//   House & Garden 8 Week Feed Chart (house-garden.us, pro US-Gallone, umgerechnet)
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

// CANNA – aktuelle Düngeschemata von canna-de.com (Werte pro 10 l aus der Tabelle → pro Liter)
// Spalten: Bewurzelung (T1–5), Wachstum I (T6–25), Wachstum II W1–W2 (12 h), Blüte I W3–W5, II W6, III W7, IV W8–W9
const WOCHEN_CANNA = [
  { ...T("Bewurzelung (Tag 1–5, 18 h Licht)", "Rooting (day 1–5, 18 h light)"), typ: "veg" },
  { ...T("Wachstum I (Tag 6–25, 18 h Licht)", "Veg I (day 6–25, 18 h light)"), typ: "veg" },
  { ...T("Wachstum II – Woche 1 (12 h Licht)", "Veg II – week 1 (12 h light)"), typ: "bluete" },
  { ...T("Wachstum II – Woche 2 (12 h Licht)", "Veg II – week 2 (12 h light)"), typ: "bluete" },
  ...[3, 4, 5].map(n => ({ ...T(`Blüte I – Woche ${n}`, `Flower I – week ${n}`), typ: "bluete" })),
  { ...T("Blüte II – Woche 6", "Flower II – week 6"), typ: "bluete" },
  { ...T("Blüte III – Woche 7", "Flower III – week 7"), typ: "bluete" },
  { ...T("Blüte IV – Woche 8", "Flower IV – week 8"), typ: "bluete" },
  { ...T("Blüte IV – Woche 9 · Reifung", "Flower IV – week 9 · ripening"), typ: "spuelen" }
];
const r10 = (a, b) => [a / 10, b / 10];
// 4 Wachstumsspalten (vega) + Blütespalten W3–W8 (flores), W9 ohne Grunddünger
const cannaVega = (...v) => [...v.map(x => r10(...x)), _, _, _, _, _, _, _];
const cannaFlores = (voll, w7, w8) => [_, _, _, _, r10(...voll), r10(...voll), r10(...voll), r10(...voll), r10(...w7), r10(...w8), _];
function canna(basis, { flush = true, calmag = [0, 0.7] } = {}) {
  const p = [
    ...basis,
    { name: "Rhizotonic",  ml: [4, 2, 2, 2, 0.5, 0.5, 0.5, 0.5, 0.5, _, _] },
    { name: "Cannazym",    ml: [_, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, [2.5, 5], [2.5, 5]],
      notiz: T("bei wiederverwendetem Substrat laut CANNA bis 5 ml/l", "up to 5 ml/l with reused substrate according to CANNA") },
    { name: "Cannaboost",  ml: [_, _, 2, 2, ...Array(7).fill([2, 4])], optional: true,
      notiz: T("in der Blüte laut CANNA bis 4 ml/l für mehr Blühkraft", "up to 4 ml/l in flower for more flower power according to CANNA") },
    { name: "PK 13/14",    ml: [_, _, _, _, _, _, _, 1.5, _, _, _] }
  ];
  if (flush) p.push({ name: "CANNA Flush", ml: [_, _, _, _, _, _, _, _, 4, _, 4], optional: true });
  if (calmag) p.push({ name: "CANNA Calmag Agent", ml: Array(11).fill(calmag), optional: true,
    notiz: T("nur bei weichem Wasser: so viel, bis das Wasser vor dem Düngen ca. EC 0,4 hat", "only with soft water: enough to bring the water to about EC 0.4 before feeding") });
  return p;
}
const cannaEc = (...v) => v.map(x => x.replace(".", ","));
const cannaHinweise = ecWasser => [
  T(`Die EC-Werte sind Gesamtwerte inklusive Ausgangswasser mit EC ${ecWasser}.`, `EC values are totals including base water with EC ${ecWasser.replace(",", ".")}.`),
  T("Längere Wachstumsphase: Werte von Wachstum I (Tag 6–25) wiederholen. Längere Blüte: Blüte I (Woche 3–5) wiederholen. PK 13/14 kommt 3–4 Wochen vor der Ernte.",
    "Longer veg: repeat Veg I (day 6–25). Longer flower: repeat Flower I (weeks 3–5). Add PK 13/14 3–4 weeks before harvest.")
];

// BIOCANNA (Erde, Indoor-Schema)
const BIOCANNA = [
  { name: "BioCanna Bio Vega",   ml: [r10(15, 20), r10(20, 25), r10(25, 30), r10(25, 30), _, _, _, _, _, _, _] },
  { name: "BioCanna Bio Flores", ml: [_, _, _, _, r10(30, 40), r10(30, 40), r10(30, 40), r10(30, 40), r10(20, 30), _, _] },
  { name: "BioCanna Bio Rhizotonic", ml: [4, 2, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, _, _] },
  { name: "BioCanna Bio Boost",  ml: [_, _, _, [2, 4], ...Array(7).fill([2, 4])],
    notiz: T("in der Blüte laut CANNA bis max. 4 ml/l", "up to 4 ml/l in flower according to CANNA") }
];

// Terra Aquatica TriPart (früher GHE Flora Series) – Easy-Programm, Expert-Zusätze optional
const WOCHEN_TRIPART = [
  { ...T("Erste Wurzeln", "1st roots"), typ: "veg" },
  { ...T("Erste echte Blätter", "1st true leaves"), typ: "veg" },
  { ...T("Wachstum", "Growing"), typ: "veg" },
  { ...T("Vorblüte", "Preflowering"), typ: "bluete" },
  { ...T("Blüte", "Flowering"), typ: "bluete" },
  { ...T("Reifung (Final Part)", "Ripening (Final Part)"), typ: "bluete" },
  { ...T("Spülen / Reinigen (Flash Clean)", "Flush / cleaning (Flash Clean)"), typ: "spuelen" }
];
const tripartPlan = p => !p.inBluete ? (p.tage < 7 ? 0 : p.tage < 21 ? 1 : 2)
  : p.rest <= 7 ? 6 : p.rest <= 14 ? 5 : p.woche <= 2 ? 3 : 4;
const TP_ODER_ROOTS = T("entweder Pro Roots oder Roots Booster", "either Pro Roots or Roots Booster");
const TP_ODER_BLOOM = T("entweder Pro Bloom oder Bloom Booster", "either Pro Bloom or Bloom Booster");
function tripart(grow, micro, bloom, erde) {
  return [
    { name: "TriPart Grow", ml: [...grow, _, _] }, { name: "TriPart Micro", ml: [...micro, _, _] }, { name: "TriPart Bloom", ml: [...bloom, _, _] },
    { name: "Final Part", ml: [_, _, _, _, _, 5, _] },
    { name: "Flash Clean", ml: [_, _, _, _, _, _, 2] },
    { name: "Pro Roots", ml: [0.2, 0.2, _, _, _, _, _], optional: true, notiz: TP_ODER_ROOTS },
    { name: "Roots Booster", ml: [5, 3, _, _, _, _, _], optional: true, notiz: TP_ODER_ROOTS },
    erde ? { name: "Humic", ml: [3, 4, 4, 4, _, _, _], optional: true } : { name: "Fulvic", ml: [_, 2, 2, 2, _, _, _], optional: true },
    { name: "Seaweed", ml: [_, 5, 5, 5, 5, _, _], optional: true },
    { name: "Pro Bloom", ml: [_, _, _, 0.2, 0.2, 0.2, _], optional: true, notiz: TP_ODER_BLOOM },
    { name: "Bloom Booster", ml: [_, _, _, 5, 5, 5, _], optional: true, notiz: TP_ODER_BLOOM },
    { name: "Silicate", ml: [_, 0.4, 0.4, 0.4, 0.4, _, _], einheit: "g", optional: true }
  ];
}
const TP_HINWEISE = [T("Wie lange jede Phase dauert, gibt Terra Aquatica nicht vor – richte dich nach deiner Pflanze.",
                       "Terra Aquatica doesn't set a length for each phase – go by your plant."),
                     T("Grow, Micro und Bloom einzeln ins Wasser geben, nie unverdünnt mischen.", "Add Grow, Micro and Bloom to the water separately, never mix them undiluted.")];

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


// Fox Farm Cultivation Nation 3-Part (offizielle Tabelle, Werte pro 4 Liter → pro Liter). Spülen mit SledgeHammer nach Woche 4, 7 und 10
const FF_SPUELEN = { ...T("Spülen mit SledgeHammer", "Flush with SledgeHammer"), typ: "spuelen" };
const WOCHEN_FF = [
  { ...T("Sämlinge / Stecklinge", "Seedlings / cuttings"), typ: "veg" },
  ...[1, 2, 3, 4].map(n => ({ ...T(`Wachstum – Woche ${n}`, `Veg – week ${n}`), typ: "veg" })),
  FF_SPUELEN,
  ...[1, 2, 3].map(n => ({ ...T(`Blüte – Woche ${n}`, `Flower – week ${n}`), typ: "bluete" })),
  FF_SPUELEN,
  ...[4, 5, 6].map(n => ({ ...T(`Blüte – Woche ${n}`, `Flower – week ${n}`), typ: "bluete" })),
  FF_SPUELEN,
  ...[7, 8].map(n => ({ ...T(`Blüte – Woche ${n}`, `Flower – week ${n}`), typ: "bluete" }))
];
const ff = liste => liste.map(x => x === _ ? _ : Math.round(x / 4 * 100) / 100);
const FF_EC = ["0,31 – 0,41", "0,5 – 0,6", "1,8 – 2,0", "2,1 – 2,2", "2,4 – 2,6", "–", "2,0 – 2,2", "2,0 – 2,2", "2,0 – 2,2", "–", "2,0 – 2,2", "1,8 – 1,9", "1,8 – 1,9", "–", "1,2 – 1,4", "0,7 – 0,9"];
const ffProdukte = sledge => [
  { name: "Cultivation Nation Grow",  ml: ff([2.5, 5, 10, 15, 15, _, 10, 5, 5, _, 5, _, _, _, _, _]) },
  { name: "Cultivation Nation Micro", ml: ff([_, _, 7.5, 7.5, 7.5, _, 5, 5, 5, _, 5, 5, 5, _, _, _]) },
  { name: "Cultivation Nation Bloom", ml: ff([_, _, _, _, 7.5, _, 10, 15, 15, _, 15, 15, 15, _, 15, 10]) },
  { name: "SledgeHammer", ml: ff([_, _, _, _, _, sledge, _, _, _, sledge, _, _, _, sledge, _, _]), notiz: T("nur zum Spülen, mit klarem Wasser", "for flushing only, with plain water") }
];
const FF_HINWEISE = [
  T("Die Tabelle gilt für Erde und Hydro gleich. Wer länger wachsen lassen will, wiederholt Woche 4. Wer länger blühen lassen will, wiederholt Blüte Woche 8 (Woche 12 im Original).", "The chart is the same for soil and hydro. For a longer veg phase repeat week 4. For a longer flowering phase repeat flower week 8 (week 12 in the original)."),
  T("Fox Farm rechnet mit 4 Litern pro Gallone, deshalb sind die Werte hier durch 4 geteilt. pH immer einstellen.", "Fox Farm counts 4 liters per gallon, so the values here are divided by 4. Always adjust the pH.")
];

// Atami (offizielle Grow Guides von atami.com, Werte pro 1 Liter). Spalten: Wachstum 1–2, Blüte 1–7, letzte Woche nur Wasser
const WOCHEN_ATAMI = [
  ...[1, 2].map(n => ({ ...T(`Wachstum – Woche ${n}`, `Veg – week ${n}`), typ: "veg" })),
  ...[["frühe Blüte", "early bloom"], ["frühe Blüte", "early bloom"], ["Blüte", "bloom"], ["Blüte", "bloom"], ["frühe Reife", "early ripening"], ["frühe Reife", "early ripening"], ["Reife", "ripening"]]
    .map(([de, en], i) => ({ ...T(`Blüte – Woche ${i + 1} (${de})`, `Flower – week ${i + 1} (${en})`), typ: "bluete" })),
  { ...T("Reife – nur Wasser", "Ripening – plain water"), typ: "spuelen" }
];
const BCUZZ_AB = [[1, 2], [1.5, 2.5], [2, 3], [2.4, 3.4], [2.3, 3.3], [2.2, 3.2], [2.1, 3.1], [2, 3], [2, 3], _];
const bcuzzZusatz = (booster, stimulator) => [
  { name: "Bloombastic",  ml: [_, _, [0.6, 1.2], [0.6, 1.2], [0.6, 1.2], [0.3, 0.6], _, _, _, _] },
  { name: "Rokzbastic",   ml: [_, _, _, _, _, [0.3, 0.6], [0.6, 1.2], [0.6, 1.2], [0.6, 1.2], _] },
  { name: booster,        ml: [_, 0.5, _, _, _, _, _, _, _, _] },
  { name: stimulator,     ml: [_, _, [0.5, 1], [0.5, 1], [0.5, 1], [0.5, 1], [0.5, 1], [0.5, 1], [0.5, 1], _] },
  { name: "Rootbastic",   ml: [0.1, [0.1, 0.3], _, _, _, _, _, _, _, _] },
  { name: "B'cuzz Silic Boost", ml: [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, _, _, _, _] },
  { name: "Atazyme",      ml: [_, 1, 1, 1, 1, 1, 1, 1, 1, _] }
];
const ATAMI_HINWEISE = [
  T("Bei jedem Gießen düngen. Reihenfolge: zuerst die Basis (A und B nacheinander gut einrühren), danach Booster und Stimulatoren.", "Feed with every watering. Order: base nutrients first (stir in A and B one after the other), then boosters and stimulators."),
  T("Die Werte sind Richtwerte von Atami. Den EC-Wert immer im Blick behalten und danach dosieren.", "The values are guide values from Atami. Always keep an eye on the EC and dose by it.")
];
const QUELLE_ATAMI = T("offizieller Atami Grow Guide (atami.com, ml pro Liter)", "official Atami grow guide (atami.com, ml per liter)");

// Hesi (Werte pro 10 l → pro Liter). Spalten: Steckling, Wachstum 1–2, Blüte 1–7, Woche 8 Spülen
// Mills (offizielle Mischanleitung, Werte pro 1 Liter; Leitungswasser EC 0,7 = "hart", Osmosewasser EC 0,0 = "weich")
const WOCHEN_MILLS = [
  { ...T("Wachstum – Woche 1", "Veg – week 1"), typ: "veg" }, { ...T("Wachstum – Woche 2", "Veg – week 2"), typ: "veg" },
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ({ ...T(`Blüte – Woche ${n}`, `Flower – week ${n}`), typ: "bluete" }))
];
const mw = (hart, weich) => hart.map((h, i) => (h === _ && weich[i] === _ ? _ : { hart: h, weich: weich[i] }));
const MILLS_EC = ["1,3 – 1,5", "1,7 – 1,9", "1,9 – 2,1", "2,1 – 2,3", "2,3 – 2,5", "2,5 – 2,7", "2,6 – 2,8", "2,6 – 2,8", "2,4 – 2,6", "2,4 – 2,6", "1,8 – 2,0"];
const MILLS_BASIS = mw([1, 1, 2, 2.5, 3.5, 4, 3.5, 3.5, 3, 3, 2], [2.5, 2.5, 4, 4, 5, 5.5, 5, 5, 4.5, 4.5, 3.5]);
const WOCHEN_MILLS_BIO = [
  ...[1, 2, 3].map(n => ({ ...T(`Wachstum – Woche ${n}`, `Veg – week ${n}`), typ: "veg" })),
  ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ ...T(`Blüte – Woche ${n}`, `Flower – week ${n}`), typ: "bluete" }))
];
const MILLS_HINWEISE = [
  T("Reihenfolge: Wasser einfüllen, zuerst Vitalize, dann Basis A, dann Basis B (immer gleiche Menge A und B), dann Start-R, C4 oder Ultimate PK. Gründlich mischen.", "Order: fill the water, first Vitalize, then Basis A, then Basis B (always equal amounts of A and B), then Start-R, C4 or Ultimate PK. Mix thoroughly."),
  T("pH der Nährlösung auf 5,5 – 6,5 einstellen. Nährstoffe nie vormischen, immer einzeln ins Wasser geben.", "Adjust the pH of the solution to 5.5 – 6.5. Never premix nutrients, always add them to the water one by one."),
  T("„Hartes Wasser“ nutzt die Mills-Tabelle für Leitungswasser (EC 0,7), „weiches Wasser / Osmose“ die Tabelle für Osmosewasser (EC 0,0).", "\"Hard water\" uses the Mills chart for tap water (EC 0.7), \"soft water / RO\" the chart for RO water (EC 0.0).")
];

// House & Garden (offizielle 8-Wochen-Tabelle, Werte pro US-Gallone Osmosewasser → hier in ml bzw. g pro Liter umgerechnet)
const WOCHEN_HG = [
  { ...T("Stecklinge / Sämlinge", "Cuttings / seedlings"), typ: "veg" },
  { ...T("Wachstum – Woche 1", "Veg – week 1"), typ: "veg" }, { ...T("Wachstum – Woche 2", "Veg – week 2"), typ: "veg" },
  ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ ...T(`Blüte – Woche ${n}`, `Flower – week ${n}`), typ: "bluete" })),
  { ...T("Spülen (3–5 Tage)", "Flush (3–5 days)"), typ: "spuelen" }
];
const gal = x => x === _ ? _ : Array.isArray(x) ? x.map(y => Math.round(y / 3.785 * 100) / 100) : typeof x === "object" && "spray" in x ? { spray: x.spray } : Math.round(x / 3.785 * 100) / 100;
const hg = liste => liste.map(gal);
const HG_ZUSATZ = [
  { name: "Roots Excelurator", ml: hg([1, 1, 1, 1, 1, 1, _, _, _, _, _, _]) },
  { name: "Amino Treatment",   ml: hg([_, 0.8, 1.5, 2.5, 2.5, 2.5, _, _, _, _, _, _]) },
  { name: "Multi Zen",         ml: hg([_, 3.8, 3.8, 3.8, 3.8, 3.8, _, _, _, _, _, _]) },
  { name: "Bud-XL",            ml: hg([_, _, _, _, _, _, 3.8, 3.8, 3.8, 3.8, 3.8, _]) },
  { name: "Top Booster",       ml: hg([_, _, _, _, _, _, _, [4, 5.5], _, _, _, _]) },
  { name: "Top Shooter",       ml: hg([_, _, _, _, _, _, _, _, 2.8, 5.7, 5.7, _]), notiz: T("oder Shooting Powder, nur eins von beiden", "or Shooting Powder, only one of the two") },
  { name: "Shooting Powder",   ml: hg([_, _, _, _, _, _, _, _, 2.6, 5.2, 5.2, _]), einheit: "g", optional: true, notiz: T("statt Top Shooter", "instead of Top Shooter") },
  { name: "Drip Clean",        ml: hg([0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, _]), optional: true },
  { name: "Algen Extract",     ml: hg([_, 1, 1, 1, 1, 1, _, _, _, _, _, _]), optional: true },
  { name: "Nitrogen Boost",    ml: hg([_, [0.5, 1], 1, [1, 2], [1, 2], [1, 2], _, _, _, _, _, _]), optional: true },
  { name: "Magic Green",       ml: [_, _, "spray", _, "spray", _, _, _, _, _, _, _], optional: true,
    notiz: T("nur als Blattspray: 10–20 ml pro Gallone, also ca. 2,6–5,3 ml pro Liter Sprühwasser", "foliar spray only: 10–20 ml per gallon, about 2.6–5.3 ml per liter of spray water") }
];
const HG_HINWEISE = [
  T("Die Herstellertabelle ist in US-Gallonen (Osmosewasser) angegeben. Hier ist alles auf ml bzw. g pro Liter umgerechnet und gerundet.", "The manufacturer's chart is per US gallon (RO water). Everything here is converted to ml or g per liter and rounded."),
  T("Basis A und B immer in gleicher Menge, einzeln ins Wasser geben und dazwischen umrühren.", "Always equal amounts of A and B, add them to the water one by one and stir in between."),
  T("Am Ende 3–5 Tage nur mit Wasser spülen.", "Flush with plain water for 3–5 days at the end.")
];
const hgBasis = (name, werte) => [{ name: name + " A", ml: hg(werte), notiz: T("immer gleiche Menge wie B", "always the same amount as B") }, { name: name + " B", ml: hg(werte) }];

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

// Athena Pro Line – "Pro Program with Fade" (metrisch). Spalten: Klon, Wachstum W1–W4, Blüte W1–W9, Spülen
const WOCHEN_ATHENA = [
  { ...T("Klon / Steckling (Vorbehandlung & Düngung)", "Clone (pre-soak & feed)"), typ: "veg" },
  ...[1, 2, 3, 4].map(n => ({ ...T(`Wachstum – Woche ${n}`, `Veg – week ${n}`), typ: "veg" })),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ({ ...T(`Blüte – Woche ${n}`, `Flower – week ${n}`), typ: "bluete" })),
  { ...T("Spülen (Coco: letzte 3 Tage, Steinwolle: letzter Tag)", "Flush (coco: last 3 days, rockwool: last day)"), typ: "spuelen" }
];
const athenaPlan = p => !p.inBluete ? Math.min(Math.max(p.woche, 1), 4)
  : p.rest <= 3 ? 14 : 4 + Math.min(p.woche, 9);
// Werte pro 10 l → pro Liter. g = Pulver abwiegen, k = ml aus 226-g/l-Konzentrat
function athena(einheit) {
  const g = einheit === "g";
  const grow = g ? 2.03 : 9, bloom = g ? 2.03 : 9, bloomKlon = g ? 1.29 : 5.7, core = g ? 1.22 : 5.4, coreKlon = g ? 0.77 : 3.4;
  const e = g ? "g" : "ml";
  return [
    { name: "Pro Grow",  ml: [_, grow, grow, grow, grow, _, _, _, _, _, _, _, _, _, _], einheit: e },
    { name: "Pro Bloom", ml: [bloomKlon, _, _, _, _, ...Array(9).fill(bloom), _], einheit: e },
    { name: "Pro Core",  ml: [coreKlon, core, core, core, core, core, core, core, core, core, core, core, _, _, _], einheit: e,
      notiz: { 11: T("bei robusten Sorten laut Athena schon ab Woche 7 gegen Fade tauschen", "for resilient cultivars Athena suggests swapping to Fade from week 7") } },
    { name: "Fade",      ml: [_, _, _, _, _, _, _, _, _, _, _, _, 5.1, 5.1, _], notiz: T("ersetzt Pro Core in Woche 8–9 – danach pH-Wert prüfen", "replaces Pro Core in weeks 8–9 – check pH after switching") },
    { name: "Cleanse",   ml: [0.3, ...Array(13).fill([0.5, 1.3]), 2.6], notiz: { 14: T("mit Osmosewasser, Ziel-EC unter 0,1", "with RO water, target EC below 0.1") } }
  ];
}
const ATHENA_EC = ["2,0", ...Array(13).fill("3,0"), "unter 0,1"];
const ATHENA_HINWEISE = [
  T("Reihenfolge: Balance → Pro Grow/Bloom → Pro Core → Fade → Cleanse. Jedes Produkt einzeln einrühren – Konzentrate nie miteinander mischen, sonst flockt es aus.",
    "Order: Balance → Pro Grow/Bloom → Pro Core → Fade → Cleanse. Stir in each product separately – never combine concentrates, they precipitate."),
  T("Balance dient als pH-Plus (beim Klon zur pH-Erhöhung). Ziel-pH: Coco/Steinwolle 5,8–6,2, Torf 6,0–6,4, Klon 5,6.",
    "Balance is used as pH up (for clones). Target pH: coco/rockwool 5.8–6.2, peat 6.0–6.4, clones 5.6."),
  T("Vorbehandlung: Coco auf pH 5,5–5,8 und EC 3,5–4,0 einweichen, Steinwolle auf pH 5,0–5,5 und EC 2,5–3,0.",
    "Pre-soak: coco at pH 5.5–5.8 and EC 3.5–4.0, rockwool at pH 5.0–5.5 and EC 2.5–3.0."),
  T("Die Wochenzahl an die Sorte anpassen – Athena nennt das Schema ausdrücklich eine Basisempfehlung.", "Adjust the number of weeks to the cultivar – Athena calls this a baseline recommendation.")
];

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
    marke: T("Vorgedüngte Erde", "Pre-fertilized soil"), titel: T("All-in-One-Erde: nur gießen (allgemein)", "All-in-one soil: just water (general)"), medium: T("Erde", "soil"),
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

  "dopemix": {
    marke: "The Dope Mix", titel: T("The Dope Mix: vorgedüngte Erde, nur gießen", "The Dope Mix: pre-fertilized soil, just water"), medium: T("Erde", "soil"),
    wochen: WOCHEN_DURCHGEHEND, start: 2, ohneDuenger: true, produkte: [],
    naehrstoffe: [["N", 200], ["P", 180], ["K", 300], ["Mg", 120]],
    hinweise: [
      T("Vorgedüngt für bis zu 6 Monate. Mutterpflanzen stehen laut Hersteller über 8 Monate darin ohne Mangel.",
        "Pre-fertilized for up to 6 months. According to the manufacturer, mother plants have lived in it for over 8 months without deficiencies."),
      T("Topfgröße: mindestens 20 Liter Erde pro Pflanze, gern mehr. Mehr Erde heißt mehr Nährstoffe.",
        "Pot size: at least 20 liters of soil per plant, more is fine. More soil means more nutrients."),
      T("pH des Gießwassers ist laut Hersteller egal. Normales Leitungswasser reicht.",
        "According to the manufacturer, the pH of your water doesn't matter. Plain tap water is fine."),
      T("Späte Blüte: Nachdüngen ist meist nicht nötig. Laut Hersteller gibt es keinen sichtbaren Unterschied.",
        "Late flower: extra feeding is usually not needed. According to the manufacturer there is no visible difference."),
      T("Wie viel du gießt, hängt von deinem Setup ab (Topf, Licht, Klima). Am besten nach Gewicht: erst gießen, wenn der Topf deutlich leichter ist.",
        "How much to water depends on your setup (pot, light, climate). Best by weight: only water when the pot is clearly lighter.")
    ],
    quelle: T("Herstellerangaben The Dope Mix (Highland Hum), Nachricht vom Dezember 2026",
              "manufacturer information The Dope Mix (Highland Hum), message from December 2026")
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
    wochen: WOCHEN_CANNA, start: 4, ph: "5,8 – 6,2",
    ec: cannaEc("1,2 – 1,6", "1,5 – 1,9", "1,7 – 2,1", "1,7 – 2,1", "1,7 – 2,1", "1,7 – 2,1", "1,7 – 2,1", "2,1 – 2,5", "1,7 – 2,1", "1,2 – 1,6", "0,4"),
    produkte: canna([
      { name: "Terra Vega",   ml: cannaVega([32, 49], [45, 62], [54, 71], [54, 71]) },
      { name: "Terra Flores", ml: cannaFlores([57, 76], [57, 76], [34, 53]) }
    ]),
    hinweise: cannaHinweise("0,4"), quelle: T("aktuelles CANNA-Terra-Düngeschema (canna-de.com)", "current CANNA Terra feeding chart (canna-de.com)")
  },
  "biocanna": {
    marke: "CANNA", titel: T("BIOCANNA (Bio, Erde)", "BIOCANNA (organic, soil)"), medium: T("Erde", "soil"),
    wochen: WOCHEN_CANNA, start: 4, produkte: BIOCANNA,
    hinweise: [T("Die Dauer jeder Phase kann je nach Sorte variieren.", "The length of each phase can vary by strain.")],
    quelle: T("aktuelles BIOCANNA-Indoor-Düngeschema (canna-de.com)", "current BIOCANNA indoor feeding chart (canna-de.com)")
  },
  "canna-coco": {
    marke: "CANNA", titel: T("CANNA Coco A+B", "CANNA Coco A+B"), medium: T("Coco", "coco"),
    wochen: WOCHEN_CANNA, start: 4, ph: "5,5 – 6,2",
    ec: cannaEc("1,8 – 2,2", "1,8 – 2,2", "2,0 – 2,4", "2,0 – 2,4", "2,0 – 2,4", "2,0 – 2,4", "2,0 – 2,4", "2,4 – 2,9", "1,8 – 2,2", "1,8 – 2,2", "0,4"),
    produkte: canna([
      { name: "Coco A", ml: cannaVega([26, 33], [26, 33], [29, 37], [29, 37]).map((x, i) => x || cannaFlores([29, 37], [26, 33], [26, 33])[i]) },
      { name: "Coco B", ml: cannaVega([26, 33], [26, 33], [29, 37], [29, 37]).map((x, i) => x || cannaFlores([29, 37], [26, 33], [26, 33])[i]), notiz: NOTIZ_AB }
    ]),
    hinweise: cannaHinweise("0,4"), quelle: T("aktuelles CANNA-Coco-Düngeschema (canna-de.com)", "current CANNA Coco feeding chart (canna-de.com)")
  },
  "canna-hydro": {
    marke: "CANNA", titel: T("CANNA Hydro Vega/Flores", "CANNA Hydro Vega/Flores"), medium: T("Hydro", "hydro"),
    wochen: WOCHEN_CANNA, start: 4, ph: "5,2 – 6,2", wasser: true,
    ec: { hart:  cannaEc("2,1 – 2,5", "2,3 – 2,7", "2,3 – 2,7", "2,3 – 2,7", "2,3 – 2,7", "2,3 – 2,7", "2,3 – 2,7", "2,6 – 3,0", "2,0 – 2,5", "1,8 – 2,3", "0,6"),
          weich: cannaEc("1,6 – 2,0", "1,8 – 2,2", "1,8 – 2,2", "1,8 – 2,2", "1,8 – 2,2", "1,8 – 2,2", "1,8 – 2,2", "2,2 – 2,7", "1,6 – 2,0", "1,4 – 1,8", "0,2") },
    produkte: canna([
      { name: "Hydro Vega A",   ml: cannaVega([24, 31], [28, 35], [28, 35], [28, 35]), notiz: T("HW-Flasche bei hartem, SW-Flasche bei weichem Wasser", "HW bottle for hard water, SW bottle for soft water") },
      { name: "Hydro Vega B",   ml: cannaVega([24, 31], [28, 35], [28, 35], [28, 35]), notiz: NOTIZ_AB },
      { name: "Hydro Flores A", ml: cannaFlores([28, 35], [24, 32], [21, 28]), notiz: T("HW-Flasche bei hartem, SW-Flasche bei weichem Wasser", "HW bottle for hard water, SW bottle for soft water") },
      { name: "Hydro Flores B", ml: cannaFlores([28, 35], [24, 32], [21, 28]), notiz: NOTIZ_AB }
    ], { calmag: { hart: null, weich: [0, 0.4] } }),
    hinweise: [T("EC-Werte sind Gesamtwerte inklusive Ausgangswasser (hartes Wasser EC 0,6, weiches Wasser EC 0,2).", "EC values are totals including base water (hard water EC 0.6, soft water EC 0.2)."), cannaHinweise("0,4")[1]],
    quelle: T("aktuelles CANNA-Hydro-Düngeschema für hartes und weiches Wasser (canna-de.com)", "current CANNA Hydro feeding chart for hard and soft water (canna-de.com)")
  },
  "canna-aqua": {
    marke: "CANNA", titel: T("CANNA Aqua Vega/Flores (Umlauf, DWC)", "CANNA Aqua Vega/Flores (recirculating, DWC)"), medium: T("Hydro", "hydro"),
    wochen: WOCHEN_CANNA, start: 4, ph: "5,2 – 6,2",
    ec: cannaEc("1,4 – 1,8", "1,6 – 2,0", "1,8 – 2,2", "1,8 – 2,2", "1,8 – 2,2", "1,8 – 2,2", "1,8 – 2,2", "2,2 – 2,7", "1,6 – 2,0", "1,6 – 2,0", "0,2"),
    produkte: canna([
      { name: "Aqua Vega A",   ml: cannaVega([21, 28], [25, 32], [28, 36], [28, 36]) },
      { name: "Aqua Vega B",   ml: cannaVega([21, 28], [25, 32], [28, 36], [28, 36]), notiz: NOTIZ_AB },
      { name: "Aqua Flores A", ml: cannaFlores([30, 38], [26, 34], [26, 34]) },
      { name: "Aqua Flores B", ml: cannaFlores([30, 38], [26, 34], [26, 34]), notiz: NOTIZ_AB }
    ], { flush: false }),
    hinweise: cannaHinweise("0,2"), quelle: T("aktuelles CANNA-Aqua-Düngeschema (canna-de.com)", "current CANNA Aqua feeding chart (canna-de.com)")
  },

  // ---------- Athena ----------
  "athena-pro-konzentrat": {
    marke: "Athena", titel: T("Athena Pro Line – aus Konzentrat (226 g/l)", "Athena Pro Line – from concentrate (226 g/L)"), medium: T("Coco/Steinwolle/Hydro", "coco/rockwool/hydro"),
    wochen: WOCHEN_ATHENA, start: 5, ph: "5,8 – 6,2", ec: ATHENA_EC, planIndex: athenaPlan,
    produkte: athena("k"),
    hinweise: [T("Mengen in ml aus selbst angesetztem Konzentrat: 226 g Pulver pro Liter. Konzentrat prüfen: 5,4 ml Pro Core in 1 l Osmosewasser ≈ EC 1,5 · 9 ml Pro Grow/Bloom in 1 l ≈ EC 1,9.",
                 "Amounts in ml of your own stock concentrate: 226 g powder per liter. Validate: 5.4 ml Pro Core in 1 L RO water ≈ EC 1.5 · 9 ml Pro Grow/Bloom in 1 L ≈ EC 1.9."), ...ATHENA_HINWEISE],
    quelle: T("offizielles Athena „Pro Program with Fade“ (metrisch, Konzentrat 226 g/l)", "official Athena “Pro Program with Fade” (metric, 226 g/L concentrate)")
  },
  "athena-pro-pulver": {
    marke: "Athena", titel: T("Athena Pro Line – Pulver abwiegen", "Athena Pro Line – weighing powder"), medium: T("Coco/Steinwolle/Hydro", "coco/rockwool/hydro"),
    wochen: WOCHEN_ATHENA, start: 5, ph: "5,8 – 6,2", ec: ATHENA_EC, planIndex: athenaPlan,
    produkte: athena("g"),
    hinweise: [T("Pro Grow, Pro Bloom und Pro Core in Gramm (Feinwaage), Fade und Cleanse in ml. Für gleichmäßige Ergebnisse empfiehlt Athena, aus einem Konzentrat zu mischen.",
                 "Pro Grow, Pro Bloom and Pro Core in grams (precision scale), Fade and Cleanse in ml. For the most consistent results Athena recommends mixing from a stock concentrate."), ...ATHENA_HINWEISE],
    quelle: T("offizielles Athena „Pro Program with Fade“ (metrisch, nach Gewicht)", "official Athena “Pro Program with Fade” (metric, by weight)")
  },

  // ---------- Terra Aquatica ----------
  "tripart-hydro": {
    marke: "Terra Aquatica", titel: T("TriPart Grow/Micro/Bloom – Hydro/Coco", "TriPart Grow/Micro/Bloom – hydro/coco"), medium: T("Hydro/Coco", "hydro/coco"),
    wochen: WOCHEN_TRIPART, start: 4, phasen: true, planIndex: tripartPlan,
    ec: cannaEc("0,3 – 0,6", "0,8 – 1,2", "1,3 – 1,8", "1,8 – 2,0", "1,4 – 2,2", "1,4 – 2,6", "–"),
    produkte: tripart([0.5, 1, 1.8, 2, 0.8], [0.5, 1, 1.2, 2, 1.6], [0.5, 1, 0.6, 1.5, 2.4], false),
    hinweise: TP_HINWEISE, quelle: T("offizielle TriPart-Düngetabelle Hydro/Coco von Terra Aquatica (Easy, Expert-Zusätze optional)", "official Terra Aquatica TriPart hydro/coco chart (Easy, Expert additives optional)")
  },
  "tripart-erde": {
    marke: "Terra Aquatica", titel: T("TriPart Grow/Micro/Bloom – Erde", "TriPart Grow/Micro/Bloom – soil"), medium: T("Erde", "soil"),
    wochen: WOCHEN_TRIPART, start: 4, phasen: true, planIndex: tripartPlan,
    ec: cannaEc("0,2 – 0,5", "0,6 – 1,0", "1,1 – 1,6", "1,4 – 1,8", "1,3 – 1,7", "1,3 – 2,0", "–"),
    produkte: tripart([0.2, 0.6, 1.5, 1.5, 0.7], [0.2, 0.6, 1, 1.5, 1.4], [0.2, 0.6, 0.5, 1, 2.1], true),
    hinweise: TP_HINWEISE, quelle: T("offizielle TriPart-Düngetabelle Erde von Terra Aquatica (Easy, Expert-Zusätze optional)", "official Terra Aquatica TriPart soil chart (Easy, Expert additives optional)")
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

  // ---------- Mills ----------
  "mills-basis": {
    marke: "Mills", titel: T("Mills Basis A+B – Erde, Coco, Hydro", "Mills Basis A+B – soil, coco, hydro"), medium: T("Erde, Coco, Hydro", "soil, coco, hydro"),
    wochen: WOCHEN_MILLS, start: 2, wasser: true, ph: "5,5 – 6,5", ec: MILLS_EC,
    produkte: [
      { name: "Vitalize",    ml: [0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.1, 0.1, _, _, _], notiz: T("1× pro Woche über das Gießwasser", "once a week via the water") },
      { name: "Basis A",     ml: MILLS_BASIS, notiz: T("immer gleiche Menge wie Basis B", "always the same amount as Basis B") },
      { name: "Basis B",     ml: MILLS_BASIS },
      { name: "Start-R",     ml: mw([1, 2, 1, 1, _, _, _, _, _, _, _], [1, 2, 1.5, 1.5, _, _, _, _, _, _, _]) },
      { name: "C4",          ml: mw([_, _, _, 0.5, 1, 1.5, 1.5, 1.5, _, _, _], [_, _, _, 1, 2, 2, 2, 2, _, _, _]) },
      { name: "Ultimate PK", ml: mw([_, _, _, _, _, _, 2, 2, 2.5, 2.5, 2], [_, _, _, _, _, _, 2, 2, 3.5, 3.5, 2]) }
    ],
    hinweise: MILLS_HINWEISE, quelle: T("offizielle Mills-Mischanleitung (mills-nutrients.com, Leitungswasser EC 0,7 und Osmosewasser EC 0,0, Werte pro 1 Liter)", "official Mills mixing chart (mills-nutrients.com, tap water EC 0.7 and RO water EC 0.0, values per 1 liter)")
  },
  "mills-organisch": {
    marke: "Mills", titel: T("Mills Organisch", "Mills Organic"), medium: T("organisch", "organic"),
    wochen: WOCHEN_MILLS_BIO, start: 3,
    produkte: [
      { name: "Wachstum", ml: [2, 2, _, _, _, _, _, _, _, _, _] },
      { name: "Basis",    ml: [0.5, 1, 3.5, 3.5, 4, 4, 6, 8, 8, 5, 5] },
      { name: "Cal",      ml: [0.5, 0.5, 1.3, 1.3, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5] },
      { name: "Blüte",    ml: [_, _, 2, 2, 2, 2, 2, 2, 2, 2, 2] }
    ],
    quelle: T("offizielles Mills-Organisch-Schema (mills-nutrients.com, Werte pro 1 Liter)", "official Mills Organic chart (mills-nutrients.com, values per 1 liter)")
  },

  // ---------- House & Garden ----------
  "house-garden-aqua": {
    marke: "House & Garden", titel: T("Aqua Flakes A+B – Hydro", "Aqua Flakes A+B – hydro"), medium: T("Hydro", "hydro"),
    wochen: WOCHEN_HG, start: 3, ph: "5,7 – 5,9",
    produkte: [...hgBasis("Aqua Flakes", [2.5, 5.5, 6, 6.5, 7.5, 8.5, 9.5, 9, 7.5, 7.5, 7.5, _]), ...HG_ZUSATZ], hinweise: HG_HINWEISE, quelle: T("offizielle House-&-Garden-8-Wochen-Tabelle (house-garden.us, pro US-Gallone Osmosewasser, umgerechnet)", "official House & Garden 8-week feed chart (house-garden.us, per US gallon of RO water, converted)")
  },
  "house-garden-cocos": {
    marke: "House & Garden", titel: T("Cocos A+B – Coco", "Cocos A+B – coco"), medium: T("Coco", "coco"),
    wochen: WOCHEN_HG, start: 3, ph: "5,8 – 6,3",
    produkte: [...hgBasis("Cocos", [2.5, 5.5, 6, 6.5, 7.5, 8.5, 9.5, 9, 7.5, 7.5, 7.5, _]), ...HG_ZUSATZ], hinweise: HG_HINWEISE, quelle: T("offizielle House-&-Garden-8-Wochen-Tabelle (house-garden.us, pro US-Gallone Osmosewasser, umgerechnet)", "official House & Garden 8-week feed chart (house-garden.us, per US gallon of RO water, converted)")
  },
  "house-garden-soil": {
    marke: "House & Garden", titel: T("Soil A+B – Erde", "Soil A+B – soil"), medium: T("Erde", "soil"),
    wochen: WOCHEN_HG, start: 3, ph: "5,8 – 6,3",
    produkte: [...hgBasis("Soil", [2.5, 8, 9.5, 11.5, 13.5, 15, 18, 17, 11.5, 11.5, 11.5, _]), ...HG_ZUSATZ], hinweise: HG_HINWEISE, quelle: T("offizielle House-&-Garden-8-Wochen-Tabelle (house-garden.us, pro US-Gallone Osmosewasser, umgerechnet)", "official House & Garden 8-week feed chart (house-garden.us, per US gallon of RO water, converted)")
  },

  // ---------- Atami ----------
  "atami-bcuzz-hydro": {
    marke: "Atami", titel: T("B'cuzz Hydro A+B (Bastics) – Hydro", "B'cuzz Hydro A+B (Bastics) – hydro"), medium: T("Hydro", "hydro"),
    wochen: WOCHEN_ATAMI, start: 2, ph: "5,5 – 5,8",
    produkte: [
      { name: "B'cuzz Hydro A", ml: BCUZZ_AB }, { name: "B'cuzz Hydro B", ml: BCUZZ_AB },
      { name: "ATA CalMag", ml: [[0.2, 0.4], [0.2, 0.4], [0.2, 0.4], [0.2, 0.4], [0.2, 0.3], [0.2, 0.3], [0.2, 0.3], [0.2, 0.3], [0.2, 0.3], _] },
      ...bcuzzZusatz("B'cuzz Hydro Booster Uni", "B'cuzz Bloom Stimulator"),
      { name: "ATA Clean", ml: [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, _], optional: true, notiz: T("hält Pumpen, Tropfer und Schläuche sauber", "keeps pumps, drippers and hoses clean") }
    ],
    hinweise: [T("EC laut Atami zwischen 1,2 und 2,8, langsam steigern.", "EC according to Atami between 1.2 and 2.8, increase slowly."), ...ATAMI_HINWEISE], quelle: QUELLE_ATAMI
  },
  "atami-bcuzz-coco": {
    marke: "Atami", titel: T("B'cuzz Coco A+B (Bastics) – Coco", "B'cuzz Coco A+B (Bastics) – coco"), medium: T("Kokos", "coco"),
    wochen: WOCHEN_ATAMI, start: 2, ph: "5,5 – 6,0",
    produkte: [
      { name: "B'cuzz Coco A", ml: BCUZZ_AB }, { name: "B'cuzz Coco B", ml: BCUZZ_AB },
      { name: "ATA CalMag", ml: [[0.3, 0.6], [0.3, 0.6], [0.2, 0.4], [0.2, 0.4], [0.1, 0.3], [0.1, 0.3], [0.1, 0.2], [0.1, 0.2], [0.1, 0.2], _] },
      ...bcuzzZusatz("B'cuzz Coco Booster Uni", "B'cuzz Coco Bloom Stimulator")
    ],
    hinweise: [T("EC laut Atami zwischen 1,2 und 2,8, langsam steigern.", "EC according to Atami between 1.2 and 2.8, increase slowly."), ...ATAMI_HINWEISE], quelle: QUELLE_ATAMI
  },
  "atami-ata-nrg-erde": {
    marke: "Atami", titel: T("ATA NRG – Erde", "ATA NRG – soil"), medium: T("Erde", "soil"),
    wochen: WOCHEN_ATAMI, start: 2, ph: "5,8 – 6,5",
    produkte: [
      { name: "ATA NRG Growth-C", ml: [[1, 3], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], _] },
      { name: "ATA NRG Bloom-C",  ml: [_, _, [1, 3], [1, 3], [1, 3], [1, 3], [1, 3], [1, 3], [1, 3], _] },
      { name: "ATA NRG Flavor",   ml: [_, _, _, _, _, _, [0.5, 1], [0.5, 1], [0.5, 1], _] },
      { name: "ATA NRG Root-C",   ml: [[1, 5], _, _, _, _, _, _, _, _, _] },
      { name: "ATA NRG Flower-C", ml: [_, [1, 5], [1, 5], [1, 5], [1, 5], [1, 5], [1, 5], [1, 5], [1, 5], _] },
      { name: "ATA NRG Alga-C",   ml: [_, [1, 2], [1, 2], [1, 2], [1, 2], [1, 2], [1, 2], [1, 2], [1, 2], _] }
    ],
    hinweise: ATAMI_HINWEISE, quelle: QUELLE_ATAMI
  },
  "atami-vgn-bio": {
    marke: "Atami", titel: T("VGN vegan – Erde (bio)", "VGN vegan – soil (organic)"), medium: T("Erde", "soil"),
    wochen: WOCHEN_ATAMI, start: 2, ph: "5,0 – 6,0",
    produkte: [
      { name: "VGN 5-2-2", ml: [[3, 4], [3, 5], [2, 4], [2, 4], [2, 3], [2, 3], [1, 2], [1, 2], [1, 2], _] },
      { name: "VGN 2-2-4", ml: [[1, 3], [2, 4], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], _] },
      { name: "VGN 1-4-4", ml: [[0, 1], [0, 1], [1, 2], [1, 2], [2, 4], [2, 4], [3, 5], [3, 5], [3, 5], _] },
      { name: "VGN CalMag", ml: [[1, 2], [1, 2], [1, 2], [1, 2], [1, 2], [1, 2], [1, 2], [1, 2], [1, 2], _] }
    ],
    hinweise: [T("Leitungs- oder Regenwasser nehmen: Gießkanne halb füllen, Dünger dazugeben, dann auffüllen.", "Use tap or rain water: fill the watering can halfway, add the nutrients, then top up."),
               T("Laut Atami weniger geeignet für Bewässerungssysteme, weil Gerüche und Biofilm entstehen können.", "According to Atami less suitable for irrigation systems, as odors and biofilm can form.")],
    quelle: QUELLE_ATAMI
  },

  // ---------- Fox Farm ----------
  "foxfarm-cultivation-nation-erde": {
    marke: "Fox Farm", titel: T("Cultivation Nation 3-Part – Erde", "Cultivation Nation 3-Part – soil"), medium: T("Erde", "soil"),
    wochen: WOCHEN_FF, start: 1, ec: FF_EC,
    produkte: ffProdukte(10),
    hinweise: [T("Bis zu zweimal pro Woche düngen, dazwischen mit klarem Wasser gießen.", "Feed up to twice a week, water with plain water in between."), ...FF_HINWEISE],
    quelle: T("offizielle Fox-Farm-Tabelle Cultivation Nation Fertilizer Program 3 Part (foxfarm.com, ml pro 4 Liter, umgerechnet)", "official Fox Farm Cultivation Nation Fertilizer Program 3 Part chart (foxfarm.com, ml per 4 liters, converted)")
  },
  "foxfarm-cultivation-nation-hydro": {
    marke: "Fox Farm", titel: T("Cultivation Nation 3-Part – Hydro", "Cultivation Nation 3-Part – hydro"), medium: T("Hydro", "hydro"),
    wochen: WOCHEN_FF, start: 1, ec: FF_EC,
    produkte: ffProdukte(2.5),
    hinweise: [T("Nach EC düngen: Wenn der EC-Wert schon passt, weniger nehmen.", "Feed by EC: if the EC is already right, use less."), ...FF_HINWEISE],
    quelle: T("offizielle Fox-Farm-Tabelle Cultivation Nation Fertilizer Program 3 Part (foxfarm.com, ml pro 4 Liter, umgerechnet)", "official Fox Farm Cultivation Nation Fertilizer Program 3 Part chart (foxfarm.com, ml per 4 liters, converted)")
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
      html: `<p style="font-size:1.15rem"><strong>${en ? "No nutrients needed. Just water." : "Kein Dünger nötig. Nur Wasser."}</strong></p>` +
            `<p class="ideal">${en ? `The soil already contains everything for a full grow (good all-in-one soils last about 4–6 months). Plain tap water is fine, no pH adjustment needed. For ${fmt(o.liter)} liters: just water.`
                                   : `Die Erde enthält schon alles für einen kompletten Grow (gute All-in-One-Erden reichen etwa 4–6 Monate). Normales Leitungswasser reicht, pH-Einstellen ist nicht nötig. Für ${fmt(o.liter)} Liter: einfach nur Wasser.`}</p>` +
            (v.naehrstoffe ? `<p style="margin:.8rem 0 .3rem"><strong>${en ? "Nutrients per liter of soil (manufacturer):" : "Nährstoffe pro Liter Erde (Hersteller):"}</strong></p>` +
              v.naehrstoffe.map(([n, mg]) => zeile(n, `${gross(mg)} mg`, "")).join("") : ""),
      hinweis: h0.join("<br>")
    };
  }

  let html;
  if (woche.typ === "spuelen") {
    html = `<p><strong>${en ? "Plain water only." : "Nur klares Wasser."}</strong> ` +
           (en ? `${v.marke} recommends no nutrients in this week` : `In dieser Woche gibt es laut ${v.marke} keinen Dünger` + (w < v.wochen.length - 1 ? "" : " mehr")) +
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
  // 1) Laufender Grow aus dem Grow-Guide/Assistenten: gleiches Modell wie das Cockpit (grow-guide-kern.js),
  //    damit Cockpit, Mein Grow und Rechner überall dieselbe Woche und dasselbe Erntedatum zeigen.
  try {
    const g = JSON.parse(localStorage.getItem("grow-rechner:guide") || "null");
    if (g && g.an !== false && g.start && !g.beendet && !g.geloescht) {
      const tag0 = s => { const [j, m, t] = String(s).slice(0, 10).split("-").map(Number); return new Date(j, m - 1, t); };
      const h = new Date(), heute = new Date(h.getFullYear(), h.getMonth(), h.getDate()), s0 = tag0(g.start);
      const tage = Math.round((heute - s0) / 86400000);
      if (!isNaN(tage)) {
        let veg;
        if (g.auto) veg = 28;
        else if (g.outdoor) { const b = new Date(s0.getFullYear(), 6, 31); veg = Math.max(21, Math.round((b - s0) / 86400000)); }
        else {
          const bt = g.bluete ? Math.round((tag0(g.bluete) - s0) / 86400000) : NaN;
          veg = Number.isFinite(bt) && bt >= 14 ? bt : Math.max(35, tage + 1);
        }
        return { tage, veg, ernte: g.auto ? 77 : veg + 63, auto: !!g.auto, quelle: "guide" };
      }
    }
  } catch (e) {}
  // 2) Sonst: gespeicherter Zeitplan aus dem Erntezeit-Rechner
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
  return { tage, veg, ernte, auto };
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
  if (v.planIndex) index = v.planIndex({ ...plan, inBluete, woche, rest });
  else if (v.phasen) {            // CANNA: Phasen statt Wochen
    if (!inBluete) index = plan.tage < 5 ? 0 : 1;
    else if (rest <= 10) index = 6;
    else index = woche <= 2 ? 2 : woche <= 4 ? 3 : woche === 5 ? 4 : woche <= 7 ? 5 : 6;
  } else if (spI.length && rest <= 7) index = spI[0];
  else if (!inBluete) index = vegI[Math.min(woche, vegI.length) - 1];   // längeres Wachstum: letzte Wachstumswoche wiederholen
  else index = bluI[Math.min(woche, bluI.length) - 1];
  return { index, tage: plan.tage, inBluete, woche, vorbei: rest < 0 };
}
