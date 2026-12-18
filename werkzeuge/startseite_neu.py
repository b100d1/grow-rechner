# Startseiten im dunklen Grow-Room-Look: index.html (DE) und en/index.html (EN).
# Quelle für Kopf (Meta, JSON-LD), Navigation, Symbole, Setup, Anfängerfehler, "Wer steckt dahinter" und Fußzeile:
# werkzeuge/startseite_quelle_de.html und werkzeuge/startseite_quelle_en.html (dort Texte dieser Abschnitte ändern).
# Die Rechner werden nach Grow-Phasen in wischbaren Reihen geordnet. Stil: start-neu.css, Suche: start-neu.js
# Aufruf: python3 werkzeuge/startseite_neu.py   (danach python3 werkzeuge/nachbearbeiten.py)
import re, pathlib, sys, json, html as _html
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import bereiche as B

ROOT = pathlib.Path(__file__).resolve().parent.parent

# Eigene Symbole für neuere Seiten (gleicher Stil wie die übrigen Kacheln: 24er-Raster, Strich 1,75)
def _svg(inhalt):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inhalt + '</svg>'
NEU_SYMBOLE = {
    "trichom": _svg('<circle cx="10" cy="10" r="6"/><path d="m20.5 20.5-6-6"/><circle cx="10" cy="10" r="1.5"/><path d="M10 6v1.5M10 12.5V14M6 10h1.5M12.5 10H14"/>'),
    "zeltwaechter": _svg('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/><path d="M12 7v3l2 1.5"/><circle cx="12" cy="10" r="3.5"/>'),
    "fernblick": _svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'),
    "sprache": _svg('<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21.5M8.5 21.5h7"/>'),
    "strompreis": _svg('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/><path d="M19 3.5v3M17.5 5h3" />'),
    "klimalive": _svg('<path d="M10 4.5a2 2 0 0 1 4 0v9.3a4 4 0 1 1-4 0z"/><path d="M12 16.5v-6"/><path d="M18.5 6.5a4 4 0 0 1 0 5.5M20.5 4.5a7 7 0 0 1 0 9.5"/>'),
    "lichtleck": _svg('<path d="M9 18h6M10 21.5h4"/><path d="M12 2.5a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V15h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 2.5z"/><path d="m3 3 18 18"/>'),
    "geruch": _svg('<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7"/>'),
    "urlaub": _svg('<path d="M4 20h16"/><path d="M12 20V9"/><path d="M12 9c-3-3-7-2-8 0 3 0 6 0 8 0zM12 9c3-3 7-2 8 0-3 0-6 0-8 0z"/><path d="M12 9c-1-3 0-5 2-6"/>'),
    "waage": _svg('<path d="M12 3v3M5 7h14"/><path d="M5 7l-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z"/><path d="M12 6v14M8 21h8"/>'),
    "laut": _svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
    "stretch": _svg('<path d="M12 21V9"/><path d="M8 13l4-4 4 4"/><path d="M5 3h14"/><path d="M12 21c-3 0-4-2-4-4M12 17c2 0 3-1 3-3"/>'),
    "zeltwetter": _svg('<path d="M7 18a4.5 4.5 0 1 1 .5-9 6 6 0 0 1 11.5 2 3.5 3.5 0 0 1-1 7z"/><path d="M12 13v4M10.5 15.5h3"/>'),
    "gelbtafel": _svg('<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="10" cy="9" r="1.2"/><circle cx="14.5" cy="12.5" r="1.2"/><circle cx="9.5" cy="15.5" r="1.2"/><path d="M12 3V1.5"/>'),
    "sicherung": _svg('<path d="M12 3v11"/><path d="m7.5 9.5 4.5 4.5 4.5-4.5"/><path d="M4 15v3.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V15"/>'),
    "leitstand": _svg('<rect x="2.5" y="3.5" width="19" height="13" rx="2"/><path d="M8 20.5h8M12 16.5v4"/><circle cx="7.5" cy="10" r="1.5"/><circle cx="12" cy="10" r="1.5"/><circle cx="16.5" cy="10" r="1.5"/>'),
}
NEU_ZUORDNUNG = {
    "datensicherung.html": "sicherung", "backup.html": "sicherung",
    "trichom-check.html": "trichom", "trichome-check.html": "trichom", "zeltwaechter.html": "zeltwaechter", "tent-guard.html": "zeltwaechter",
    "fernblick.html": "fernblick", "remote-view.html": "fernblick", "sprachsteuerung.html": "sprache", "voice-assistant.html": "sprache",
    "strompreis-lichtplan.html": "strompreis", "electricity-price-light-schedule.html": "strompreis", "klima-live.html": "klimalive", "live-climate.html": "klimalive",
    "lichtleck-scanner.html": "lichtleck", "light-leak-scanner.html": "lichtleck", "geruchs-ampel.html": "geruch", "smell-forecast.html": "geruch",
    "vereins-leitstand.html": "leitstand", "topf-waage.html": "waage", "pot-weight.html": "waage", "urlaubs-check.html": "urlaub", "vacation-check.html": "urlaub", "zelt-lautstaerke.html": "laut", "tent-noise.html": "laut", "stretch-rechner.html": "stretch", "stretch-calculator.html": "stretch", "zelt-wetter.html": "zeltwetter", "tent-weather.html": "zeltwetter", "gelbtafel-zaehler.html": "gelbtafel", "sticky-trap-counter.html": "gelbtafel",
}

KREUZ_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="12" cy="19" r="2.5"/><path d="M6 7.5c0 5 6 4 6 9M18 7.5c0 5-6 4-6 9"/></svg>'

DE = dict(
    quelle="startseite_quelle_de.html", ziel="index.html", pre="",
    dach="Kostenlos · ohne Anmeldung · direkt am Handy", h1a="Dein Grow.", h1b="Alles berechnet.",
    unter="Rechner, Pläne und Wissen für den legalen Eigenanbau. Vom ersten Zelt bis zur Ernte.",
    suche="Suchen: Dünger, Lüfter, gelbe Blätter …", suche_label="Rechner suchen",
    schnell=[("grow-starten.html", "🚀", "Grow starten"), ("diagnose.html", "🔍", "Pflanze krank?"), ("duenger-rechner.html", "🧪", "Dünger in ml"), ("setup-planer.html", "🛒", "Was brauche ich?")],
    neu_wort="Neu", neu=[("urlaubs-check.html", "Urlaubs-Check: Pflanzen allein lassen"), ("gelbtafel-zaehler.html", "Gelbtafel-Zähler: KI zählt Schädlinge"), ("zelt-wetter.html", "Zelt-Wetterbericht"), ("stretch-rechner.html", "Stretch-Rechner"), ("topf-waage.html", "Topf-Waage: gießen nach Gewicht"), ("zelt-lautstaerke.html", "Wie laut ist mein Zelt?"), ("fernblick.html", "Fernblick mit „Frag dein Zelt“"), ("lichtleck-scanner.html", "Lichtleck-Scanner"), ("geruchs-ampel.html", "Geruchs-Ampel"), ("vereins-leitstand.html", "Vereins-Leitstand"), ("zeltwaechter.html", "Zeltwächter: altes Handy bewacht dein Zelt"), ("trichom-check.html", "Trichom-Check per Foto"), ("strompreis-lichtplan.html", "Strompreis-Lichtplan"), ("sprachsteuerung.html", "Sprachsteuerung"), ("klima-live.html", "Live-Klima per Bluetooth"), ("tagebuch.html#abzeichenKarte", "Grow-Abzeichen")],
    bereiche="Bereiche", top_titel="Am meisten genutzt", top_unter="Die Rechner, die fast jeder braucht", alle_titel="Alle Werkzeuge", alle_wort="Alle",
    top=["duenger-rechner.html", "vpd-rechner.html", "licht-rechner.html", "giess-rechner.html", "erntezeit-rechner.html", "setup-planer.html"],
    gruppen=[
        ("planen", "🛒", "Planen", "Bevor die erste Pflanze steht", [
            ("setup-planer.html", "Setup-Planer", "Komplette Einkaufsliste fürs Zelt"),
            ("growzelt-groessen.html", "Zeltgrößen", "60×60 bis 240×120 im Überblick"),
            ("stromkosten-rechner.html", "Stromkosten", "Was kostet dein Zelt im Monat?"),
            ("kosten-rechner.html", "Grow-Kosten", "Kosten pro Grow und pro Gramm"),
            ("outdoor-kalender.html", "Outdoor-Kalender", "Zeitplan für draußen, mit Wetter"),
            ("geruchs-ampel.html", "Geruchs-Ampel", "Zieht der Geruch zum Nachbarn?"),
            ("strompreis-lichtplan.html", "Strompreis-Lichtplan", "Licht an, wenn Strom billig ist")]),
        ("duengen", "🧪", "Düngen & Gießen", "Genau die richtige Menge", [
            ("duenger-rechner.html", "Dünger-Rechner", "35 Schemata, ml pro Kanne"),
            ("giess-rechner.html", "Gieß-Rechner", "Wie viel und wann gießen?"),
            ("topf-waage.html", "Topf-Waage", "Gießen nach Gewicht"),
            ("urlaubs-check.html", "Urlaubs-Check", "Können die Pflanzen allein bleiben?"),
            ("ec-rechner.html", "EC-Mischrechner", "Leitungs- und Osmosewasser mischen"),
            ("dwc-rechner.html", "DWC-Rechner", "Nährlösung für Hydro"),
            ("duengeschemata.html", "Alle Düngeschemata", "Tabellen aller Hersteller")]),
        ("klima", "🌡️", "Klima & Licht", "Das richtige Klima im Zelt", [
            ("vpd-rechner.html", "VPD-Rechner", "Passen Temperatur und Luftfeuchte?"),
            ("vpd-tabelle.html", "VPD-Tabelle", "Zum Ablesen für jede Phase"),
            ("licht-rechner.html", "Licht-Rechner", "PPFD und DLI für deine Lampe"),
            ("stretch-rechner.html", "Stretch-Rechner", "Passt die Pflanze in der Blüte noch unter die Lampe?"),
            ("zelt-rechner.html", "Abluft-Rechner", "Lüfter und Filter fürs Zelt"),
            ("klima-rechner.html", "Heizung & Kühlung", "Zu kalt im Winter, zu heiß im Sommer?"),
            ("zelt-wetter.html", "Zelt-Wetterbericht", "Wie kalt wird dein Zelt die nächsten Tage?"),
            ("klima-live.html", "Live-Klima", "VPD live vom Bluetooth-Sensor"),
            ("lichtleck-scanner.html", "Lichtleck-Scanner", "Lichtspalten mit der Kamera finden"),
            ("zelt-lautstaerke.html", "Wie laut ist mein Zelt?", "Lautstärke mit dem Handy messen")]),
        ("probleme", "🔍", "Probleme lösen", "Wenn die Pflanze Hilfe braucht", []),
        ("ernte", "✂️", "Ernte", "Zum richtigen Zeitpunkt fertig", [
            ("erntezeit-rechner.html", "Erntezeit-Rechner", "Wann ist deine Pflanze fertig?"),
            ("ertrags-rechner.html", "Ertrags-Rechner", "Was ist realistisch?"),
            ("trichom-check.html", "Trichom-Check", "Foto durch die Lupe, KI schätzt die Reife"),
            ("trocknungs-rechner.html", "Trocknungs-Rechner", "Trocknen und Fermentieren")]),
        ("begleiten", "🌱", "Grow begleiten", "Festhalten, erinnern, überwachen", [
            ("grow-starten.html", "Grow starten", "In 2 Minuten alles eingerichtet"),
            ("heute.html", "Cockpit", "Aufgaben für heute und passende Werkzeuge"),
            ("mein-grow.html", "Plan & Termine", "Termine und Düngung für den ganzen Grow"),
            ("tagebuch.html", "Grow-Tagebuch", "Werte, Fotos, Controller-Daten"),
            ("datensicherung.html", "Datensicherung", "Daten sichern und aufs neue Handy holen"),
            ("zeltwaechter.html", "Zeltwächter", "Altes Handy bewacht Licht und Lüfter"),
            ("fernblick.html", "Fernblick", "Dein Zelt von überall live sehen"),
            ("sprachsteuerung.html", "Sprachsteuerung", "Fragen ohne Hände im Zelt")]),
        ("genetik", "🧬", "Genetik", "Sorten und Kreuzungen verstehen", [
            ("sorten.html", "Sorten-Lexikon", "Über 130 Sorten mit Stammbaum"),
            ("kreuzung.html", "Kreuzungs-Planer", "Was steckt in einer Kreuzung?")]),
        ("verein", "🏛", "Für Vereine", "Viele Zelte im Griff", [
            ("verein.html", "Vereins-Planer", "Düngepläne für alle Zelte"),
            ("vereins-leitstand.html", "Vereins-Leitstand", "Alle Zelte live auf einem Bildschirm")]),
    ],
    diagnose=("diagnose.html", "Foto hochladen, Ursache finden", "Gelbe Blätter, braune Spitzen, Flecken, Schimmel? Die Diagnose zeigt mögliche Ursachen mit Lösung.", "Zur Diagnose →",
              [("diagnose-magnesiummangel.html", "Magnesiummangel"), ("diagnose-stickstoffmangel.html", "Stickstoffmangel"), ("diagnose-ph-wert-falsch.html", "pH falsch"), ("diagnose-ueberduengung.html", "Überdüngung"), ("diagnose-spinnmilben.html", "Spinnmilben"), ("diagnose-grauschimmel.html", "Grauschimmel")]),
    ratgeber=("Ratgeber", "Kurz erklärt, mit dem passenden Rechner", [
        ("ratgeber-growzelt-komplettset.html", "Neu", "Growzelt Komplettset: Was muss drin sein?"),
        ("ratgeber-led-watt-growzelt.html", "Licht", "Wie viel Watt LED braucht mein Zelt?"),
        ("ratgeber-gelbe-blaetter.html", "Probleme", "Gelbe Blätter: Was steckt dahinter?"),
        ("ratgeber-ph-wert.html", "Düngen", "Der richtige pH-Wert beim Gießen"),
        ("ratgeber-wann-ernten.html", "Ernte", "Wann ist der richtige Zeitpunkt zum Ernten?")], ("ratgeber.html", "Alle Ratgeber →")),
    nl='''    <section class="n-nl" data-newsletter hidden><span class="n-emoji">📬</span><div><b>Grow-Plan per Mail</b><p>Jeden Montag die Düngermengen der Woche, auf Wunsch jeden Morgen der Grow-Guide.</p></div><a href="newsletter.html">Anmelden →</a></section>''',
    klappen=[("🧑‍🌾 Mein Setup: damit grow ich selbst", "Mein Setup"), ("⚠️ Die 5 häufigsten Anfängerfehler", "Die 5 häufigsten Anfängerfehler"), ("👋 Wer steckt dahinter?", "Wer steckt dahinter?")],
    extra_symbole={"heute.html": "mein-grow.html", "grow-starten.html": "setup-planer.html", "growzelt-groessen.html": "zelt-rechner.html", "vpd-tabelle.html": "vpd-rechner.html", "duengeschemata.html": "duenger-rechner.html"},
)

EN = dict(
    quelle="startseite_quelle_en.html", ziel="en/index.html", pre="../",
    dach="Free · no sign-up · right on your phone", h1a="Your grow.", h1b="Fully calculated.",
    unter="Calculators, plans and know-how for growing at home. From your first tent to harvest.",
    suche="Search: nutrients, fan, yellow leaves …", suche_label="Search calculators",
    schnell=[("start-grow.html", "🚀", "Start your grow"), ("diagnosis.html", "🔍", "Plant problem?"), ("nutrient-calculator.html", "🧪", "Nutrients in ml"), ("setup-planner.html", "🛒", "What do I need?")],
    neu_wort="New", neu=[("vacation-check.html", "Vacation check: leaving your plants alone"), ("sticky-trap-counter.html", "Sticky trap counter: AI counts pests"), ("tent-weather.html", "Tent weather forecast"), ("stretch-calculator.html", "Stretch calculator"), ("pot-weight.html", "Pot weight: water by weight"), ("tent-noise.html", "How loud is my tent?"), ("remote-view.html", "Remote view with “Ask your tent”"), ("light-leak-scanner.html", "Light leak scanner"), ("smell-forecast.html", "Smell forecast"), ("tent-guard.html", "Tent guard: an old phone watches your tent"), ("trichome-check.html", "Trichome check by photo"), ("electricity-price-light-schedule.html", "Light schedule by power price"), ("voice-assistant.html", "Voice assistant"), ("live-climate.html", "Live climate via Bluetooth"), ("diary.html#abzeichenKarte", "Grow badges")],
    bereiche="Sections", top_titel="Most used", top_unter="The calculators almost everyone needs", alle_titel="All tools", alle_wort="All",
    top=["nutrient-calculator.html", "vpd-calculator.html", "light-calculator.html", "watering-calculator.html", "harvest-calculator.html", "setup-planner.html"],
    gruppen=[
        ("planen", "🛒", "Plan", "Before the first plant goes in", [
            ("setup-planner.html", "Setup Planner", "Complete shopping list for your tent"),
            ("grow-tent-sizes.html", "Tent sizes", "2×2 to 8×4 ft at a glance"),
            ("electricity-cost-calculator.html", "Electricity cost", "What does your tent cost per month?"),
            ("grow-cost-calculator.html", "Grow cost", "Cost per grow and per gram"),
            ("electricity-price-light-schedule.html", "Power price light schedule", "Lights on when power is cheap")]),
        ("duengen", "🧪", "Feeding & watering", "Exactly the right amount", [
            ("nutrient-calculator.html", "Nutrient Calculator", "35 charts, ml per gallon or liter"),
            ("watering-calculator.html", "Watering Calculator", "How much and when to water?"),
            ("pot-weight.html", "Pot weight", "Water by weight"),
            ("vacation-check.html", "Vacation check", "Can your plants stay alone?"),
            ("ec-calculator.html", "EC Mixing", "Mix tap and RO water"),
            ("dwc-calculator.html", "DWC Calculator", "Nutrient solution for hydro"),
            ("feeding-charts.html", "All feeding charts", "Tables for every brand")]),
        ("klima", "🌡️", "Climate & light", "The right climate in your tent", [
            ("vpd-calculator.html", "VPD Calculator", "Are temperature and humidity right?"),
            ("vpd-chart.html", "VPD chart", "Read it off for every stage"),
            ("light-calculator.html", "Light Calculator", "PPFD and DLI for your light"),
            ("stretch-calculator.html", "Stretch calculator", "Will the plant still fit under the light in flower?"),
            ("grow-tent-calculator.html", "Exhaust Calculator", "Fan and filter for your tent"),
            ("heating-cooling-calculator.html", "Heating & cooling", "Too cold in winter, too hot in summer?"),
            ("tent-weather.html", "Tent weather forecast", "How cold will your tent get the next days?"),
            ("live-climate.html", "Live climate", "VPD live from a Bluetooth sensor"),
            ("light-leak-scanner.html", "Light leak scanner", "Find light gaps with your camera"),
            ("tent-noise.html", "How loud is my tent?", "Measure noise with your phone")]),
        ("probleme", "🔍", "Fix problems", "When your plant needs help", []),
        ("ernte", "✂️", "Harvest", "Ready at the right time", [
            ("harvest-calculator.html", "Harvest Calculator", "When will your plant be ready?"),
            ("yield-calculator.html", "Yield Calculator", "What's realistic?"),
            ("trichome-check.html", "Trichome check", "Photo through a loupe, AI estimates ripeness"),
            ("smell-forecast.html", "Smell forecast", "Will the smell drift to the neighbours?"),
            ("drying-calculator.html", "Drying Calculator", "Drying and curing")]),
        ("begleiten", "🌱", "Grow companion", "Track, remind, monitor", [
            ("start-grow.html", "Start your grow", "Set everything up in 2 minutes"),
            ("today.html", "Cockpit", "Today's tasks and the right tools"),
            ("my-grow.html", "Plan & dates", "Dates and feeding for the whole grow"),
            ("diary.html", "Grow Diary", "Values, photos, controller data"),
            ("backup.html", "Backup", "Save your data and move it to a new phone"),
            ("tent-guard.html", "Tent guard", "An old phone watches light and fan"),
            ("remote-view.html", "Remote view", "See your tent live from anywhere"),
            ("voice-assistant.html", "Voice assistant", "Hands-free answers in the tent")]),
        ("genetik", "🧬", "Genetics", "Understand strains and crosses", [
            ("strains.html", "Strain Library", "130+ strains with family trees"),
            ("cross-planner.html", "Cross Planner", "What's in a cross?")]),
    ],
    diagnose=("diagnosis.html", "Upload a photo, find the cause", "Yellow leaves, brown tips, spots, mold? The diagnosis shows possible causes with a fix.", "Open the diagnosis →",
              [("diagnosis-magnesium-deficiency.html", "Magnesium deficiency"), ("diagnosis-nitrogen-deficiency.html", "Nitrogen deficiency"), ("diagnosis-ph-lockout.html", "pH lockout"), ("diagnosis-nutrient-burn.html", "Nutrient burn"), ("diagnosis-spider-mites.html", "Spider mites"), ("diagnosis-bud-rot.html", "Bud rot")]),
    ratgeber=("Guides", "Short and clear, with the right calculator", [
        ("guide-grow-tent-kit.html", "New", "Grow tent kit: what should be included?"),
        ("guide-led-watts-grow-tent.html", "Light", "How many LED watts does my tent need?"),
        ("guide-yellow-leaves.html", "Problems", "Yellow leaves: what's behind them?"),
        ("guide-ph.html", "Feeding", "The right pH for watering"),
        ("guide-when-to-harvest.html", "Harvest", "When is the right time to harvest?")], ("guides.html", "All guides →")),
    nl="",
    klappen=[("⚠️ The 5 most common beginner mistakes", "The 5 most common beginner mistakes"), ("👋 Who's behind this?", "Who's behind this?")],
    extra_symbole={"today.html": "my-grow.html", "start-grow.html": "setup-planner.html", "grow-tent-sizes.html": "grow-tent-calculator.html", "vpd-chart.html": "vpd-calculator.html", "feeding-charts.html": "nutrient-calculator.html"},
)


def bauen(L):
    src = (ROOT / "werkzeuge" / L["quelle"]).read_text(encoding="utf-8")
    kopf = src[:src.index("</head>")]
    kopf = re.sub(r'\s*<link rel="stylesheet" href="(\.\./)?start-neu\.css[^"]*">', "", kopf)
    nav = re.search(r'  <nav class="kopfleiste".*?</nav>\n', src, re.S).group(0)
    fuss = re.search(r'  <footer>.*?</footer>\n', src, re.S).group(0)
    ende_fuss = src.index("</footer>") + len("</footer>\n")
    skripte = src[ende_fuss:src.index("</body>")]
    skripte = re.sub(r'\s*<script src="(\.\./)?start-neu\.js[^"]*"></script>', "", skripte)

    symbol = {m.group(1): m.group(2) for m in re.finditer(r'<a class="kachel[^"]*" href="([^"]+)">\s*<div class="symbol">(.*?)</div>', src, re.S)}
    for neu, alt in L["extra_symbole"].items():
        symbol[neu] = symbol.get(alt, "")
    symbol["kreuzung.html"] = symbol["cross-planner.html"] = KREUZ_SVG
    for href, k in NEU_ZUORDNUNG.items():
        symbol.setdefault(href, NEU_SYMBOLE[k])

    def abschnitt(titel):
        m = re.search(r'    <section class="card"[^>]*>\s*<h2>' + re.escape(titel) + r'.*?</section>\n', src, re.S)
        inhalt = re.sub(r'^\s*<section class="card"[^>]*>\s*<h2>.*?</h2>', "", m.group(0), flags=re.S).replace("</section>", "").strip()
        return inhalt

    kachel = lambda href, name, text: f'<a class="n-kachel" href="{href}"><span class="n-symbol">{symbol.get(href, "")}</span><b>{name}</b><span class="n-text">{text}</span></a>'
    d = L["diagnose"]
    diagnose = f'''<div class="n-diagnose"><a class="n-diagnose-link" href="{d[0]}"><span class="n-emoji">📸</span><span><b>{d[1]}</b><span>{d[2]}</span></span><em>{d[3]}</em></a>
        <div class="n-chips">{"".join(f'<a href="{h}">{t}</a>' for h, t in d[4])}</div></div>'''
    # versteckte Kachel, damit die Suche die Diagnose findet
    diagnose += f'<div class="n-reihe" hidden>{kachel(d[0], "Mangel-Diagnose" if L is DE else "Deficiency Diagnosis", d[1])}</div>'

    gruppen = "\n".join(f'''    <section class="n-gruppe" id="g-{k}">
      <div class="n-gruppe-kopf"><h2><span aria-hidden="true">{emo}</span> {titel}</h2><p>{unter}</p></div>
      {diagnose if k == "probleme" else f'<div class="n-reihe">{"".join(kachel(*x) for x in liste)}</div>'}
    </section>''' for k, emo, titel, unter, liste in L["gruppen"])

    rt, ru, artikel, (alle_href, alle_text) = L["ratgeber"]
    ratgeber = f'''    <section class="n-gruppe" id="g-ratgeber">
      <div class="n-gruppe-kopf"><h2><span aria-hidden="true">📚</span> {rt}</h2><p>{ru}</p></div>
      <div class="n-reihe n-ratgeber">{"".join(f'<a class="n-artikel" href="{h}"><small>{k}</small><b>{t}</b></a>' for h, k, t in artikel)}<a class="n-artikel n-alle" href="{alle_href}"><b>{alle_text}</b></a></div>
    </section>'''

    klappen = "\n".join(f'''    <details class="n-klappe"><summary>{t}</summary>
      <div class="n-klappe-inhalt">{abschnitt(q)}</div>
    </details>''' for t, q in L["klappen"])

    sprung = f'<a href="#g-alle" class="n-alle-reiter">{L["alle_wort"]}</a>' + "".join(f'<a href="#g-{k}">{emo} {t}</a>' for k, emo, t, _, _ in L["gruppen"])
    alle_k = {h: (n, tx) for _, _, _, _, liste in L["gruppen"] for h, n, tx in liste}
    top = f'''    <section class="n-gruppe n-top" id="g-top">
      <div class="n-gruppe-kopf"><h2><span aria-hidden="true">⭐</span> {L["top_titel"]}</h2><p>{L["top_unter"]}</p></div>
      <div class="n-reihe">{"".join(kachel(h, *alle_k[h]) for h in L["top"] if h in alle_k)}</div>
    </section>
    <h2 class="n-alle-titel" id="g-alle">🧰 {L["alle_titel"]}</h2>'''
    # Daten aus werkzeuge/bereiche.py (eine Liste für Menü, Rechner-Übersicht und Startseite)
    i = 1 if en else 0
    sym = lambda k: f'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{B.SYMBOLE[k]}</svg>'
    anzahl = sum(1 for _, _, *r in B.KATEGORIEN for w in r[4] if w[i])
    rechner_seite = t("rechner.html", "calculators.html")
    themen_chips = "".join(f'<a href="{rechner_seite}#{k}"><span aria-hidden="true">{emo}</span> {_html.escape(r[i])}</a>' for k, emo, *r in B.KATEGORIEN)
    bereiche_kacheln = "".join(
        f'<a class="s2-bereich" href="{zen if en else zde}"><span class="s2-sym">{sym("zelt" if sk == "zelt" else sk)}</span><span class="s2-zt"><b>{_html.escape(nen if en else nde)}</b><span class="n-text">{_html.escape(ten if en else tde)}</span></span>{PFEIL}</a>'
        for k, sk, nde, nen, zde, zen, tde, ten, _ in B.BEREICHE if k != "grow" and (nen if en else nde))
    werkzeuge = [{"h": w[i], "n": w[2 + i], "x": w[4 + i]} for _, _, *r in B.KATEGORIEN for w in r[4] if w[i]]
    werkzeuge += [{"h": h, "n": tx, "x": t("Diagnose", "Diagnosis")} for h, tx in d[4]]
    werkzeuge += [{"h": zen if en else zde, "n": nen if en else nde, "x": ten if en else tde} for k, sk, nde, nen, zde, zen, tde, ten, _ in B.BEREICHE if (nen if en else nde)]
    # Unterseiten der Bereiche (z. B. Grow-Lexikon) auch über die Suche finden
    schon = {w["h"] for w in werkzeuge}
    for k, sk, nde, nen, zde, zen, tde, ten, unter in B.BEREICHE:
        for lde, len_, tde2, ten2 in unter:
            h = len_ if en else lde
            if h and h not in schon and (ten2 if en else tde2):
                werkzeuge.append({"h": h, "n": ten2 if en else tde2, "x": nen if en else nde}); schon.add(h)
    suchdaten = json.dumps(werkzeuge, ensure_ascii=False).replace("</", "<\\/")
    versprechen = "".join(f'<li><b>{a}</b><span>{b}</span></li>' for a, b in (
        (t("Kostenlos, ohne Konto", "Free, no account"), t("Alle Rechner, Cockpit und Tagebuch ohne Anmeldung.", "All calculators, cockpit and diary without signing up.")),
        (t("Deine Daten bleiben bei dir", "Your data stays with you"), t("Alles liegt nur in deinem Browser. Mit der Datensicherung nimmst du es mit.", "Everything stays in your browser. Take it with you using the backup.")),
        (t("Auch offline als App", "Works offline as an app"), t("Auf den Startbildschirm legen, dann klappt es auch ohne Netz im Keller.", "Add it to your home screen and it works without signal in the basement."))))
    p = L["pre"]
    seite = kopf + f'''  <link rel="stylesheet" href="{p}start-neu.css?v=3">
</head>
<body class="neu-start">
''' + nav + f'''
  <header class="n-held">
    <div class="n-glow" aria-hidden="true"></div>
    <p class="n-dach">{L["dach"]}</p>
    <h1>{L["h1a"]}<br><span>{L["h1b"]}</span></h1>
    <p class="n-unter">{L["unter"]}</p>
    <div class="n-suche"><input type="search" id="nSuche" placeholder="{L["suche"]}" aria-label="{L["suche_label"]}" autocomplete="off"><div class="n-treffer" id="nTreffer" hidden></div></div>
    <div class="n-schnell">{"".join(f'<a href="{h}"><span>{e}</span>{t}</a>' for h, e, t in L["schnell"])}</div>
  </header>

  <main class="n-main">
    <nav class="n-neu" aria-label="{L["neu_wort"]}"><b>{L["neu_wort"]}</b>{"".join(f'<a href="{h}">{t}</a>' for h, t in L["neu"])}</nav>

    <div id="willkommen"></div>

{top}
    <nav class="n-sprung" aria-label="{L["bereiche"]}">{sprung}</nav>

{gruppen}

{ratgeber}

{L["nl"]}

{klappen}
  </main>

''' + fuss + skripte + f'''  <script src="{p}start-neu.js?v=6"></script>
</body>
</html>
'''
    (ROOT / L["ziel"]).write_text(seite, encoding="utf-8")
    print("geschrieben:", L["ziel"])



# ---------------------------------------------------------------- Startseite v2 (ruhiger, mobil zuerst)
def bauen_v2(L, ziel):
    """Neue Startseite: Kopf mit Suche + 3 Schnellaufgaben, persönlicher Bereich (Grow + Favoriten),
    Beliebte Rechner als 2er-Raster, Alle Werkzeuge als aufklappbare Themen, Neu, Ratgeber, Newsletter, Über uns."""
    src = (ROOT / "werkzeuge" / L["quelle"]).read_text(encoding="utf-8")
    kopf = src[:src.index("</head>")]
    kopf = re.sub(r'\s*<link rel="stylesheet" href="(\.\./)?start-neu\.css[^"]*">', "", kopf)
    if ziel != L["ziel"]:
        kopf = kopf.replace("<head>", '<head>\n  <meta name="robots" content="noindex">', 1)
    nav = re.search(r'  <nav class="kopfleiste".*?</nav>\n', src, re.S).group(0)
    fuss = re.search(r'  <footer>.*?</footer>\n', src, re.S).group(0)
    ende_fuss = src.index("</footer>") + len("</footer>\n")
    skripte = src[ende_fuss:src.index("</body>")]
    skripte = re.sub(r'\s*<script src="(\.\./)?(start-neu|startseite)\.js[^"]*"></script>', "", skripte)
    symbol = {m.group(1): m.group(2) for m in re.finditer(r'<a class="kachel[^"]*" href="([^"]+)">\s*<div class="symbol">(.*?)</div>', src, re.S)}
    for neu, alt in L["extra_symbole"].items():
        symbol[neu] = symbol.get(alt, "")
    symbol["kreuzung.html"] = symbol["cross-planner.html"] = KREUZ_SVG
    for href, k in NEU_ZUORDNUNG.items():
        symbol.setdefault(href, NEU_SYMBOLE[k])
    def abschnitt(titel):
        m = re.search(r'    <section class="card"[^>]*>\s*<h2>' + re.escape(titel) + r'.*?</section>\n', src, re.S)
        return re.sub(r'^\s*<section class="card"[^>]*>\s*<h2>.*?</h2>', "", m.group(0), flags=re.S).replace("</section>", "").strip()
    en = L is EN
    t = lambda de, e: e if en else de
    PFEIL = '<svg class="s2-pfeil" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>'
    karte = lambda h, n, tx: f'<a class="s2-karte n-kachel" href="{h}"><span class="s2-sym">{symbol.get(h, "")}</span><b>{n}</b><span class="n-text">{tx}</span></a>'
    zeile = lambda h, n, tx: f'<li><a class="s2-zeile n-kachel" href="{h}"><span class="s2-sym">{symbol.get(h, "")}</span><span class="s2-zt"><b>{n}</b><span class="n-text">{tx}</span></span>{PFEIL}</a></li>'
    alle_k = {h: (n, tx) for _, _, _, _, liste in L["gruppen"] for h, n, tx in liste}

    schnell = [x for x in L["schnell"] if not x[0].startswith(("grow-starten", "start-grow"))][:3]
    beliebt = "".join(karte(h, *alle_k[h]) for h in L["top"] if h in alle_k)
    d = L["diagnose"]
    rt, ru, artikel, (alle_href, alle_text) = L["ratgeber"]
    ratgeber = f'''    <section class="n-gruppe" id="g-ratgeber">
      <div class="n-gruppe-kopf"><h2><span aria-hidden="true">📚</span> {rt}</h2><p>{ru}</p></div>
      <div class="n-reihe n-ratgeber">{"".join(f'<a class="n-artikel" href="{h}"><small>{k}</small><b>{t}</b></a>' for h, k, t in artikel)}<a class="n-artikel n-alle" href="{alle_href}"><b>{alle_text}</b></a></div>
    </section>'''

    klappen = "\n".join(f'''    <details class="n-klappe"><summary>{t}</summary>
      <div class="n-klappe-inhalt">{abschnitt(q)}</div>
    </details>''' for t, q in L["klappen"])

    sprung = f'<a href="#g-alle" class="n-alle-reiter">{L["alle_wort"]}</a>' + "".join(f'<a href="#g-{k}">{emo} {t}</a>' for k, emo, t, _, _ in L["gruppen"])
    alle_k = {h: (n, tx) for _, _, _, _, liste in L["gruppen"] for h, n, tx in liste}
    top = f'''    <section class="n-gruppe n-top" id="g-top">
      <div class="n-gruppe-kopf"><h2><span aria-hidden="true">⭐</span> {L["top_titel"]}</h2><p>{L["top_unter"]}</p></div>
      <div class="n-reihe">{"".join(kachel(h, *alle_k[h]) for h in L["top"] if h in alle_k)}</div>
    </section>
    <h2 class="n-alle-titel" id="g-alle">🧰 {L["alle_titel"]}</h2>'''
    # Daten aus werkzeuge/bereiche.py (eine Liste für Menü, Rechner-Übersicht und Startseite)
    i = 1 if en else 0
    sym = lambda k: f'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{B.SYMBOLE[k]}</svg>'
    anzahl = sum(1 for _, _, *r in B.KATEGORIEN for w in r[4] if w[i])
    rechner_seite = t("rechner.html", "calculators.html")
    themen_chips = "".join(f'<a href="{rechner_seite}#{k}"><span aria-hidden="true">{emo}</span> {_html.escape(r[i])}</a>' for k, emo, *r in B.KATEGORIEN)
    bereiche_kacheln = "".join(
        f'<a class="s2-bereich" href="{zen if en else zde}"><span class="s2-sym">{sym("zelt" if sk == "zelt" else sk)}</span><span class="s2-zt"><b>{_html.escape(nen if en else nde)}</b><span class="n-text">{_html.escape(ten if en else tde)}</span></span>{PFEIL}</a>'
        for k, sk, nde, nen, zde, zen, tde, ten, _ in B.BEREICHE if k != "grow" and (nen if en else nde))
    werkzeuge = [{"h": w[i], "n": w[2 + i], "x": w[4 + i]} for _, _, *r in B.KATEGORIEN for w in r[4] if w[i]]
    werkzeuge += [{"h": h, "n": tx, "x": t("Diagnose", "Diagnosis")} for h, tx in d[4]]
    werkzeuge += [{"h": zen if en else zde, "n": nen if en else nde, "x": ten if en else tde} for k, sk, nde, nen, zde, zen, tde, ten, _ in B.BEREICHE if (nen if en else nde)]
    # Unterseiten der Bereiche (z. B. Grow-Lexikon) auch über die Suche finden
    schon = {w["h"] for w in werkzeuge}
    for k, sk, nde, nen, zde, zen, tde, ten, unter in B.BEREICHE:
        for lde, len_, tde2, ten2 in unter:
            h = len_ if en else lde
            if h and h not in schon and (ten2 if en else tde2):
                werkzeuge.append({"h": h, "n": ten2 if en else tde2, "x": nen if en else nde}); schon.add(h)
    suchdaten = json.dumps(werkzeuge, ensure_ascii=False).replace("</", "<\\/")
    versprechen = "".join(f'<li><b>{a}</b><span>{b}</span></li>' for a, b in (
        (t("Kostenlos, ohne Konto", "Free, no account"), t("Alle Rechner, Cockpit und Tagebuch ohne Anmeldung.", "All calculators, cockpit and diary without signing up.")),
        (t("Deine Daten bleiben bei dir", "Your data stays with you"), t("Alles liegt nur in deinem Browser. Mit der Datensicherung nimmst du es mit.", "Everything stays in your browser. Take it with you using the backup.")),
        (t("Auch offline als App", "Works offline as an app"), t("Auf den Startbildschirm legen, dann klappt es auch ohne Netz im Keller.", "Add it to your home screen and it works without signal in the basement."))))
    p = L["pre"]
    seite = kopf + f'''  <link rel="stylesheet" href="{p}start-neu.css?v=3">
</head>
<body class="neu-start">
''' + nav + f'''
  <header class="n-held">
    <div class="n-glow" aria-hidden="true"></div>
    <p class="n-dach">{L["dach"]}</p>
    <h1>{L["h1a"]}<br><span>{L["h1b"]}</span></h1>
    <p class="n-unter">{L["unter"]}</p>
    <div class="n-suche"><input type="search" id="nSuche" placeholder="{L["suche"]}" aria-label="{L["suche_label"]}" autocomplete="off"><div class="n-treffer" id="nTreffer" hidden></div></div>
    <div class="n-schnell">{"".join(f'<a href="{h}"><span>{e}</span>{t}</a>' for h, e, t in L["schnell"])}</div>
  </header>

  <main class="n-main">
    <nav class="n-neu" aria-label="{L["neu_wort"]}"><b>{L["neu_wort"]}</b>{"".join(f'<a href="{h}">{t}</a>' for h, t in L["neu"])}</nav>

    <div id="willkommen"></div>

{top}
    <nav class="n-sprung" aria-label="{L["bereiche"]}">{sprung}</nav>

{gruppen}

{ratgeber}

{L["nl"]}

{klappen}
  </main>

''' + fuss + skripte + f'''  <script src="{p}start-neu.js?v=6"></script>
</body>
</html>
'''
    (ROOT / L["ziel"]).write_text(seite, encoding="utf-8")
    print("geschrieben:", L["ziel"])



# ---------------------------------------------------------------- Startseite v2 (ruhiger, mobil zuerst)
def bauen_v2(L, ziel):
    """Neue Startseite: Kopf mit Suche + 3 Schnellaufgaben, persönlicher Bereich (Grow + Favoriten),
    Beliebte Rechner als 2er-Raster, Alle Werkzeuge als aufklappbare Themen, Neu, Ratgeber, Newsletter, Über uns."""
    src = (ROOT / "werkzeuge" / L["quelle"]).read_text(encoding="utf-8")
    kopf = src[:src.index("</head>")]
    kopf = re.sub(r'\s*<link rel="stylesheet" href="(\.\./)?start-neu\.css[^"]*">', "", kopf)
    if ziel != L["ziel"]:
        kopf = kopf.replace("<head>", '<head>\n  <meta name="robots" content="noindex">', 1)
    nav = re.search(r'  <nav class="kopfleiste".*?</nav>\n', src, re.S).group(0)
    fuss = re.search(r'  <footer>.*?</footer>\n', src, re.S).group(0)
    ende_fuss = src.index("</footer>") + len("</footer>\n")
    skripte = src[ende_fuss:src.index("</body>")]
    skripte = re.sub(r'\s*<script src="(\.\./)?(start-neu|startseite)\.js[^"]*"></script>', "", skripte)
    symbol = {m.group(1): m.group(2) for m in re.finditer(r'<a class="kachel[^"]*" href="([^"]+)">\s*<div class="symbol">(.*?)</div>', src, re.S)}
    for neu, alt in L["extra_symbole"].items():
        symbol[neu] = symbol.get(alt, "")
    symbol["kreuzung.html"] = symbol["cross-planner.html"] = KREUZ_SVG
    for href, k in NEU_ZUORDNUNG.items():
        symbol.setdefault(href, NEU_SYMBOLE[k])
    def abschnitt(titel):
        m = re.search(r'    <section class="card"[^>]*>\s*<h2>' + re.escape(titel) + r'.*?</section>\n', src, re.S)
        return re.sub(r'^\s*<section class="card"[^>]*>\s*<h2>.*?</h2>', "", m.group(0), flags=re.S).replace("</section>", "").strip()
    en = L is EN
    t = lambda de, e: e if en else de
    PFEIL = '<svg class="s2-pfeil" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>'
    karte = lambda h, n, tx: f'<a class="s2-karte n-kachel" href="{h}"><span class="s2-sym">{symbol.get(h, "")}</span><b>{n}</b><span class="n-text">{tx}</span></a>'
    zeile = lambda h, n, tx: f'<li><a class="s2-zeile n-kachel" href="{h}"><span class="s2-sym">{symbol.get(h, "")}</span><span class="s2-zt"><b>{n}</b><span class="n-text">{tx}</span></span>{PFEIL}</a></li>'
    alle_k = {h: (n, tx) for _, _, _, _, liste in L["gruppen"] for h, n, tx in liste}

    schnell = [x for x in L["schnell"] if not x[0].startswith(("grow-starten", "start-grow"))][:3]
    beliebt = "".join(karte(h, *alle_k[h]) for h in L["top"] if h in alle_k)
    d = L["diagnose"]
    themen = []
    for k, emo, titel, unter, liste in L["gruppen"]:
        if k == "probleme":
            inhalt = f'''<a class="s2-diagnose n-kachel" href="{d[0]}"><span class="s2-sym">📸</span><span class="s2-zt"><b>{d[1]}</b><span class="n-text">{d[2]}</span></span>{PFEIL}</a>
            <div class="s2-chips n-chips">{"".join(f'<a href="{h}">{tx}</a>' for h, tx in d[4])}</div>'''
            anzahl = t("Diagnose + 6 Mängel", "Diagnosis + 6 issues")
        else:
            inhalt = f'<ul class="s2-liste">{"".join(zeile(*x) for x in liste)}</ul>'
            anzahl = f'{len(liste)} {t("Werkzeuge", "tools") if len(liste) != 1 else t("Werkzeug", "tool")}'
        themen.append(f'''<details class="s2-thema" id="g-{k}"><summary><span class="s2-emo" aria-hidden="true">{emo}</span><span class="s2-zt"><b>{titel}</b><small>{unter} · {anzahl}</small></span><span class="s2-plus" aria-hidden="true"></span></summary>
          <div class="s2-thema-inhalt">{inhalt}</div></details>''')
    rt, ru, artikel, (alle_href, alle_text) = L["ratgeber"]
    neu = "".join(f'<li><a class="s2-neu-zeile" href="{h}"><span class="s2-punkt" aria-hidden="true"></span><span>{tx}</span>{PFEIL}</a></li>' for h, tx in L["neu"][:4])
    nl = ""
    if L["nl"]:
        nl = f'''    <section class="s2-nl" data-newsletter hidden>
      <div class="s2-nl-kopf"><span aria-hidden="true">📬</span><b>{t("Grow-Plan per Mail", "Grow plan by email")}</b></div>
      <p>{t("Jeden Montag die Düngermengen der Woche, auf Wunsch jeden Morgen der Grow-Guide. Kostenlos, jederzeit abbestellbar.", "Every Monday the week's nutrient amounts.")}</p>
      <a class="s2-knopf s2-voll" href="newsletter.html">{t("Kostenlos anmelden", "Sign up free")}</a>
    </section>'''
    ueber = "".join(f'''<details class="s2-thema s2-ueber"><summary><span class="s2-zt"><b>{tl}</b></span><span class="s2-plus" aria-hidden="true"></span></summary>
          <div class="s2-thema-inhalt s2-text">{abschnitt(q)}</div></details>''' for tl, q in L["klappen"])
    # Daten aus werkzeuge/bereiche.py (eine Liste für Menü, Rechner-Übersicht und Startseite)
    i = 1 if en else 0
    sym = lambda k: f'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{B.SYMBOLE[k]}</svg>'
    anzahl = sum(1 for _, _, *r in B.KATEGORIEN for w in r[4] if w[i])
    rechner_seite = t("rechner.html", "calculators.html")
    themen_chips = "".join(f'<a href="{rechner_seite}#{k}"><span aria-hidden="true">{emo}</span> {_html.escape(r[i])}</a>' for k, emo, *r in B.KATEGORIEN)
    bereiche_kacheln = "".join(
        f'<a class="s2-bereich" href="{zen if en else zde}"><span class="s2-sym">{sym("zelt" if sk == "zelt" else sk)}</span><span class="s2-zt"><b>{_html.escape(nen if en else nde)}</b><span class="n-text">{_html.escape(ten if en else tde)}</span></span>{PFEIL}</a>'
        for k, sk, nde, nen, zde, zen, tde, ten, _ in B.BEREICHE if k != "grow" and (nen if en else nde))
    werkzeuge = [{"h": w[i], "n": w[2 + i], "x": w[4 + i]} for _, _, *r in B.KATEGORIEN for w in r[4] if w[i]]
    werkzeuge += [{"h": h, "n": tx, "x": t("Diagnose", "Diagnosis")} for h, tx in d[4]]
    werkzeuge += [{"h": zen if en else zde, "n": nen if en else nde, "x": ten if en else tde} for k, sk, nde, nen, zde, zen, tde, ten, _ in B.BEREICHE if (nen if en else nde)]
    # Unterseiten der Bereiche (z. B. Grow-Lexikon) auch über die Suche finden
    schon = {w["h"] for w in werkzeuge}
    for k, sk, nde, nen, zde, zen, tde, ten, unter in B.BEREICHE:
        for lde, len_, tde2, ten2 in unter:
            h = len_ if en else lde
            if h and h not in schon and (ten2 if en else tde2):
                werkzeuge.append({"h": h, "n": ten2 if en else tde2, "x": nen if en else nde}); schon.add(h)
    suchdaten = json.dumps(werkzeuge, ensure_ascii=False).replace("</", "<\\/")
    versprechen = "".join(f'<li><b>{a}</b><span>{b}</span></li>' for a, b in (
        (t("Kostenlos, ohne Konto", "Free, no account"), t("Alle Rechner, Cockpit und Tagebuch ohne Anmeldung.", "All calculators, cockpit and diary without signing up.")),
        (t("Deine Daten bleiben bei dir", "Your data stays with you"), t("Alles liegt nur in deinem Browser. Mit der Datensicherung nimmst du es mit.", "Everything stays in your browser. Take it with you using the backup.")),
        (t("Auch offline als App", "Works offline as an app"), t("Auf den Startbildschirm legen, dann klappt es auch ohne Netz im Keller.", "Add it to your home screen and it works without signal in the basement."))))
    p = L["pre"]
    seite = kopf + f'''  <link rel="stylesheet" href="{p}start-v2.css?v=3">
</head>
<body class="neu-start s2">
''' + nav + f'''
  <header class="s2-held">
    <div class="s2-glow" aria-hidden="true"></div>
    <h1>{L["h1a"]} <span>{L["h1b"]}</span></h1>
    <p class="s2-unter">{L["unter"]}</p>
    <div class="s2-suche"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/></svg><input type="search" id="s2Suche" placeholder="{L["suche"]}" aria-label="{L["suche_label"]}" autocomplete="off"><div class="s2-treffer" id="s2Treffer" hidden></div></div>
    <nav class="s2-schnell" aria-label="{t("Schnell starten", "Quick start")}">{"".join(f'<a href="{h}"><span aria-hidden="true">{e}</span>{tx}</a>' for h, e, tx in schnell)}</nav>
  </header>

  <main class="s2-main">
    <div class="s2-einstiege">
    <section class="s2-du" id="s2Du" aria-label="{t("Mein Grow", "My grow")}">
      <div class="s2-start">
        <div><span class="s2-marke">{sym("grow")} {t("Mein Grow", "My grow")}</span><b>{t("Starte deinen Grow", "Start your grow")}</b><p>{t("Ein paar kurze Fragen, danach kennt jeder Rechner dein Setup und du siehst jeden Tag im Cockpit, was ansteht.", "A few short questions, then every calculator knows your setup and the cockpit shows what's due each day.")}</p></div>
        <a class="s2-knopf s2-voll" href="{t("grow-starten.html", "start-grow.html")}">🚀 {t("Grow starten", "Start your grow")}</a>
      </div>
    </section>
    <section class="s2-rechner" aria-labelledby="s2RechnerTitel">
      <span class="s2-marke">{sym("rechner")} {t("Rechner", "Calculators")}</span>
      <b id="s2RechnerTitel">{t(f"{anzahl} Rechner in 7 Themen", f"{anzahl} calculators in 7 topics")}</b>
      <div class="s2-themen-chips">{themen_chips}</div>
      <a class="s2-knopf s2-leise s2-voll" href="{t("rechner.html", "calculators.html")}">{t("Alle Rechner ansehen", "See all calculators")} →</a>
    </section>
    </div>

    <section class="s2-block" id="s2Beliebt">
      <div class="s2-kopfzeile"><h2>{t("Beliebte Rechner", "Popular calculators")}</h2></div>
      <div class="s2-raster">{beliebt}</div>
    </section>

    <section class="s2-block" id="s2Bereiche">
      <div class="s2-kopfzeile"><h2>{t("Alles für deinen Grow", "Everything for your grow")}</h2><p>{t("Die Bereiche der Plattform, vom ersten Zelt bis zur Ernte", "The sections of the platform, from your first tent to harvest")}</p></div>
      <div class="s2-bereiche">{bereiche_kacheln}</div>
    </section>

    <section class="s2-block" id="s2Neu">
      <div class="s2-kopfzeile"><h2>✨ {t("Neu dabei", "New")}</h2></div>
      <ul class="s2-neu">{neu}</ul>
    </section>

    <section class="s2-block" id="g-ratgeber">
      <div class="s2-kopfzeile"><h2>{t("Wissen & Ratgeber", "Knowledge & guides")}</h2><a href="{alle_href}">{t("Alle", "All")} →</a></div>
      <ul class="s2-artikel">{"".join(f'<li><a class="n-artikel" href="{h}"><small>{k}</small><b>{tx}</b>{PFEIL}</a></li>' for h, k, tx in artikel)}</ul>
    </section>

{nl}

    <section class="s2-block">
      <div class="s2-kopfzeile"><h2>{t("Über Grow-Rechner", "About Grow Calculator")}</h2></div>
      <ul class="s2-versprechen">{versprechen}</ul>
      <div class="s2-themen">{ueber}</div>
    </section>
  </main>

''' + fuss + skripte + f'''  <script type="application/json" id="s2Werkzeuge">{suchdaten}</script>
  <script src="{p}start-v2.js?v=2"></script>
</body>
</html>
'''
    (ROOT / ziel).write_text(seite, encoding="utf-8")
    print("geschrieben:", ziel)

if __name__ == "__main__":
    import sys as _sys
    if "--alt" in _sys.argv:          # alte Startseite (Kachel-Reihen), nur zum Vergleich
        for sprache in (DE, EN):
            bauen(sprache)
    else:                              # aktuelle Startseite (v2, ruhiger, mobil zuerst)
        for sprache in (DE, EN):
            bauen_v2(sprache, sprache["ziel"])
