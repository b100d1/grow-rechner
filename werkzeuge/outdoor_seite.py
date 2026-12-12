#!/usr/bin/env python3
# Outdoor-Kalender: outdoor-kalender.html (Logik in outdoor.js). Aufruf: python3 werkzeuge/outdoor_seite.py
import pathlib, json
ROOT = pathlib.Path(__file__).resolve().parent.parent
LOGO = '<svg class="marke-zeichen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>'
MONATE = [
 ("Januar & Februar", "Planen: Platz mit mindestens 6–8 Stunden direkter Sonne suchen, Sorte nach Blütezeit auswählen (je kürzer, desto sicherer im Norden), Erde, Töpfe und Dünger besorgen. Der Platz muss vor dem Zugriff durch Kinder, Jugendliche und Dritte geschützt sein."),
 ("März", "Erde vorbereiten: Große Töpfe (30–50 Liter) oder ein Beet mit lockerer Erde und Kompost. Für den späteren Start schon einmal Messgeräte prüfen."),
 ("April", "Photoperiodische Pflanzen ab Mitte/Ende April drinnen vorziehen, am hellen Fenster oder unter einer kleinen Lampe. Noch nicht raus: Nachtfröste sind bis Mitte Mai möglich."),
 ("Mai", "Nach den Eisheiligen (um den 15. Mai) raus, im Süden oft schon Anfang Mai. Vorher ein paar Tage abhärten. Autoflower direkt im Endtopf keimen lassen."),
 ("Juni", "Hauptwachstum: regelmäßig gießen, Wachstumsdünger nach Schema, Triebe für mehr Licht herunterbinden (LST). Bei Hitze morgens oder abends gießen."),
 ("Juli", "Die Pflanzen werden groß. Ende Juli stellen photoperiodische Pflanzen auf Blüte um. Erste Autoflower werden geerntet."),
 ("August", "Blüte: auf Blütedünger wechseln, nicht mehr stark beschneiden. Gegen Raupen und Schädlinge regelmäßig kontrollieren."),
 ("September", "Späte Blüte: Die Blüten werden dicht. Bei Regen auf Schimmel achten, untere Blätter auslichten. Erste Ernten bei Sorten mit kurzer Blüte."),
 ("Oktober", "Haupterntezeit. Trichome mit der Lupe prüfen. Kommt lange Regen oder Frost, lieber ein paar Tage früher ernten. Danach trocknen bei 15–20 °C und 55–62 % Luftfeuchte."),
]
FAQ = [
 ("Wann kann ich outdoor aussäen?", "Photoperiodische Pflanzen etwa 3 Wochen vor dem Rausstellen drinnen vorziehen, also ab Mitte/Ende April. Autoflower werden meist ab Mitte Mai direkt im Endtopf gekeimt, wenn keine Fröste mehr drohen."),
 ("Wann darf ich die Pflanzen rausstellen?", "Nach den letzten Frösten, in den meisten Regionen nach den Eisheiligen um den 15. Mai. Im Süden und in Weinbaugebieten oft schon Anfang Mai, in Höhenlagen eher Ende Mai."),
 ("Wann ist outdoor Erntezeit?", "Photoperiodische Pflanzen beginnen Ende Juli bis Anfang August zu blühen. Mit 8–10 Wochen Blüte liegt die Ernte meist Ende September bis Mitte Oktober. Autoflower sind 10–12 Wochen nach der Keimung fertig."),
 ("Sind Autoflower outdoor besser?", "In kurzen, kühlen Sommern und im Norden oft ja: Sie werden schon im Sommer fertig und entgehen dem Herbstregen. Dafür bleiben sie kleiner. In warmen Regionen bringen photoperiodische Pflanzen meist mehr Ertrag."),
 ("Wie viele Pflanzen darf ich outdoor anbauen?", "Nach dem Konsumcannabisgesetz (KCanG) dürfen Erwachsene am Wohnsitz bis zu drei Pflanzen gleichzeitig anbauen, egal ob drinnen oder draußen. Pflanzen und Ernte müssen vor dem Zugriff durch Kinder, Jugendliche und Dritte geschützt werden."),
]
ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}
regionen = [("mitte", "Mitte / Flachland"), ("nord", "Norddeutschland / Küste"), ("sued", "Süden / Weinbaugebiete"), ("hoch", "Mittelgebirge / Alpenvorland")]
html = f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Outdoor-Kalender (erzeugt mit werkzeuge/outdoor_seite.py; Logik in outdoor.js) -->
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Outdoor-Kalender Deutschland: Aussaat, Rausstellen, Ernte | Grow-Rechner</title>
  <meta name="description" content="Outdoor-Grow-Kalender für Deutschland: Wann aussäen, wann rausstellen, wann blüht und wann erntest du? Persönlicher Zeitplan nach Region und Sorte, mit Frost-Check und Kalender-Export.">
  <link rel="canonical" href="https://grow-rechner.com/outdoor-kalender.html">
  <meta property="og:type" content="website"><meta property="og:locale" content="de_DE"><meta property="og:site_name" content="Grow-Rechner">
  <meta property="og:title" content="Outdoor-Kalender: Aussaat, Rausstellen, Ernte">
  <meta property="og:description" content="Dein persönlicher Outdoor-Zeitplan nach Region und Sorte, mit Frost-Check.">
  <meta property="og:url" content="https://grow-rechner.com/outdoor-kalender.html">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/erntezeit-rechner.jpg?v=4">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="style.css?v=27">
  <link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#2f5e3b">
</head>
<body>
  <nav class="kopfleiste" aria-label="Hauptmenü">
    <a class="marke" href="./">{LOGO}<span>Grow-Rechner</span></a>
    <div class="nav-links sprache"><a href="erntezeit-rechner.html">Erntezeit</a><a href="sorten.html">Sorten</a></div>
  </nav>
  <header>
    <h1>Outdoor-Kalender</h1>
    <p>Wann aussäen, wann raus, wann ernten? Dein persönlicher Zeitplan für draußen, abgestimmt auf deine Region und die Blütezeit deiner Sorte, mit Frost-Check.</p>
  </header>
  <main>
    <section class="card">
      <div class="eingaben">
        <div><label for="region">Deine Region</label><select id="region">{"".join(f'<option value="{k}">{n}</option>' for k, n in regionen)}</select></div>
        <div><label for="typ">Pflanze</label><select id="typ"><option value="photo">Photoperiodisch</option><option value="auto">Autoflower</option></select></div>
        <div><label for="sorte">Sorte (optional)</label><input id="sorte" list="sortenListe" type="text" placeholder="z. B. Northern Lights" autocomplete="off"><datalist id="sortenListe"></datalist></div>
        <div><label for="wochen">Blütezeit (Wochen)</label><input id="wochen" type="number" min="6" max="14" step="1" value="9" inputmode="numeric"></div>
      </div>
      <p class="ideal" id="sorteInfo" style="margin:.5rem 0 0"></p>
    </section>

    <section class="card ergebnis ol-ergebnis-links">
      <h2>Dein Zeitplan</h2>
      <p class="ol-bewertung" id="bewertung"></p>
      <div id="balken" class="ol-balken"></div>
      <ol class="ol-zeitplan" id="zeitplan"></ol>
      <p class="ideal" id="regionTipp"></p>
      <p style="margin-bottom:0"><button type="button" class="teilen-knopf" id="ics">📅 In den Kalender übernehmen</button> <span class="teilen-info" id="icsInfo" aria-live="polite"></span></p>
    </section>

    <section class="card" id="wetter">
      <h2>⛈️ Wetter-Check: Sturm, Frost, Hagel</h2>
      <p style="margin-top:0">Live-Warnungen des Deutschen Wetterdienstes und die nächsten 7 Tage, übersetzt in Tipps für deine Pflanzen draußen.</p>
      <div class="wt-suche">
        <input id="wetterOrt" type="text" placeholder="Ort oder PLZ, z. B. 31241" autocomplete="postal-code" aria-label="Ort oder Postleitzahl">
        <button type="button" class="teilen-knopf" id="wetterSuchen">Prüfen</button>
        <button type="button" class="teilen-knopf" id="wetterStandort">📍 Mein Standort</button>
      </div>
      <p class="teilen-info" id="wetterStatus" aria-live="polite"></p>
      <div id="wetterErgebnis" hidden></div>
      <p class="werbehinweis" style="margin-bottom:0">Daten: <a href="https://www.dwd.de/" target="_blank" rel="noopener">Deutscher Wetterdienst</a> über <a href="https://brightsky.dev/" target="_blank" rel="noopener">Bright Sky</a> und <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>. Abgefragt wird erst, wenn du einen Ort eingibst. Ohne Gewähr, im Zweifel gilt <a href="https://www.dwd.de/DE/wetter/warnungen/warnWetter_node.html" target="_blank" rel="noopener">warnwetter.de</a>. <a href="datenschutz.html#wetter">Datenschutz</a></p>
    </section>

    <section class="card nl-hinweis" data-newsletter hidden>
      <p style="margin:0"><b>📬 Lieber jeden Montag erinnert werden?</b> Der Grow-Plan per Mail sagt dir, in welcher Woche du stehst und wie viel Dünger in die Kanne kommt. <a href="newsletter.html">Kostenlos anmelden →</a></p>
    </section>

    <section class="card">
      <h2>Outdoor-Kalender Monat für Monat</h2>
      {"".join(f"<h3>{m}</h3><p>{t}</p>" for m, t in MONATE)}
    </section>

    <section class="card">
      <h2>Gut zu wissen</h2>
      <ul>
        <li>Die Daten sind <b>Richtwerte</b>. Wetter, Lage (Süd-Balkon, Garten, Höhe) und Sorte verschieben alles um ein bis zwei Wochen.</li>
        <li>Photoperiodische Pflanzen blühen, wenn die Nächte länger werden, in Deutschland meist ab Ende Juli. Wann du sie rausstellst, ändert den Blütebeginn kaum, nur ihre Größe.</li>
        <li>Für den Erntezeitpunkt zählen am Ende die Trichome. Der <a href="erntezeit-rechner.html">Erntezeit-Rechner</a> und das <a href="sorten.html">Sorten-Lexikon</a> helfen bei der Planung.</li>
      </ul>
    </section>

    <section class="card faq">
      <h2>Häufige Fragen</h2>{"".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in FAQ)}
    </section>
    <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False)}
    </script>
  </main>
  <footer>
    <a href="./">← Alle Rechner</a> · <a href="erntezeit-rechner.html">Erntezeit-Rechner</a> · <a href="sorten.html">Sorten-Lexikon</a><br><br>
    Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>Alle Angaben ohne Gewähr.
    <br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">Instagram</a>
  </footer>
  <script src="sorten-daten.js?v=1"></script>
  <script src="outdoor.js?v=1"></script>
  <script src="wetter.js?v=1"></script>
  <script src="newsletter.js?v=2"></script>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  <script src="menue.js?v=17"></script>
  <script src="ui.js"></script>
</body>
</html>
'''
(ROOT / "outdoor-kalender.html").write_text(html, encoding="utf-8"); print("geschrieben: outdoor-kalender.html")
