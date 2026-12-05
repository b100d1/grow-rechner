#!/usr/bin/env python3
# Erzeugt klima-rechner.html (DE) und en/heating-cooling-calculator.html (EN).
# Aufruf aus dem Projektordner: python3 werkzeuge/klima_seiten.py
import json, pathlib

LOGO = '<svg class="marke-zeichen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>'
ICON = {
  "zelt": '<circle cx="12" cy="12" r="1.8"/><path d="M12 10.2C11.5 6 12.8 3 15.5 3c2 0 2.8 2 1.6 3.7-1.1 1.6-2.8 2.6-5.1 3.5"/><path d="M13.8 12c4.2-.5 7.2.8 7.2 3.5 0 2-2 2.8-3.7 1.6-1.6-1.1-2.6-2.8-3.5-5.1"/><path d="M12 13.8c.5 4.2-.8 7.2-3.5 7.2-2 0-2.8-2-1.6-3.7 1.1-1.6 2.8-2.6 5.1-3.5"/><path d="M10.2 12C6 12.5 3 11.2 3 8.5c0-2 2-2.8 3.7-1.6 1.6 1.1 2.6 2.8 3.5 5.1"/>',
  "vpd": '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9 14.5a3 3 0 0 0 3 3"/>',
  "strom": '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  "licht": '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2v.5h5V16c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  "setup": '<circle cx="9.5" cy="19.5" r="1.5"/><circle cx="17.5" cy="19.5" r="1.5"/><path d="M2.5 3.5h2.8l2.4 11.5h11.5l2.3-8H6.3"/>',
  "kosten": '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
}
def kachel(href, icon, titel, text):
    return f'<a class="kachel" href="{href}"><div class="symbol"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[icon]}</svg></div><h3>{titel}</h3><p>{text}</p></a>'

ZELTE = [("60x60x160", "60 × 60 × 160"), ("80x80x160", "80 × 80 × 160"), ("100x100x200", "100 × 100 × 200"), ("120x120x200", "120 × 120 × 200"), ("150x150x200", "150 × 150 × 200"), ("120x60x180", "120 × 60 × 180"), ("150x80x200", "150 × 80 × 200"), ("240x120x200", "240 × 120 × 200")]

FOOT_DE = '''<a href="./">← Alle Rechner</a><br><br>
    Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>
    Alle Angaben ohne Gewähr.
    <br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">Instagram</a>'''
FOOT_EN = '''<a href="./">← All calculators</a><br><br>
    For adults only. Only grow where home cultivation is legal where you live. All information without guarantee.
    <br><br><a href="../impressum.html">Imprint</a> (German) · <a href="privacy.html">Privacy policy</a> · <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">Instagram</a>'''

S = {
 "de": dict(
  datei="klima-rechner.html", pre="", lang="de", locale="de_DE",
  url="https://grow-rechner.com/klima-rechner.html", bild="https://grow-rechner.com/vorschau/klima-rechner.jpg",
  titel="Heizung &amp; Kühlung fürs Growzelt: Klima-Rechner | Grow-Rechner",
  desc="Kostenloser Klima-Rechner fürs Growzelt: Wird dein Zelt im Winter zu kalt oder im Sommer zu heiß? Berechnet die Temperatur bei Licht an und aus, die passende Heizung in Watt, die nötige Abluft und die Kühlleistung fürs Klimagerät.",
  nav='<a href="setup-planer.html">Setup-Planer</a><a href="mein-grow.html">Mein Grow</a><a href="diagnose.html">Diagnose</a><a href="ratgeber.html">Ratgeber</a><a class="sprache-link" href="en/heating-cooling-calculator.html" hreflang="en" lang="en">English</a>',
  navlabel="Hauptmenü", marke="Grow-Rechner",
  h1="Heizung- &amp; Kühlung-Rechner", sub="Zu kalt im Winter, zu heiß im Sommer? Der Rechner zeigt, welche Temperatur dein Zelt erreicht und was du brauchst.",
  k_zelt="Dein Zelt", l_zeltwahl="Zeltgröße", o_zelt="Schnellwahl …", l_breite='Breite <small>(cm)</small>', l_tiefe='Tiefe <small>(cm)</small>', l_hoehe='Höhe <small>(cm)</small>',
  k_raum="Raum &amp; Geräte", l_raumwahl="Wo steht das Zelt?", raum=[("10","Garage / Schuppen im Winter (10 °C)"),("14","Keller im Winter (14 °C)"),("18","Kühles Zimmer (18 °C)"),("21","Wohnung (21 °C)"),("27","Wohnung im Sommer (27 °C)"),("32","Dachboden im Sommer (32 °C)")],
  o_raum="Schnellwahl …", l_raumTemp='Raumtemperatur <small>(°C)</small>',
  l_watt='LED-Leistung <small>(echte Watt)</small>', l_geraete='Weitere Geräte im Zelt <small>(Watt)</small>', l_abluft='Abluft <small>(m³/h, echte Leistung)</small>',
  l_phase="Phase", o_keim="Keimling / Steckling", o_wachstum="Wachstum", o_bluete="Blüte",
  e_an="Licht an", e_aus="Licht aus", e_mass="Das brauchst du",
  kz_heiz="Heizung", kz_abluft="Abluft", kz_kuehl="Kühlleistung", kz_diff="Unterschied an/aus",
  hinweis="Eine Abschätzung für ein normales Stoffzelt. Kontrolliere die echten Werte mit einem Thermo-Hygrometer im Zelt.",
  erkl="""
      <h2>Wie der Rechner rechnet</h2>
      <p>Fast die ganze Leistung deiner LED wird im Zelt zu Wärme. Die Abluft trägt diese Wärme raus, ein Teil geht auch durch die dünnen Zeltwände verloren. Aus diesem Gleichgewicht ergibt sich, wie viel wärmer dein Zelt als der Raum wird. Nachts fehlt die Lampe als Heizung, darum wird es dann fast so kalt wie der Raum.</p>
      <h2>Winter: Keller und Garage</h2>
      <p>Das größte Problem im Winter ist meist <strong>die Nacht</strong>. Unter etwa 17 °C wächst die Pflanze langsamer, und große Unterschiede zwischen Tag und Nacht erhöhen die Luftfeuchte und das Schimmelrisiko. Hilfreich sind ein kleiner Heizer mit Thermostat, gedrosselte Abluft bei Licht aus und eine Dämmplatte unter dem Zelt. Alle Tipps dazu im Ratgeber <a href="ratgeber-growzelt-keller-winter.html">Growzelt im Keller</a>.</p>
      <h2>Sommer: Dachboden und warme Wohnung</h2>
      <p>Solange der Raum deutlich kühler ist als dein Ziel, reicht <strong>mehr Abluft</strong>. Ist der Raum selbst schon 26 °C oder wärmer, kann Abluft nicht mehr kühlen: Dann hilft nur dimmen, das Licht in die Nacht legen oder ein Klimagerät.</p>""",
  faq=[
   ("Wie warm sollte es im Growzelt sein?", "Bei Licht an etwa 22–28 °C im Wachstum und 20–26 °C in der Blüte. Bei Licht aus etwa 18–24 °C im Wachstum und 17–22 °C in der Blüte."),
   ("Welche Heizung fürs Growzelt im Keller?", "Meist reicht ein kleiner Zeltheizer oder Heizlüfter mit 50–200 W und Thermostat. Wie viel Watt dein Zelt braucht, rechnet der Rechner aus Raumtemperatur, Zeltgröße und Abluft aus."),
   ("Mein Zelt wird zu heiß, was tun?", "Ist der Raum kühler als das Zelt, hilft mehr Abluft. Ist der Raum selbst zu warm, hilft nur die LED zu dimmen, das Licht nachts laufen zu lassen oder ein Klimagerät."),
   ("Wie viel wärmer wird es im Zelt als im Raum?", "Je nach Lampe und Abluft meist 3–8 °C bei Licht an. Bei Licht aus ist das Zelt fast so kalt wie der Raum."),
  ],
  faq_h="Häufige Fragen", passende_h="Passende Rechner",
  passende=[("zelt-rechner.html","zelt","Abluft-Rechner","Der passende Lüfter und Aktivkohlefilter fürs Zelt."),
            ("vpd-rechner.html","vpd","VPD-Rechner","Passen Temperatur und Luftfeuchte zusammen?"),
            ("stromkosten-rechner.html","strom","Stromkosten-Rechner","Was kosten Lampe, Lüfter und Heizung?")],
  footer=FOOT_DE,
  empf=True,
 ),
 "en": dict(
  datei="en/heating-cooling-calculator.html", pre="../", lang="en", locale="en_US",
  url="https://grow-rechner.com/en/heating-cooling-calculator.html", bild="https://grow-rechner.com/vorschau/en-heating-cooling-calculator.jpg",
  titel="Grow Tent Heating &amp; Cooling Calculator | Grow Calculator",
  desc="Free grow tent heating and cooling calculator: will your tent get too cold in winter or too hot in summer? Estimates the temperature with lights on and off, the heater size in watts, the exhaust you need and the AC cooling power in W and BTU.",
  nav='<a href="setup-planner.html">Setup Planner</a><a href="my-grow.html">My Grow</a><a href="diagnosis.html">Diagnosis</a><a class="sprache-link" href="../klima-rechner.html" hreflang="de" lang="de">Deutsch</a>',
  navlabel="Main", marke="Grow Calculator",
  h1="Heating &amp; Cooling Calculator", sub="Too cold in winter, too hot in summer? See what temperature your tent will reach and what you need.",
  k_zelt="Your tent", l_zeltwahl="Tent size", o_zelt="Quick pick …", l_breite='Width <small>(cm)</small>', l_tiefe='Depth <small>(cm)</small>', l_hoehe='Height <small>(cm)</small>',
  k_raum="Room &amp; equipment", l_raumwahl="Where is the tent?", raum=[("10","Garage / shed in winter (10 °C)"),("14","Basement in winter (14 °C)"),("18","Cool room (18 °C)"),("21","Living space (21 °C)"),("27","Apartment in summer (27 °C)"),("32","Attic in summer (32 °C)")],
  o_raum="Quick pick …", l_raumTemp='Room temperature <small>(°C)</small>',
  l_watt='LED power <small>(real watts)</small>', l_geraete='Other devices in the tent <small>(watts)</small>', l_abluft='Exhaust <small>(m³/h, real airflow)</small>',
  l_phase="Stage", o_keim="Seedling / clone", o_wachstum="Veg", o_bluete="Flower",
  e_an="Lights on", e_aus="Lights off", e_mass="What you need",
  kz_heiz="Heater", kz_abluft="Exhaust", kz_kuehl="Cooling power", kz_diff="Day/night difference",
  hinweis="An estimate for a normal fabric grow tent. Check the real values with a thermo-hygrometer inside the tent.",
  erkl="""
      <h2>How the calculator works</h2>
      <p>Almost all of your LED's power turns into heat inside the tent. The exhaust carries that heat out, and some is lost through the thin tent walls. That balance decides how much warmer your tent gets than the room. At night the lamp is off, so the tent drops to almost room temperature.</p>
      <h2>Winter: basement and garage</h2>
      <p>The biggest problem in winter is usually <strong>the night</strong>. Below about 17 °C plants grow slower, and big day/night swings raise humidity and mould risk. A small heater with a thermostat, a reduced exhaust while lights are off and an insulating board under the tent help.</p>
      <h2>Summer: attic and warm apartment</h2>
      <p>As long as the room is clearly cooler than your target, <strong>more exhaust</strong> is enough. If the room itself is 26 °C or warmer, exhaust can't cool any more: then dim the light, run it at night, or use an AC unit.</p>""",
  faq=[
   ("What temperature should a grow tent be?", "With lights on about 22–28 °C (72–82 °F) in veg and 20–26 °C (68–79 °F) in flower. With lights off about 18–24 °C in veg and 17–22 °C in flower."),
   ("What size heater for a grow tent?", "A small tent heater of 50–200 W with a thermostat is usually enough. The calculator works out the watts your tent needs from room temperature, tent size and exhaust."),
   ("My grow tent is too hot, what can I do?", "If the room is cooler than the tent, more exhaust helps. If the room itself is too warm, dim the LED, run the lights at night, or use an AC unit."),
   ("How many BTU do I need to cool a grow tent?", "Roughly the LED's real watts times 3.4 plus a margin for a warm room. The calculator gives you the exact cooling power in W and BTU/h."),
  ],
  faq_h="FAQ", passende_h="Related calculators",
  passende=[("grow-tent-calculator.html","zelt","Tent &amp; Fan Calculator","The right exhaust fan and carbon filter."),
            ("vpd-calculator.html","vpd","VPD Calculator","Do your temperature and humidity match?"),
            ("electricity-cost-calculator.html","strom","Electricity Cost","What do light, fans and heater cost?")],
  footer=FOOT_EN,
  empf=False,
 ),
}

def seite(s):
    p = s["pre"]
    faq_html = "\n".join(f'      <details><summary>{q}</summary><p>{a}</p></details>' for q, a in s["faq"])
    faq_ld = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in s["faq"]]}, ensure_ascii=False, indent=2)
    de_url, en_url = S["de"]["url"], S["en"]["url"]
    empf = '\n    <section id="empfehlungen" data-seite="klima"></section>\n' if s["empf"] else ""
    empf_js = f'\n  <script src="{p}empfehlungen.js?v=11"></script>' if s["empf"] else ""
    zelte = "".join(f'<option value="{v}">{n} cm</option>' for v, n in ZELTE)
    raum = "".join(f'<option value="{v}">{n}</option>' for v, n in s["raum"])
    return f'''<!DOCTYPE html>
<!--
  ============================================================
  GROW-RECHNER – Heizung & Kühlung (erzeugt von werkzeuge/klima_seiten.py – dort ändern)
  ============================================================
  Rechnung in klima.js.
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
  <link rel="stylesheet" href="{p}style.css?v=12">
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
      <h2>{s["k_zelt"]}</h2>
      <div class="eingaben">
        <div style="grid-column:1 / -1">
          <label for="zeltwahl">{s["l_zeltwahl"]}</label>
          <select id="zeltwahl"><option value="">{s["o_zelt"]}</option>{zelte}</select>
        </div>
        <div><label for="breite">{s["l_breite"]}</label><input id="breite" type="number" value="80" min="30" max="500" step="5"></div>
        <div><label for="tiefe">{s["l_tiefe"]}</label><input id="tiefe" type="number" value="80" min="30" max="500" step="5"></div>
        <div><label for="hoehe">{s["l_hoehe"]}</label><input id="hoehe" type="number" value="160" min="60" max="300" step="5"></div>
        <div>
          <label for="phase">{s["l_phase"]}</label>
          <select id="phase"><option value="keim">{s["o_keim"]}</option><option value="wachstum">{s["o_wachstum"]}</option><option value="bluete" selected>{s["o_bluete"]}</option></select>
        </div>
      </div>
    </section>

    <section class="card">
      <h2>{s["k_raum"]}</h2>
      <div class="eingaben">
        <div style="grid-column:1 / -1">
          <label for="raumwahl">{s["l_raumwahl"]}</label>
          <select id="raumwahl"><option value="">{s["o_raum"]}</option>{raum}</select>
        </div>
        <div><label for="raumTemp">{s["l_raumTemp"]}</label><input id="raumTemp" type="number" value="16" min="-10" max="45" step="0.5"></div>
        <div><label for="watt">{s["l_watt"]}</label><input id="watt" type="number" value="240" min="0" max="2000" step="10"></div>
        <div><label for="geraete">{s["l_geraete"]}</label><input id="geraete" type="number" value="20" min="0" max="2000" step="5"></div>
        <div>
          <label for="abluft">{s["l_abluft"]}</label><input id="abluft" type="number" value="" min="0" max="2000" step="10">
          <small class="ideal" id="abluftAuto"></small>
        </div>
      </div>
    </section>

    <section class="card ergebnis">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;text-align:center">
        <div><div>{s["e_an"]}</div><div class="gross-wert" id="tempAn" style="font-size:2.3rem">–</div><div class="status" id="statusAn">–</div><div class="ideal" id="zielAn"></div></div>
        <div><div>{s["e_aus"]}</div><div class="gross-wert" id="tempAus" style="font-size:2.3rem">–</div><div class="status" id="statusAus">–</div><div class="ideal" id="zielAus"></div></div>
      </div>
      <h2 style="margin-top:1.4rem">{s["e_mass"]}</h2>
      <ul id="massnahmen" style="text-align:left"></ul>
      <div class="kennzahlen">
        <div class="kennzahl"><b id="kzHeizung">–</b><small>{s["kz_heiz"]}</small></div>
        <div class="kennzahl"><b id="kzAbluft">–</b><small>{s["kz_abluft"]}</small></div>
        <div class="kennzahl"><b id="kzKuehlung">–</b><small>{s["kz_kuehl"]}</small></div>
        <div class="kennzahl"><b id="kzDiff">–</b><small>{s["kz_diff"]}</small></div>
      </div>
      <p class="ideal">{s["hinweis"]}</p>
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

  <script src="{p}klima.js?v=1"></script>
  <script src="{p}teilen.js"></script>
  <script src="{p}teilen-bild.js?v=1"></script>{empf_js}
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  <script src="{p}menue.js?v=2"></script>
  <script src="{p}ui.js"></script>
</body>
</html>
'''

root = pathlib.Path(__file__).resolve().parent.parent
for s in S.values():
    (root / s["datei"]).write_text(seite(s), encoding="utf-8")
    print("geschrieben:", s["datei"])
