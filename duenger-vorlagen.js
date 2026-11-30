// ============================================================
// GROW-RECHNER – Düngeschemata von Herstellern (Vorlagen für den Dünger-Rechner)
// ============================================================
// Alle Mengen sind "ml pro Liter Wasser" (bei Quantum Massive: Gramm pro Liter).
// Jede Liste hat 11 Einträge – einen pro Woche, in dieser Reihenfolge:
//   Wachstum 1, Wachstum 2, Blüte 1–8, Spülen
// null = in dieser Woche nicht verwenden.
//
// Quelle DutchPro: offizielle Düngetabellen V6.1 "ohne extra CO2"
// (Soil Hard Water, Soil RO/SO Soft, Hydro/Coco Hard Water, Hydro/Coco RO/SO Soft)
// ============================================================

const WOCHEN = [
  "Wachstum – Woche 1", "Wachstum – Woche 2",
  "Blüte – Woche 1", "Blüte – Woche 2", "Blüte – Woche 3", "Blüte – Woche 4",
  "Blüte – Woche 5", "Blüte – Woche 6", "Blüte – Woche 7", "Blüte – Woche 8",
  "Spülen"
];

const _ = null; // Abkürzung für "nicht verwenden", damit die Tabellen übersichtlich bleiben

// Teile, die bei allen vier DutchPro-Tabellen identisch sind
const DUTCHPRO_GEMEINSAM = {
  basis: [
    //                      W1   W2   B1   B2   B3   B4   B5   B6   B7   B8   Sp
    { name: "Silica",       ml: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, _] },
    { name: "Multi Total",  ml: [2,   _,   1,   _,   1,   _,   1,   _,   1,   _,   _],
      notiz: { 0: "zum Angießen" } },
    { name: "Take Root",    ml: [1,   1,   1,   1,   _,   _,   _,   _,   _,   _,   _] },
    { name: "Explode",      ml: [_,   _,   _,   _,   0.5, 0.5, 1,   1,   1.5, 1.5, _] }
  ],
  optional: [
    { name: "Quantum Massive", ml: [_, _, _, _, _, 0.5, 0.5, 0.5, 0.5, 0.5, _], einheit: "g" },
    { name: "Amino Strength",  ml: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, _], notiz: "nur 1× pro Woche" },
    { name: "Calmag",          ml: [[0.1, 1], [0.1, 1], [0.1, 1], [0.1, 1], [0.1, 1], [0.1, 1], [0.1, 1], [0.1, 1], [0.1, 1], [0.1, 1], _], notiz: "nach Bedarf" },
    { name: "Leaf Green",      ml: ["spray", "spray", "spray", "spray", _, _, _, _, _, _, _], notiz: "1× pro Woche als Blattspray – nicht in die Gießkanne" },
    { name: "Keep it Clean",   ml: [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1] }
  ]
};

const VORLAGEN = {
  "dutchpro-erde": {
    titel: "DutchPro – Erde (Soil)",
    medium: "Erde",
    grundduenger: { wachstum: "Grow Soil", bluete: "Bloom Soil" },
    abMax: { hart: 3.5, weich: 5.0 },       // A & B jeweils: min. 2,0 ml/L
    ec:    { wachstum: "1,8 – 2,0", bluete: { hart: "1,8 – 2,3", weich: "1,8 – 2,4" } },
    ph: "5,8 – 6,5"
  },
  "dutchpro-hydro": {
    titel: "DutchPro – Hydro/Coco",
    medium: "Hydro/Coco",
    grundduenger: { wachstum: "Grow Hydro/Coco", bluete: "Bloom Hydro/Coco" },
    abMax: { hart: 4.0, weich: 5.0 },
    ec:    { wachstum: "1,8 – 2,0", bluete: { hart: "1,8 – 2,4", weich: "1,8 – 2,4" } },
    ph: "5,8 – 6,2"
  }
};
