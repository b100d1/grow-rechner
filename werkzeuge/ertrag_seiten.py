#!/usr/bin/env python3
# Erzeugt ertrags-rechner.html (DE) und en/yield-calculator.html (EN).
# Aufruf aus dem Projektordner: python3 werkzeuge/ertrag_seiten.py
import json, pathlib

LOGO = '<svg class="marke-zeichen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>'
ICON = {
  "licht": '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2v.5h5V16c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  "setup": '<circle cx="9.5" cy="19.5" r="1.5"/><circle cx="17.5" cy="19.5" r="1.5"/><path d="M2.5 3.5h2.8l2.4 11.5h11.5l2.3-8H6.3"/>',
  "kosten": '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
}
def kachel(href, icon, titel, text):
    return f'<a class="kachel" href="{href}"><div class="symbol"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[icon]}</svg></div><h3>{titel}</h3><p>{text}</p></a>'

ZELTE = [("60x60", "60 × 60"), ("80x80", "80 × 80"), ("100x100", "100 × 100"), ("120x120", "120 × 120"), ("150x150", "150 × 150"), ("120x60", "120 × 60"), ("150x80", "150 × 80"), ("240x120", "240 × 120")]

S = {
 "de": dict(
  datei="ertrags-rechner.html", pre="", lang="de", locale="de_DE",
  url="https://grow-rechner.com/ertrags-rechner.html", bild="https://grow-rechner.com/vorschau/ertrags-rechner.jpg?v=4",
  titel="Ertrags-Rechner: Wie viel Ertrag bringt mein Growzelt? | Grow-Rechner",
  desc="Kostenloser Ertrags-Rechner: Schätze den Ertrag deines Growzelts in Gramm aus Zeltgröße, LED-Watt, Medium und Erfahrung. Mit Gramm pro Watt, pro m² und Tipps für mehr Ertrag.",
  nav='<a href="setup-planer.html">Setup-Planer</a><a href="mein-grow.html">Mein Grow</a><a href="diagnose.html">Diagnose</a><a href="ratgeber.html">Ratgeber</a><a class="sprache-link" href="en/yield-calculator.html" hreflang="en" lang="en">English</a>',
  navlabel="Hauptmenü", marke="Grow-Rechner",
  h1="Ertrags-Rechner", sub="Wie viel bringt dein Zelt? Größe, Lampe und Setup eintragen und den Ertrag pro Grow schätzen.",
  k_setup="Dein Setup", l_zeltwahl="Zeltgröße", o_zelt="Schnellwahl …", l_breite='Breite <small>(cm)</small>', l_tiefe='Tiefe <small>(cm)</small>',
  l_watt='LED-Leistung <small>(echte Watt)</small>', l_typ="Sorte", o_photo="Photoperiodisch", o_auto="Autoflower",
  l_medium="Medium", o_erde="Erde", o_coco="Coco", o_hydro="Hydro / DWC",
  l_erf="Erfahrung", o_anf="Erster Grow", o_fort="Ein paar Grows", o_profi="Erfahren",
  l_pfl="Anzahl Pflanzen", l_training="Ich trainiere die Pflanzen (LST, Netz, Topping)",
  e_titel="Geschätzter Ertrag",
  kz_m2="pro m²", kz_w="pro Watt", kz_pfl="pro Pflanze", kz_dichte="Licht pro m²",
  tipps_h="So holst du mehr raus",
  recht='<p class="ideal" id="recht" hidden>Zur Info: Nach dem KCanG darfst du zu Hause bis zu <strong>50 g getrocknet</strong> aufbewahren und <strong>3 Pflanzen pro erwachsener Person</strong> anbauen.</p>',
  hinweis="Eine Schätzung, keine Garantie: Genetik, Klima und Pflege machen viel aus. Rechne lieber mit dem unteren Wert.",
  erkl="""
      <h2>Wie der Rechner schätzt</h2>
      <p>Grundlage ist der bekannte Richtwert <strong>Gramm pro Watt</strong>: Im ersten Grow sind 0,4–0,7 g pro Watt echter LED-Leistung typisch, mit etwas Erfahrung 0,7–1,0 g und bei sehr gutem Setup über 1 g. Dazu kommen das Medium (Coco und Hydro bringen meist etwas mehr als Erde), der Sorten-Typ (Autoflower sind kleiner) und wie gut die Pflanzen die Fläche füllen.</p>
      <h2>Warum mehr Watt nicht unendlich hilft</h2>
      <p>Bis etwa <strong>600–700 W echte LED-Leistung pro m²</strong> steigt der Ertrag mit dem Licht. Darüber können die Pflanzen das zusätzliche Licht ohne extra CO₂ kaum noch nutzen. Der Rechner berücksichtigt das.</p>
      <h2>Wichtig: echte Watt</h2>
      <p>Trag die <strong>echte Leistungsaufnahme</strong> deiner Lampe ein, nicht die Werbe-Watt. Eine „1000-W-LED“ zieht oft nur 100–150 W. Die echte Zahl steht im Datenblatt oder du misst sie mit einem Steckdosen-Messgerät.</p>""",
  faq=[
   ("Wie viel Ertrag bringt ein 80×80-Zelt?", "Mit einer guten LED um 200–250 W echter Leistung sind im ersten Grow etwa 70–150 g getrocknet realistisch, mit Erfahrung auch mehr. Der Rechner schätzt es für dein Setup genau."),
   ("Wie viel Gramm pro Watt sind realistisch?", "Für Anfänger etwa 0,4–0,7 g pro Watt echter LED-Leistung, mit Erfahrung 0,7–1,0 g. Werte über 1,2 g pro Watt schaffen nur sehr erfahrene Grower mit optimalem Klima."),
   ("Bringen Autoflower weniger Ertrag?", "Meist ja, etwa 30 % weniger pro Fläche, weil die Pflanzen kleiner bleiben. Dafür sind sie schneller fertig."),
   ("Was bringt am meisten mehr Ertrag?", "Meist genug Licht, eine voll ausgenutzte Fläche (Training) und ein stabiles Klima mit passendem VPD. Im ersten Grow kosten Gießfehler oft den meisten Ertrag."),
  ],
  faq_h="Häufige Fragen", passende_h="Passende Rechner",
  passende=[("licht-rechner.html","licht","Licht-Rechner","PPFD und DLI: Reicht deine Lampe fürs Zelt?"),
            ("setup-planer.html","setup","Setup-Planer","Komplette Einkaufsliste für deine Zeltgröße."),
            ("kosten-rechner.html","kosten","Grow-Kosten-Rechner","Was kostet ein Grow, auch pro Gramm?")],
  footer='''<a href="./">← Alle Rechner</a><br><br>
    Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>
    Alle Angaben ohne Gewähr.
    <br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">Instagram</a>''',
  empf=True,
 ),
 "en": dict(
  datei="en/yield-calculator.html", pre="../", lang="en", locale="en_US",
  url="https://grow-rechner.com/en/yield-calculator.html", bild="https://grow-rechner.com/vorschau/en-yield-calculator.jpg?v=4",
  titel="Yield Calculator: How Much Will My Grow Tent Yield? | Grow Calculator",
  desc="Free grow yield calculator: estimate your grow tent's dry yield in grams from tent size, real LED watts, medium and experience. With grams per watt, per m² and tips for a bigger harvest.",
  nav='<a href="setup-planner.html">Setup Planner</a><a href="my-grow.html">My Grow</a><a href="diagnosis.html">Diagnosis</a><a class="sprache-link" href="../ertrags-rechner.html" hreflang="de" lang="de">Deutsch</a>',
  navlabel="Main", marke="Grow Calculator",
  h1="Yield Calculator", sub="How much will your tent yield? Enter its size, your light and setup to estimate the harvest.",
  k_setup="Your setup", l_zeltwahl="Tent size", o_zelt="Quick pick …", l_breite='Width <small>(cm)</small>', l_tiefe='Depth <small>(cm)</small>',
  l_watt='LED power <small>(real watts)</small>', l_typ="Strain type", o_photo="Photoperiod", o_auto="Autoflower",
  l_medium="Medium", o_erde="Soil", o_coco="Coco", o_hydro="Hydro / DWC",
  l_erf="Experience", o_anf="First grow", o_fort="A few grows", o_profi="Experienced",
  l_pfl="Number of plants", l_training="I train my plants (LST, net, topping)",
  e_titel="Estimated yield",
  kz_m2="per m²", kz_w="per watt", kz_pfl="per plant", kz_dichte="light per m²",
  tipps_h="How to get more out of it",
  recht="",
  hinweis="An estimate, not a promise: genetics, climate and care make a big difference. Plan with the lower number. Check the laws where you live.",
  erkl="""
      <h2>How the estimate works</h2>
      <p>It starts with the well-known <strong>grams per watt</strong> rule of thumb: 0.4–0.7 g per watt of real LED power is typical for a first grow, 0.7–1.0 g with some experience, and more than 1 g with a dialed-in setup. On top of that come the medium (coco and hydro usually yield a bit more than soil), strain type (autoflowers stay smaller) and how well your plants fill the space.</p>
      <h2>Why more watts don't help forever</h2>
      <p>Up to roughly <strong>600–700 W of real LED power per m²</strong>, yield rises with light. Beyond that, plants can barely use the extra light without added CO₂. The calculator takes this into account.</p>
      <h2>Important: real watts</h2>
      <p>Enter your lamp's <strong>actual power draw</strong>, not the marketing number. A “1000 W LED” often draws only 100–150 W. The real number is in the spec sheet, or measure it with a plug-in power meter.</p>""",
  faq=[
   ("How much does a 2x2 or 80×80 tent yield?", "With a good LED drawing around 200–250 real watts, about 70–150 g dry is realistic for a first grow, more with experience. The calculator estimates it for your exact setup."),
   ("How many grams per watt are realistic?", "About 0.4–0.7 g per real LED watt for beginners and 0.7–1.0 g with experience. Over 1.2 g per watt is only reached by very experienced growers with ideal conditions."),
   ("Do autoflowers yield less?", "Usually yes, roughly 30 % less per area because the plants stay smaller. In return they finish faster."),
   ("What increases yield the most?", "Usually enough light, a fully used canopy (training) and a stable climate with the right VPD. In a first grow, watering mistakes often cost the most yield."),
  ],
  faq_h="FAQ", passende_h="Related calculators",
  passende=[("light-calculator.html","licht","Light Calculator","PPFD and DLI: is your lamp strong enough?"),
            ("setup-planner.html","setup","Setup Planner","Complete shopping list for your tent size."),
            ("grow-cost-calculator.html","kosten","Grow Cost Calculator","What does a grow cost, also per gram?")],
  footer='''<a href="./">← All calculators</a><br><br>
    For adults only. Only grow where home cultivation is legal where you live. All information without guarantee.
    <br><br><a href="../impressum.html">Imprint</a> (German) · <a href="privacy.html">Privacy policy</a> · <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">Instagram</a>''',
  empf=False,
 ),
}

def seite(s):
    p = s["pre"]
    faq_html = "\n".join(f'      <details><summary>{q}</summary><p>{a}</p></details>' for q, a in s["faq"])
    faq_ld = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in s["faq"]]}, ensure_ascii=False, indent=2)
    de_url, en_url = S["de"]["url"], S["en"]["url"]
    empf = '\n    <section id="empfehlungen" data-seite="ertrag"></section>\n' if s["empf"] else ""
    empf_js = f'\n  <script src="{p}empfehlungen.js?v=11"></script>' if s["empf"] else ""
    zelte = "".join(f'<option value="{v}">{n} cm</option>' for v, n in ZELTE)
    return f'''<!DOCTYPE html>
<!--
  ============================================================
  GROW-RECHNER – Ertrags-Rechner (erzeugt von werkzeuge/ertrag_seiten.py – dort ändern)
  ============================================================
  Rechnung in ertrag.js.
-->
<html lang="{s["lang"]}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{s["titel"]}</title>
  <meta name="description" content="{s["desc"]}">
  <link rel="canonical" href="{s["url"]}">
  <link rel="alternate" hreflang="de" href="{de_url}">
  <link rel="alternate" hreflang="en" href="{en_url}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="{s["locale"]}">
  <meta property="og:site_name" content="{s["marke"]}">
  <meta property="og:title" content="{s["titel"]}">
  <meta property="og:description" content="{s["desc"]}">
  <meta property="og:url" content="{s["url"]}">
  <meta property="og:image" content="{s["bild"]}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="{p}style.css?v=27">
  <link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="{p}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="{p}apple-touch-icon.png">
  <link rel="manifest" href="{p}manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>

<body>
  <nav class="kopfleiste" aria-label="{s["navlabel"]}">
    <a class="marke" href="./">{LOGO}<span>{s["marke"]}</span></a>
    <div class="nav-links sprache">{s["nav"]}</div>
  </nav>
  <header>
    <h1>{s["h1"]}</h1>
    <p>{s["sub"]}</p>
  </header>

  <main>
    <section class="card">
      <h2>{s["k_setup"]}</h2>
      <div class="eingaben">
        <div>
          <label for="zeltwahl">{s["l_zeltwahl"]}</label>
          <select id="zeltwahl"><option value="">{s["o_zelt"]}</option>{zelte}</select>
        </div>
        <div>
          <label for="watt">{s["l_watt"]}</label>
          <input id="watt" type="number" value="240" min="10" max="2000" step="10">
        </div>
        <div>
          <label for="breite">{s["l_breite"]}</label>
          <input id="breite" type="number" value="80" min="30" max="500" step="5">
        </div>
        <div>
          <label for="tiefe">{s["l_tiefe"]}</label>
          <input id="tiefe" type="number" value="80" min="30" max="500" step="5">
        </div>
        <div>
          <label for="typ">{s["l_typ"]}</label>
          <select id="typ"><option value="photo">{s["o_photo"]}</option><option value="auto">{s["o_auto"]}</option></select>
        </div>
        <div>
          <label for="medium">{s["l_medium"]}</label>
          <select id="medium"><option value="erde">{s["o_erde"]}</option><option value="coco">{s["o_coco"]}</option><option value="hydro">{s["o_hydro"]}</option></select>
        </div>
        <div>
          <label for="erfahrung">{s["l_erf"]}</label>
          <select id="erfahrung"><option value="anfaenger">{s["o_anf"]}</option><option value="fortgeschritten">{s["o_fort"]}</option><option value="profi">{s["o_profi"]}</option></select>
        </div>
        <div>
          <label for="pflanzen">{s["l_pfl"]}</label>
          <input id="pflanzen" type="number" value="2" min="1" max="12" step="1">
        </div>
      </div>
      <div class="optionen" style="margin-top:1rem">
        <label><input type="checkbox" id="training"> {s["l_training"]}</label>
      </div>
    </section>

    <section class="card ergebnis">
      <div>{s["e_titel"]}</div>
      <div class="gross-wert" id="ertrag">–</div>
      <div class="ideal" id="ertragInfo"></div>
      <div class="kennzahlen">
        <div class="kennzahl"><b id="proM2">–</b><small>{s["kz_m2"]}</small></div>
        <div class="kennzahl"><b id="proWatt">–</b><small>{s["kz_w"]}</small></div>
        <div class="kennzahl"><b id="proPflanze">–</b><small>{s["kz_pfl"]}</small></div>
        <div class="kennzahl"><b id="dichte">–</b><small>{s["kz_dichte"]}</small></div>
      </div>
      <p class="ideal">{s["hinweis"]}</p>
      {s["recht"]}
    </section>

    <section class="card">
      <h2>{s["tipps_h"]}</h2>
      <ul id="tipps"></ul>
    </section>
{empf}
    <section class="card">{s["erkl"]}
    </section>

    <section class="card faq">
      <h2>{s["faq_h"]}</h2>
{faq_html}
    </section>
    <script type="application/ld+json">
{faq_ld}
    </script>

    <section class="card passende">
      <h2>{s["passende_h"]}</h2>
      <div class="kacheln" style="margin-top:0">
        {"\n        ".join(kachel(*k) for k in s["passende"])}
      </div>
    </section>
  </main>

  <footer>
    {s["footer"]}
  </footer>

  <script src="{p}ertrag.js?v=1"></script>
  <script src="{p}teilen.js"></script>
  <script src="{p}teilen-bild.js?v=1"></script>{empf_js}
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  <script src="{p}menue.js?v=18"></script>
  <script src="{p}ui.js"></script>
</body>
</html>
'''

root = pathlib.Path(__file__).resolve().parent.parent
for s in S.values():
    (root / s["datei"]).write_text(seite(s), encoding="utf-8")
    print("geschrieben:", s["datei"])
