// Wissens-Karussells 31–59 (Feiertage und Januar 2027). Eingebunden von insta-wissen.js.

// Echte Messdaten von Daniels Controller (VIVOSUN GrowHub, Fühler im Zelt, alle 8 Stunden), 26.11.–11.12.2026
const TROCKNEN_DATEN = [["11-26",1,20.2,46],["11-26",9,19.7,48],["11-26",17,20.6,45],["11-27",1,20.4,47],["11-27",9,20.0,49],["11-27",17,20.3,48],["11-28",1,21.4,47],["11-28",9,20.9,48],["11-28",17,20.7,48],["11-29",1,20.6,48],["11-29",9,20.1,49],["11-29",17,20.1,49],["11-30",1,20.7,49],["11-30",9,20.3,56],["11-30",17,20.9,54],["12-01",1,21.0,53],["12-01",9,21.8,53],["12-01",17,21.2,53],["12-02",1,20.9,51],["12-02",9,21.4,53],["12-02",17,20.8,55],["12-03",1,12.0,73],["12-03",9,16.4,59],["12-03",17,16.5,57],["12-04",1,16.3,59],["12-04",9,16.0,57],["12-04",17,15.7,56],["12-05",1,15.8,52],["12-05",9,10.2,57],["12-05",17,9.1,60],["12-06",1,8.2,62],["12-06",9,8.7,58],["12-06",17,7.3,63],["12-07",1,15.1,45],["12-07",9,15.2,46],["12-07",17,15.1,48],["12-08",1,15.6,48],["12-08",9,16.2,51],["12-08",17,15.8,54],["12-09",1,15.2,54],["12-09",9,15.4,53],["12-09",17,15.7,56],["12-10",9,15.9,58],["12-10",17,16.1,60],["12-11",1,15.5,57],["12-11",9,16.3,48],["12-11",17,15.1,52]];
function trockenKurve(idx, min, max, band, einheit, farbe) {
  const W = 900, H = 520, L = 70, R = 20, O = 30, U = 60, n = TROCKNEN_DATEN.length;
  const x = i => L + i / (n - 1) * (W - L - R), y = v => O + (1 - (v - min) / (max - min)) * (H - O - U);
  const start = TROCKNEN_DATEN.findIndex(d => d[0] >= "12-03");
  const kalt = TROCKNEN_DATEN.map((d, i) => [d, i]).filter(([d]) => d[0] === "12-05" || d[0] === "12-06").map(([, i]) => i);
  const linie = TROCKNEN_DATEN.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d[idx]).toFixed(1)}`).join(" ");
  const raster = [0, 1, 2, 3, 4].map(k => { const v = min + (max - min) * k / 4; return `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e0d6c2" stroke-width="2"/><text x="${L - 12}" y="${y(v) + 9}" font-size="26" text-anchor="end" fill="#5d6559">${Math.round(v)}</text>`; }).join("");
  const tage = ["11-26", "12-01", "12-06", "12-11"].map(t => { const i = TROCKNEN_DATEN.findIndex(d => d[0] === t); return `<text x="${x(i)}" y="${H - 18}" font-size="26" text-anchor="middle" fill="#5d6559">${t.slice(3)}.${t.slice(0, 2)}.</text>`; }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" font-family="S">
    <rect x="${x(start)}" y="${O}" width="${W - R - x(start)}" height="${H - O - U}" fill="#e4c9ea" opacity=".35"/>
    <rect x="${L}" y="${y(band[1])}" width="${W - L - R}" height="${y(band[0]) - y(band[1])}" fill="#5f9e6e" opacity=".22"/>
    ${raster}
    <rect x="${x(kalt[0]) - 8}" y="${O}" width="${x(kalt[kalt.length - 1]) - x(kalt[0]) + 16}" height="${H - O - U}" fill="#3b7dd8" opacity=".14"/>
    <path d="${linie}" fill="none" stroke="${farbe}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
    <line x1="${x(start)}" x2="${x(start)}" y1="${O}" y2="${H - U}" stroke="#5a3a5e" stroke-width="3" stroke-dasharray="8 6"/>
    <text x="${x(start) + 10}" y="${O + 30}" font-size="26" font-weight="700" fill="#5a3a5e">Trocknen ab 03.12.</text>
    <text x="${L + 8}" y="${y(band[0]) - 10}" font-size="24" font-weight="700" fill="#2f5e3b">Ziel ${band[0]}–${band[1]} ${einheit}</text>
    ${tage}</svg>`;
}

const { skizze: zeltSkizze } = require("./zelt-skizze.js");

module.exports = ({ punkt, schluss }) => ({
  "31-winter-grow": ["klima", [
    [{ art: "t" }, `<div class="dach">Wintergrow</div><div class="big">16 °C</div><h1>Zu kalt im Zelt?</h1><p>So bleibt dein Zelt im Keller oder auf dem Dachboden warm.</p>`],
    [{}, `<div class="dach">Das Problem</div><h2>Die Abluft saugt kalte Luft an</h2><p>Jede Minute zieht der Lüfter frische Luft aus dem Raum ins Zelt. Ist der Raum 12 °C kalt, ist es bald auch das Zelt. Am schlimmsten nachts, wenn die Lampe aus ist.</p>`],
    [{}, `<div class="dach">5 Lösungen</div><ul class="liste zahl"><li><b>Licht-an-Phase in die Nacht</b> legen, dann wärmt die Lampe, wenn es am kältesten ist</li><li>Lüfter mit Temperaturregler statt Dauer-Vollgas</li><li>Töpfe auf Styropor oder Holz, nie auf den kalten Boden</li><li>Heizmatte unter die Töpfe</li><li>Kleiner Heizlüfter mit Thermostat, nicht ins Zelt</li></ul>`],
    [{}, punkt("!", "Auch an die Luftfeuchte denken", "Kalte Winterluft ist trocken. Wird sie im Zelt warm, fällt die Luftfeuchte oft unter 40 %.", "Ziel: Licht an 22–28 °C, Licht aus nicht unter 18 °C.")],
    schluss("Für dein Zelt", "Ratgeber Keller & Winter", "Was hilft gegen Kälte und Feuchte, mit dem Klima-Rechner für Heizung und Kühlung.", "Wie warm ist es nachts in deinem Zelt? 👇"),
  ]],
  "32-trichome-ernte": ["ernte", [
    [{ art: "t" }, `<div class="dach">Ernte</div><div class="big">60x</div><h1>Wann ist der richtige Zeitpunkt?</h1><p>Die Trichome verraten es dir.</p>`],
    [{}, `<div class="dach">Unter der Lupe</div><div class="stufen">
      <div class="stufe" style="--f:#9fc7d8"><div><b>Klar</b><span>wie Glas</span></div><em>zu früh</em></div>
      <div class="stufe" style="--f:#d8d2c4"><div><b>Milchig</b><span>trüb, weißlich</span></div><em>reif</em></div>
      <div class="stufe" style="--f:#c98b2b"><div><b>Bernstein</b><span>bräunlich</span></div><em>spät</em></div></div><p style="margin-top:26px">Die meisten ernten, wenn fast alle milchig sind und die ersten bernsteinfarben werden.</p>`],
    [{}, punkt("!", "Die Härchen täuschen", "Die Blütenhärchen werden oft schon Wochen vor der Reife orange. Verlässlich sind nur die Trichome.", "Auf den Blüten selbst schauen, nicht auf den kleinen Blättern. Die reifen früher.")],
    [{}, `<div class="dach">So prüfst du</div><ul class="liste check"><li>Lupe mit 60-facher Vergrößerung oder Clip fürs Handy</li><li>Bei gutem Licht, an mehreren Stellen der Pflanze</li><li>Oben reifen die Blüten oft früher als unten</li><li>Ab Woche 6 der Blüte alle 2–3 Tage schauen</li></ul>`],
    schluss("Datum planen", "Erntezeit-Rechner", "Wann deine Sorte ungefähr fertig ist, mit dem kompletten Zeitplan bis zur Ernte.", "Wie prüfst du den Erntezeitpunkt? 👇"),
  ]],
  "33-trocknen-60-60": ["ernte", [
    [{ art: "t" }, `<div class="dach">Nach der Ernte</div><div class="big">60/60</div><h1>Die Regel fürs richtige Trocknen</h1><p>Langsam ist besser.</p>`],
    [{}, `<div class="dach">Zielwerte</div><div class="stufen">
      <div class="stufe" style="--f:#5a3a5e"><div><b>Temperatur</b><span>60 °F</span></div><em>15–18 °C</em></div>
      <div class="stufe" style="--f:#8e6b92"><div><b>Luftfeuchte</b><span>gleichmäßig</span></div><em>55–62 %</em></div>
      <div class="stufe" style="--f:#c4a6c8"><div><b>Dauer</b><span>je nach Größe</span></div><em>7–14 Tage</em></div></div>`],
    [{}, `<div class="dach">3 Fehler</div><ul class="liste zahl"><li><b>Zu warm:</b> außen trocken, innen feucht, Aroma verfliegt</li><li><b>Ventilator direkt drauf:</b> trocknet zu schnell</li><li><b>Zu feucht und dunkel ohne Luft:</b> Schimmelgefahr</li></ul>`],
    [{}, punkt("✓", "Wann ist es fertig?", "Kleine Stiele knacken beim Biegen, statt sich nur zu biegen. Dann ab ins Glas.", "Dunkel trocknen. Licht baut die Inhaltsstoffe ab.")],
    schluss("Für deinen Raum", "Trocknungs-Rechner", "Wie lange bei deiner Temperatur und Luftfeuchte, und was du anpassen solltest.", "Wo trocknest du: Netz, Bügel oder Box? 👇"),
  ]],
  "34-gesetz-eigenanbau": ["wissen", [
    [{ art: "t" }, `<div class="dach">Eigenanbau in Deutschland</div><div class="big">3</div><h1>Was ist erlaubt?</h1><p>Die wichtigsten Regeln aus dem Konsumcannabisgesetz.</p>`],
    [{}, `<div class="dach">Die Grundregeln</div><ul class="liste check"><li>Ab <b>18 Jahren</b></li><li>Wohnsitz oder gewöhnlicher Aufenthalt seit mindestens 6 Monaten in Deutschland</li><li>Höchstens <b>3 Pflanzen</b> gleichzeitig pro Person, am eigenen Wohnsitz</li><li>Mutterpflanzen zählen mit</li></ul>`],
    [{}, `<div class="dach">Und die Ernte?</div><table><tr><td>zu Hause aufbewahren</td><td>50 g</td></tr><tr><td>unterwegs dabei</td><td>25 g</td></tr></table><p style="margin-top:26px">Gemeint ist getrocknetes Material. Mehr darfst du nicht besitzen. Weitergeben oder verkaufen ist verboten.</p>`],
    [{}, punkt("🔒", "Schützen", "Pflanzen und Ernte müssen vor Kindern, Jugendlichen und Dritten geschützt sein, zum Beispiel ein abschließbares Zelt oder ein abschließbarer Raum.", "Mehr als 3 Pflanzen? Das geht nur gemeinschaftlich in einer Anbauvereinigung.")],
    schluss("Stand Dezember 2026", "Keine Rechtsberatung", "Gesetze können sich ändern. Im Zweifel den Gesetzestext lesen. Auf grow-rechner.com findest du alles für den legalen Eigenanbau.", "Welche Regel war dir neu? 👇"),
  ]],
  "35-fermentieren": ["ernte", [
    [{ art: "t" }, `<div class="dach">Nach dem Trocknen</div><div class="big">4 Wo.</div><h1>Fermentieren im Glas</h1><p>Der Schritt, den viele auslassen.</p>`],
    [{}, `<div class="dach">So geht's</div><ul class="liste zahl"><li>Gläser nur zu <b>drei Vierteln</b> füllen</li><li>Kleines Hygrometer ins Glas: Ziel <b>58–62 %</b></li><li>Woche 1: 2–3 Mal am Tag für 10–15 Minuten öffnen</li><li>Ab Woche 2: einmal täglich, dann alle paar Tage</li><li>Kühl und dunkel lagern</li></ul>`],
    [{}, `<div class="dach">Hygrometer im Glas</div><div class="stufen">
      <div class="stufe" style="--f:#d9776a"><div><b>über 65 %</b><span>Glas offen lassen, bis es sinkt</span></div><em>zu feucht</em></div>
      <div class="stufe" style="--f:#5f9e6e"><div><b>58–62 %</b><span>alles richtig</span></div><em>perfekt</em></div>
      <div class="stufe" style="--f:#e2b93b"><div><b>unter 55 %</b><span>zu schnell getrocknet</span></div><em>zu trocken</em></div></div>`],
    [{}, punkt("!", "Riecht nach Heu oder Ammoniak?", "Heu: Es wurde zu schnell getrocknet. Ammoniak: Es war zu feucht im Glas. Dann sofort öffnen und nachtrocknen lassen.", "Zwei-Wege-Feuchtepads halten den Wert automatisch stabil.")],
    schluss("Vorher richtig trocknen", "Trocknungs-Rechner", "Wie lange bei deiner Temperatur und Luftfeuchte. Gutes Fermentieren fängt beim Trocknen an.", "Wie lange lässt du fermentieren? 👇"),
  ]],
  "36-topfgroesse": ["giessen", [
    [{ art: "t" }, `<div class="dach">Töpfe</div><div class="big">11 L?</div><h1>Welche Topfgröße brauchst du?</h1><p>Zu klein bremst, zu groß bleibt nass.</p>`],
    [{}, `<div class="dach">Richtwerte für Erde</div><table><tr><td>Autoflower</td><td>8–15 L</td></tr><tr><td>Photoperiode, kurz</td><td>11–18 L</td></tr><tr><td>Photoperiode, groß</td><td>18–30 L</td></tr><tr><td>Mutterpflanze</td><td>7–11 L</td></tr></table><p style="margin-top:26px">In Coco reicht oft etwas weniger, weil du häufiger gießt.</p>`],
    [{}, punkt("↑", "Umtopfen", "Photoperiodische Pflanzen: klein anfangen (0,5 L), dann 3 L, dann Endtopf. So wächst die Wurzel gleichmäßig.", "Autoflower direkt in den Endtopf. Jedes Umtopfen kostet sie Tage, die sie nicht hat.")],
    [{}, `<div class="dach">Stoff oder Plastik?</div><ul class="liste check"><li><b>Stofftopf:</b> trocknet schneller, Wurzeln stoßen an die Luft, verzeiht Gießfehler</li><li><b>Plastik:</b> günstig, hält Wasser länger, gut für Leute, die selten gießen</li></ul>`],
    schluss("Wie viel Wasser?", "Gieß-Rechner", "Wassermenge passend zu Topfgröße, Medium und Phase.", "Welche Topfgröße nutzt du? 👇"),
  ]],
  "37-vorsaetze-2027": ["wissen", [
    [{ art: "t" }, `<div class="dach">Neues Jahr</div><div class="big">2027</div><h1>5 Vorsätze für dein Zelt</h1><p>Kleine Gewohnheiten, große Wirkung.</p>`],
    [{}, `<div class="dach">Für 2027</div><ul class="liste zahl"><li><b>Messen statt raten:</b> pH und EC bei jedem Gießen</li><li>Min/Max-Hygrometer und <b>nachts</b> nachschauen</li><li>pH-Messgerät alle 2–4 Wochen kalibrieren</li><li>Grow-Tagebuch führen, mit Fotos</li><li>Weniger gießen, mehr beobachten</li></ul>`],
    [{}, punkt("💡", "Warum das Tagebuch?", "Beim nächsten Grow weißt du genau, was beim letzten funktioniert hat: welche Werte, welcher Dünger, welche Woche.", "Das Grow-Tagebuch auf grow-rechner.com bleibt nur auf deinem Handy. Kein Konto nötig.")],
    schluss("Starte das Jahr", "Grow-Tagebuch", "Werte, Fotos, Zielwerte und der Vergleich mit deinem letzten Grow.", "Was ist dein Grow-Vorsatz für 2027? 👇"),
  ]],
  "38-auto-oder-photo": ["wissen", [
    [{ art: "t" }, `<div class="dach">Für Einsteiger</div><div class="big">A/P</div><h1>Autoflower oder Photoperiode?</h1><p>Der wichtigste Unterschied für deinen ersten Grow.</p>`],
    [{}, `<div class="dach">Autoflower</div><ul class="liste check"><li>Blüht nach etwa 4 Wochen <b>von selbst</b></li><li>Keimen bis Ernte in rund 10–12 Wochen</li><li>Bleibt klein, passt in niedrige Zelte</li><li>Fehler kann sie schlecht aufholen</li><li>Keine Stecklinge möglich</li></ul>`],
    [{}, `<div class="dach">Photoperiode</div><ul class="liste check"><li>Blüht erst, wenn du auf <b>12/12</b> umstellst</li><li>Du bestimmst, wie groß sie wird</li><li>Verzeiht Fehler, hat Zeit zum Erholen</li><li>Stecklinge und Mutterpflanze möglich</li><li>Dauert länger, meist 4–5 Monate</li></ul>`],
    [{}, punkt("?", "Was passt zu dir?", "Wenig Platz und Geduld: Autoflower. Du willst lernen, steuern und Stecklinge nehmen: Photoperiode.", "Für draußen in Deutschland sind Autoflower oft die sichere Wahl, weil sie vor dem Herbstregen fertig sind.")],
    schluss("Zeit planen", "Erntezeit-Rechner", "Kompletter Zeitplan für Autoflower und photoperiodische Sorten.", "Auto oder Photo, was growst du? 👇"),
  ]],
  "39-lichtzyklus": ["licht", [
    [{ art: "t" }, `<div class="dach">Licht</div><div class="big">18/6</div><h1>Warum 18/6 und 12/12?</h1><p>Was die Stunden mit der Blüte zu tun haben.</p>`],
    [{}, `<div class="dach">Photoperiode</div><div class="stufen">
      <div class="stufe" style="--f:#5f9e6e"><div><b>Wachstum</b><span>Stunden Licht / Dunkel</span></div><em>18/6</em></div>
      <div class="stufe" style="--f:#c9a227"><div><b>Blüte</b><span>12 Stunden echte Dunkelheit</span></div><em>12/12</em></div></div><p style="margin-top:26px">Die Pflanze misst die <b>Dunkelheit</b>. Werden die Nächte lang genug, beginnt sie zu blühen.</p>`],
    [{}, punkt("!", "Lichtlecks", "Schon schwaches Licht in der Nacht kann die Blüte stören und Zwitter fördern: Status-LEDs, Spalten im Zelt, Licht aus dem Flur.", "Test: Im dunklen Raum ins Zelt setzen und 5 Minuten warten. Siehst du Licht, abkleben.")],
    [{}, punkt("A", "Und Autoflower?", "Autoflower blühen unabhängig vom Licht. Sie bleiben die ganze Zeit auf 18/6 oder 20/4.", "Eine Zeitschaltuhr ist Pflicht. Das Licht muss jeden Tag zur selben Zeit an und aus gehen.")],
    schluss("Lichtmenge prüfen", "Licht-Rechner", "PPFD und DLI für deine Lampe, deine Zeltgröße und deinen Lichtzyklus.", "Welchen Lichtzyklus fährst du gerade? 👇"),
  ]],
  "40-erde-coco-hydro": ["wissen", [
    [{ art: "t" }, `<div class="dach">Medium</div><div class="big">3</div><h1>Erde, Coco oder Hydro?</h1><p>Worin deine Pflanze wurzelt, ändert alles.</p>`],
    [{}, punkt("1", "Erde", "Puffert Fehler ab, ist vorgedüngt und einfach. Langsamer als die anderen, dafür ideal für den Anfang.", "pH-Wert 6,0–7,0 · alle 2–4 Tage gießen")],
    [{}, punkt("2", "Coco", "Kokosfasern: luftig, schnelles Wachstum. Braucht von Anfang an Dünger und meist CalMag.", "pH-Wert 5,5–6,5 · täglich gießen, mit etwas Ablauf")],
    [{}, punkt("3", "Hydro", "Wurzeln direkt in Nährlösung. Am schnellsten, aber kleine Fehler wirken sofort.", "pH-Wert 5,5–6,5 · Wassertemperatur unter 22 °C")],
    schluss("Dünger passend zum Medium", "Dünger-Rechner", "24 Düngeschemata für Erde, Coco und Hydro, in ml für deine Kanne.", "Worin growst du? 👇"),
  ]],
  "41-calmag": ["duenger", [
    [{ art: "t" }, `<div class="dach">Dünger</div><div class="big">Ca+Mg</div><h1>Brauchst du CalMag?</h1><p>Nicht immer. Hier siehst du, wann.</p>`],
    [{}, `<div class="dach">Ja, wenn …</div><ul class="liste check"><li>du in <b>Coco</b> growst (Coco bindet Calcium)</li><li>du Osmose- oder Regenwasser nutzt</li><li>dein Leitungswasser sehr weich ist</li><li>du unter starker LED growst</li></ul>`],
    [{}, `<div class="dach">Mangel erkennen</div><div class="stufen">
      <div class="stufe" style="--f:#e2b93b"><div><b>Magnesium</b><span>gelb zwischen grünen Adern, mittlere und untere Blätter</span></div><em>Mg</em></div>
      <div class="stufe" style="--f:#b4542d"><div><b>Calcium</b><span>rostbraune Flecken, eher an neuen Blättern</span></div><em>Ca</em></div></div>`],
    [{}, punkt("!", "Erst pH prüfen", "Oft ist genug da, die Wurzeln kommen nur nicht dran. Ein falscher pH-Wert sieht aus wie ein Mangel.", "Bei hartem Leitungswasser ist meist genug Calcium drin. Dann besser weglassen.")],
    schluss("Sicher sein", "Mangel-Diagnose", "Symptome antippen oder Foto hochladen, mit eigener Seite für jeden Mangel.", "Nutzt du CalMag? 👇"),
  ]],
  "42-ph-kalibrieren": ["duenger", [
    [{ art: "t" }, `<div class="dach">Messen</div><div class="big">7 → 4</div><h1>pH-Messgerät richtig kalibrieren</h1><p>Ein falsches Messgerät ist schlimmer als keins.</p>`],
    [{}, `<div class="dach">Schritt für Schritt</div><ul class="liste zahl"><li>Elektrode abspülen, abtupfen</li><li>In <b>pH 7,0</b> stellen und kalibrieren</li><li>Abspülen</li><li>In <b>pH 4,0</b> stellen und kalibrieren</li><li>Zur Kontrolle nochmal pH 7,0 messen</li></ul>`],
    [{}, `<div class="dach">Damit es lange hält</div><ul class="liste check"><li>Alle 2–4 Wochen kalibrieren</li><li>Kalibrierlösung nur einmal benutzen</li><li>Elektrode feucht lagern, in <b>Aufbewahrungslösung (KCl)</b></li><li>Nie in destilliertem Wasser lagern, das schadet der Elektrode</li></ul>`],
    [{}, punkt("!", "Wann ist es kaputt?", "Der Wert springt ständig, braucht ewig oder lässt sich nicht mehr kalibrieren. Dann ist meist die Elektrode hin.", "Messen bei Zimmertemperatur. Kaltes Wasser verfälscht den Wert.")],
    schluss("Zielwerte", "Ratgeber pH-Wert", "Welcher pH für Erde, Coco und Hydro, und was passiert, wenn er nicht passt.", "Wann hast du zuletzt kalibriert? 👇"),
  ]],
  "43-keimen": ["wissen", [
    [{ art: "t" }, `<div class="dach">Start</div><div class="big">3</div><h1>Methoden zum Keimen</h1><p>Welche ist die richtige für dich?</p>`],
    [{}, punkt("1", "Küchenpapier", "Zwischen zwei feuchte Blätter, auf einen Teller, Teller drüber. Warm und dunkel stellen.", "Sobald die Wurzel 0,5–1 cm lang ist, vorsichtig einpflanzen. Wurzel nach unten.")],
    [{}, punkt("2", "Glas Wasser", "12–24 Stunden in lauwarmes Wasser. Danach ins Küchenpapier oder direkt in die Erde.", "Nicht länger als 24 Stunden im Wasser lassen.")],
    [{}, punkt("3", "Direkt in Erde", "0,5–1 cm tief in leicht feuchte Anzuchterde. Am wenigsten Stress, weil die Wurzel nie umziehen muss.", "Mit Folie oder Haube abdecken, damit es feucht bleibt.")],
    [{}, `<div class="dach">Für alle gilt</div><ul class="liste check"><li>22–25 °C</li><li>Feucht, aber nie nass</li><li>Geduld: 1–5 Tage</li><li>Nicht ständig nachschauen</li></ul>`],
    schluss("Danach planen", "Erntezeit-Rechner", "Ab dem Keimtag: kompletter Zeitplan bis zur Ernte.", "Welche Methode nutzt du? 👇"),
  ]],
  "44-saemling-fehler": ["wissen", [
    [{ art: "t" }, `<div class="dach">Die ersten 2 Wochen</div><div class="big">4</div><h1>Fehler bei Sämlingen</h1><p>Hier geht am Anfang am meisten schief.</p>`],
    [{}, punkt("1", "Zu viel Wasser", "Die winzigen Wurzeln ertrinken. Nur ein kleiner Ring um den Stängel, wenige Schlucke.", "Erst wieder gießen, wenn die oberste Schicht trocken ist.")],
    [{}, punkt("2", "Lampe zu weit weg", "Der Sämling wird lang und dünn und kippt um. Zu wenig Licht ist hier das Problem, nicht zu viel.", "LED gedimmt auf etwa 25–40 % und näher ran. Ziel: 100–300 PPFD.")],
    [{}, punkt("3", "Zu früh düngen", "Erde ist meist für 2–3 Wochen vorgedüngt. Extra Dünger verbrennt die Spitzen.", "In Coco dagegen von Anfang an schwach düngen.")],
    [{}, punkt("4", "Zu trockene Luft", "Die Wurzeln sind klein, die Pflanze nimmt viel über die Blätter auf. Trockene Winterluft stresst.", "Ziel: 65–70 % Luftfeuchte, 22–25 °C.")],
    schluss("Lichtabstand finden", "Licht-Rechner", "Passender Abstand und Dimmstufe für deine Lampe in jeder Phase.", "Was ging bei deinem ersten Sämling schief? 👇"),
  ]],
  "45-lst": ["wissen", [
    [{ art: "t" }, `<div class="dach">Training</div><div class="big">LST</div><h1>Pflanze runterbinden</h1><p>Mehr Blüten im Licht, ohne zu schneiden.</p>`],
    [{}, `<div class="dach">Die Idee</div><h2>Flach statt Weihnachtsbaum</h2><p>Normalerweise wächst eine Spitze nach oben. Bindest du sie zur Seite, wachsen die Seitentriebe hoch. Alle Spitzen bekommen gleich viel Licht.</p>`],
    [{}, `<div class="dach">So geht's</div><ul class="liste zahl"><li>Ab dem 4.–5. Blattknoten starten</li><li>Haupttrieb <b>langsam</b> zur Seite biegen</li><li>Mit weichem Draht am Topfrand festmachen</li><li>Alle 1–2 Tage nachjustieren</li><li>Ziel: ein flaches, gleichmäßiges Dach</li></ul>`],
    [{}, punkt("✓", "Für Autoflower geeignet", "Anders als Schneiden kostet LST keine Erholungszeit. Deshalb ist es auch für Autoflower gut.", "Lieber mittags biegen, dann sind die Stängel weicher und brechen nicht so leicht.")],
    schluss("Mehr Ertrag?", "Ertrags-Rechner", "Was bei deiner Lampe und Zeltgröße realistisch ist.", "Bindest du deine Pflanzen runter? 👇"),
  ]],
  "46-topping": ["wissen", [
    [{ art: "t" }, `<div class="dach">Training</div><div class="big">1 → 2</div><h1>Topping und FIMming</h1><p>Aus einer Spitze werden mehrere.</p>`],
    [{}, punkt("✂", "Topping", "Haupttrieb über dem 4.–6. Blattknoten sauber abschneiden. Darunter wachsen 2 gleich starke Triebe weiter.", "Saubere, scharfe Schere. Danach 3–7 Tage Erholung einplanen.")],
    [{}, punkt("🤏", "FIMming", "Nur etwa 70–80 % der jungen Spitze abkneifen. Mit etwas Glück kommen 3–4 neue Triebe.", "Unberechenbarer als Topping, aber weniger Stress.")],
    [{}, `<div class="dach">Wichtig</div><ul class="liste check"><li>Nur in der <b>Wachstumsphase</b></li><li>Mindestens 1–2 Wochen vor dem Umstellen auf 12/12</li><li>Bei Autoflower besser nicht. Sie haben keine Zeit zum Erholen</li><li>Nur gesunde Pflanzen schneiden</li></ul>`],
    schluss("Zeit einplanen", "Erntezeit-Rechner", "Wie lange Wachstum und Blüte dauern, mit deinem Startdatum.", "Toppen oder wachsen lassen? 👇"),
  ]],
  "47-tag-nacht-temperatur": ["klima", [
    [{ art: "t" }, `<div class="dach">Klima</div><div class="big">−5 °C</div><h1>Tag und Nacht im Zelt</h1><p>Wie groß darf der Unterschied sein?</p>`],
    [{}, `<div class="dach">Zielwerte</div><div class="stufen">
      <div class="stufe" style="--f:#c9a227"><div><b>Licht an</b><span>Tag</span></div><em>22–28 °C</em></div>
      <div class="stufe" style="--f:#2d6a6a"><div><b>Licht aus</b><span>Nacht</span></div><em>18–22 °C</em></div></div><p style="margin-top:26px">Ideal sind 3–6 °C Unterschied.</p>`],
    [{}, punkt("!", "Größerer Unterschied?", "Kalt in der Nacht heißt: Die Luftfeuchte steigt stark, an Blättern und Blüten bildet sich Tau. Das begünstigt Schimmel.", "Ein Min/Max-Thermometer zeigt dir, wie kalt es nachts wirklich wird.")],
    [{}, `<div class="dach">Zu kalt in der Nacht?</div><ul class="liste check"><li>Lichtphase in die Nacht verlegen</li><li>Lüfter nachts drosseln</li><li>Heizmatte unter die Töpfe</li></ul>`],
    schluss("Klima prüfen", "Klima-Rechner", "Ob du heizen oder kühlen musst, und wie stark, für Tag und Nacht.", "Wie groß ist dein Unterschied? 👇"),
  ]],
  "48-spinnmilben": ["wissen", [
    [{ art: "t" }, `<div class="dach">Schädlinge</div><div class="big">0,5 mm</div><h1>Spinnmilben erkennen</h1><p>Winzig, aber sie vermehren sich rasend schnell.</p>`],
    [{}, `<div class="dach">Die Anzeichen</div><ul class="liste check"><li>Viele <b>helle Pünktchen</b> auf der Blattoberseite</li><li>Winzige Punkte auf der <b>Unterseite</b></li><li>Feine Gespinste zwischen Blättern und Spitzen</li><li>Blätter werden fahl und trocken</li></ul>`],
    [{}, punkt("!", "Warum gerade jetzt?", "Spinnmilben lieben trockene, warme Luft. Im Winter ist die Heizungsluft oft sehr trocken.", "Einmal pro Woche mit Lupe die Unterseiten prüfen, besonders unten und innen.")],
    [{}, `<div class="dach">Was hilft</div><ul class="liste zahl"><li>Stark befallene Blätter entfernen</li><li>Pflanze abbrausen (nur im Wachstum)</li><li>Raubmilben als Nützlinge einsetzen</li><li>Luftfeuchte im Wachstum etwas erhöhen</li></ul>`],
    schluss("Sicher sein", "Mangel-Diagnose", "Eigene Seite zu Spinnmilben: erkennen, Ursachen, Lösung.", "Hattest du schon mal Spinnmilben? 👇"),
  ]],
  "49-trauermuecken": ["giessen", [
    [{ art: "t" }, `<div class="dach">Schädlinge</div><div class="big">🪰</div><h1>Trauermücken loswerden</h1><p>Die kleinen schwarzen Fliegen über der Erde.</p>`],
    [{}, `<div class="dach">Das Problem</div><h2>Nicht die Mücken, die Larven</h2><p>Die Larven leben in der oberen, feuchten Erdschicht und fressen an feinen Wurzeln. Bei Sämlingen kann das richtig schaden.</p>`],
    [{}, `<div class="dach">So wirst du sie los</div><ul class="liste zahl"><li>Obere Erdschicht <b>abtrocknen</b> lassen, weniger oft gießen</li><li>Gelbtafeln fangen die Mücken</li><li>Nematoden ins Gießwasser gegen die Larven</li><li>Erde mit Sand abdecken: keine Eiablage mehr</li></ul>`],
    [{}, punkt("✓", "Vorbeugen", "Trauermücken zeigen dir fast immer: Es ist zu nass. Stofftöpfe und Perlite in der Erde helfen.", "Gelbtafel schon vorbeugend reinhängen, dann merkst du den Befall früh.")],
    schluss("Mehr Infos", "Mangel-Diagnose", "Eigene Seite zu Trauermücken, mit passenden Hilfsmitteln.", "Hattest du schon mal Trauermücken? 👇"),
  ]],
  "50-aktivkohlefilter": ["klima", [
    [{ art: "t" }, `<div class="dach">Geruch</div><div class="big">0 %</div><h1>Der Aktivkohlefilter</h1><p>So riecht draußen wirklich nichts.</p>`],
    [{}, `<div class="dach">Richtig aufbauen</div><ul class="liste check"><li>Filter <b>vor</b> den Lüfter: Der Lüfter saugt durch den Filter</li><li>Filter mindestens so stark wie der Lüfter (m³/h)</li><li>Das Zelt soll leicht eingezogen sein: Unterdruck</li></ul>`],
    [{}, punkt("!", "Unterdruck", "Saugt die Abluft mehr raus, als reinkommt, geht keine Luft ungefiltert durch Ritzen. Die Zeltwände ziehen sich leicht nach innen.", "Zuluft-Öffnungen nur so groß wie nötig.")],
    [{}, `<div class="dach">Wann wechseln?</div><ul class="liste check"><li>Wenn es trotz Unterdruck draußen riecht</li><li>Meist nach 1–2 Jahren</li><li>Hohe Luftfeuchte (über 70 %) verkürzt die Lebensdauer</li></ul>`],
    schluss("Lüfter berechnen", "Ratgeber Rohrlüfter", "Wie viel m³/h dein Zelt braucht, inklusive Filter und Schlauch.", "Wie alt ist dein Filter? 👇"),
  ]],
  "51-stretch": ["licht", [
    [{ art: "t" }, `<div class="dach">Blüte</div><div class="big">×2</div><h1>Der Stretch nach dem Umstellen</h1><p>Plötzlich stößt die Pflanze an die Lampe?</p>`],
    [{}, `<div class="dach">Was passiert</div><h2>Bis zu doppelte Größe in 3 Wochen</h2><p>Nach dem Umstellen auf 12/12 schießen photoperiodische Pflanzen in die Höhe. Indica-lastige Sorten etwa 50 %, Sativa-lastige oft 100 % und mehr.</p>`],
    [{}, `<div class="dach">Vorher rechnen</div><table><tr><td>Zelthöhe</td><td>180 cm</td></tr><tr><td>− Lampe und Abstand</td><td>−55 cm</td></tr><tr><td>− Topf</td><td>−30 cm</td></tr><tr class="summe"><td>Platz für die Pflanze</td><td>95 cm</td></tr></table><p style="margin-top:26px">Bei doppelter Größe: mit etwa 45 cm umstellen.</p>`],
    [{}, `<div class="dach">Zu spät?</div><ul class="liste check"><li>Spitzen zur Seite binden (LST)</li><li>Stängel vorsichtig knicken (Supercropping)</li><li>Lampe höher, dimmen nur als letzte Lösung</li></ul>`],
    schluss("Für dein Zelt", "Zelt-Rechner", "Was in dein Zelt passt: Pflanzen, Lampe, Abluft.", "Wie stark hat deine Pflanze gestretcht? 👇"),
  ]],
  "52-entlauben": ["wissen", [
    [{ art: "t" }, `<div class="dach">Pflege</div><div class="big">20 %</div><h1>Entlauben: ja oder nein?</h1><p>Mehr Licht und Luft, aber nicht übertreiben.</p>`],
    [{}, `<div class="dach">Was rausdarf</div><ul class="liste check"><li>Große Blätter, die Blütenansätze verdecken</li><li>Blätter, die innen keine Luft durchlassen</li><li>Kleine Triebe im unteren Drittel, die nie Licht sehen</li><li>Gelbe und kranke Blätter</li></ul>`],
    [{}, `<div class="dach">Wann?</div><div class="stufen">
      <div class="stufe" style="--f:#5f9e6e"><div><b>Kurz vor 12/12</b><span>unteres Drittel ausdünnen</span></div><em>1.</em></div>
      <div class="stufe" style="--f:#c9a227"><div><b>Blüte Tag 21</b><span>nach dem Stretch</span></div><em>2.</em></div></div>`],
    [{}, punkt("!", "Nicht übertreiben", "Blätter sind die Solarmodule der Pflanze. Nie mehr als etwa 20–30 % auf einmal.", "Autoflower nur ganz vorsichtig, sie erholen sich langsamer.")],
    schluss("Luft im Blick", "VPD-Rechner", "Ob Temperatur und Luftfeuchte zu deiner Phase passen.", "Entlaubst du oder lässt du alles dran? 👇"),
  ]],
  "53-ec-wert": ["duenger", [
    [{ art: "t" }, `<div class="dach">Düngen</div><div class="big">EC</div><h1>Der EC-Wert einfach erklärt</h1><p>Wie viel Dünger steckt im Wasser?</p>`],
    [{}, `<div class="dach">Was misst EC?</div><h2>Die Leitfähigkeit</h2><p>Gelöste Salze leiten Strom. Je mehr Dünger, desto höher der EC-Wert in mS/cm. Leitungswasser hat meist schon 0,3–0,8.</p>`],
    [{}, `<div class="dach">Grobe Richtwerte (gesamt)</div><div class="stufen">
      <div class="stufe" style="--f:#9fc7a8"><div><b>Sämling</b><span>sehr schwach</span></div><em>0,4–0,8</em></div>
      <div class="stufe" style="--f:#5f9e6e"><div><b>Wachstum</b><span>je nach Medium</span></div><em>0,8–1,6</em></div>
      <div class="stufe" style="--f:#b4542d"><div><b>Blüte</b><span>Höhepunkt Mitte Blüte</span></div><em>1,2–2,0</em></div></div>`],
    [{}, punkt("!", "Die Pflanze zeigt dir den Weg", "Braune, verbrannte Spitzen: zu hoch. Helle untere Blätter: eher zu niedrig.", "Den Ablauf unten am Topf messen. Ist er viel höher als dein Gießwasser, sammeln sich Salze.")],
    schluss("Genau mischen", "EC-Rechner", "Ziel-EC mit deinem Wasser erreichen, auch mit Osmose-Mischung.", "Welchen EC fährst du gerade? 👇"),
  ]],
  "54-spuelen": ["duenger", [
    [{ art: "t" }, `<div class="dach">Vor der Ernte</div><div class="big">Spülen?</div><h1>Nötig oder Mythos?</h1><p>Was dran ist und was nicht.</p>`],
    [{}, `<div class="dach">Die Idee</div><h2>Am Ende nur noch Wasser</h2><p>In den letzten 1–2 Wochen gibt man keinen Dünger mehr, damit die Pflanze ihre Reserven aufbraucht.</p>`],
    [{}, `<div class="dach">Was man weiß</div><ul class="liste check"><li>Studien fanden <b>kaum Unterschiede</b> zwischen gespült und nicht gespült</li><li>Viel wichtiger: richtig <b>trocknen und fermentieren</b></li><li>Wer bis zum Ende zu viel düngt, hat aber ein Problem</li></ul>`],
    [{}, `<div class="dach">Unser Tipp</div><ul class="liste zahl"><li>Erde: in den letzten 1–2 Wochen nur Wasser</li><li>Coco und Hydro: letzte 7–10 Tage nur Wasser mit pH</li><li>Die Pflanze darf dabei gelb werden, das ist normal</li></ul>`],
    schluss("Ernte planen", "Erntezeit-Rechner", "Wann du mit dem Spülen anfangen solltest, passend zu deiner Sorte.", "Spülst du vor der Ernte? 👇"),
  ]],
  "55-zwitter": ["wissen", [
    [{ art: "t" }, `<div class="dach">Blüte</div><div class="big">⚠</div><h1>Zwitter erkennen</h1><p>Wenn deine Pflanze plötzlich Pollen bildet.</p>`],
    [{}, `<div class="dach">Darauf achten</div><ul class="liste check"><li>Kleine Kugeln an den Blattknoten: <b>Pollensäcke</b></li><li>Gelbe „Bananen“ zwischen den Blüten</li><li>Meist ab Woche 3–6 der Blüte</li></ul>`],
    [{}, `<div class="dach">Die häufigsten Auslöser</div><ul class="liste zahl"><li>Licht in der Dunkelphase (Lichtlecks)</li><li>Hitze über 30 °C</li><li>Starker Stress, zum Beispiel spätes Schneiden</li><li>Genetik</li></ul>`],
    [{}, punkt("✓", "Was tun?", "Einzelne Bananen vorsichtig mit der Pinzette entfernen und Pflanze danach mit Wasser besprühen. Bei vielen Pollensäcken die Pflanze aus dem Zelt nehmen.", "Ursache suchen, vor allem Lichtlecks prüfen.")],
    schluss("Woche für Woche", "Grow-Tagebuch", "Notizen und Fotos pro Woche. So siehst du, ab wann etwas anders war.", "Hattest du schon mal einen Zwitter? 👇"),
  ]],
  "56-leitungswasser": ["giessen", [
    [{ art: "t" }, `<div class="dach">Gießen</div><div class="big">H₂O</div><h1>Ist Leitungswasser okay?</h1><p>Meist ja, wenn du drei Dinge prüfst.</p>`],
    [{}, punkt("1", "Härte", "Steht auf der Seite deines Wasserversorgers. Hartes Wasser bringt viel Calcium mit, sehr weiches fast nichts.", "Weiches Wasser: CalMag oft nötig. Hartes Wasser: meist nicht.")],
    [{}, punkt("2", "pH-Wert", "Leitungswasser liegt oft bei pH 7,5–8. Nach dem Düngen immer messen und senken.", "Erde 6,0–7,0, Coco und Hydro 5,5–6,5.")],
    [{}, punkt("3", "Temperatur", "Eiskaltes Wasser schockt die Wurzeln. Am besten über Nacht stehen lassen.", "Ziel: Zimmertemperatur, etwa 18–22 °C.")],
    schluss("Mit Osmose mischen?", "EC-Rechner", "Wie viel Leitungs- und Osmosewasser du mischen musst, um deinen Ziel-EC zu erreichen.", "Gießt du mit Leitungswasser? 👇"),
  ]],
  "57-wurzeln": ["giessen", [
    [{ art: "t" }, `<div class="dach">Unter der Erde</div><div class="big">Weiß</div><h1>Gesunde Wurzeln erkennen</h1><p>Was unten passiert, siehst du oben.</p>`],
    [{}, `<div class="dach">Gesund oder krank?</div><div class="stufen">
      <div class="stufe" style="--f:#5f9e6e"><div><b>Gesund</b><span>weiß bis cremig, fest, viele feine Haare</span></div><em>✓</em></div>
      <div class="stufe" style="--f:#d9776a"><div><b>Wurzelfäule</b><span>braun, schleimig, riecht muffig</span></div><em>✗</em></div></div>`],
    [{}, `<div class="dach">Die Ursachen</div><ul class="liste zahl"><li>Staunässe, Topf ohne Abfluss</li><li>Zu wenig Sauerstoff an den Wurzeln</li><li>In Hydro: Wasser wärmer als 22 °C</li></ul>`],
    [{}, punkt("✓", "Vorbeugen", "Stofftöpfe, Perlite in der Erde, nach dem Gießen gut abtropfen lassen. In Hydro: Luftsprudler und kühles Wasser.", "Beim Umtopfen kurz auf den Wurzelballen schauen. Das sagt viel.")],
    schluss("Für Hydro", "DWC-Rechner", "Nährlösung, Tankgröße und Wechsel-Rhythmus für dein DWC-System.", "Wann hast du zuletzt Wurzeln gesehen? 👇"),
  ]],
  "58-ertrag": ["licht", [
    [{ art: "t" }, `<div class="dach">Erwartung</div><div class="big">g/W</div><h1>Was ist realistisch?</h1><p>Die ehrlichen Zahlen für dein Zelt.</p>`],
    [{}, `<div class="dach">Gramm pro Watt LED</div><div class="stufen">
      <div class="stufe" style="--f:#9fc7a8"><div><b>Erster Grow</b><span>viel lernen</span></div><em>0,3–0,6</em></div>
      <div class="stufe" style="--f:#5f9e6e"><div><b>Mit Erfahrung</b><span>Klima und Training im Griff</span></div><em>0,6–1,0</em></div>
      <div class="stufe" style="--f:#c9a227"><div><b>Profis</b><span>alles optimiert</span></div><em>über 1,0</em></div></div>`],
    [{}, `<div class="dach">Worauf es ankommt</div><ul class="liste check"><li>Licht: genug PPFD an <b>allen</b> Stellen</li><li>Klima: VPD passend zur Phase</li><li>Gleichmäßiges Dach (LST, Topping)</li><li>Genetik und Blütezeit</li></ul>`],
    [{}, punkt("§", "Gesetz beachten", "Zu Hause darfst du höchstens 50 g getrocknet aufbewahren. Plane deinen Grow so, dass du nicht darüber kommst.", "Mehr ist nicht besser: lieber eine gute Ernte als eine zu große.")],
    schluss("Für dein Setup", "Ertrags-Rechner", "Was bei deiner Lampe, Zeltgröße und Erfahrung realistisch ist.", "Was war dein erster Ertrag? 👇"),
  ]],
  "59-vorziehen-outdoor": ["klima", [
    [{ art: "t" }, `<div class="dach">Outdoor 2027</div><div class="big">April</div><h1>Vorziehen für draußen</h1><p>Was jetzt schon geplant werden muss.</p>`],
    [{}, `<div class="dach">Der Zeitplan</div><div class="stufen">
      <div class="stufe" style="--f:#9fc7a8"><div><b>Mitte April</b><span>drinnen keimen, helles Fenster oder kleine Lampe</span></div><em>1.</em></div>
      <div class="stufe" style="--f:#5f9e6e"><div><b>Anfang Mai</b><span>abhärten: stundenweise raus</span></div><em>2.</em></div>
      <div class="stufe" style="--f:#c9a227"><div><b>Nach den Eisheiligen</b><span>endgültig raus</span></div><em>3.</em></div></div>`],
    [{}, punkt("!", "Warum abhärten?", "Drinnen gab es kein UV und keinen Wind. Direkt in die volle Sonne gestellt, bekommen die Blätter Sonnenbrand.", "Erst Schatten, dann Morgensonne, dann ganzer Tag. Etwa eine Woche.")],
    [{}, `<div class="dach">Der richtige Platz</div><ul class="liste check"><li>Mindestens 6–8 Stunden direkte Sonne</li><li>Windgeschützt, aber luftig</li><li>Vor Regen geschützt, vor allem in der Blüte</li><li>Nicht für Kinder und Dritte zugänglich</li></ul>`],
    schluss("Deine Region", "Outdoor-Kalender", "Zeitplan für deine Region in Deutschland, mit Frost-Check und Live-Wetterwarnungen.", "Growst du dieses Jahr draußen? 👇"),
  ]],
  "60-komplettset": ["wissen", [
    [{ art: "t" }, `<div class="dach">Growzelt Komplettset</div><div class="big">3</div><h1>Teile, die in fast jedem Set fehlen</h1><p>Ohne sie growst du blind.</p>`],
    [{}, punkt("1", "pH-Messgerät", "Stimmt der pH-Wert nicht, kann die Pflanze die Nährstoffe nicht aufnehmen, auch wenn genug Dünger im Wasser ist. Viele „Mängel“ sind in Wahrheit ein falscher pH.", "Nach dem Düngen messen, nicht vorher. Dazu pH-Minus bereitstellen.")],
    [{}, punkt("2", "Thermo-Hygrometer", "Temperatur und Luftfeuchte entscheiden über Wachstum und Schimmel. Ohne Messgerät merkst du Probleme erst, wenn es zu spät ist.", "Eins mit Min/Max-Speicher nehmen: Nachts wird es oft feuchter als gedacht.")],
    [{}, punkt("3", "Zeitschaltuhr", "Die Pflanze braucht feste Lichtzeiten, im Wachstum meist 18/6, in der Blüte 12/12. Von Hand ein- und ausschalten klappt auf Dauer nicht.", "Eine mechanische Uhr reicht völlig, wenn sie die Wattzahl der Lampe schafft.")],
    [{}, `<div class="dach">Und prüfen</div><ul class="liste check"><li>Echte Wattzahl der LED, keine „Vergleichsleistung“</li><li>Aktivkohlefilter dabei und passend zum Lüfter</li><li>Lüfter mit Drehzahlregler</li></ul>`],
    schluss("Passend zu deinem Zelt", "Setup-Planer", "Die komplette Einkaufsliste mit passender Lampe, Abluft und Kosten für deine Zeltgröße.", "Was hat in deinem Set gefehlt? 👇"),
  ]],
  "62-feedback": ["wissen", [
    [{ art: "t" }, `<div class="dach">Eure Meinung zählt</div><div class="big">?</div><h1>Was fehlt euch?</h1><p>Wir bauen den Grow-Rechner mit euch weiter.</p>`],
    [{}, `<div class="dach">Das gibt es schon</div><ul class="liste check"><li><b>30+ Rechner</b>: Dünger, Klima, Licht, Strom, Ernte</li><li><b>Grow-Guide</b>: jeden Tag, was ansteht</li><li><b>Grow-Tagebuch</b> mit Fotos und Zeitraffer</li><li><b>Licht messen</b> mit der Handykamera</li><li><b>KI fragen</b> und Pflanzen-Diagnose</li></ul>`],
    [{}, `<div class="dach">Sagt es uns</div><ul class="liste zahl"><li>Welcher <b>Rechner</b> fehlt dir?</li><li>Welcher <b>Dünger</b> fehlt im Dünger-Rechner?</li><li>Was <b>nervt</b> dich auf der Seite?</li><li>Über welches <b>Thema</b> willst du mehr wissen?</li></ul>`],
    [{}, punkt("💬", "Wir lesen alles", "Schreib deine Idee in die Kommentare oder per DM. Die besten Wünsche bauen wir in den nächsten Wochen ein.", "Gerade erst passiert: Vorgedüngte Erde wie The Dope Mix ist jetzt im Dünger-Rechner.")],
    schluss("Dein Wunsch", "Wir bauen es", "Kein Wunsch ist zu klein. Auch Fehler und Kritik helfen uns weiter.", "Was fehlt dir? Schreib es hier 👇"),
  ]],
  "63-zeltwaechter-anleitung": ["wissen", [
    [{ art: "t" }, `<div class="dach">Anleitung</div><div class="big">📱</div><h1>Altes Handy als Zeltwächter</h1><p>Lichtlecks, Klima und Fernblick. In 5 Schritten eingerichtet.</p>`],
    [{}, `<div class="dach">Das brauchst du</div><ul class="liste check"><li><b>Altes Handy</b> mit Chrome (Android) oder Safari (iPhone)</li><li><b>Ladekabel</b> und eine Steckdose am Zelt</li><li>Handyhalterung oder <b>Kabelbinder</b></li><li><b>WLAN</b> im Raum</li><li>Optional: <b>Xiaomi-Thermometer</b> LYWSD03MMC, etwa 5 €</li></ul>`],
    [{}, `<div class="dach">Schritt 1 · Aufbau</div><div style="width:690px;margin:0 auto">${zeltSkizze({ schritte: 4, welle: 0.3, schwarz: true, schrift: 1.35 })}</div>`],
    [{}, `<div class="dach">Schritt 2 und 3</div><h2>Seite öffnen und einstellen</h2><ul class="liste zahl"><li><b>grow-rechner.com/zeltwaechter.html</b> auf dem alten Handy öffnen</li><li>Lichtplan eintragen: Licht an um, Lichtstunden</li><li>Häkchen bei Lichtleck, Lüfter und hängenden Blättern</li><li>Thermometer: <b>„Sensor verbinden“</b> tippen und LYWSD03MMC wählen</li></ul>`],
    [{}, punkt("🌍", "Schritt 4: Fernblick", "Häkchen bei Fernblick setzen und den QR-Code mit deinem eigenen Handy scannen. Seite auf den Startbildschirm legen. Auf Wunsch kommt jede Stunde ein Foto mit.", "Mit „Frag dein Zelt“ wertet die KI 24 Stunden Werte und das Foto aus.")],
    [{}, punkt("▶️", "Schritt 5: Start", "Start tippen. Der Bildschirm wird schwarz, damit das Display kein Licht ins Zelt gibt. Helligkeit ganz runter, Handy am Kabel lassen.", "Alarme aufs eigene Handy: kostenlose App ntfy installieren und das Thema im Zeltwächter eintragen.")],
    [{}, `<div class="dach">Das meldet er dir</div><ul class="liste check"><li>Licht in der <b>Dunkelphase</b></li><li>Zeitschaltuhr spinnt</li><li>Lüfter leiser oder <b>Strom weg</b></li><li>Luftfeuchte oder Temperatur zu hoch (mit Thermometer)</li><li><b>Hängende Blätter</b></li><li>Jeden Morgen der <b>Nachtbericht</b></li></ul>`],
    schluss("Kostenlos, ohne App", "Zeltwächter", "Altes Handy rein, Seite öffnen, fertig. Speichern 📌 für deinen nächsten Grow.", "Liegt bei dir auch ein altes Handy rum? 👇"),
  ]],
  "61-trocknen-echte-daten": ["ernte", [
    [{ art: "t" }, `<div class="dach">Echte Daten aus meinem Zelt</div><div class="big">15 °C</div><h1>So lief mein Trocknen wirklich</h1><p>Die Messwerte von meinem Controller, Tag für Tag.</p>`],
    [{}, `<div class="dach">Temperatur im Zelt (°C)</div>${trockenKurve(2, 5, 25, [15, 20], "°C", "#b4542d")}<p style="margin-top:18px">Bis zur Ernte etwa 20 °C, danach zum Trocknen runtergeregelt auf meist <b>15–16 °C</b>. Blau markiert: Am 5. und 6.12. war die <b>Heizung ausgefallen</b>, nur 7–10 °C.</p>`],
    [{}, `<div class="dach">Luftfeuchte im Zelt (%)</div>${trockenKurve(3, 40, 80, [55, 62], "%", "#3b7dd8")}<p style="margin-top:18px">Beim Trocknen meist <b>52–60 %</b>. Am 7. und 8.12. ging es kurz runter auf 45–51 %.</p>`],
    [{}, `<div class="dach">Was ich daraus lerne</div><ul class="liste check"><li>Die meisten Tage lagen <b>im Zielbereich</b>: kühl und langsam.</li><li>Heizung ausgefallen: 7–10 °C bremsen das Trocknen. Ohne Aufzeichnung hätte ich das nie gemerkt.</li><li>Unter 55 % trocknet es zu schnell: dann Abluft runter.</li><li>Fertig, wenn die Stiele knacken statt sich zu biegen.</li></ul>`],
    [{}, punkt("📥", "Neu im Grow-Tagebuch", "Deine Controller-Daten als CSV-Datei hochladen, zum Beispiel vom VIVOSUN GrowHub. Daraus werden Tageswerte mit Minimum und Maximum und eine Kurve über den ganzen Grow.", "Die Datei bleibt auf deinem Handy, es gibt kein Konto und keinen Server.")],
    schluss("Probier's aus", "Grow-Tagebuch", "Messdaten importieren, Kurven ansehen, mit dem letzten Grow vergleichen. Kostenlos.", "Wie trocknest du: Zelt, Schrank oder Keller? 👇"),
  ]],
});
