// Teil der Battle-Demo (battle-demo/): neu bauen mit
//   node werkzeuge/battle_demo/varianten.js && node werkzeuge/battle_demo/gen-demo.js
// (lokaler Server auf Port 8765 muss laufen). Arbeitsordner: /tmp/battle-demo-bau
// Beispielbilder für die Demo: je Teilnehmer, Woche und Ansicht ein eigener Ausschnitt (wächst mit den Wochen)
const { chromium } = require("playwright"); const fs = require("fs"); fs.mkdirSync("/tmp/battle-demo-bau/demo-bilder", { recursive: true });
const QUELLE = { pflanze: ["vergilben-spaete-bluete", "grow-4", "zelt-led"], blatt: ["grow-2", "grow-4", "grow-1"], bluete: ["grow-1", "grow-3", "grow-banner"] };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto("http://localhost:8765/tagebuch.html");
  for (let tn = 0; tn < 3; tn++) for (let w = 1; w <= 4; w++) for (const art of ["pflanze", "blatt", "bluete"]) {
    const src = QUELLE[art][tn];
    const data = await p.evaluate(async ({ src, w, art, tn }) => {
      const img = new Image(); img.src = "/bilder/" + src + ".jpg"; await img.decode();
      const W = 900, H = 1200, c = document.createElement("canvas"); c.width = W; c.height = H; const k = c.getContext("2d");
      // Ausschnitt: frühe Wochen weiter weg, späte näher dran (Pflanze wächst / Blüte reift)
      const zoom = art === "pflanze" ? 1 + (4 - w) * 0.0 + w * 0.06 : art === "blatt" ? 1.6 + w * 0.08 : 1.15 + w * 0.12;
      const ratio = W / H; let sh = img.height / zoom, sw = sh * ratio; if (sw > img.width / zoom * 1.0) { sw = img.width / zoom; sh = sw / ratio; }
      const cx = img.width * (art === "blatt" ? [0.75, 0.3, 0.2][tn] : 0.5), cy = img.height * (art === "blatt" ? [0.75, 0.8, 0.82][tn] : art === "pflanze" ? 0.55 : 0.42);
      const sx = Math.max(0, Math.min(img.width - sw, cx - sw / 2)), sy = Math.max(0, Math.min(img.height - sh, cy - sh / 2));
      k.filter = `brightness(${0.94 + w * 0.02})`;   // leicht anderes Licht je Woche
      k.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
      // Zettel mit Startnummer und Datum (so wie es die Regeln verlangen)
      const nr = ["03", "07", "11"][tn];
      k.filter = "none"; k.save(); k.translate(W * 0.06, H * 0.82); k.rotate(-0.06);
      k.fillStyle = "#fbfbf4"; k.shadowColor = "rgba(0,0,0,.45)"; k.shadowBlur = 14; k.fillRect(0, 0, 250, 130); k.shadowBlur = 0;
      k.fillStyle = "#1a1a1a"; k.font = "bold 54px 'Comic Sans MS', cursive"; k.fillText("Nr. " + nr, 18, 60);
      k.font = "34px 'Comic Sans MS', cursive"; k.fillText(["12.10.", "19.10.", "26.10.", "02.11."][w - 1] + "26", 18, 108); k.restore();
      return c.toDataURL("image/jpeg", 0.84);
    }, { src, w, art, tn });
    fs.writeFileSync(`/tmp/battle-demo-bau/demo-bilder/t${tn}-w${w}-${art}.jpg`, Buffer.from(data.split(",")[1], "base64"));
  }
  await b.close(); console.log("fertig", fs.readdirSync("/tmp/battle-demo-bau/demo-bilder").length);
})();
