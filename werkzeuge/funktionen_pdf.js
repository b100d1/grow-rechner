// Erzeugt die Funktionsübersicht als PDF: druck/funktionen-grow-rechner.pdf (A4, farbig, mit Logo)
// Aufruf: node werkzeuge/funktionen_pdf.js   (Inhalte unten in GRUPPEN pflegen)
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, "..");
const STAND = "14. Dezember 2026";

const ZAHLEN = [["1.231", "Seiten"], ["30+", "Rechner"], ["35", "Düngeschemata"], ["131", "Sorten"], ["DE + EN", "zweisprachig"], ["0 €", "ohne Anmeldung"]];

// [Farbe, Symbol, Titel, [[Name, Text, neu?], ...]]
const GRUPPEN = [
  ["#e07a4f", "🧪", "Düngen & Gießen", [
    ["Dünger-Rechner", "35 Herstellerschemata in ml pro Liter, Stärke in %. Gießwasser per PLZ: Härte, Calcium, Magnesium und CalMag-Tipp.", true],
    ["Dünge-Kalender", "Alle Düngetage als Termine für Google- oder Apple-Kalender, mit Link zur richtigen Woche."],
    ["Düngeschemata als Tabelle", "Jedes Schema Woche für Woche, mit EC und pH."],
    ["Woche für Woche", "752 eigene Seiten: jede Düngewoche mit Mengen für 1, 5, 10 und 20 Liter.", true],
    ["DWC-Rechner", "Nährlösung, pH, Nachfüllen nach EC und Wassertemperatur."],
    ["Gieß-Rechner & Topf-Waage", "Wassermenge pro Tag, oder nach Gewicht: Restwasser im Topf und Gießzeitpunkt.", true],
    ["EC-Mischrechner", "Leitungs- und Osmosewasser mischen, Ziel-EC treffen."]]],
  ["#5fd0c0", "💡", "Klima & Licht", [
    ["VPD-Rechner & VPD-Tabelle", "Temperatur, Luftfeuchte, Blatttemperatur, Bewertung je Phase, farbige Tabelle."],
    ["Licht-Rechner", "PPFD, DLI und Watt pro Fläche für deine Lampe."],
    ["Licht messen mit dem Handy", "PPFD per Foto von weißem Papier, mehrere Messpunkte, Kalibrierung."],
    ["Live-Klima per Bluetooth", "Xiaomi-Thermometer verbinden, Temperatur, Luftfeuchte und VPD live.", true],
    ["Lichtleck-Scanner & Lautstärke", "Lichtspalten mit der Kamera finden, Zelt-Lautstärke mit dem Mikrofon messen.", true],
    ["Heizung & Zelt-Wetterbericht", "Welche Heizung nötig ist, und wie kalt das Zelt die nächsten 3 Tage wird.", true],
    ["Abluft & Zelt", "Passender Lüfter und Aktivkohlefilter für jede Zeltgröße."]]],
  ["#f1c36b", "📅", "Planen & Ernten", [
    ["Setup-Planer", "Zelt, Lampe, Abluft, Töpfe: komplette Einkaufsliste mit Kosten."],
    ["Zeltgrößen", "Welches Zelt für wie viele Pflanzen, mit Lampenempfehlung."],
    ["Erntezeit-Rechner", "Zeitplan von Keimung bis Ernte, indoor und Autoflower."],
    ["Outdoor-Kalender", "Rausstellen, Blüte und Ernte nach Region, mit Wetter und DWD-Warnungen."],
    ["Ertrags-Rechner", "Was Zelt und Lampe ungefähr bringen."],
    ["Stretch-Rechner", "Passt die Pflanze nach der Umstellung noch unter die Lampe?", true],
    ["Trichom-Check per Foto", "Foto durch die Lupe, KI schätzt Reife und Tage bis zur Ernte.", true],
    ["Trocknungs-Rechner", "Temperatur, Luftfeuchte und Tage bis zum perfekten Trocknen."],
    ["Stromkosten & Grow-Kosten", "Was Lampe, Abluft und Ausrüstung pro Grow wirklich kosten."],
    ["Strompreis-Lichtplan", "Licht an, wenn Strom an der Börse billig ist. Ersparnis pro Monat.", true],
    ["Geruchs-Ampel", "Outdoor: Wann zieht der Geruch zum Nachbarn?", true]]],
  ["#9be15d", "🌱", "Deinen Grow begleiten", [
    ["Grow-Guide", "Jeden Tag die passenden Aufgaben mit Zeitstrahl und Skizzen: toppen, LST, entlauben, Trichome."],
    ["Indoor & Outdoor", "Photo und Autoflower, draußen nach Kalender mit Abhärten, Regen, Raupen und Frost.", true],
    ["Push-Nachricht & Mail", "Der Guide jeden Morgen aufs Handy, ohne App, oder per E-Mail.", true],
    ["Grow-Tagebuch", "Mehrere Grows, Werte, Fotos, Kurven. Neu: Einträge einsprechen, NFC-Sticker am Topf, Lockout-Radar.", true],
    ["Controller-Import", "Messdaten (CSV) z. B. vom VIVOSUN GrowHub direkt ins Tagebuch."],
    ["Zeltwächter & Fernblick", "Altes Handy meldet Lichtlecks, Klima, hängende Blätter. Werte, Foto und KI-Check von überall.", true],
    ["Zeltwächter Pro", "Notfall-Alarm auch nachts, täglicher KI-Check, Wochenbericht, Lüfter-Klang, Kamera 2, Story-Zeitraffer, Werte ins Tagebuch.", true],
    ["Grow-Zwilling & Abzeichen", "Pflanze, die mit deinem Grow wächst und Durst zeigt. Abzeichen als Story-Bild.", true],
    ["Grow-Bericht als PDF", "Der ganze Grow mit Kurven, Fotos und Notizen zum Aufheben.", true],
    ["Grow-Vergleich & Ernte-Countdown", "Zwei Grows mit Ertrag nebeneinander, Tage bis zur Ernte als Story.", true],
    ["Gieß-Erinnerung", "Eigener Rhythmus im Grow-Guide, auch per Push.", true],
    ["Zeitraffer & Grow-Jahr", "Video aus den Tagebuch-Fotos, Jahresrückblick als Story."],
    ["Mutterpflanzen & Stammbaum", "Stecklinge, eigene Kreuzungen und Stammbaum über Generationen."],
    ["Mein Grow & Teilen", "Alles zum aktuellen Grow auf einer Seite, als Bild oder Link teilbar."]]],
  ["#b197fc", "🔍", "Hilfe & Wissen", [
    ["Mangel-Diagnose", "Symptome antippen oder Foto hochladen, Ursache und Lösung finden."],
    ["KI-Foto-Analyse & Gelbtafel", "Die KI erkennt Symptome auf dem Foto und zählt Schädlinge auf der Gelbtafel.", true],
    ["Frag den Grow-Rechner", "KI beantwortet Grow-Fragen kurz und zeigt den passenden Rechner."],
    ["Sprachsteuerung", "Laut fragen, Antwort wird vorgelesen. Dünger und VPD ohne Hände.", true],
    ["Sorten-Lexikon", "131 Sorten mit Herkunft, Blütezeit und Stammbaum."],
    ["Kreuzungs-Planer", "Zwei Sorten kreuzen: Stammbaum, Landrassen-Anteile, Pheno-Suche."],
    ["Ratgeber & Diagnose-Seiten", "Kurze Antworten zu den häufigsten Fragen, 16 Mängel und Schädlinge im Detail."]]],
  ["#6aa8ff", "🏛", "Für Anbauvereine", [
    ["Vereins-Planer", "Bis zu 12 Zelte: Düngeplan für heute, Ernte-Zeitstrahl, Dünger-Einkaufsliste mit Preisen."],
    ["Abgabebuch nach KCanG", "Abgaben erfassen, Tages- und Monatsgrenzen prüfen, Export für die Jahresmeldung.", true],
    ["Vereinsbericht", "Alle Zelte, Düngung, Termine, Kosten und Abgaben als PDF für den Vorstand.", true],
    ["Vereins-Leitstand", "Alle Zelte live mit Ampel auf einem Bildschirm.", true],
    ["Gießpläne & QR-Aufkleber", "Pro Zelt zum Aufhängen, Scannen zeigt die Düngung für heute."],
    ["Widgets", "Rechner und Düngepläne direkt auf der eigenen Vereinsseite."]]],
  ["#c9dccd", "📱", "Technik & Komfort", [
    ["Wie eine App", "Auf den Startbildschirm legen, funktioniert auch offline, Kurzbefehle am Symbol."],
    ["Meine Startseite", "Lieblingsrechner anpinnen, Bereiche ausblenden.", true],
    ["App-Leiste & Suche", "Start, Rechner, Mein Grow, Diagnose immer griffbereit, Suche über alles."],
    ["Dunkel & hell", "Grow-Room-Look mit Lichtstaub und LED-Effekten, auf Wunsch hell."],
    ["Datenschutz", "Kein Konto, deine Grow-Daten bleiben auf deinem Gerät."],
    ["Grow-Plan per Mail", "Jeden Montag die Düngermengen der Woche."]]],
];

const LOGO = `<svg viewBox="0 0 32 32" width="64" height="64"><path d="M16 28V17" fill="none" stroke="#9be15d" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="#9be15d"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="#9be15d" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="#9be15d" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const karte = i => { const [farbe, sym, titel, liste] = GRUPPEN[i];
  return `<section class="gruppe"><div class="g-kopf" style="border-top:1.2mm solid ${farbe}"><i style="background:${farbe}22">${sym}</i><h2 style="color:${farbe}">${esc(titel)}</h2></div><ul>${liste.map(([n, t, neu]) => `<li><b>${esc(n)}${neu ? '<span class="neu">NEU</span>' : ""}</b>${esc(t)}</li>`).join("")}</ul></section>`; };
const fuss = `<div class="fuss"><span><b>grow-rechner.com</b> · @dergrowrechner</span><span>Für den legalen Eigenanbau, ab 18 · Stand ${STAND}</span></div>`;
global.window = global;
eval(fs.readFileSync(path.join(R, "qrcode.js"), "utf8").replace("var qrcode = function", "global.qrcode = function"));
const QR = (() => { const q = qrcode(0, "M"); q.addData("https://grow-rechner.com/"); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); })();
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:F;src:url(file://${R}/fonts/fraunces-latin-wght-normal.woff2);font-weight:300 900}
@font-face{font-family:S;src:url(file://${R}/fonts/source-sans-3-latin-400-normal.woff2);font-weight:400}
@font-face{font-family:S;src:url(file://${R}/fonts/source-sans-3-latin-600-normal.woff2);font-weight:600}
@font-face{font-family:S;src:url(file://${R}/fonts/source-sans-3-latin-700-normal.woff2);font-weight:700}
@page{size:A4;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
html,body{margin:0;background:#0b120d;color:#e9f2ea;font-family:S}
.kopf{position:relative;padding:15mm 15mm 9mm;background:radial-gradient(90mm 60mm at 15% 0%,rgba(155,225,93,.25),transparent 70%),radial-gradient(80mm 60mm at 95% 10%,rgba(177,151,252,.22),transparent 70%),#0b120d}
.led{height:3.2mm;width:60mm;border-radius:2mm;background:radial-gradient(circle,#f4ffe6 0 .8mm,transparent 1.1mm) 0 50%/9mm 3.2mm repeat-x,linear-gradient(90deg,#9be15d,#d7f5a8 60%,#b197fc);box-shadow:0 0 6mm rgba(155,225,93,.6);margin-bottom:7mm}
.marke{display:flex;align-items:center;gap:4mm}
.marke b{font-family:F;font-size:30pt;color:#9be15d;font-weight:700}
h1{font-family:F;font-size:34pt;line-height:1.02;margin:6mm 0 3mm;letter-spacing:-.01em}
h1 span{color:#9be15d}
.unter{font-size:12.5pt;color:#c9dccd;margin:0 0 7mm;max-width:160mm}
.zahlen{display:grid;grid-template-columns:repeat(6,1fr);gap:3mm}
.zahl{background:#131d16;border:.3mm solid #22342a;border-radius:4mm;padding:3.5mm 3mm;text-align:center}
.zahl b{display:block;font-family:F;font-size:17pt;color:#9be15d;line-height:1.1}
.zahl small{font-size:8.5pt;color:#9fb5a5}
.seite{height:297mm;position:relative;overflow:hidden;page-break-after:always;padding-bottom:12mm}
.seite:last-child{page-break-after:auto}
.raster{display:grid;grid-template-columns:1fr 1fr;gap:6mm;padding:6mm 15mm 0;align-items:start}
.spalte{display:flex;flex-direction:column;gap:6mm}
.ende{background:linear-gradient(160deg,rgba(155,225,93,.16),rgba(177,151,252,.12)),#131d16;border:.3mm solid #2b4033;border-radius:5mm;padding:6mm;text-align:center}
.ende h2{font-family:F;font-size:18pt;margin:0 0 2mm}
.ende p{font-size:10pt;color:#c9dccd;margin:0 0 4mm;line-height:1.4}
.qr{width:46mm;height:46mm;margin:2mm auto 3mm;background:#fff;border-radius:3mm;padding:2mm}
.qr svg{width:100%;height:100%;display:block}
.url{font-family:F;font-size:16pt;color:#9be15d;font-weight:700}
.kontakt{font-size:9.5pt;color:#9fb5a5;margin-top:3mm;line-height:1.6}
.gruppe{break-inside:avoid;margin:0;background:#131d16;border:.3mm solid #22342a;border-radius:5mm;overflow:hidden}
.g-kopf{display:flex;align-items:center;gap:3mm;padding:3.5mm 4.5mm;border-bottom:.3mm solid #22342a}
.g-kopf i{font-style:normal;width:9mm;height:9mm;border-radius:2.5mm;display:grid;place-items:center;font-size:13pt}
.g-kopf h2{margin:0;font-family:F;font-size:14pt}
ul{list-style:none;margin:0;padding:2mm 4.5mm 3mm}
li{padding:1.8mm 0;border-bottom:.2mm solid rgba(255,255,255,.06);font-size:9.6pt;line-height:1.35;color:#b8cbbd}
li:last-child{border:0}
li b{display:block;color:#e9f2ea;font-size:10.4pt}
.neu{display:inline-block;margin-left:1.5mm;padding:.2mm 1.6mm;border-radius:1.5mm;background:#e07a4f;color:#0b120d;font-size:7pt;font-weight:700;letter-spacing:.06em;vertical-align:1px}
.fuss{position:absolute;left:0;right:0;bottom:0;height:11mm;display:flex;align-items:center;justify-content:space-between;padding:0 15mm;background:#0e1711;border-top:.3mm solid #22342a;font-size:8.5pt;color:#9fb5a5}
.fuss b{color:#9be15d}
</style>
<div class="seite"><div class="kopf">
  <div class="led"></div>
  <div class="marke">${LOGO}<b>Grow-Rechner</b></div>
  <h1>Alle Funktionen <span>auf einen Blick.</span></h1>
  <p class="unter">Rechner, Pläne, Tagebuch und KI-Hilfe für den legalen Eigenanbau. Kostenlos, ohne Anmeldung, am Handy wie am PC. Auf Deutsch und Englisch.</p>
  <div class="zahlen">${ZAHLEN.map(([z, t]) => `<div class="zahl"><b>${z}</b><small>${t}</small></div>`).join("")}</div>
</div>
<div class="raster"><div class="spalte">${karte(0)}</div><div class="spalte">${karte(1)}</div></div>${fuss}</div>
<div class="seite"><div class="raster"><div class="spalte">${karte(2)}</div><div class="spalte">${karte(3)}</div></div>${fuss}</div>
<div class="seite"><div class="raster"><div class="spalte">${karte(4)}${karte(5)}</div><div class="spalte">${karte(6)}<section class="ende"><h2>Probier's aus</h2><p>Kostenlos, ohne Anmeldung, direkt im Browser. Einfach den Code scannen.</p><div class="qr">${QR}</div><div class="url">grow-rechner.com</div><div class="kontakt">Instagram: @dergrowrechner<br>Kontakt: info@grow-rechner.com<br>Für Vereine: grow-rechner.com/fuer-vereine.html</div></section></div></div>${fuss}</div>
`;

(async () => {
  const tmp = path.join(R, "druck/.funktionen.html");
  fs.writeFileSync(tmp, html);
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto("file://" + tmp); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const ziel = path.join(R, "druck/funktionen-grow-rechner.pdf");
  await p.pdf({ path: ziel, format: "A4", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  fs.unlinkSync(tmp); await b.close(); console.log("fertig:", ziel);
})();
