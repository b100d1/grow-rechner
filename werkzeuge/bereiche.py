# ============================================================
# GROW-RECHNER – EINE Liste für Navigation, Rechner-Übersicht und Startseite (DE + EN)
# ============================================================
# Hier stehen:
#   KATEGORIEN  – alle Rechner und Werkzeuge in 7 Themen (Rechner-Übersicht, Menü „Rechner ▾“, Startseite)
#   BEREICHE    – die Bereiche der Plattform (Menü „Mehr“, untere Leiste, Wegweiser)
# Aufruf: python3 werkzeuge/bereiche.py
#   schreibt rechner.html + en/calculators.html, mein-bereich.html + en/my-area.html
#   und den Datenblock in menue.js (zwischen // BEREICHE-START und // BEREICHE-ENDE).
# Danach: python3 werkzeuge/startseite_neu.py und python3 werkzeuge/nachbearbeiten.py
# Neuer Rechner: hier in die passende Kategorie eintragen, Skript laufen lassen. Fertig.
# ============================================================
import json, re, pathlib, html

ROOT = pathlib.Path(__file__).resolve().parent.parent

# (de-Datei, en-Datei oder None, de-Name, en-Name, de-Text, en-Text, profi)
# profi=True: im Modus „Einfach“ ausgeblendet (wie bisher in menue.js)
KATEGORIEN = [
    ("naehrstoffe", "💧", "Wasser & Nährstoffe", "Water & nutrients", "Düngen und gießen, genau die richtige Menge", "Feeding and watering, exactly the right amount", [
        ("duenger-rechner.html", "nutrient-calculator.html", "Dünger-Rechner", "Nutrient Calculator", "35 Schemata, ml pro Kanne", "35 charts, ml per gallon or liter", False),
        ("giess-rechner.html", "watering-calculator.html", "Gieß-Rechner", "Watering Calculator", "Wie viel und wann gießen?", "How much and when to water?", False),
        ("duengeschemata.html", "feeding-charts.html", "Düngeschemata", "Feeding charts", "Tabellen aller Hersteller", "Tables for every brand", True),
        ("ec-rechner.html", "ec-calculator.html", "EC-Mischrechner", "EC Mixing", "Leitungs- und Osmosewasser mischen", "Mix tap and RO water", True),
        ("dwc-rechner.html", "dwc-calculator.html", "DWC-Rechner", "DWC Calculator", "Nährlösung für Hydro", "Nutrient solution for hydro", True),
        ("topf-waage.html", "pot-weight.html", "Topf-Waage", "Pot weight", "Gießen nach Gewicht", "Water by weight", True),
        ("urlaubs-check.html", "vacation-check.html", "Urlaubs-Check", "Vacation check", "Können die Pflanzen allein bleiben?", "Can your plants stay alone?", False),
    ]),
    ("klima", "🌡️", "Klima & VPD", "Climate & VPD", "Temperatur und Luftfeuchte im Griff", "Temperature and humidity under control", [
        ("vpd-rechner.html", "vpd-calculator.html", "VPD-Rechner", "VPD Calculator", "Passen Temperatur und Luftfeuchte?", "Are temperature and humidity right?", False),
        ("vpd-tabelle.html", "vpd-chart.html", "VPD-Tabelle", "VPD chart", "Zum Ablesen für jede Phase", "Read it off for every stage", True),
        ("klima-rechner.html", "heating-cooling-calculator.html", "Heizung & Kühlung", "Heating & cooling", "Zu kalt im Winter, zu heiß im Sommer?", "Too cold in winter, too hot in summer?", False),
        ("zelt-wetter.html", "tent-weather.html", "Zelt-Wetterbericht", "Tent weather forecast", "Wie kalt wird dein Zelt die nächsten Tage?", "How cold will your tent get the next days?", True),
        ("klima-live.html", "live-climate.html", "Live-Klima (Bluetooth)", "Live climate (Bluetooth)", "VPD live vom Bluetooth-Sensor", "VPD live from a Bluetooth sensor", True),
    ]),
    ("licht", "💡", "Licht & Beleuchtung", "Light", "Genug Licht für jede Phase", "Enough light for every stage", [
        ("licht-rechner.html", "light-calculator.html", "Licht-Rechner", "Light Calculator", "PPFD und DLI für deine Lampe", "PPFD and DLI for your light", False),
        ("stretch-rechner.html", "stretch-calculator.html", "Stretch-Rechner", "Stretch calculator", "Passt die Pflanze in der Blüte noch unter die Lampe?", "Will the plant still fit under the light in flower?", False),
        ("licht-messen.html", "light-meter.html", "Licht messen (Handy)", "Light meter (phone)", "Lichtstärke mit der Handykamera schätzen", "Estimate light intensity with your phone camera", True),
        ("lichtleck-scanner.html", "light-leak-scanner.html", "Lichtleck-Scanner", "Light leak scanner", "Lichtspalten mit der Kamera finden", "Find light gaps with your camera", True),
    ]),
    ("zelt", "⛺", "Zelt & Ausstattung", "Tent & equipment", "Zelt, Abluft und Einkaufsliste", "Tent, exhaust and shopping list", [
        ("setup-planer.html", "setup-planner.html", "Setup-Planer", "Setup Planner", "Komplette Einkaufsliste fürs Zelt", "Complete shopping list for your tent", False),
        ("zelt-rechner.html", "grow-tent-calculator.html", "Abluft & Zelt", "Exhaust & tent", "Lüfter, Filter und Umluft fürs Zelt", "Fan, filter and air flow for your tent", False),
        ("growzelt-groessen.html", "grow-tent-sizes.html", "Zeltgrößen", "Tent sizes", "60×60 bis 240×120 im Überblick", "2×2 to 8×4 ft at a glance", False),
        ("zelt-lautstaerke.html", "tent-noise.html", "Wie laut ist mein Zelt?", "How loud is my tent?", "Lautstärke mit dem Handy messen", "Measure noise with your phone", True),
        ("geruchs-ampel.html", "smell-forecast.html", "Geruchs-Ampel", "Smell forecast", "Zieht der Geruch zum Nachbarn?", "Will the smell drift to the neighbours?", True),
    ]),
    ("kosten", "⚡", "Strom & Kosten", "Power & costs", "Was dein Grow kostet", "What your grow costs", [
        ("stromkosten-rechner.html", "electricity-cost-calculator.html", "Stromkosten-Rechner", "Electricity cost", "Was kostet dein Zelt im Monat?", "What does your tent cost per month?", False),
        ("kosten-rechner.html", "grow-cost-calculator.html", "Grow-Kosten-Rechner", "Grow cost", "Kosten pro Grow und pro Gramm", "Cost per grow and per gram", False),
        ("strompreis-lichtplan.html", "electricity-price-light-schedule.html", "Strompreis-Lichtplan", "Power price light schedule", "Licht an, wenn Strom billig ist", "Lights on when power is cheap", True),
    ]),
    ("zeit", "📅", "Zeit & Planung", "Time & planning", "Wann passiert was?", "When does what happen?", [
        ("grow-starten.html", "start-grow.html", "Grow starten (Assistent)", "Start your grow (assistant)", "In 2 Minuten alles eingerichtet", "Set everything up in 2 minutes", False),
        ("erntezeit-rechner.html", "harvest-calculator.html", "Erntezeit-Rechner", "Harvest Calculator", "Wann ist deine Pflanze fertig?", "When will your plant be ready?", False),
        ("mein-grow.html", "my-grow.html", "Plan & Termine", "Plan & dates", "Termine und Düngung für den ganzen Grow", "Dates and feeding for the whole grow", False),
        ("outdoor-kalender.html", None, "Outdoor-Kalender", None, "Zeitplan für draußen, mit Wetter", None, False),
    ]),
    ("ernte", "✂️", "Ernte & Auswertung", "Harvest & results", "Zum richtigen Zeitpunkt fertig", "Ready at the right time", [
        ("trichom-check.html", "trichome-check.html", "Trichom-Check (KI)", "Trichome check (AI)", "Foto durch die Lupe, KI schätzt die Reife", "Photo through a loupe, AI estimates ripeness", False),
        ("ertrags-rechner.html", "yield-calculator.html", "Ertrags-Rechner", "Yield Calculator", "Was ist realistisch?", "What's realistic?", True),
        ("trocknungs-rechner.html", "drying-calculator.html", "Trocknungs-Rechner", "Drying Calculator", "Trocknen und Fermentieren", "Drying and curing", False),
    ]),
]
BELIEBT = ["duenger-rechner.html", "vpd-rechner.html", "licht-rechner.html", "giess-rechner.html", "erntezeit-rechner.html", "setup-planer.html"]

# Bereiche der Plattform: (key, symbol, de, en, de-Ziel, en-Ziel, de-Text, en-Text, [(de, en, de-Name, en-Name)])
BEREICHE = [
    ("grow", "grow", "Mein Grow", "My grow", "heute.html", "today.html", "Cockpit, Aufgaben und Fotos", "Cockpit, tasks and photos", [
        ("heute.html", "today.html", "Cockpit", "Cockpit"), ("tagebuch.html", "diary.html", "Tagebuch", "Diary"),
        ("mein-grow.html", "my-grow.html", "Plan & Termine", "Plan & dates"), ("grow-starten.html", "start-grow.html", "Grow starten", "Start a grow"),
        ("zeltwaechter.html", "tent-guard.html", "Zeltwächter", "Tent guard"), ("zeltwaechter-box.html", "tent-guard-box.html", "Zeltwächter-Box", "Tent guard box"),
        ("fernblick.html", "remote-view.html", "Fernblick", "Remote view")]),
    ("setup", "zelt", "Setup planen", "Plan your setup", "setup-planer.html", "setup-planner.html", "Zelt, Licht, Abluft, Kosten", "Tent, light, exhaust, costs", [
        ("setup-planer.html", "setup-planner.html", "Setup-Planer", "Setup planner"), ("growzelt-groessen.html", "grow-tent-sizes.html", "Zeltgrößen", "Tent sizes"),
        ("zelt-rechner.html", "grow-tent-calculator.html", "Abluft & Umluft", "Exhaust & air flow"), ("licht-rechner.html", "light-calculator.html", "Beleuchtung", "Lighting"),
        ("stromkosten-rechner.html", "electricity-cost-calculator.html", "Stromverbrauch", "Power use"), ("kosten-rechner.html", "grow-cost-calculator.html", "Setup-Kosten", "Setup costs")]),
    ("diagnose", "diagnose", "Diagnose", "Diagnosis", "diagnose.html", "diagnosis.html", "Symptome, Mängel, Schädlinge", "Symptoms, deficiencies, pests", [
        ("diagnose.html", "diagnosis.html", "Symptomfinder", "Symptom finder"), ("gelbtafel-zaehler.html", "sticky-trap-counter.html", "Gelbtafel-Zähler (KI)", "Sticky trap counter (AI)"),
        ("ratgeber-gelbe-blaetter.html", "guide-yellow-leaves.html", "Gelbe Blätter", "Yellow leaves"), ("frage.html", "ask.html", "Frag die KI", "Ask the AI")]),
    ("planung", "planung", "Planung", "Planning", "mein-grow.html", "my-grow.html", "Kalender, Termine, Erinnerungen", "Calendar, dates, reminders", [
        ("mein-grow.html", "my-grow.html", "Plan & Termine", "Plan & dates"), ("heute.html#ggPush", "today.html#ggPush", "Erinnerungen", "Reminders"),
        ("erntezeit-rechner.html", "harvest-calculator.html", "Erntezeit", "Harvest date"), ("urlaubs-check.html", "vacation-check.html", "Urlaubs-Check", "Vacation check"),
        ("outdoor-kalender.html", None, "Outdoor-Kalender", None), ("newsletter.html", None, "Grow-Plan per Mail", None)]),
    ("tagebuch", "tagebuch", "Tagebuch", "Diary", "tagebuch.html", "diary.html", "Einträge, Fotos, Messwerte", "Entries, photos, readings", [
        ("tagebuch.html", "diary.html", "Einträge & Fotos", "Entries & photos"), ("datensicherung.html", "backup.html", "Datensicherung", "Backup"),
        ("living-soil-battle.html", None, "Living Soil Battle 2027", None)]),
    ("ernte", "ernte", "Ernte", "Harvest", "erntezeit-rechner.html", "harvest-calculator.html", "Prognose, Trocknung, Ertrag", "Forecast, drying, yield", [
        ("erntezeit-rechner.html", "harvest-calculator.html", "Ernteprognose", "Harvest forecast"), ("trichom-check.html", "trichome-check.html", "Trichom-Check", "Trichome check"),
        ("trocknungs-rechner.html", "drying-calculator.html", "Trocknung", "Drying"), ("ertrags-rechner.html", "yield-calculator.html", "Ertrag", "Yield")]),
    ("wissen", "wissen", "Wissen", "Knowledge", "ratgeber.html", "guides.html", "Ratgeber, Grow-Lexikon, KI", "Guides, glossary, AI", [
        ("ratgeber.html", "guides.html", "Ratgeber", "Guides"), ("grow-lexikon.html", "grow-glossary.html", "Grow-Lexikon", "Grow glossary"),
        ("duengeschemata.html", "feeding-charts.html", "Düngeschemata", "Feeding charts"),
        ("sorten.html", "strains.html", "Sorten-Lexikon", "Strain library"), ("kreuzung.html", "cross-planner.html", "Kreuzungs-Planer", "Cross planner"),
        ("frage.html", "ask.html", "Frag die KI", "Ask the AI"), ("sprachsteuerung.html", "voice-assistant.html", "Sprachsteuerung", "Voice assistant")]),
    ("produkte", "produkte", "Ausrüstung", None, "ausruestung.html", None, "Geräte nach Zeltgröße, mit Preis (Anzeige)", None, [
        ("ausruestung.html", None, "Ausrüstung vergleichen", None), ("setup-planer.html", None, "Setup-Planer mit Kosten", None)]),
    ("verein", "verein", "Für Anbauvereine", None, "fuer-vereine.html", None, "Planer, Abgabebuch, Leitstand", None, [
        ("fuer-vereine.html", None, "Infos für Vereine", None), ("verein.html", None, "Vereins-Planer", None), ("verein-abgabebuch.html", None, "Abgabebuch (KCanG)", None),
        ("vereins-leitstand.html", None, "Vereins-Leitstand", None), ("einbetten.html", None, "Widgets für eure Website", None)]),
    ("konto", "konto", "Mein Bereich", "My area", "mein-bereich.html", "my-area.html", "Einstellungen, Daten, Datenschutz", "Settings, data, privacy", [
        ("mein-bereich.html", "my-area.html", "Einstellungen", "Settings"), ("datensicherung.html", "backup.html", "Datensicherung", "Backup"),
        ("datenschutz.html", "privacy.html", "Datenschutz", "Privacy"), ("ueber-mich.html", "about.html", "Über mich", "About")]),
]


# Symbole (24er-Raster, nur Pfade; Strich setzt die Seite). Gleich in Menü, Bereichen und Startseite.
SYMBOLE = {
    "rechner": '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
    "naehrstoffe": '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    "klima": '<path d="M10 4.5a2 2 0 0 1 4 0v9.3a4 4 0 1 1-4 0z"/><path d="M12 16.5v-6"/>',
    "licht": '<path d="M9 18h6M10 21.5h4"/><path d="M12 2.5a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V15h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 2.5z"/>',
    "zelt": '<path d="M3 20 12 4l9 16z"/><path d="M12 4v16M8.5 20 12 13l3.5 7"/>',
    "kosten": '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    "zeit": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    "planung": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    "ernte": '<path d="M6 3v6a6 6 0 0 0 12 0V3"/><path d="M12 15v6M8 21h8"/>',
    "grow": '<path d="M12 21v-9"/><path d="M12 14c-4.5.2-7.3-2.6-7.6-7.1 4.5-.2 7.3 2.7 7.6 7.1z"/><path d="M12 12c.7-4.8 4.2-7.4 8.7-7.2-.3 4.8-3.7 7.4-8.7 7.2z"/>',
    "diagnose": '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
    "tagebuch": '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v16H6.5A1.5 1.5 0 0 0 5 20.5z"/><path d="M5 20.5A1.5 1.5 0 0 0 6.5 22H19v-3M9 7h6M9 11h6"/>',
    "wissen": '<path d="M2.5 6.5C5 5 8.5 5 12 7c3.5-2 7-2 9.5-.5v12c-2.5-1.5-6-1.5-9.5.5-3.5-2-7-2-9.5-.5z"/><path d="M12 7v12"/>',
    "verein": '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M14.5 14.4c.8-.6 1.6-.9 2.5-.9 2.2 0 3.7 1.5 4 4"/>',
    "produkte": '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    "konto": '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/>',
}

def nav_daten(en):
    """Daten für menue.js: Rechner-Kategorien und Bereiche, pro Sprache."""
    i = 1 if en else 0
    kat = []
    for key, emo, *titel in KATEGORIEN:
        name, unter, liste = titel[i], titel[2 + i], titel[4]
        links = [[w[2 + i], w[i], 1 if w[6] else 0] for w in liste if w[i]]
        kat.append([key, emo, name, links])
    ber = []
    for key, sym, de, enn, zde, zen, tde, ten, links in BEREICHE:
        if en and not enn:
            continue
        ber.append([key, sym, enn if en else de, zen if en else zde, ten if en else tde,
                    [[l[3] if en else l[2], l[1] if en else l[0]] for l in links if (l[1] if en else l[0])]])
    return {"kategorien": kat, "bereiche": ber}


def menue_schreiben():
    pfad = ROOT / "menue.js"
    js = pfad.read_text(encoding="utf-8")
    block = ("// BEREICHE-START (erzeugt von werkzeuge/bereiche.py, nicht von Hand ändern)\n"
             "window.GR_NAV = " + json.dumps({"icons": SYMBOLE, "de": nav_daten(False), "en": nav_daten(True)}, ensure_ascii=False, separators=(",", ":")) + ";\n"
             "// BEREICHE-ENDE")
    neu, n = re.subn(r"// BEREICHE-START.*?// BEREICHE-ENDE", lambda m: block, js, flags=re.S)
    if n != 1:
        raise SystemExit("menue.js: Marker // BEREICHE-START … // BEREICHE-ENDE fehlt")
    pfad.write_text(neu, encoding="utf-8")
    print("geschrieben: menue.js (Datenblock)")


# ---------- Seiten ----------
def kopf_und_fuss(en):
    """Kopf (nur Stylesheet/Icons), Navigation und Fußzeile aus einer vorhandenen Seite übernehmen."""
    vorlage = (ROOT / ("en/vacation-check.html" if en else "urlaubs-check.html")).read_text(encoding="utf-8")
    nav = re.search(r'  <nav class="kopfleiste".*?</nav>\n', vorlage, re.S).group(0)
    fuss = re.search(r'  <footer>.*?</footer>\n', vorlage, re.S).group(0)
    css = re.search(r'<link rel="stylesheet" href="[^"]*style\.css\?v=\d+">', vorlage).group(0)
    menue = re.search(r'<script src="[^"]*menue\.js\?v=\d+"></script>', vorlage).group(0)
    return nav, fuss, css, menue


def seite(en, datei, gegen, titel, beschreibung, h1, unter, inhalt, extra_kopf="", skripte=""):
    nav, fuss, css, menue = kopf_und_fuss(en)
    p = "../" if en else ""
    url_de = "https://grow-rechner.com/" + (gegen if en else datei)
    url_en = "https://grow-rechner.com/en/" + (datei if en else gegen)
    eigene = url_en if en else url_de
    # Sprachlink in der Navigation auf die Gegenseite setzen
    nav = re.sub(r'(<a class="sprache-link" href=")[^"]*(")', lambda m: m.group(1) + ("../" + gegen if en else "en/" + gegen) + m.group(2), nav)
    nav = re.sub(r' aria-current="page"', "", nav)
    return f'''<!DOCTYPE html>
<html lang="{"en" if en else "de"}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{html.escape(titel)}</title>
  <meta name="description" content="{html.escape(beschreibung)}">
  <link rel="canonical" href="{eigene}">
  <link rel="alternate" hreflang="de" href="{url_de}">
  <link rel="alternate" hreflang="en" href="{url_en}">
  <link rel="alternate" hreflang="x-default" href="{url_de}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="{"en_US" if en else "de_DE"}">
  <meta property="og:site_name" content="Grow-Rechner">
  <meta property="og:title" content="{html.escape(titel)}">
  <meta property="og:description" content="{html.escape(beschreibung)}">
  <meta property="og:url" content="{eigene}">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/index.jpg?v=4">
  <meta name="twitter:card" content="summary_large_image">
  {css}
  <link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="{p}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="{p}apple-touch-icon.png">
  <link rel="manifest" href="{p}manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
{extra_kopf}</head>
<body class="bereich-seite">
{nav}  <header>
    <h1>{h1}</h1>
    <p>{unter}</p>
  </header>

  <main>
{inhalt}
  </main>

{fuss}  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  {menue}
  <script src="{p}ui.js"></script>
{skripte}</body>
</html>
'''


def rechner_seite(en):
    i = 1 if en else 0
    t = lambda de, e: e if en else de
    alle = {w[0]: w for _, _, *r in KATEGORIEN for w in r[4]}
    karte = lambda w: (f'<a class="br-karte" href="{w[i]}"><b>{html.escape(w[2 + i])}</b>'
                       f'<span>{html.escape(w[4 + i])}</span></a>')
    anzahl = sum(1 for _, _, *r in KATEGORIEN for w in r[4] if w[i])
    sprung = "".join(f'<a href="#{k}"><span aria-hidden="true">{emo}</span> {html.escape(r[i])}</a>' for k, emo, *r in KATEGORIEN)
    beliebt = "".join(karte(alle[h]) for h in BELIEBT if alle[h][i])
    teile = [f'''    <section class="br-gruppe" aria-labelledby="h-beliebt">
      <h2 id="h-beliebt"><span aria-hidden="true">⭐</span> {t("Beliebte Rechner", "Popular calculators")}</h2>
      <div class="br-raster">{beliebt}</div>
    </section>''']
    for k, emo, *r in KATEGORIEN:
        karten = "".join(karte(w) for w in r[4] if w[i])
        teile.append(f'''    <section class="br-gruppe" id="{k}" aria-labelledby="h-{k}">
      <h2 id="h-{k}"><span aria-hidden="true">{emo}</span> {html.escape(r[i])}</h2>
      <p class="br-unter">{html.escape(r[2 + i])}</p>
      <div class="br-raster">{karten}</div>
    </section>''')
    inhalt = f'''    <div class="br-filter"><label for="brFilter" class="sr-only">{t("Rechner filtern", "Filter calculators")}</label>
      <input type="search" id="brFilter" placeholder="{t("Rechner filtern: VPD, Dünger, Strom …", "Filter: VPD, nutrients, power …")}" autocomplete="off">
      <p class="br-leer" id="brLeer" hidden>{t('Nichts gefunden. <a href="frage.html">Frag die KI</a> oder schau in die <a href="ratgeber.html">Ratgeber</a>.', 'Nothing found. <a href="ask.html">Ask the AI</a> or browse the <a href="guides.html">guides</a>.')}</p></div>
    <nav class="br-sprung" aria-label="{t("Themen", "Topics")}">{sprung}</nav>
{chr(10).join(teile)}
    <section class="card br-hinweis">
      <h2>{t("Wie rechnen die Rechner?", "How do the calculators work?")}</h2>
      <p>{t("Jeder Rechner zeigt unter dem Ergebnis, wie er rechnet und woher die Werte kommen. Alle Eingaben bleiben in deinem Browser. Wenn du einen Grow angelegt hast, füllen viele Rechner dein Setup automatisch aus.",
             "Every calculator explains below the result how it works and where the values come from. Your inputs stay in your browser. Once you have set up a grow, many calculators fill in your setup automatically.")}</p>
    </section>'''
    skript = f'''  <script>
  (function () {{
    var f = document.getElementById("brFilter"), leer = document.getElementById("brLeer");
    var norm = function (s) {{ return s.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, ""); }};
    f.addEventListener("input", function () {{
      var w = norm(f.value.trim()).split(/\\s+/).filter(Boolean), sichtbar = 0;
      document.body.classList.toggle("br-sucht", w.length > 0);
      document.querySelectorAll(".br-gruppe").forEach(function (g, gi) {{
        var n = 0;
        g.querySelectorAll(".br-karte").forEach(function (a) {{
          var ok = gi > 0 && w.every(function (x) {{ return norm(a.textContent).indexOf(x) > -1; }});
          if (!w.length) ok = true;
          a.classList.toggle("br-weg", !ok); if (ok) n++;
        }});
        g.hidden = w.length > 0 && (gi === 0 || n === 0); sichtbar += gi > 0 ? n : 0;
      }});
      leer.hidden = !w.length || sichtbar > 0;
    }});
  }})();
  </script>
'''
    datei, gegen = ("calculators.html", "rechner.html") if en else ("rechner.html", "calculators.html")
    titel = t(f"Alle Grow-Rechner im Überblick: {anzahl} Werkzeuge nach Thema", f"All grow calculators: {anzahl} tools by topic")
    beschr = t("Alle kostenlosen Grow-Rechner nach Thema: Wasser und Nährstoffe, Klima und VPD, Licht, Zelt, Strom und Kosten, Planung und Ernte. Ohne Anmeldung.",
               "All free grow calculators by topic: water and nutrients, climate and VPD, light, tent, power and costs, planning and harvest. No sign-up.")
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": titel, "url": f"https://grow-rechner.com/{'en/' if en else ''}{datei}",
          "inLanguage": "en" if en else "de", "hasPart": [{"@type": "WebApplication", "name": w[2 + i], "url": f"https://grow-rechner.com/{'en/' if en else ''}{w[i]}", "applicationCategory": "UtilitiesApplication", "operatingSystem": "Web"}
                                                           for _, _, *r in KATEGORIEN for w in r[4] if w[i]]}
    extra = f'  <script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n'
    s = seite(en, datei, gegen, titel, beschr, t("Alle Rechner", "All calculators"),
              t(f"{anzahl} kostenlose Werkzeuge in 7 Themen. Tippe auf ein Thema oder filtere nach einem Stichwort.", f"{anzahl} free tools in 7 topics. Pick a topic or filter by keyword."),
              inhalt, extra, skript)
    (ROOT / (("en/" if en else "") + datei)).write_text(s, encoding="utf-8")
    print("geschrieben:", ("en/" if en else "") + datei)


def bereich_seite(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    inhalt = f'''    <section class="card mb-karte" id="darstellung" aria-labelledby="h-darstellung">
      <h2 id="h-darstellung">{t("Darstellung", "Appearance")}</h2>
      <div class="mb-zeile"><div><b>{t("Hell oder dunkel", "Light or dark")}</b><span>{t("Gilt für alle Seiten in diesem Browser.", "Applies to every page in this browser.")}</span></div>
        <span class="mb-wahl" role="group" aria-label="{t("Farbschema", "Colour scheme")}"><button type="button" data-thema="dark">{t("Dunkel", "Dark")}</button><button type="button" data-thema="light">{t("Hell", "Light")}</button></span></div>
      <div class="mb-zeile"><div><b>{t("Einfach oder Profi", "Simple or pro")}</b><span>{t("„Einfach“ blendet Spezial-Werkzeuge in Menü und Startseite aus. Die Suche findet sie trotzdem.", "“Simple” hides special tools in the menu and on the start page. Search still finds them.")}</span></div>
        <span class="mb-wahl" role="group" aria-label="{t("Ansicht", "View")}"><button type="button" data-modus="einfach">{t("Einfach", "Simple")}</button><button type="button" data-modus="profi">Profi</button></span></div>
      <div class="mb-zeile"><div><b>{t("Sprache", "Language")}</b><span>{t("Alle Seiten gibt es auf Deutsch und Englisch.", "All pages exist in German and English.")}</span></div>
        <a class="mb-knopf" href="{t("en/my-area.html", "../mein-bereich.html")}" hreflang="{t("en", "de")}">{t("English", "Deutsch")}</a></div>
    </section>

    <section class="card mb-karte" id="daten" aria-labelledby="h-daten">
      <h2 id="h-daten">{t("Deine Daten", "Your data")}</h2>
      <p class="mb-text">{t("Es gibt kein Konto. Alles, was du einträgst, liegt nur in diesem Browser auf diesem Gerät.", "There is no account. Everything you enter stays in this browser on this device.")}</p>
      <ul class="mb-liste" id="mbDaten" aria-live="polite"><li>{t("Wird gezählt …", "Counting …")}</li></ul>
      <div class="mb-knoepfe" id="mbSichern">
        <a class="mb-knopf mb-voll" id="mbSicherungLink" href="{t("datensicherung.html", "backup.html")}">⬇ {t("Sicherung erstellen", "Create a backup")}</a>
        <a class="mb-knopf" href="{t("datensicherung.html", "backup.html")}#dsDatei">⬆ {t("Sicherung laden", "Restore a backup")}</a>
      </div>
      <p class="mb-klein" id="mbSicherungText">{t("Die Datensicherung speichert alles in einer Datei: Grows, Tagebuch, Plan, Aufgaben und Einstellungen, auf Wunsch mit Fotos. Mit ihr nimmst du alles auf ein neues Gerät mit.", "The backup saves everything in one file: grows, diary, plan, tasks and settings, optionally with photos. Use it to move everything to a new device.")}</p>
      <p class="mb-klein" id="mbSpeicher"></p>
    </section>

    <section class="card mb-karte" id="benachrichtigungen" aria-labelledby="h-push">
      <h2 id="h-push">{t("Benachrichtigungen", "Notifications")}</h2>
      <div class="mb-zeile"><div><b>{t("Morgen-Nachricht", "Morning message")}</b><span id="mbPush">…</span></div>
        <a class="mb-knopf" href="{t("heute.html", "today.html")}#ggPush">{t("Einstellen", "Set up")}</a></div>
      <div class="mb-zeile"><div><b>{t("Als App installieren", "Install as app")}</b><span id="mbApp">…</span></div></div>
    </section>

    <section class="card mb-karte" id="kostenlos" aria-labelledby="h-frei">
      <h2 id="h-frei">{t("Alles kostenlos", "Everything is free")}</h2>
      <p class="mb-text">{t("Alle Funktionen sind frei nutzbar, ohne Konto und ohne Abo. Grow-Rechner finanziert sich über wenige, gekennzeichnete Partnerlinks.", "All features are free to use, no account and no subscription. Grow Calculator is funded by a few clearly marked partner links.")}</p>
      <ul class="mb-frei" id="mbFrei"></ul>
    </section>

    <section class="card mb-karte" id="rechtliches" aria-labelledby="h-recht">
      <h2 id="h-recht">{t("Datenschutz und mehr", "Privacy and more")}</h2>
      <nav class="mb-links" aria-labelledby="h-recht">
        <a href="{t("datenschutz.html", "privacy.html")}">{t("Datenschutz", "Privacy")}</a>
        <a href="{p}impressum.html">{t("Impressum", "Legal notice (German)")}</a>
        <a href="{t("ueber-mich.html", "about.html")}">{t("Über mich", "About")}</a>
        {t('<a href="fuer-vereine.html">Für Anbauvereine</a>', "")}
      </nav>
    </section>'''
    skript = f'  <script src="{p}funktionen.js?v=1"></script>\n  <script src="{p}mein-bereich.js?v=2"></script>\n'
    datei, gegen = ("my-area.html", "mein-bereich.html") if en else ("mein-bereich.html", "my-area.html")
    s = seite(en, datei, gegen, t("Mein Bereich: Einstellungen und Daten | Grow-Rechner", "My area: settings and data | Grow Calculator"),
              t("Einstellungen, Datensicherung, Benachrichtigungen und Datenschutz an einem Ort. Ohne Konto, alle Daten bleiben auf deinem Gerät.",
                "Settings, backup, notifications and privacy in one place. No account, all data stays on your device."),
              t("Mein Bereich", "My area"), t("Einstellungen und deine Daten. Ohne Konto, alles bleibt auf diesem Gerät.", "Settings and your data. No account, everything stays on this device."),
              inhalt, "", skript)
    (ROOT / (("en/" if en else "") + datei)).write_text(s, encoding="utf-8")
    print("geschrieben:", ("en/" if en else "") + datei)


if __name__ == "__main__":
    menue_schreiben()
    for en in (False, True):
        rechner_seite(en)
        bereich_seite(en)
