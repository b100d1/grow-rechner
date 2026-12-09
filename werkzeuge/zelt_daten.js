// Holt für jede Zeltgröße die Werte direkt aus dem Setup-Planer (gleiche Formeln wie auf der Seite).
// Aufruf: node werkzeuge/zelt_daten.js  → schreibt werkzeuge/zelt_daten.json
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const GROESSEN = [["60x60x160", 1], ["80x80x160", 2], ["100x100x200", 2], ["120x60x180", 2], ["120x120x200", 3], ["150x150x200", 3], ["240x120x200", 3]];
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const raus = {};
  for (const [z, pf] of GROESSEN) {
    raus[z] = {};
    for (const sorte of ["auto", "photo"]) {
      await p.goto(`file://${ROOT}/setup-planer.html?zelt=${z}&pflanzen=${pf}&sorte=${sorte}`);
      raus[z][sorte] = await p.evaluate(() => { let d; const alt = window.zeichne; window.zeichne = x => { d = x; }; berechne(); window.zeichne = alt;
        return { flaeche: d.flaeche, pflanzen: d.pflanzen, wMin: d.wMin, wMax: d.wMax, m3h: d.bedarf.m3h, luefterM3h: d.lf.m3h, mm: d.lf.mm, topfL: d.topfL, saecke: d.bedarf.saecke, umluftN: d.bedarf.umluftN,
          summeMin: d.summeMin, summeMax: d.summeMax, strom: d.stromEuro, verbrauch: d.verbrauchEuro, wochen: d.wochen,
          liste: d.liste.map(x => [x[0], x[1], x[2], x[3], x[4]]) }; });
    }
  }
  fs.writeFileSync(path.join(__dirname, "zelt_daten.json"), JSON.stringify(raus, null, 1));
  console.log("ok", Object.keys(raus).length);
  await b.close();
})();
