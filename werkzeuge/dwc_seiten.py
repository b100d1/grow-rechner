#!/usr/bin/env python3
# Erzeugt dwc-rechner.html (DE) und en/dwc-calculator.html (EN) aus einer Vorlage.
# Aufruf aus dem Projektordner: python3 werkzeuge/dwc_seiten.py
import json, pathlib

LOGO = '<svg class="marke-zeichen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>'
ICON = {
  "duenger": '<path d="M9 3h6"/><path d="M10 3v6.5L4.6 18.6A1.6 1.6 0 0 0 6 21h12a1.6 1.6 0 0 0 1.4-2.4L14 9.5V3"/><path d="M7.5 15h9"/>',
  "ec": '<rect x="8" y="2.5" width="8" height="19" rx="2"/><path d="M10.5 6.5h3"/><path d="M12 18v-6.5"/><path d="M10.5 13.5h3"/>',
  "diagnose": '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
}
def kachel(href, icon, titel, text):
    return f'<a class="kachel" href="{href}"><div class="symbol"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[icon]}</svg></div><h3>{titel}</h3><p>{text}</p></a>'

S = {
 "de": dict(
  datei="dwc-rechner.html", pre="", lang="de", locale="de_DE", andere="en/dwc-calculator.html",
  url="https://grow-rechner.com/dwc-rechner.html", bild="https://grow-rechner.com/vorschau/dwc-rechner.jpg?v=4",
  titel="DWC-Rechner: Dünger, pH &amp; Nachfüllen für deinen Tank | Grow-Rechner",
  desc="DWC-Rechner: Dünger für deinen Tank, pH-Korrektur, Nachfüllen nach EC und Wassertemperatur-Check. Mit Hydro-Schemata von CANNA, Athena, TriPart und mehr.",
  nav='<a href="setup-planer.html">Setup-Planer</a><a href="mein-grow.html">Mein Grow</a><a href="diagnose.html">Diagnose</a><a href="ratgeber.html">Ratgeber</a><a class="sprache-link" href="en/dwc-calculator.html" hreflang="en" lang="en">English</a>',
  navlabel="Hauptmenü", marke="Grow-Rechner",
  h1="DWC-Rechner", sub="Wassermenge und pH eintragen – der Rechner sagt dir, was alles in deinen Tank muss.",
  k_tank="Dein Tank", l_vorlage="Dünger", l_tank='Wasser im Tank <small>(Liter)</small>', l_modus="Was machst du?",
  o_wechsel="Komplettwechsel", o_nach="Nachfüllen", l_fehlt='Wie viel fehlt? <small>(Liter)</small>',
  l_woche="Woche", l_wasser="Dein Wasser", o_hart="Leitungswasser (hart)", o_weich="Weich / Osmose", l_eigenEc='Ziel-EC laut Hersteller <small>(optional)</small>',
  opt="Optionale Zusatzstoffe anzeigen (Booster, Wurzelstimulatoren …)",
  k_eigene="Deine Dünger", eigene_info="Die Menge pro Liter steht im Hydro-Schema auf der Flasche oder beim Hersteller.", dazu="+ Dünger hinzufügen",
  k_mess="Deine Messwerte", l_ph='pH im Tank <small>(gemessen)</small>', l_ec='EC im Tank <small>(mS/cm, optional)</small>', l_wt='Wassertemperatur <small>(°C, optional)</small>',
  erf_sum="Eigenen pH-Erfahrungswert eintragen (macht die pH-Menge genauer)",
  erf_info="Beim letzten Mal: Wie viel pH-Mittel hast du in wie viel Liter gegeben, und wie hat sich der pH verändert?",
  l_erfMl='pH-Mittel <small>(ml)</small>', l_erfL='in Liter', l_erfVor="pH vorher", l_erfNach="pH nachher",
  e_titel="Das kommt in deinen Tank", e_ph="pH einstellen",
  kz_ec="Ziel-EC diese Woche", kz_pumpe="Luftpumpe mind.", kz_wechsel="nächster Wechsel",
  erkl="""
      <h2>DWC kurz erklärt</h2>
      <p>Bei <strong>Deep Water Culture</strong> hängen die Wurzeln direkt in einer Nährlösung, die ein Sprudelstein rund um die Uhr mit Sauerstoff versorgt. Das Wachstum ist schnell, aber Fehler wirken auch schneller als in Erde: Es gibt keinen Puffer. Darum lohnt sich das genaue Rechnen hier besonders. Braune, schleimige Wurzeln? Hier steht, wie du <a href="ratgeber-wurzelfaeule-dwc.html">Wurzelfäule erkennst und verhinderst</a>.</p>
      <h2>Die richtige Reihenfolge beim Ansetzen</h2>
      <p>1. Wasser in den Tank (am besten schon auf 18–21 °C).<br>2. Dünger <strong>einzeln</strong> einrühren, in der Reihenfolge der Liste. A und B nie unverdünnt zusammenkippen.<br>3. 10–15 Minuten sprudeln lassen.<br>4. EC messen, dann <strong>pH ganz zum Schluss</strong> auf 5,5–6,0 einstellen.</p>
      <h2>Warum der Rechner die pH-Menge nicht exakt weiß</h2>
      <p>Wie viel pH-Plus oder pH-Minus du brauchst, hängt von deinem Leitungswasser (Härte), dem Dünger und der Stärke deines pH-Mittels ab. Darum bekommst du zuerst eine <strong>sichere Startmenge</strong>. Trag danach ein, wie viel du gebraucht hast – ab dann rechnet der Rechner mit deinem echten Wert (mit 20 % Sicherheitsabschlag).</p>
      <h2>Nachfüllen oder wechseln?</h2>
      <p>Zwischen den Wechseln verdunstet und verbraucht die Pflanze Wasser. Der EC zeigt, was zu tun ist: <strong>EC steigt</strong> → die Pflanze trinkt mehr als sie frisst, mit reinem Wasser auffüllen. <strong>EC fällt</strong> → sie ist hungrig, mit voller Stärke auffüllen. Etwa alle 7–10 Tage den Tank komplett wechseln.</p>""",
  faq=[
   ("Welcher pH-Wert ist im DWC richtig?", "Im DWC liegt der Zielbereich bei pH 5,5 bis 6,0, am besten um 5,8. Ein pH von 5,0 ist zu sauer: Dann mit pH-Plus in kleinen Schritten anheben und nach jeweils 15 Minuten neu messen."),
   ("Wie oft muss ich den Tank wechseln?", "Etwa alle 7 bis 10 Tage komplett. Dazwischen nachfüllen: bei steigendem EC mit reinem Wasser, bei fallendem EC mit voller Düngerstärke, sonst mit halber Stärke."),
   ("Wie warm darf das Wasser im DWC sein?", "Ideal sind 18 bis 21 °C. Über etwa 23 °C hält das Wasser deutlich weniger Sauerstoff, und das Risiko für Wurzelfäule steigt stark."),
   ("Welchen Dünger nimmt man für DWC?", "Einen Hydro-Dünger, meist als A+B oder Dreikomponenten-Dünger, z. B. CANNA Hydro oder Aqua, Hesi Hydro, Plagron Hydro A+B oder Terra Aquatica TriPart. Organische Erddünger sind für DWC ungeeignet, weil sie das Wasser kippen lassen."),
  ],
  faq_h="Häufige Fragen", passende_h="Passende Rechner",
  passende=[("duenger-rechner.html","duenger","Dünger-Rechner","Die passende Düngermenge für Erde und Coco."),
            ("ec-rechner.html","ec","EC-Rechner","Leitungs- und Osmosewasser auf den richtigen EC mischen."),
            ("diagnose.html","diagnose","Mangel-Diagnose","Gelbe Blätter, Flecken? Symptom anklicken oder Foto prüfen.")],
  footer='''<a href="./">← Alle Rechner</a><br><br>
    Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>
    Alle Angaben ohne Gewähr.
    <br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">Instagram</a>''',
  empf=True,
 ),
 "en": dict(
  datei="en/dwc-calculator.html", pre="../", lang="en", locale="en_US", andere="dwc-rechner.html",
  url="https://grow-rechner.com/en/dwc-calculator.html", bild="https://grow-rechner.com/vorschau/en-dwc-calculator.jpg?v=4",
  titel="DWC Calculator: Nutrients, pH &amp; Top-Up for Your Reservoir | Grow Calculator",
  desc="DWC calculator: nutrients for your reservoir, pH correction, EC-based top-up and water temperature check. With hydro charts from CANNA, Athena, TriPart and more.",
  nav='<a href="setup-planner.html">Setup Planner</a><a href="my-grow.html">My Grow</a><a href="diagnosis.html">Diagnosis</a><a class="sprache-link" href="../dwc-rechner.html" hreflang="de" lang="de">Deutsch</a>',
  navlabel="Main", marke="Grow Calculator",
  h1="DWC Calculator", sub="Enter your reservoir size and pH – the calculator tells you exactly what goes into your tank.",
  k_tank="Your reservoir", l_vorlage="Nutrients", l_tank='Water in reservoir <small>(liters)</small>', l_modus="What are you doing?",
  o_wechsel="Full change", o_nach="Top-up", l_fehlt='How much is missing? <small>(liters)</small>',
  l_woche="Week", l_wasser="Your water", o_hart="Tap water (hard)", o_weich="Soft / RO", l_eigenEc='Target EC from the chart <small>(optional)</small>',
  opt="Show optional additives (boosters, root stimulators …)",
  k_eigene="Your nutrients", eigene_info="The amount per liter is on the bottle's hydro chart or the manufacturer's website.", dazu="+ Add nutrient",
  k_mess="Your readings", l_ph='Reservoir pH <small>(measured)</small>', l_ec='Reservoir EC <small>(mS/cm, optional)</small>', l_wt='Water temperature <small>(°C, optional)</small>',
  erf_sum="Enter your own pH value (makes the pH dose more precise)",
  erf_info="Last time: how much pH product did you add to how many liters, and how did the pH change?",
  l_erfMl='pH product <small>(ml)</small>', l_erfL='into liters', l_erfVor="pH before", l_erfNach="pH after",
  e_titel="This goes into your reservoir", e_ph="Adjust pH",
  kz_ec="Target EC this week", kz_pumpe="Air pump at least", kz_wechsel="next change",
  erkl="""
      <h2>DWC in a nutshell</h2>
      <p>In <strong>Deep Water Culture</strong> the roots hang directly in a nutrient solution that an air stone keeps oxygenated around the clock. Growth is fast, but mistakes hit faster than in soil: there is no buffer. That's why precise numbers matter here. Brown, slimy roots? Read how to <a href="guide-root-rot-dwc.html">spot and prevent root rot</a>.</p>
      <h2>The right mixing order</h2>
      <p>1. Fill the reservoir (ideally already at 18–21 °C).<br>2. Stir in each nutrient <strong>separately</strong>, in the order listed. Never mix A and B undiluted.<br>3. Let it bubble for 10–15 minutes.<br>4. Measure EC, then adjust <strong>pH last</strong> to 5.5–6.0.</p>
      <h2>Why no calculator knows the exact pH dose</h2>
      <p>How much pH Up or Down you need depends on your tap water hardness, the nutrients and the strength of your pH product. So you first get a <strong>safe starting dose</strong>. Enter how much you actually needed – from then on the calculator uses your real value (with a 20 % safety margin).</p>
      <h2>Top up or change?</h2>
      <p>Between changes, water evaporates and gets used. EC tells you what to do: <strong>EC rising</strong> → the plant drinks more than it eats, top up with plain water. <strong>EC falling</strong> → it's hungry, top up at full strength. Change the reservoir completely every 7–10 days.</p>""",
  faq=[
   ("What pH is right for DWC?", "The target range in DWC is pH 5.5 to 6.0, ideally around 5.8. A pH of 5.0 is too acidic: raise it with pH Up in small steps and re-measure after 15 minutes each time."),
   ("How often should I change the reservoir?", "Completely about every 7 to 10 days. In between, top up: with plain water if EC is rising, at full strength if EC is falling, otherwise at half strength."),
   ("How warm can DWC water be?", "18 to 21 °C is ideal. Above about 23 °C the water holds much less oxygen and the risk of root rot rises sharply."),
   ("Which nutrients are used for DWC?", "A hydro nutrient, usually A+B or a three-part, e.g. CANNA Hydro or Aqua, Hesi Hydro, Plagron Hydro A+B or Terra Aquatica TriPart (GHE Flora). Organic soil nutrients are not suitable for DWC because they make the water go bad."),
  ],
  faq_h="FAQ", passende_h="Related calculators",
  passende=[("nutrient-calculator.html","duenger","Nutrient Calculator","The right nutrient dose for soil and coco."),
            ("ec-calculator.html","ec","EC Calculator","Mix tap and RO water to the right EC."),
            ("diagnosis.html","diagnose","Deficiency Diagnosis","Yellow leaves, spots? Click the symptom or check a photo.")],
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
    de_url, en_url = "https://grow-rechner.com/dwc-rechner.html", "https://grow-rechner.com/en/dwc-calculator.html"
    empf = '\n    <section id="empfehlungen" data-seite="dwc"></section>\n' if s["empf"] else ""
    empf_js = f'\n  <script src="{p}empfehlungen.js?v=11"></script>' if s["empf"] else ""
    return f'''<!DOCTYPE html>
<!--
  ============================================================
  GROW-RECHNER – DWC-Rechner (erzeugt von werkzeuge/dwc_seiten.py – dort ändern)
  ============================================================
  Rechnung in dwc.js, Düngeschemata aus duenger-vorlagen.js.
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
  <link rel="stylesheet" href="{p}style.css?v=35">
  <link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="{p}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="{p}apple-touch-icon.png">
  <link rel="manifest" href="{p}manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
  <style>
    .wt[data-stufe="ok"] b {{ color: var(--ok); }}
    .wt[data-stufe="warm"] b, .wt[data-stufe="kalt"] b {{ color: #b58a1a; }}
    .wt[data-stufe="heiss"] b {{ color: var(--high); }}
    .erfahrung summary {{ cursor: pointer; font-weight: 600; }}
  </style>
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
      <h2>{s["k_tank"]}</h2>
      <div class="eingaben">
        <div>
          <label for="vorlage">{s["l_vorlage"]}</label>
          <select id="vorlage"></select>
        </div>
        <div>
          <label for="tank">{s["l_tank"]}</label>
          <input id="tank" type="number" value="40" min="1" max="200" step="1">
        </div>
        <div>
          <label for="modus">{s["l_modus"]}</label>
          <select id="modus"><option value="wechsel">{s["o_wechsel"]}</option><option value="nachfuellen">{s["o_nach"]}</option></select>
        </div>
        <div class="nur-nachfuellen" hidden>
          <label for="fehlt">{s["l_fehlt"]}</label>
          <input id="fehlt" type="number" value="8" min="0" max="200" step="0.5">
        </div>
        <div class="nur-vorlage">
          <label for="woche" id="wocheLabel">{s["l_woche"]}</label>
          <select id="woche"></select>
        </div>
        <div id="wasserFeld" hidden>
          <label for="wasser">{s["l_wasser"]}</label>
          <select id="wasser"><option value="hart">{s["o_hart"]}</option><option value="weich">{s["o_weich"]}</option></select>
        </div>
        <div class="nur-eigene" hidden>
          <label for="eigenEc">{s["l_eigenEc"]}</label>
          <input id="eigenEc" type="number" value="" min="0" max="3" step="0.1">
        </div>
      </div>
      <div class="optionen nur-vorlage" style="margin-top:1rem">
        <label><input type="checkbox" id="optional"> {s["opt"]}</label>
      </div>
    </section>

    <section class="card nur-eigene" hidden>
      <h2>{s["k_eigene"]}</h2>
      <p class="ideal" style="margin-top:0">{s["eigene_info"]}</p>
      <div id="eigeneListe"></div>
      <p style="margin-bottom:0"><button id="eigeneDazu" type="button">{s["dazu"]}</button></p>
    </section>

    <section class="card">
      <h2>{s["k_mess"]}</h2>
      <div class="eingaben">
        <div>
          <label for="phIst">{s["l_ph"]}</label>
          <input id="phIst" type="number" value="" min="3" max="9" step="0.1" placeholder="z. B. 5,0">
        </div>
        <div>
          <label for="ecIst">{s["l_ec"]}</label>
          <input id="ecIst" type="number" value="" min="0" max="4" step="0.1">
        </div>
        <div>
          <label for="wasserTemp">{s["l_wt"]}</label>
          <input id="wasserTemp" type="number" value="" min="5" max="35" step="0.5">
        </div>
      </div>
      <details class="erfahrung" style="margin-top:1rem">
        <summary>{s["erf_sum"]}</summary>
        <p class="ideal">{s["erf_info"]}</p>
        <div class="eingaben">
          <div><label for="erfMl">{s["l_erfMl"]}</label><input id="erfMl" type="number" value="" min="0" step="0.5"></div>
          <div><label for="erfL">{s["l_erfL"]}</label><input id="erfL" type="number" value="" min="0" step="1"></div>
          <div><label for="erfVor">{s["l_erfVor"]}</label><input id="erfVor" type="number" value="" min="3" max="9" step="0.1"></div>
          <div><label for="erfNach">{s["l_erfNach"]}</label><input id="erfNach" type="number" value="" min="3" max="9" step="0.1"></div>
        </div>
      </details>
    </section>

    <section class="card ergebnis">
      <h2 id="ergebnisTitel">{s["e_titel"]}</h2>
      <div id="ergebnis"></div>
      <p class="tipp" id="hinweis" style="margin-left:0"></p>
      <h2 style="margin-top:1.4rem">{s["e_ph"]}</h2>
      <div class="status" id="status">–</div>
      <p class="tipp" id="phText" style="margin-left:0"></p>
      <div class="kennzahlen">
        <div class="kennzahl"><b id="ecZiel">–</b><small>{s["kz_ec"]}</small></div>
        <div class="kennzahl wt" id="wtBox"><b id="wtWert">–</b><small id="wtText"></small></div>
        <div class="kennzahl"><b id="pumpe">–</b><small>{s["kz_pumpe"]}</small></div>
        <div class="kennzahl"><b id="wechsel">–</b><small>{s["kz_wechsel"]}</small></div>
      </div>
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

  <script src="{p}duenger-vorlagen.js?v=7"></script>
  <script src="{p}dwc.js?v=3"></script>
  <script src="{p}duenger-auswahl.js?v=2"></script>
  <script src="{p}teilen.js"></script>
  <script src="{p}teilen-bild.js?v=1"></script>{empf_js}
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  <script src="{p}menue.js?v=52"></script>
  <script src="{p}ui.js"></script>
</body>
</html>
'''

root = pathlib.Path(__file__).resolve().parent.parent
for s in S.values():
    html = seite(s)
    if s["lang"] == "en": html = html.replace('placeholder="z. B. 5,0"', 'placeholder="e.g. 5.0"')
    (root / s["datei"]).write_text(html, encoding="utf-8")
    print("geschrieben:", s["datei"])
