# Neue Startseite im dunklen Grow-Room-Look als TESTSEITE: start-test.html (noindex, nirgends verlinkt).
# Übernimmt Navigation, Symbole der Rechner, Setup, Ratgeber, Anfängerfehler, "Wer steckt dahinter" und Fußzeile
# aus index.html und ordnet die Rechner nach Grow-Phasen in wischbaren Reihen. Stil: start-neu.css
# Aufruf: python3 werkzeuge/startseite_neu.py
import re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
idx = (ROOT / "index.html").read_text(encoding="utf-8")

kopf = idx[:idx.index("</head>")]
kopf = kopf.replace('<link rel="canonical" href="https://grow-rechner.com/">', '<meta name="robots" content="noindex, nofollow">\n  <link rel="canonical" href="https://grow-rechner.com/">')
nav = re.search(r'  <nav class="kopfleiste".*?</nav>\n', idx, re.S).group(0)
fuss = re.search(r'  <footer>.*?</footer>\n', idx, re.S).group(0)
skripte = idx[idx.index("  <!-- Cloudflare Web Analytics"):idx.index("</body>")]
skripte = skripte.replace('<script src="startseite.js?v=8"></script>\n', "")

def abschnitt(titel):
    m = re.search(r'    <section class="card"[^>]*>\s*<h2>' + re.escape(titel) + r'.*?</section>\n', idx, re.S)
    return m.group(0)

# Symbole der Rechner aus den Kacheln
symbol = {m.group(1): m.group(2) for m in re.finditer(r'<a class="kachel[^"]*" href="([^"]+)">\s*<div class="symbol">(.*?)</div>', idx, re.S)}
symbol["kreuzung.html"] = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="12" cy="19" r="2.5"/><path d="M6 7.5c0 5 6 4 6 9M18 7.5c0 5-6 4-6 9"/></svg>'
symbol["growzelt-groessen.html"] = symbol["zelt-rechner.html"]
symbol["vpd-tabelle.html"] = symbol["vpd-rechner.html"]
symbol["duengeschemata.html"] = symbol["duenger-rechner.html"]

GRUPPEN = [
    ("planen", "🛒", "Planen", "Bevor die erste Pflanze steht", [
        ("setup-planer.html", "Setup-Planer", "Komplette Einkaufsliste fürs Zelt"),
        ("growzelt-groessen.html", "Zeltgrößen", "60×60 bis 240×120 im Überblick"),
        ("stromkosten-rechner.html", "Stromkosten", "Was kostet dein Zelt im Monat?"),
        ("kosten-rechner.html", "Grow-Kosten", "Kosten pro Grow und pro Gramm"),
        ("outdoor-kalender.html", "Outdoor-Kalender", "Zeitplan für draußen, mit Wetter"),
    ]),
    ("duengen", "🧪", "Düngen & Gießen", "Genau die richtige Menge", [
        ("duenger-rechner.html", "Dünger-Rechner", "35 Schemata, ml pro Kanne"),
        ("giess-rechner.html", "Gieß-Rechner", "Wie viel und wann gießen?"),
        ("ec-rechner.html", "EC-Mischrechner", "Leitungs- und Osmosewasser mischen"),
        ("dwc-rechner.html", "DWC-Rechner", "Nährlösung für Hydro"),
        ("duengeschemata.html", "Alle Düngeschemata", "Tabellen aller Hersteller"),
    ]),
    ("klima", "🌡️", "Klima & Licht", "Das richtige Klima im Zelt", [
        ("vpd-rechner.html", "VPD-Rechner", "Passen Temperatur und Luftfeuchte?"),
        ("vpd-tabelle.html", "VPD-Tabelle", "Zum Ablesen für jede Phase"),
        ("licht-rechner.html", "Licht-Rechner", "PPFD und DLI für deine Lampe"),
        ("zelt-rechner.html", "Abluft-Rechner", "Lüfter und Filter fürs Zelt"),
        ("klima-rechner.html", "Heizung & Kühlung", "Zu kalt im Winter, zu heiß im Sommer?"),
    ]),
    ("probleme", "🔍", "Probleme lösen", "Wenn die Pflanze Hilfe braucht", [
        ("diagnose.html", "Mangel-Diagnose", "Foto oder Symptome, Ursache finden"),
    ]),
    ("ernte", "✂️", "Ernte", "Zum richtigen Zeitpunkt fertig", [
        ("erntezeit-rechner.html", "Erntezeit-Rechner", "Wann ist deine Pflanze fertig?"),
        ("ertrags-rechner.html", "Ertrags-Rechner", "Was ist realistisch?"),
        ("trocknungs-rechner.html", "Trocknungs-Rechner", "Trocknen und Fermentieren"),
    ]),
    ("begleiten", "🌱", "Dein Grow & Genetik", "Begleiten, festhalten, verstehen", [
        ("mein-grow.html", "Mein Grow", "Dein Grow auf einen Blick"),
        ("tagebuch.html", "Grow-Tagebuch", "Werte, Fotos, Controller-Daten"),
        ("sorten.html", "Sorten-Lexikon", "Über 130 Sorten mit Stammbaum"),
        ("kreuzung.html", "Kreuzungs-Planer", "Was steckt in einer Kreuzung?"),
        ("verein.html", "Vereins-Planer", "Für Anbauvereine"),
    ]),
]

def kachel(href, name, text):
    return f'''<a class="n-kachel" href="{href}"><span class="n-symbol">{symbol.get(href, "")}</span><b>{name}</b><span class="n-text">{text}</span></a>'''

gruppen = "\n".join(f'''    <section class="n-gruppe" id="g-{k}" data-gruppe="{k}">
      <div class="n-gruppe-kopf"><h2><span aria-hidden="true">{emo}</span> {titel}</h2><p>{unter}</p></div>
      <div class="n-reihe">{"".join(kachel(*x) for x in liste)}</div>
    </section>''' for k, emo, titel, unter, liste in GRUPPEN)

probleme_extra = '''<div class="n-diagnose"><a class="n-diagnose-link" href="diagnose.html"><span class="n-emoji">📸</span><span><b>Foto hochladen, Ursache finden</b><span>Gelbe Blätter, braune Spitzen, Flecken, Schimmel? Die Diagnose zeigt mögliche Ursachen mit Lösung.</span></span><em>Zur Diagnose →</em></a>
        <div class="n-chips"><a href="diagnose-magnesiummangel.html">Magnesiummangel</a><a href="diagnose-stickstoffmangel.html">Stickstoffmangel</a><a href="diagnose-ph-wert-falsch.html">pH falsch</a><a href="diagnose-ueberduengung.html">Überdüngung</a><a href="diagnose-spinnmilben.html">Spinnmilben</a><a href="diagnose-grauschimmel.html">Grauschimmel</a></div></div>'''
gruppen = gruppen.replace('''<div class="n-reihe"><a class="n-kachel" href="diagnose.html">''', probleme_extra + '''<div class="n-reihe" hidden><a class="n-kachel" href="diagnose.html">''', 1)

def klappe(titel, html):
    inhalt = re.sub(r'^\s*<section class="card"[^>]*>\s*<h2>.*?</h2>', "", html, flags=re.S).replace("</section>", "").strip()
    return f'''    <details class="n-klappe"><summary>{titel}</summary>
      <div class="n-klappe-inhalt">{inhalt}</div>
    </details>'''

ratgeber = '''    <section class="n-gruppe" id="g-ratgeber">
      <div class="n-gruppe-kopf"><h2><span aria-hidden="true">📚</span> Ratgeber</h2><p>Kurz erklärt, mit dem passenden Rechner</p></div>
      <div class="n-reihe n-ratgeber">
        <a class="n-artikel" href="ratgeber-growzelt-komplettset.html"><small>Neu</small><b>Growzelt Komplettset: Was muss drin sein?</b></a>
        <a class="n-artikel" href="ratgeber-led-watt-growzelt.html"><small>Licht</small><b>Wie viel Watt LED braucht mein Zelt?</b></a>
        <a class="n-artikel" href="ratgeber-gelbe-blaetter.html"><small>Probleme</small><b>Gelbe Blätter: Was steckt dahinter?</b></a>
        <a class="n-artikel" href="ratgeber-ph-wert.html"><small>Düngen</small><b>Der richtige pH-Wert beim Gießen</b></a>
        <a class="n-artikel" href="ratgeber-wann-ernten.html"><small>Ernte</small><b>Wann ist der richtige Zeitpunkt zum Ernten?</b></a>
        <a class="n-artikel n-alle" href="ratgeber.html"><b>Alle Ratgeber →</b></a>
      </div>
    </section>'''

seite = kopf + '''  <link rel="stylesheet" href="start-neu.css?v=1">
</head>
<body class="neu-start">
''' + nav + '''
  <header class="n-held">
    <div class="n-glow" aria-hidden="true"></div>
    <p class="n-dach">Kostenlos · ohne Anmeldung · direkt am Handy</p>
    <h1>Dein Grow.<br><span>Alles berechnet.</span></h1>
    <p class="n-unter">Rechner, Pläne und Wissen für den legalen Eigenanbau. Vom ersten Zelt bis zur Ernte.</p>
    <div class="n-suche"><input type="search" id="nSuche" placeholder="Was willst du berechnen? z. B. Dünger, Lüfter, VPD" aria-label="Rechner suchen" autocomplete="off"><div class="n-treffer" id="nTreffer" hidden></div></div>
    <div class="n-schnell">
      <a href="setup-planer.html"><span>🛒</span>Erster Grow</a>
      <a href="diagnose.html"><span>🔍</span>Pflanze krank?</a>
      <a href="duenger-rechner.html"><span>🧪</span>Dünger in ml</a>
    </div>
  </header>

  <main class="n-main">
    <nav class="n-neu" aria-label="Neu"><b>Neu</b><a href="#growGuide">Grow-Guide für jeden Tag</a><a href="tagebuch.html">Controller-Daten importieren</a><a href="duenger-rechner.html">Dünge-Kalender fürs Handy</a><a href="ratgeber-growzelt-komplettset.html">Ratgeber Komplettset</a></nav>

    <div id="ggPlatz"></div>

    <nav class="n-sprung" aria-label="Bereiche">''' + "".join(f'<a href="#g-{k}">{emo} {t}</a>' for k, emo, t, _, _ in GRUPPEN) + '''</nav>

''' + gruppen + "\n\n" + ratgeber + '''

    <section class="n-nl" data-newsletter hidden><span class="n-emoji">📬</span><div><b>Grow-Plan per Mail</b><p>Jeden Montag die Düngermengen der Woche, auf Wunsch jeden Morgen der Grow-Guide.</p></div><a href="newsletter.html">Anmelden →</a></section>

''' + klappe("🧑‍🌾 Mein Setup: damit grow ich selbst", abschnitt("Mein Setup")) + "\n" + klappe("⚠️ Die 5 häufigsten Anfängerfehler", abschnitt("Die 5 häufigsten Anfängerfehler")) + "\n" + klappe("👋 Wer steckt dahinter?", abschnitt("Wer steckt dahinter?")) + '''
  </main>

''' + fuss + skripte.replace('<script src="grow-guide.js?v=1"></script>', '<script src="grow-guide.js?v=2"></script>') + '''  <script src="start-neu.js?v=1"></script>
</body>
</html>
'''
(ROOT / "start-test.html").write_text(seite, encoding="utf-8")
print("geschrieben: start-test.html")
