# Erzeugt die Ratgeber-Seiten (ratgeber*.html) im Design der Seite.
# Aufruf im Projektordner: python3 werkzeuge/ratgeber.py
import json, re, html

ROOT = "."
nav = re.search(r'  <nav class="kopfleiste".*?</nav>\n', open(f"{ROOT}/setup-planer.html", encoding="utf-8").read(), re.S).group(0)
FOOT = '''  <footer>
    <a href="./">← Alle Rechner</a> · <a href="ratgeber.html">Alle Ratgeber</a><br><br>
    Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>
    Alle Angaben ohne Gewähr.
    <br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">Instagram</a>
  </footer>
  <script src="empfehlungen.js?v=10"></script>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}'></script>
  <script src="ui.js"></script>
</body>
</html>
'''

def kopf(datei, titel, beschreibung, bild):
    url = f"https://grow-rechner.com/{datei}"
    return f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Ratgeber (erzeugt mit werkzeuge/ratgeber.py) -->
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{html.escape(titel)} | Grow-Rechner</title>
  <meta name="description" content="{html.escape(beschreibung)}">
  <link rel="canonical" href="{url}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="de_DE">
  <meta property="og:site_name" content="Grow-Rechner">
  <meta property="og:title" content="{html.escape(titel)}">
  <meta property="og:description" content="{html.escape(beschreibung)}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/{bild}.jpg?v=3">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="style.css?v=10">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <link rel="manifest" href="manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>

<body>
{nav}'''

def faq_block(faq):
    if not faq: return ""
    sichtbar = "".join(f"\n      <details><summary>{q}</summary><p>{a}</p></details>" for q, a in faq)
    ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": re.sub("<[^>]+>", "", q), "acceptedAnswer": {"@type": "Answer", "text": re.sub("<[^>]+>", "", a)}} for q, a in faq]}
    return f'''
    <section class="card faq">
      <h2>Häufige Fragen</h2>{sichtbar}
    </section>
    <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=2)}
    </script>
'''

def foto(s):
    if "foto" not in s: return ""
    src, w, h, alt, unter = s["foto"]
    return f'''
    <figure class="banner ratgeber-foto">
      <img src="bilder/{src}" width="{w}" height="{h}" alt="{alt}" loading="lazy" style="aspect-ratio:{w}/{h}">
      <figcaption>{unter}</figcaption>
    </figure>'''

def rechner_box(links):
    k = "".join(f'<li><div><b><a href="{h}">{t}</a></b><span>{d}</span></div></li>' for h, t, d in links)
    return f'''
    <section class="card passende">
      <h2>Direkt ausrechnen</h2>
      <ol class="fehler-liste">{k}</ol>
    </section>
'''

SEITEN = [
  dict(datei="ratgeber-led-watt-growzelt.html", bild="licht-rechner", seite="licht",
    foto=("zelt-led.jpg", 1200, 792, "Growzelt mit LED über einer gleichmäßigen Fläche aus Blüten", "Aus meinem Zelt: eine LED, gleichmäßige Fläche bis in die Ecken"),
    titel="Wie viel Watt LED für mein Growzelt? Tabelle für jede Zeltgröße",
    h1="Wie viel Watt LED braucht mein Zelt?",
    intro="Die kurze Antwort für jede gängige Zeltgröße, plus warum die Zahl auf der Verpackung oft nicht stimmt.",
    beschreibung="Wie viel Watt LED für 60×60, 80×80, 100×100 oder 120×120? Tabelle mit echter Leistung für Wachstum und Blüte, einfach erklärt.",
    inhalt='''
    <section class="card">
      <h2>Die Tabelle</h2>
      <p>Echte Leistungsaufnahme einer guten LED (ca. 2,5 µmol/J) für die <strong>Blüte</strong> mit 600–900 µmol/m²/s. Im Wachstum reicht etwa die Hälfte bis zwei Drittel davon (Dimmer).</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Zeltgröße</th><th>Fläche</th><th>LED für die Blüte</th><th>Pflanzen</th></tr>
        <tr><td>60 × 60 cm</td><td>0,36 m²</td><td><strong>100–150 W</strong></td><td>1</td></tr>
        <tr><td>80 × 80 cm</td><td>0,64 m²</td><td><strong>180–270 W</strong></td><td>1–2</td></tr>
        <tr><td>100 × 100 cm</td><td>1,00 m²</td><td><strong>280–420 W</strong></td><td>2–3</td></tr>
        <tr><td>120 × 120 cm</td><td>1,44 m²</td><td><strong>410–610 W</strong></td><td>3</td></tr>
        <tr><td>150 × 150 cm</td><td>2,25 m²</td><td><strong>640–950 W</strong></td><td>3</td></tr>
      </table></div>
      <h2>Echte Watt statt Werbe-Watt</h2>
      <p>Viele günstige Lampen werben mit „1000 W“, ziehen aber nur 100 W aus der Steckdose. Entscheidend ist die <strong>echte Leistungsaufnahme</strong>. Sie steht meist klein auf dem Typenschild oder im Datenblatt („Actual Power“). Am sichersten misst du sie mit einem Steckdosen-Strommessgerät.</p>
      <h2>Warum PPFD wichtiger ist als Watt</h2>
      <p>Pflanzen interessiert nicht die Wattzahl, sondern wie viel nutzbares Licht ankommt (PPFD, in µmol/m²/s). Eine effiziente LED macht aus 200 W mehr Licht als eine billige. Wenn du die Effizienz deiner Lampe kennst, rechnet der Licht-Rechner dir PPFD und DLI genau aus.</p>
    </section>''',
    links=[("licht-rechner.html", "Licht-Rechner", "PPFD und DLI für deine Lampe und Zeltgröße."),
           ("setup-planer.html", "Setup-Planer", "Komplette Einkaufsliste mit passender Wattzahl."),
           ("stromkosten-rechner.html", "Stromkosten-Rechner", "Was kostet die Lampe pro Grow?")],
    faq=[("Wie viel Watt LED für ein 80×80-Zelt?", "Für die Blüte etwa <strong>180–270 Watt echte Leistung</strong> bei einer guten LED. Im Wachstum reicht etwa die Hälfte davon, gedimmt."),
         ("Wie viel Watt LED für ein 120×120-Zelt?", "Für die Blüte etwa <strong>410–610 Watt echte Leistung</strong>. Bei sehr effizienten Lampen reicht das untere Ende."),
         ("Reicht eine 1000-W-LED vom Discounter?", "Meist nicht. Die „1000 W“ sind oft nur ein Vergleichswert. Die echte Leistung liegt häufig bei 100–150 W. Schau aufs Typenschild.")]),

  dict(datei="ratgeber-ph-wert.html", bild="duenger-rechner", seite="duenger",
    titel="Der richtige pH-Wert für Erde, Coco und Hydro",
    h1="Der richtige pH-Wert beim Gießen",
    intro="Warum der pH-Wert über Mangel oder gesunde Pflanzen entscheidet, welche Werte richtig sind und wie du ihn einstellst.",
    beschreibung="Welcher pH-Wert für Erde, Coco und Hydro? Zielwerte, Messen, Einstellen mit pH-Minus und typische Fehler, einfach erklärt.",
    inhalt='''
    <section class="card">
      <h2>Die Zielwerte</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Medium</th><th>pH-Wert des Gießwassers</th></tr>
        <tr><td>Erde</td><td><strong>6,0 – 6,8</strong></td></tr>
        <tr><td>Coco</td><td><strong>5,6 – 6,2</strong></td></tr>
        <tr><td>Hydro</td><td><strong>5,5 – 6,0</strong></td></tr>
      </table></div>
      <p class="ideal">Vorgedüngte All-in-One- oder Living-Soil-Erden brauchen meist kein pH-Einstellen. Hier gilt die Angabe des Herstellers.</p>
      <h2>Warum der pH-Wert so wichtig ist</h2>
      <p>Jeder Nährstoff wird nur in einem bestimmten pH-Bereich gut aufgenommen. Liegt der Wert daneben, sind Nährstoffe „gesperrt“: Die Pflanze zeigt Mangel, obwohl genug Dünger im Wasser ist. Typisch sind dann mehrere Symptome gleichzeitig, zum Beispiel gelbe Blätter und rostige Flecken.</p>
      <h2>So stellst du ihn richtig ein</h2>
      <ol>
        <li>Erst <strong>alle Dünger</strong> ins Wasser geben und umrühren.</li>
        <li><strong>Dann</strong> den pH-Wert messen. Dünger verändert ihn.</li>
        <li>Mit <strong>pH-Minus</strong> (oder pH-Plus) in kleinen Schritten korrigieren, umrühren, neu messen.</li>
        <li>pH-Messgerät regelmäßig mit Kalibrierlösung prüfen.</li>
      </ol>
    </section>''',
    links=[("duenger-rechner.html", "Dünger-Rechner", "Menge in ml und Ziel-pH für deine Düngermarke."),
           ("diagnose.html", "Mangel-Diagnose", "Symptome antippen oder Foto analysieren lassen."),
           ("ec-rechner.html", "EC-Rechner", "Leitungs- und Osmosewasser richtig mischen.")],
    faq=[("Welcher pH-Wert für Erde?", "Das Gießwasser sollte bei etwa <strong>pH 6,0–6,8</strong> liegen."),
         ("Welcher pH-Wert für Coco?", "Bei Coco liegt der Zielbereich bei etwa <strong>pH 5,6–6,2</strong>."),
         ("Muss ich vor oder nach dem Düngen messen?", "<strong>Nach dem Düngen.</strong> Dünger verändert den pH-Wert, deshalb erst alles mischen, dann messen und einstellen.")]),

  dict(datei="ratgeber-gelbe-blaetter.html", bild="diagnose", seite="diagnose",
    foto=("vergilben-spaete-bluete.jpg", 900, 1200, "Blüte mit gelben Blatträndern und Spitzen in der späten Blüte", "Aus meinem Zelt, späte Blüte: Gelbe Ränder an den Blättern rund um die Blüte sind hier normal. Die Pflanze zieht ihre Reserven aus den Blättern."),
    titel="Gelbe Blätter beim Growen: Ursachen erkennen und beheben",
    h1="Gelbe Blätter: Was steckt dahinter?",
    intro="Wo die Blätter gelb werden, verrät meist schon die Ursache. Hier die häufigsten Muster und was du dagegen tun kannst.",
    beschreibung="Gelbe Blätter an deiner Pflanze? Unten, oben, zwischen den Adern oder mit braunen Spitzen: die häufigsten Ursachen und Lösungen, plus Foto-Diagnose mit KI.",
    inhalt='''
    <section class="card">
      <h2>Die häufigsten Muster</h2>
      <ol class="fehler-liste">
        <li><div><b>Untere, alte Blätter werden gleichmäßig gelb</b><span>Meist <strong>Stickstoffmangel</strong>. Die Pflanze holt sich Stickstoff aus den alten Blättern. In der späten Blüte ist das normal, im Wachstum ein Zeichen für zu wenig Dünger.</span></div></li>
        <li><div><b>Gelb zwischen den Adern, Adern bleiben grün</b><span>Typisch für <strong>Magnesiummangel</strong>, oft bei weichem Wasser oder Coco. Häufig steckt aber ein <strong>falscher pH-Wert</strong> dahinter.</span></div></li>
        <li><div><b>Neue Blätter oben sind gelb oder sehr hell</b><span>Kann <strong>Eisenmangel</strong> sein, meist durch einen zu hohen pH-Wert. Direkt unter der Lampe kann es auch <strong>Lichtstress</strong> sein.</span></div></li>
        <li><div><b>Gelb mit braunen, verbrannten Spitzen</b><span>Klassisches Zeichen für <strong>Überdüngung</strong>. Düngermenge senken und den EC-Wert messen.</span></div></li>
        <li><div><b>Ganze Pflanze blass, Blätter hängen, Erde immer nass</b><span><strong>Zu viel gegossen.</strong> Die Wurzeln bekommen keine Luft. Erst wieder gießen, wenn der Topf deutlich leichter ist.</span></div></li>
      </ol>
      <h2>Erst den pH-Wert prüfen</h2>
      <p>Bei fast allen Mangel-Symptomen lohnt sich zuerst ein Blick auf den pH-Wert. Liegt er daneben, kann die Pflanze Nährstoffe nicht aufnehmen, und mehr Dünger macht es nur schlimmer.</p>
    </section>''',
    links=[("diagnose.html", "Mangel-Diagnose mit KI", "Symptome antippen oder ein Foto analysieren lassen."),
           ("ratgeber-ph-wert.html", "Ratgeber pH-Wert", "Zielwerte für Erde, Coco und Hydro."),
           ("giess-rechner.html", "Gieß-Rechner", "Wie viel Wasser braucht dein Topf wirklich?")],
    faq=[("Warum werden die unteren Blätter gelb?", "Meist wegen <strong>Stickstoffmangel</strong>: Die Pflanze zieht Stickstoff aus den alten Blättern ab. In der späten Blüte ist das normal."),
         ("Sind gelbe Blätter in der Blüte normal?", "In den <strong>letzten 2–3 Wochen</strong> ja, die Pflanze verbraucht ihre Reserven. Früher in der Blüte deutet es auf Mangel oder pH-Probleme hin."),
         ("Kann ich gelbe Blätter per Foto prüfen lassen?", "Ja. Die <strong>Mangel-Diagnose</strong> auf grow-rechner.com hat eine kostenlose Foto-Analyse mit KI, die die sichtbaren Symptome erkennt.")]),

  dict(datei="ratgeber-luftfeuchtigkeit.html", bild="vpd-rechner", seite="vpd",
    titel="Ideale Luftfeuchtigkeit im Growzelt: Werte für jede Phase",
    h1="Die ideale Luftfeuchtigkeit im Zelt",
    intro="Von Keimling bis Trocknen: welche Luftfeuchte wann passt, und warum du sie immer zusammen mit der Temperatur sehen solltest.",
    beschreibung="Welche Luftfeuchtigkeit im Growzelt? Richtwerte für Keimling, Wachstum, Blüte und Trocknen, plus VPD einfach erklärt.",
    inhalt='''
    <section class="card">
      <h2>Richtwerte bei 22–26 °C</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Phase</th><th>Luftfeuchte</th><th>VPD</th></tr>
        <tr><td>Keimling / Steckling</td><td><strong>65–75 %</strong></td><td>0,4–0,8 kPa</td></tr>
        <tr><td>Wachstum</td><td><strong>55–65 %</strong></td><td>0,8–1,2 kPa</td></tr>
        <tr><td>Blüte</td><td><strong>45–55 %</strong></td><td>1,2–1,6 kPa</td></tr>
        <tr><td>Späte Blüte</td><td><strong>40–50 %</strong></td><td>1,2–1,6 kPa</td></tr>
        <tr><td>Trocknen (hängend)</td><td><strong>55–65 %</strong></td><td>bei 15–21 °C</td></tr>
      </table></div>
      <h2>Warum die Temperatur dazugehört</h2>
      <p>60 % Luftfeuchte bei 20 °C sind für die Pflanze etwas ganz anderes als 60 % bei 28 °C. Deshalb nutzen erfahrene Grower den <strong>VPD</strong> (Dampfdruckdefizit): Er verbindet Temperatur und Luftfeuchte zu einem Wert, der zeigt, wie stark die Luft an den Blättern „zieht“.</p>
      <h2>Zu feucht oder zu trocken?</h2>
      <ul>
        <li><strong>Zu feucht:</strong> Schimmel- und Mehltaugefahr, vor allem in dichten Blüten. Hilft: mehr Abluft, Umluft, Luftentfeuchter.</li>
        <li><strong>Zu trocken:</strong> Pflanzen schließen ihre Spaltöffnungen und wachsen langsamer, Blattränder rollen sich. Hilft: weniger Abluft, Schale Wasser, Luftbefeuchter.</li>
      </ul>
    </section>''',
    links=[("vpd-rechner.html", "VPD-Rechner", "Temperatur und Luftfeuchte eingeben, Ergebnis sofort sehen."),
           ("zelt-rechner.html", "Abluft-Rechner", "Der passende Lüfter regelt die Luftfeuchte mit."),
           ("trocknungs-rechner.html", "Trocknungs-Rechner", "Das richtige Klima nach der Ernte.")],
    faq=[("Welche Luftfeuchtigkeit in der Blüte?", "Etwa <strong>45–55 %</strong>, in den letzten Wochen eher <strong>40–50 %</strong>, damit die dichten Blüten nicht schimmeln."),
         ("Welche Luftfeuchtigkeit im Wachstum?", "Etwa <strong>55–65 %</strong> bei 22–26 °C."),
         ("Was ist VPD?", "Das <strong>Dampfdruckdefizit</strong>: ein Wert aus Temperatur und Luftfeuchte, der zeigt, wie gut die Pflanze Wasser verdunsten und Nährstoffe aufnehmen kann.")]),
]

for s in SEITEN:
    seite = kopf(s["datei"], s["titel"], s["beschreibung"], s["bild"]) + f'''  <header>
    <h1>{s["h1"]}</h1>
    <p>{s["intro"]}</p>
  </header>

  <main>{foto(s)}{s["inhalt"]}
{rechner_box(s["links"])}
    <section id="empfehlungen" data-seite="{s["seite"]}"></section>
{faq_block(s["faq"])}  </main>

''' + FOOT
    open(f'{ROOT}/{s["datei"]}', "w", encoding="utf-8").write(seite)

# Übersicht
liste = "".join(f'''
      <a class="kachel" href="{s["datei"]}"><h2>{s["h1"]}</h2><p>{s["intro"]}</p></a>''' for s in SEITEN)
uebersicht = kopf("ratgeber.html", "Grow-Ratgeber: Licht, pH-Wert, Luftfeuchte und Mängel", "Kurze, verständliche Grow-Ratgeber mit Tabellen und Richtwerten, jeweils mit passendem Rechner zum direkten Ausrechnen.", "index") + f'''  <header>
    <h1>Ratgeber</h1>
    <p>Kurze Antworten auf die häufigsten Grow-Fragen, mit Tabellen und dem passenden Rechner.</p>
  </header>

  <main>
    <div class="kacheln">{liste}
    </div>
  </main>

''' + FOOT
open(f"{ROOT}/ratgeber.html", "w", encoding="utf-8").write(uebersicht)
print(len(SEITEN), "Ratgeber + Übersicht")
