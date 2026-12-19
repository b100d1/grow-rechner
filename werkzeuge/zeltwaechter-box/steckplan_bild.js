// Erzeugt den Steckplan (ohne Löten) als Bild für DE und EN aus steckplan_de.html.
// Aufruf aus dem Projektordner: node werkzeuge/zeltwaechter-box/steckplan_bild.js  (braucht Playwright)
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ORDNER = __dirname, ROOT = path.join(ORDNER, "..", "..");
const DE = fs.readFileSync(path.join(ORDNER, "steckplan_de.html"), "utf8");
const EN_TEXTE = [
 [
  "Zeltwächter-Box: Steckplan ohne Löten",
  "Tent guard box: wiring without soldering"
 ],
 [
  "Erst Software aufspielen (Kamera steckt auf dem Adapter), dann Kamera abziehen und so verbinden:",
  "Install the software first (camera on the adapter), then pull the camera off and connect like this:"
 ],
 [
  "1 · USB-Adapter",
  "1 · USB adapter"
 ],
 [
  "(liefert nur noch Strom)",
  "(now only supplies power)"
 ],
 [
  "(Namen stehen auf der Rückseite)",
  "(names are printed on the back)"
 ],
 [
  "(Temperatur + Luftfeuchte)",
  "(temperature + humidity)"
 ],
 [
  ">Buchsen<",
  ">Sockets<"
 ],
 [
  "USB zum Netzteil",
  "USB to charger"
 ],
 [
  "Kamera<",
  "Camera<"
 ],
 [
  "4 · Lichtsensor",
  "4 · Light sensor"
 ],
 [
  "2. Kabel",
  "cable 2"
 ],
 [
  "So steckst du:",
  "How to plug it:"
 ],
 [
  "Adapter 5V → Kamera 5V   (Stecker-Buchse-Kabel)",
  "Adapter 5V → camera 5V   (male-female wire)"
 ],
 [
  "Adapter GND → Kamera GND   (Stecker-Buchse-Kabel)",
  "Adapter GND → camera GND   (male-female wire)"
 ],
 [
  "Qwiic-Kabel in den SHT41, dann mit",
  "Qwiic cable into the SHT41, then with"
 ],
 [
  "Buchse-Buchse-Kabeln an die Kamera:",
  "female-female wires to the camera:"
 ],
 [
  "rot → 3V3 · schwarz → GND · blau → IO14 · gelb → IO15",
  "red → 3V3 · black → GND · blue → IO14 · yellow → IO15"
 ],
 [
  "Adapter: nimm die Buchsen, in denen vorher die Pins 5V und GND der Kamera steckten.",
  "Adapter: use the sockets the camera's 5V and GND pins were plugged into before."
 ],
 [
  "Lichtsensor: vom freien Anschluss am SHT41: rot → VCC · schwarz → GND · blau → SDA · gelb → SCL · ADDR frei lassen.",
  "Light sensor: from the free port on the SHT41: red → VCC · black → GND · blue → SDA · yellow → SCL · leave ADDR free."
 ],
 [
  "Wichtig: Sensoren kommen an 3V3, niemals an 5V. Erst alles stecken, dann USB einstecken.",
  "Important: sensors go to 3V3, never to 5V. Plug everything in first, then connect USB."
 ]
];
let EN = DE;
for (const [a, b] of EN_TEXTE) {
  if (!EN.includes(a)) throw new Error("fehlt: " + a);
  EN = EN.split(a).join(b);
}
(async () => {
  const b = await chromium.launch();
  const s = await b.newPage({ viewport: { width: 1400, height: 1080 }, deviceScaleFactor: 1 });
  for (const [html, datei] of [[DE, "zeltwaechter-box-steckplan.jpg"], [EN, "zeltwaechter-box-steckplan-en.jpg"]]) {
    await s.setContent(html);
    await s.screenshot({ path: path.join(ROOT, "bilder", datei), type: "jpeg", quality: 85 });
    console.log("geschrieben: bilder/" + datei);
  }
  await b.close();
})();
