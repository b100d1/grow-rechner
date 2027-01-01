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
  <script src="empfehlungen.js?v=11"></script>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}'></script>
  <script src="menue.js?v=53"></script>
  <script src="ui.js"></script>
</body>
</html>
'''

EN_GEGEN = {"ratgeber.html": "en/guides.html",
            "ratgeber-erster-grow.html": "en/guide-first-grow.html",
            "ratgeber-wurzelfaeule-dwc.html": "en/guide-root-rot-dwc.html",
            "ratgeber-ec-wert.html": "en/guide-ec.html",
            "ratgeber-autoflower-oder-photoperiodisch.html": "en/guide-autoflower-vs-photoperiod.html",
            "ratgeber-led-watt-growzelt.html": "en/guide-led-watts-grow-tent.html",
            "ratgeber-ph-wert.html": "en/guide-ph.html", "ratgeber-gelbe-blaetter.html": "en/guide-yellow-leaves.html",
            "ratgeber-luftfeuchtigkeit.html": "en/guide-humidity.html",
            "ratgeber-wann-ernten.html": "en/guide-when-to-harvest.html",
            "ratgeber-bluetezeit.html": "en/guide-flowering-time.html",
            "ratgeber-growzelt-komplettset.html": "en/guide-grow-tent-kit.html",
            "ratgeber-strom-sparen.html": "en/guide-saving-electricity.html",
            "ratgeber-growzelt-keller-winter.html": "en/guide-grow-tent-basement-winter.html",
            "ratgeber-rohrluefter-growzelt.html": "en/guide-inline-fan-grow-tent.html",
            "ratgeber-luftentfeuchter-growzelt.html": "en/guide-dehumidifier-grow-tent.html"}

def kopf(datei, titel, beschreibung, bild):
    url = f"https://grow-rechner.com/{datei}"
    en = EN_GEGEN.get(datei)
    hl = f'\n  <link rel="alternate" hreflang="de" href="{url}">\n  <link rel="alternate" hreflang="en" href="https://grow-rechner.com/{en}">' if en else ""
    navi = nav.replace('href="en/setup-planner.html"', f'href="{en}"') if en else nav.replace('<a class="sprache-link" href="en/setup-planner.html" hreflang="en" lang="en">English</a>', '')
    return f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Ratgeber (erzeugt mit werkzeuge/ratgeber.py) -->
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{html.escape(titel)} | Grow-Rechner</title>
  <meta name="description" content="{html.escape(beschreibung)}">
  <link rel="canonical" href="{url}">{hl}
  <meta property="og:type" content="article">
  <meta property="og:locale" content="de_DE">
  <meta property="og:site_name" content="Grow-Rechner">
  <meta property="og:title" content="{html.escape(titel)}">
  <meta property="og:description" content="{html.escape(beschreibung)}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/{bild}.jpg?v=4">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="style.css?v=35">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <link rel="manifest" href="manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>

<body>
{navi}'''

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
  dict(datei="ratgeber-wann-ernten.html", bild="erntezeit-rechner", seite="ernte",
    titel="Wann ernten? Den richtigen Erntezeitpunkt an den Trichomen erkennen",
    h1="Wann ist der richtige Erntezeitpunkt?",
    intro="Härchen, Trichome, Blütewochen: woran du wirklich erkennst, dass deine Pflanze reif ist, und welche Fehler kurz vor der Ziellinie passieren.",
    beschreibung="Wann ernten? Trichome klar, milchig oder bernstein, warum die Härchen täuschen, typische Blütezeiten für Autoflower und Photoperiode und die häufigsten Fehler kurz vor der Ernte.",
    inhalt='''
    <section class="card">
      <h2>Die Trichome entscheiden</h2>
      <p>Trichome sind die winzigen Harzdrüsen auf Blüten und Blättern. Mit bloßem Auge sieht man nur Glitzer, mit einer <strong>Lupe ab 30–60-facher Vergrößerung</strong> erkennst du ihre Farbe. Sie verändert sich in den letzten Wochen der Blüte und ist der verlässlichste Hinweis auf die Reife.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Trichome</th><th>Aussehen</th><th>Bedeutet</th></tr>
        <tr><td><strong>Klar</strong></td><td>durchsichtig wie Glas</td><td>noch nicht reif, warten</td></tr>
        <tr><td><strong>Milchig</strong></td><td>trüb, weißlich</td><td>reif, der übliche Erntezeitpunkt</td></tr>
        <tr><td><strong>Bernstein</strong></td><td>gelblich bis bräunlich</td><td>überreif, Inhaltsstoffe bauen sich ab</td></tr>
      </table></div>
      <p class="ideal">Die meisten Grower ernten, wenn fast alle Trichome milchig sind und die ersten bernsteinfarben werden. Ein paar Tage früher oder später sind kein Drama.</p>
      <h2>Warum die Härchen täuschen</h2>
      <p>Die Blütenhärchen (Stempel) färben sich von weiß zu orange oder braun. Das passiert aber oft schon Wochen vor der Reife, zum Beispiel nach Hitze, Trockenheit oder Berührung. Als grobe Orientierung taugen sie: Sind noch viele weiße, abstehende Härchen da, ist es zu früh. Für den genauen Zeitpunkt zählen die Trichome.</p>
      <h2>So prüfst du richtig</h2>
      <ol class="fehler-liste">
        <li><div><b>Auf den Blüten schauen, nicht auf den kleinen Blättern</b><span>Die Blättchen zwischen den Blüten reifen früher und zeigen oft schon Bernstein, wenn die Blüte selbst noch klar ist.</span></div></li>
        <li><div><b>An mehreren Stellen prüfen</b><span>Oben unter der Lampe reifen die Blüten meist früher als unten. Wenn der Unterschied groß ist, kannst du in zwei Durchgängen ernten: erst oben, eine Woche später unten.</span></div></li>
        <li><div><b>Ab Woche 6 der Blüte alle 2–3 Tage</b><span>Bei Sorten mit 8–9 Wochen Blüte reicht das. Bei langen Haze-Sorten erst ab Woche 8.</span></div></li>
        <li><div><b>Gutes Licht</b><span>Unter der Grow-Lampe sehen Farben verfälscht aus. Am besten bei Tageslicht oder mit der LED-Lupe prüfen.</span></div></li>
      </ol>
      <section data-hilfsmittel="lupe" hidden></section>
      <h2>Typische Blütezeiten</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Pflanze</th><th>Blüte</th><th>Keimen bis Ernte</th></tr>
        <tr><td>Autoflower</td><td>ca. 6–8 Wochen</td><td><strong>ca. 10–12 Wochen</strong></td></tr>
        <tr><td>Photoperiode, Indica-lastig</td><td>ca. 7–9 Wochen</td><td>je nach Wachstumsphase</td></tr>
        <tr><td>Photoperiode, Sativa / Haze</td><td>ca. 10–14 Wochen</td><td>je nach Wachstumsphase</td></tr>
      </table></div>
      <p>Die Angabe des Züchters ist ein Richtwert, oft eher am unteren Ende. Die Blütezeit von über 100 Sorten findest du im <a href="sorten.html">Sorten-Lexikon</a>, das ungefähre Datum für deinen Grow im <a href="erntezeit-rechner.html">Erntezeit-Rechner</a>.</p>
      <h2>Häufige Fehler kurz vor der Ernte</h2>
      <ul>
        <li><strong>Zu früh ernten</strong>, weil die Härchen orange sind. Lieber die Lupe entscheiden lassen.</li>
        <li><strong>Schimmel übersehen:</strong> In den dichten Blüten der letzten Wochen kann Grauschimmel von innen wachsen. Luftfeuchte unter 50 % halten und die dicksten Blüten vorsichtig auseinanderbiegen. Mehr dazu unter <a href="diagnose-grauschimmel.html">Grauschimmel erkennen</a>.</li>
        <li><strong>Gelbe Blätter als Problem sehen:</strong> In den letzten 2–3 Wochen ist Vergilben normal, die Pflanze zieht ihre Reserven ab.</li>
        <li><strong>Nach der Ernte zu schnell trocknen:</strong> Was in Wochen gewachsen ist, braucht danach 7–14 Tage bei etwa 15–18 °C und 55–62 % Luftfeuchte.</li>
      </ul>
    </section>
    <script src="hilfsmittel.js?v=1"></script>''',
    links=[("erntezeit-rechner.html", "Erntezeit-Rechner", "Ungefähres Erntedatum ab Keimtag oder Blütebeginn."),
           ("sorten.html", "Sorten-Lexikon", "Blütezeit und Stammbaum von über 100 Sorten."),
           ("trocknungs-rechner.html", "Trocknungs-Rechner", "Nach der Ernte: richtig trocknen für dein Klima.")],
    faq=[("Wann ist die beste Zeit zum Ernten?", "Wenn die meisten Trichome <strong>milchig</strong> sind und die ersten <strong>bernsteinfarben</strong> werden. Prüfen mit einer Lupe ab etwa 30–60-facher Vergrößerung, direkt auf den Blüten."),
         ("Kann ich nach den Härchen gehen?", "Nur grob. Die Härchen werden oft schon Wochen vor der Reife orange. Verlässlicher sind die <strong>Trichome</strong>."),
         ("Wie lange dauert die Blüte?", "Autoflower blühen etwa 6–8 Wochen, Indica-lastige Sorten 7–9 Wochen, Sativa- und Haze-Sorten 10–14 Wochen. Die Angabe des Züchters ist ein Richtwert."),
         ("Was mache ich direkt nach der Ernte?", "Langsam trocknen: etwa 7–14 Tage bei 15–18 °C und 55–62 % Luftfeuchte, dunkel und mit leichter Luftbewegung. Danach im Glas fermentieren.")]),
  dict(datei="ratgeber-bluetezeit.html", bild="erntezeit-rechner", seite="ernte",
    titel="Wie lange dauert die Blüte? Wochen für Autoflower und Photoperiode",
    h1="Wie lange dauert die Blüte?",
    intro="Wie viele Wochen du für die Blüte einplanen solltest, was in welcher Woche passiert und warum die Angabe auf der Packung nur ein Richtwert ist.",
    beschreibung="Wie lange dauert die Blüte? Richtwerte für Autoflower, Indica- und Sativa-lastige Sorten, die Blüte Woche für Woche erklärt und was die Dauer verlängert.",
    inhalt='''
    <section class="card">
      <h2>Die Richtwerte</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Pflanze</th><th>Blüte</th><th>Keimen bis Ernte</th></tr>
        <tr><td>Autoflower</td><td>ca. 6–8 Wochen</td><td><strong>ca. 10–12 Wochen</strong></td></tr>
        <tr><td>Photoperiode, Indica-lastig</td><td><strong>ca. 7–9 Wochen</strong></td><td>Blüte plus deine Wachstumsphase</td></tr>
        <tr><td>Photoperiode, Sativa / Haze</td><td><strong>ca. 10–14 Wochen</strong></td><td>Blüte plus deine Wachstumsphase</td></tr>
      </table></div>
      <p class="ideal">Bei photoperiodischen Sorten bestimmst du selbst, wann die Blüte startet: mit der Umstellung des Lichts auf 12 Stunden pro Tag (12/12). Autoflower beginnen nach etwa 3–5 Wochen von selbst zu blühen.</p>
      <h2>Ab wann zählt die Blüte?</h2>
      <p>Viele Züchter zählen ab der Umstellung auf 12/12, manche erst ab den ersten sichtbaren Blütenansätzen. Dazwischen liegen oft ein bis zwei Wochen. Rechne deshalb lieber mit dem oberen Ende der Angabe. Die Blütezeit von über 100 Sorten findest du im <a href="sorten.html">Sorten-Lexikon</a>.</p>
      <h2>Die Blüte Woche für Woche</h2>
      <p>Am Beispiel einer photoperiodischen Sorte mit etwa 9 Wochen Blüte. Bei kürzeren oder längeren Sorten verschieben sich die Abschnitte entsprechend.</p>
      <ol class="fehler-liste">
        <li><div><b>Woche 1–3: Übergang und Stretch</b><span>Die Pflanze wächst noch kräftig in die Höhe, oft um die Hälfte bis das Doppelte. Die ersten weißen Härchen erscheinen an den Triebspitzen. Jetzt auf Blütedünger umstellen und Abstand zur Lampe im Blick behalten.</span></div></li>
        <li><div><b>Woche 4–6: Die Blüten bilden sich</b><span>Das Höhenwachstum hört auf, die Blüten werden größer und der Geruch nimmt deutlich zu. Die Luftfeuchte sollte jetzt runter, etwa auf 45–55 %.</span></div></li>
        <li><div><b>Woche 7–9: Reife</b><span>Die Blüten werden dichter, viele Härchen verfärben sich orange und ziehen sich ein. Untere Blätter dürfen gelb werden. Ab jetzt regelmäßig die Trichome mit der Lupe prüfen.</span></div></li>
      </ol>
      <h2>Was die Blüte verlängert</h2>
      <ul>
        <li><strong>Genetik:</strong> Sativa- und Haze-lastige Sorten brauchen deutlich länger als Indica-lastige.</li>
        <li><strong>Kälte:</strong> Dauerhaft kühle Nächte unter etwa 17 °C bremsen die Reife.</li>
        <li><strong>Zu wenig Licht:</strong> Weniger Licht bedeutet langsamere Entwicklung und lockerere Blüten.</li>
        <li><strong>Licht in der Dunkelphase:</strong> Schon schwache Lichtlecks können die Blüte stören und verzögern.</li>
        <li><strong>Stress:</strong> Spätes Umtopfen, Schneiden oder starke Mängel kosten Zeit.</li>
      </ul>
      <p>Wann genau du erntest, entscheiden am Ende die Trichome und nicht der Kalender. Mehr dazu im Ratgeber <a href="ratgeber-wann-ernten.html">Wann ist der richtige Erntezeitpunkt?</a></p>
    </section>''',
    links=[("erntezeit-rechner.html", "Erntezeit-Rechner", "Ungefähres Erntedatum ab Keimtag oder Blütebeginn, mit Zeitplan."),
           ("duenger-rechner.html", "Dünger-Rechner", "Blütedünger in ml für deine Kanne, Woche für Woche."),
           ("vpd-rechner.html", "VPD-Rechner", "Passen Temperatur und Luftfeuchte zur Blüte?")],
    faq=[("Wie lange dauert die Blüte bei Autoflower?", "Meist etwa <strong>6–8 Wochen</strong>. Vom Keimen bis zur Ernte sind es insgesamt oft <strong>10–12 Wochen</strong>."),
         ("Wie lange dauert die Blüte bei photoperiodischen Sorten?", "Indica-lastige Sorten brauchen etwa <strong>7–9 Wochen</strong>, Sativa- und Haze-lastige oft <strong>10–14 Wochen</strong>, gezählt ab der Umstellung auf 12/12."),
         ("Warum dauert meine Blüte länger als angegeben?", "Die Züchterangabe ist ein Richtwert und eher knapp. Kühle Nächte, zu wenig Licht, Lichtlecks oder Stress verlängern die Blüte oft um ein bis zwei Wochen.")]),
  dict(datei="ratgeber-growzelt-keller-winter.html", bild="klima-rechner", seite="klima",
    titel="Growzelt im Keller: Temperatur im Winter richtig halten",
    h1="Growzelt im Keller: So bleibt es im Winter warm genug",
    intro="Im Winter wird es im Keller oder in der Garage schnell zu kalt, vor allem nachts. Welche Temperaturen richtig sind und was wirklich hilft.",
    beschreibung="Growzelt im Keller zu kalt? Richtige Temperatur bei Licht an und aus, die passende Heizung in Watt, Dämmung, Abluft und Luftfeuchte im Winter, einfach erklärt.",
    inhalt='''
    <section class="card">
      <h2>Die richtigen Temperaturen</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Phase</th><th>Licht an</th><th>Licht aus</th></tr>
        <tr><td>Keimling / Steckling</td><td><strong>22–27 °C</strong></td><td>20–24 °C</td></tr>
        <tr><td>Wachstum</td><td><strong>22–28 °C</strong></td><td>18–24 °C</td></tr>
        <tr><td>Blüte</td><td><strong>20–26 °C</strong></td><td>17–22 °C</td></tr>
      </table></div>
      <p class="ideal">Gemessen in Höhe der Pflanzen, nicht am Zeltboden und nicht direkt unter der Lampe.</p>
      <h2>Das eigentliche Problem ist die Nacht</h2>
      <p>Solange die Lampe an ist, heizt sie das Zelt mit. Eine LED mit 240 W macht ein 80×80-Zelt je nach Abluft etwa 4–6 °C wärmer als den Raum. Geht das Licht aus, fällt diese Wärme weg, und das Zelt kühlt fast auf Raumtemperatur ab. In einem Keller mit 14 °C sind das nachts also auch im Zelt nur rund 14–15 °C. Das ist für die Pflanze zu kalt.</p>
      <h2>Was wirklich hilft</h2>
      <ol class="fehler-liste">
        <li><div><b>Licht in die Nacht legen</b><span>Lass die Lampe dann laufen, wenn es am kältesten ist, zum Beispiel von 20 bis 8 Uhr. Die Lampenwärme fällt so in die kalten Stunden. Das kostet nichts extra.</span></div></li>
        <li><div><b>Abluft bei Licht aus drosseln</b><span>Ein Lüfter mit Controller oder Drehzahlregler läuft nachts nur so stark wie nötig. Ganz ausschalten solltest du ihn aber nicht, sonst steigt die Luftfeuchte.</span></div></li>
        <li><div><b>Das Zelt vom kalten Boden trennen</b><span>Eine Styropor-, Styrodur- oder Holzplatte unter dem Zelt hält die Kälte vom Boden ab. Töpfe nie direkt auf den kalten Boden stellen, kalte Wurzeln bremsen das Wachstum.</span></div></li>
        <li><div><b>Kleine Heizung mit Thermostat</b><span>Ein Zeltheizer oder kleiner Heizlüfter springt nur an, wenn es zu kalt wird. Für ein 80×80-Zelt im Keller reichen meist 100–200 W. Wie viel genau, rechnet der Klima-Rechner aus.</span></div></li>
        <li><div><b>Gießwasser nicht eiskalt</b><span>Wasser aus der Leitung im Keller ist oft unter 12 °C. Lass es vorher auf etwa 18–22 °C kommen, zum Beispiel über Nacht im warmen Raum.</span></div></li>
      </ol>
      <h2>Kalt heißt oft auch feucht</h2>
      <p>Kalte Luft kann wenig Wasser halten. Kühlt das Zelt nachts stark ab, steigt die Luftfeuchte schnell über 70 %. In der Blüte erhöht das die Gefahr von Schimmel. Behalte die Werte mit einem Thermo-Hygrometer mit Min/Max-Anzeige im Blick. Ist es dauerhaft zu feucht, hilft ein kleiner Luftentfeuchter, der auch ein wenig mitheizt.</p>
      <h2>Ein Rechenbeispiel</h2>
      <p>Zelt 80×80×160 cm, LED mit 240 W echter Leistung, Keller mit 14 °C, Blüte. Laut Klima-Rechner sind es bei Licht an etwa 19 °C, bei Licht aus etwa 14,5 °C. Beides ist zu kalt. Eine Heizung mit rund <strong>200 W</strong> und Thermostat bringt das Zelt in den Zielbereich.</p>
    </section>''',
    links=[("klima-rechner.html", "Heizung- & Kühlung-Rechner", "Zelttemperatur bei Licht an und aus und die passende Heizung in Watt."),
           ("vpd-rechner.html", "VPD-Rechner", "Passen Temperatur und Luftfeuchte zusammen?"),
           ("stromkosten-rechner.html", "Stromkosten-Rechner", "Was kostet die Heizung zusätzlich?")],
    faq=[("Wie kalt darf es im Growzelt nachts sein?", "In der Blüte sollten es nachts mindestens etwa <strong>17 °C</strong> sein, im Wachstum etwa <strong>18 °C</strong>. Darunter wächst die Pflanze langsamer, und die Luftfeuchte steigt."),
         ("Welche Heizung für ein Growzelt im Keller?", "Meist reicht ein kleiner Zeltheizer oder Heizlüfter mit <strong>100–200 W</strong> und Thermostat. Bei sehr kalten Räumen wie einer Garage im Winter kann es auch mehr sein."),
         ("Soll ich das Licht im Winter nachts laufen lassen?", "Ja, das ist der einfachste Trick. Die Lampe heizt dann in den kältesten Stunden mit, und tagsüber, wenn es wärmer ist, ist Licht aus.")]),
  dict(datei="ratgeber-rohrluefter-growzelt.html", bild="zelt-rechner", seite="zelt",
    titel="Welcher Rohrlüfter für welches Growzelt? Tabelle mit m³/h und mm",
    h1="Welcher Rohrlüfter passt zu meinem Zelt?",
    intro="Die passende Lüftergröße für jede gängige Zeltgröße, mit Aktivkohlefilter gerechnet, plus worauf es beim Kauf ankommt.",
    beschreibung="Rohrlüfter fürs Growzelt: Tabelle mit nötiger Abluft in m³/h und passendem Anschluss (100, 125, 150 mm) für 60×60 bis 240×120. Mit Aktivkohlefilter gerechnet, EC- oder AC-Lüfter, Lautstärke.",
    inhalt='''
    <section class="card">
      <h2>Die Tabelle</h2>
      <p>Faustregel: Die Luft im Zelt sollte etwa <strong>einmal pro Minute</strong> ausgetauscht werden. Ein Aktivkohlefilter bremst die Luft, deshalb sind 30 % aufgeschlagen. Die Lüfterempfehlung enthält zusätzlich 25 % Reserve, damit der Lüfter gedrosselt leise laufen kann.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Zelt</th><th>Volumen</th><th>Abluft mit Filter</th><th>Rohrlüfter</th></tr>
        <tr><td>60 × 60 × 160 cm</td><td>0,58 m³</td><td>ca. 40 m³/h</td><td><strong>100 mm</strong> (ca. 250 m³/h)</td></tr>
        <tr><td>80 × 80 × 160 cm</td><td>1,02 m³</td><td>ca. 80 m³/h</td><td><strong>100 mm</strong> (ca. 250 m³/h)</td></tr>
        <tr><td>120 × 60 × 180 cm</td><td>1,30 m³</td><td>ca. 100 m³/h</td><td><strong>100 mm</strong> (ca. 250 m³/h)</td></tr>
        <tr><td>100 × 100 × 200 cm</td><td>2,00 m³</td><td>ca. 160 m³/h</td><td><strong>100 mm</strong> (ca. 250 m³/h)</td></tr>
        <tr><td>150 × 80 × 200 cm</td><td>2,40 m³</td><td>ca. 190 m³/h</td><td><strong>100 mm</strong> (ca. 250 m³/h)</td></tr>
        <tr><td>120 × 120 × 200 cm</td><td>2,88 m³</td><td>ca. 220 m³/h</td><td><strong>125 mm</strong> (ca. 400 m³/h)</td></tr>
        <tr><td>150 × 150 × 200 cm</td><td>4,50 m³</td><td>ca. 350 m³/h</td><td><strong>150 mm</strong> (ca. 600 m³/h)</td></tr>
        <tr><td>240 × 120 × 200 cm</td><td>5,76 m³</td><td>ca. 450 m³/h</td><td><strong>150 mm</strong> (ca. 600 m³/h)</td></tr>
      </table></div>
      <p class="ideal">Gerechnet für LED im normal temperierten Raum. Mit NDL-Lampe, im warmen Dachgeschoss oder mit langen Rohren lieber eine Nummer größer.</p>
      <h2>Worauf es beim Kauf ankommt</h2>
      <ol class="fehler-liste">
        <li><div><b>EC-Lüfter statt einfacher AC-Lüfter</b><span>EC-Lüfter lassen sich stufenlos regeln, sind leiser und brauchen weniger Strom. Viele haben einen Controller, der nach Temperatur oder Luftfeuchte regelt.</span></div></li>
        <li><div><b>Filter und Lüfter mit gleichem Anschluss</b><span>Der Aktivkohlefilter muss denselben Durchmesser haben wie der Lüfter und mindestens so viel Luft schaffen.</span></div></li>
        <li><div><b>Die Herstellerangabe gilt ohne Widerstand</b><span>Mit Filter und Rohr schafft ein Lüfter oft nur noch 60–70 % seiner Nennleistung. Darum die Reserve in der Tabelle.</span></div></li>
        <li><div><b>Leise läuft gedrosselt</b><span>Ein etwas größerer Lüfter auf halber Stufe ist meist leiser als ein kleiner auf voller Stufe.</span></div></li>
      </ol>
    </section>''',
    links=[("zelt-rechner.html", "Abluft-Rechner", "Lüfter und Filter genau für dein Zelt, mit Zuschlägen für NDL, warmen Raum und lange Rohre."),
           ("klima-rechner.html", "Heizung- & Kühlung-Rechner", "Wie warm wird dein Zelt mit dieser Abluft?"),
           ("stromkosten-rechner.html", "Stromkosten-Rechner", "Was kostet der Lüfter im Dauerbetrieb?")],
    faq=[("Welcher Rohrlüfter für ein 80×80-Zelt?", "Mit Aktivkohlefilter brauchst du rund <strong>80 m³/h</strong>. Ein Rohrlüfter mit <strong>100 mm</strong> Anschluss (ca. 250 m³/h laut Hersteller) reicht, am besten mit Drehzahlregler."),
         ("Welcher Rohrlüfter für ein 120×120-Zelt?", "Rund <strong>220 m³/h</strong> mit Aktivkohlefilter. Ein <strong>125-mm</strong>-Lüfter mit ca. 400 m³/h hat genug Reserve."),
         ("100 mm oder 125 mm?", "Bis etwa 2,5 m³ Zeltvolumen reichen 100 mm. Darüber, bei NDL-Lampe oder warmem Raum lieber 125 mm, gedrosselt betrieben.")]),

  dict(datei="ratgeber-luftentfeuchter-growzelt.html", bild="vpd-rechner", seite="vpd",
    titel="Luftentfeuchter fürs Growzelt: Welche Größe brauche ich?",
    h1="Welcher Luftentfeuchter fürs Growzelt?",
    intro="Wann du einen Entfeuchter brauchst, wie groß er sein sollte und warum die Literangabe auf der Packung täuscht.",
    beschreibung="Luftentfeuchter fürs Growzelt: Wann er nötig ist, welche Größe in Litern pro Tag zu deiner Pflanzenanzahl passt und warum die Herstellerangabe unter echten Bedingungen deutlich niedriger ist.",
    inhalt='''
    <section class="card">
      <h2>Brauchst du überhaupt einen?</h2>
      <p>Fast das ganze Gießwasser verdunstet über die Blätter wieder in die Luft. Solange die Abluft trockene Raumluft ansaugt, trägt sie diese Feuchte raus. Ein Entfeuchter lohnt sich vor allem, wenn:</p>
      <ul>
        <li>die Luftfeuchte in der <strong>späten Blüte</strong> dauerhaft über etwa 55 % liegt,</li>
        <li>das Zelt in einem <strong>feuchten Keller</strong> steht oder die Raumluft selbst schon feucht ist,</li>
        <li>du nachts die Abluft drosselst, damit es im Winter nicht zu kalt wird.</li>
      </ul>
      <h2>Welche Größe?</h2>
      <p>Faustregel: Der Entfeuchter muss etwa so viel Wasser aus der Luft holen, wie du pro Tag gießt. Die Angabe auf der Packung (z. B. „12 l/Tag“) gilt aber meist bei 30 °C und 80 % Luftfeuchte. Bei 24 °C und 55 % schaffen die Geräte oft nur ein Drittel bis die Hälfte davon. Darum: <strong>Gießmenge pro Tag mal 2 bis 3</strong>.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Setup in der Blüte</th><th>Gießwasser pro Tag (ca.)</th><th>Entfeuchter laut Packung</th></tr>
        <tr><td>1 Pflanze, 11-l-Topf</td><td>0,5–1 l</td><td><strong>ab 3 l/Tag</strong></td></tr>
        <tr><td>3 Pflanzen, 18-l-Töpfe</td><td>2–4 l</td><td><strong>ab 10 l/Tag</strong></td></tr>
        <tr><td>6 Pflanzen oder großer Raum</td><td>5–8 l</td><td><strong>ab 20 l/Tag</strong></td></tr>
      </table></div>
      <p class="ideal">Richtwerte. Wie viel du wirklich gießt, rechnet der Gieß-Rechner aus.</p>
      <h2>Darauf achten</h2>
      <ul>
        <li><strong>Hygrostat:</strong> Das Gerät schaltet sich bei der eingestellten Luftfeuchte selbst ab.</li>
        <li><strong>Dauerablauf:</strong> Ein Schlauchanschluss spart das tägliche Ausleeren des Tanks.</li>
        <li><strong>Wärme:</strong> Ein Kompressor-Entfeuchter heizt mit. Im Winter ist das praktisch, im Sommer eher nicht.</li>
      </ul>
    </section>''',
    links=[("vpd-rechner.html", "VPD-Rechner", "Ist deine Luftfeuchte für die Phase zu hoch?"),
           ("giess-rechner.html", "Gieß-Rechner", "Wie viel Wasser gießt du pro Tag?"),
           ("klima-rechner.html", "Heizung- & Kühlung-Rechner", "Wie warm und feucht wird es nachts im Zelt?")],
    faq=[("Wie groß muss ein Luftentfeuchter fürs Growzelt sein?", "Faustregel: Gießmenge pro Tag mal 2 bis 3, weil die Packungsangabe bei 30 °C und 80 % gemessen wird. Für 3 Pflanzen in der Blüte sind etwa <strong>10 Liter pro Tag</strong> laut Packung sinnvoll."),
         ("Ab welcher Luftfeuchte brauche ich einen Entfeuchter?", "Wenn die Luftfeuchte in der Blüte trotz Abluft dauerhaft über <strong>55 %</strong> liegt, in der späten Blüte schon über 50 %."),
         ("Kommt der Entfeuchter ins Zelt oder davor?", "Kleine Geräte können ins Zelt. Größere stehen oft davor, und die Abluft saugt die getrocknete Raumluft an. Beides funktioniert.")]),
  dict(datei="ratgeber-growzelt-komplettset.html", bild="setup-planer", seite="zelt",
    titel="Growzelt Komplettset: Was muss drin sein? Checkliste & Kosten",
    h1="Growzelt Komplettset: Was muss drin sein?",
    intro="Welche Teile ein Komplettset wirklich braucht, welche Größen zu welchem Zelt passen und woran du ein schlechtes Set erkennst.",
    beschreibung="Growzelt Komplettset: Checkliste aller Teile, passende LED-Leistung und Lüftergröße für 60×60 bis 120×120 und grobe Kosten. Woran du ein gutes Set erkennst und was oft fehlt.",
    inhalt='''
    <section class="card">
      <h2>Das gehört in jedes Set</h2>
      <ol class="fehler-liste">
        <li><div><b>Growzelt</b><span>Dichte Nähte, stabiles Gestänge, lichtdichte Reißverschlüsse und Öffnungen für Abluft und Kabel.</span></div></li>
        <li><div><b>LED-Growlampe</b><span>Entscheidend ist die echte Leistungsaufnahme in Watt, nicht eine Angabe wie „entspricht 1000 W“.</span></div></li>
        <li><div><b>Rohrlüfter mit Aktivkohlefilter</b><span>Führt Wärme und Feuchte ab und hält den Geruch im Zelt. Am besten ein EC-Lüfter mit Drehzahlregler.</span></div></li>
        <li><div><b>Abluftschlauch und Schellen</b><span>Mit demselben Durchmesser wie Lüfter und Filter.</span></div></li>
        <li><div><b>Clip-Ventilator</b><span>Bewegt die Luft zwischen den Pflanzen und beugt Schimmel vor.</span></div></li>
        <li><div><b>Zeitschaltuhr und Lampenaufhängung</b><span>Für feste Lichtzeiten und den richtigen Abstand zur Pflanze.</span></div></li>
        <li><div><b>Töpfe, Erde und Dünger</b><span>Stofftöpfe mit 15 bis 20 Litern sind ein guter Start.</span></div></li>
        <li><div><b>Thermo-Hygrometer und pH-Messgerät</b><span>Fehlen in vielen Sets, sind aber Pflicht: Ohne Messwerte growst du blind.</span></div></li>
      </ol>
      <h2>Welche Größen zu welchem Zelt passen</h2>
      <p>Die Werte stammen aus unserem <a href="setup-planer.html">Setup-Planer</a> und gelten für LED im normal temperierten Raum. LED = echte Leistungsaufnahme, Kosten = alles für den Start.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Zelt (cm)</th><th>Pfl.</th><th>LED</th><th>Lüfter</th><th>Kosten</th></tr>
        <tr><td><a href="growzelt-60x60.html" style="white-space:nowrap">60×60</a></td><td>1</td><td>100–150 W</td><td>100 mm</td><td>ca. 390–800 €</td></tr>
        <tr><td><a href="growzelt-80x80.html" style="white-space:nowrap">80×80</a></td><td>2</td><td>180–270 W</td><td>100 mm</td><td>ca. 480–980 €</td></tr>
        <tr><td><a href="growzelt-100x100.html" style="white-space:nowrap">100×100</a></td><td>2</td><td>280–420 W</td><td>100 mm</td><td>ca. 600–1.240 €</td></tr>
        <tr><td><a href="growzelt-120x120.html" style="white-space:nowrap">120×120</a></td><td>3</td><td>410–610 W</td><td>125 mm</td><td>ca. 780–1.590 €</td></tr>
      </table></div>
      <p class="ideal">Richtpreise ohne Samen für alles, was zum Start nötig ist. Im privaten Eigenanbau sind höchstens 3 Pflanzen pro Person erlaubt. Alle Größen findest du unter <a href="growzelt-groessen.html">Growzelt-Größen</a>.</p>
      <h2>Woran du ein schlechtes Set erkennst</h2>
      <ul>
        <li><strong>Lampe zu schwach:</strong> Steht nur eine „Vergleichsleistung“ da und keine echte Wattzahl, lieber Finger weg.</li>
        <li><strong>Kein Aktivkohlefilter</strong> oder ein Filter, der weniger Luft schafft als der Lüfter.</li>
        <li><strong>Lüfter ohne Regler:</strong> läuft immer auf voller Stufe und ist entsprechend laut.</li>
        <li><strong>Zelt zu klein für die Lampe:</strong> Dann wird es oben zu heiß.</li>
      </ul>
      <p>Ein Set ist bequem, aber nicht immer günstiger. Oft lohnt es sich, Zelt, Lampe und Abluft einzeln passend zu kaufen. Der <a href="setup-planer.html">Setup-Planer</a> rechnet dir die passende Einkaufsliste für deine Zeltgröße aus.</p>
    </section>''',
    links=[("setup-planer.html", "Setup-Planer", "Komplette Einkaufsliste mit passender Lampe, Abluft und Kosten für dein Zelt."),
           ("zelt-rechner.html", "Abluft-Rechner", "Lüfter und Filter genau für dein Zelt."),
           ("licht-rechner.html", "Licht-Rechner", "Reicht die Lampe aus dem Set für dein Zelt?")],
    faq=[("Lohnt sich ein Growzelt Komplettset?", "Für Anfänger oft ja, weil alles zusammenpasst. Prüf aber die <strong>echte Wattzahl</strong> der Lampe und ob ein <strong>Aktivkohlefilter</strong> dabei ist. Einzeln gekauft ist es manchmal besser und nicht teurer."),
         ("Welches Komplettset für Anfänger?", "Ein <strong>80 × 80 cm</strong> Set mit einer LED von etwa <strong>180–270 W</strong> echter Leistung und einem 100-mm-Lüfter mit Filter ist ein guter Start für bis zu 2 Pflanzen."),
         ("Was fehlt in Komplettsets oft?", "Meist fehlen <strong>pH-Messgerät</strong>, <strong>Thermo-Hygrometer</strong> und eine <strong>Zeitschaltuhr</strong>. Ohne diese drei Teile wird der erste Grow schwierig.")]),
  dict(datei="ratgeber-strom-sparen.html", bild="stromkosten-rechner", seite="licht",
    titel="Strom sparen beim Growen: Was wirklich hilft (mit Beispielrechnung)",
    h1="Strom sparen beim Growen",
    intro="Wo im Growzelt der Strom hingeht, was ein Grow ungefähr kostet und mit welchen einfachen Schritten du spürbar weniger bezahlst.",
    beschreibung="Strom sparen beim Growen: Beispielrechnung für ein 80×80-Zelt, wie viel Lampe und Lüfter verbrauchen, und 7 einfache Tipps von LED über EC-Lüfter bis zum günstigen Nachtstrom.",
    inhalt='''
    <section class="card">
      <h2>Wo der Strom hingeht</h2>
      <p>Den größten Teil frisst die <strong>Lampe</strong>, danach kommt der <strong>Abluft-Lüfter</strong>, weil er rund um die Uhr läuft. Ventilator, Zeitschaltuhr und Messgeräte fallen kaum ins Gewicht. Wer sparen will, setzt also bei Lampe und Lüfter an.</p>
      <h2>Beispielrechnung für ein 80×80-Zelt</h2>
      <p>Annahmen: LED mit 240 W echter Leistung, 4 Wochen Wachstum mit 18 Stunden Licht, 9 Wochen Blüte mit 12 Stunden Licht, Strompreis 0,35 € pro kWh. So rechnet auch unser <a href="stromkosten-rechner.html">Stromkosten-Rechner</a>.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Gerät</th><th>Verbrauch</th><th>Kosten pro Grow</th></tr>
        <tr><td>LED 240 W</td><td>ca. 302 kWh</td><td>ca. 106 €</td></tr>
        <tr><td>EC-Lüfter 30 W, 24 h</td><td>ca. 66 kWh</td><td>ca. 23 €</td></tr>
        <tr><td><b>Zusammen</b></td><td><b>ca. 368 kWh</b></td><td><b>ca. 129 €</b></td></tr>
      </table></div>
      <p class="ideal">Beispielwerte. Deine eigenen Zahlen rechnest du mit dem <a href="stromkosten-rechner.html">Stromkosten-Rechner</a> aus.</p>
      <h2>7 Tipps, die wirklich etwas bringen</h2>
      <ol class="fehler-liste">
        <li><div><b>LED statt alter Natriumdampflampe</b><span>Eine 400-W-Natriumdampflampe bräuchte im Beispiel ca. 504 kWh, also rund 70 € mehr pro Grow als die 240-W-LED.</span></div></li>
        <li><div><b>Lampe passend zum Zelt</b><span>Zu viel Watt heißt mehr Strom und mehr Hitze. Der <a href="licht-rechner.html">Licht-Rechner</a> zeigt, wie viel dein Zelt braucht.</span></div></li>
        <li><div><b>Dimmen im Wachstum</b><span>Junge Pflanzen brauchen weniger Licht. Viele LEDs lassen sich dimmen, das spart in den ersten Wochen Strom.</span></div></li>
        <li><div><b>EC-Lüfter mit Regler</b><span>Ein einfacher Lüfter auf voller Stufe mit 60 W würde im Beispiel rund 23 € mehr kosten als ein gedrosselter EC-Lüfter.</span></div></li>
        <li><div><b>Licht in die günstigen Stunden legen</b><span>Mit einem dynamischen Stromtarif ist Strom nachts und mittags oft billiger. Der <a href="strompreis-lichtplan.html">Strompreis-Lichtplan</a> zeigt die besten Stunden.</span></div></li>
        <li><div><b>Abwärme nutzen</b><span>Im Winter wärmt die Lampe das Zelt. Leuchtet sie nachts, wenn es am kältesten ist, brauchst du oft keine Heizung.</span></div></li>
        <li><div><b>Kein Standby, keine Dauerläufer</b><span>Zeitschaltuhr für Lampe und Ventilator, Geräte nach der Ernte ganz ausschalten.</span></div></li>
      </ol>
      <p>Was der ganze Grow mit Ausrüstung, Erde und Dünger kostet, siehst du im <a href="kosten-rechner.html">Grow-Kosten-Rechner</a>.</p>
    </section>''',
    links=[("stromkosten-rechner.html", "Stromkosten-Rechner", "Was Lampe und Lüfter bei deinem Strompreis pro Grow kosten."),
           ("strompreis-lichtplan.html", "Strompreis-Lichtplan", "Licht an, wenn der Strom an der Börse am billigsten ist."),
           ("kosten-rechner.html", "Grow-Kosten-Rechner", "Alle Kosten pro Grow auf einen Blick.")],
    faq=[("Wie viel Strom braucht ein Growzelt?", "Ein <strong>80 × 80 cm</strong> Zelt mit 240-W-LED und EC-Lüfter braucht pro Grow grob <strong>370 kWh</strong>. Bei 0,35 € pro kWh sind das etwa <strong>130 €</strong>."),
         ("Spart eine LED wirklich Strom?", "Ja. Für ein ähnliches Ergebnis braucht eine moderne LED deutlich weniger Watt als eine alte Natriumdampflampe und macht weniger Hitze, damit muss auch die Abluft weniger arbeiten."),
         ("Lohnt sich Nachtstrom fürs Growen?", "Mit einem <strong>dynamischen Tarif</strong> oft ja, weil Strom nachts und mittags billiger sein kann. Mit einem festen Tarif spielt die Uhrzeit keine Rolle für den Preis.")]),
  dict(datei="ratgeber-lichtzyklus.html", bild="licht-rechner", seite="licht",
    titel="Lichtzyklus erklärt: 18/6, 20/4 oder 12/12?",
    h1="Lichtzyklus: 18/6, 20/4 oder 12/12?",
    intro="Wie viele Stunden Licht deine Pflanze in welcher Phase braucht, warum die Dunkelphase in der Blüte so wichtig ist und was die Zyklen an Strom kosten.",
    beschreibung="Lichtzyklus beim Growen einfach erklärt: 18/6 und 20/4 im Wachstum, 12/12 für die Blüte, Autoflower-Ausnahme, Lichtmenge (DLI) und Stromkosten im Vergleich.",
    inhalt='''
    <section class="card">
      <h2>Die drei gängigen Zyklen</h2>
      <p>Die Zahlen bedeuten Stunden Licht und Stunden Dunkelheit pro Tag. 18/6 heißt also 18 Stunden Licht und 6 Stunden dunkel.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Zyklus</th><th>Wofür</th><th>Gut zu wissen</th></tr>
        <tr><td><b>18/6</b></td><td>Wachstum (photoperiodisch), Autoflower</td><td>Der Standard. Gutes Wachstum, die Pflanze hat jede Nacht eine Pause.</td></tr>
        <tr><td><b>20/4</b></td><td>Wachstum, oft bei Autoflower</td><td>Mehr Lichtmenge pro Tag, aber auch mehr Strom und Wärme.</td></tr>
        <tr><td><b>12/12</b></td><td>Blüte (photoperiodisch)</td><td>Löst die Blüte aus. Die 12 Stunden Dunkelheit müssen wirklich dunkel sein.</td></tr>
      </table></div>
      <h2>Photoperiodisch oder Autoflower?</h2>
      <ul>
        <li><strong>Photoperiodische Sorten</strong> wachsen, solange sie lange Tage bekommen. Erst wenn du auf <strong>12/12</strong> umstellst, beginnt die Blüte. Den Zeitpunkt bestimmst du selbst.</li>
        <li><strong>Autoflower</strong> blühen nach einigen Wochen von selbst, egal wie lange das Licht brennt. Sie bleiben den ganzen Grow auf 18/6 oder 20/4.</li>
      </ul>
      <h2>Warum die Dunkelphase in der Blüte so wichtig ist</h2>
      <p>Photoperiodische Pflanzen „zählen“ die Dunkelheit. Kommt in der Blüte immer wieder Licht ins Zelt, zum Beispiel durch einen offenen Reißverschluss, eine Status-LED oder eine falsch gestellte Zeitschaltuhr, kann das die Pflanze stressen. Im schlimmsten Fall bildet sie Zwitterblüten. Lichtspalten findest du mit dem <a href="lichtleck-scanner.html">Lichtleck-Scanner</a>.</p>
      <h2>Lichtmenge und Strom im Vergleich</h2>
      <p>Die Lichtmenge pro Tag heißt DLI und wird so berechnet: PPFD × Stunden × 0,0036. Beispiel mit einer 240-W-LED und 0,35 € pro kWh:</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Zyklus</th><th>DLI bei 500 PPFD</th><th>Strom Lampe pro Tag</th></tr>
        <tr><td>12/12</td><td>ca. 22 mol</td><td>2,9 kWh · ca. 1,01 €</td></tr>
        <tr><td>18/6</td><td>ca. 32 mol</td><td>4,3 kWh · ca. 1,51 €</td></tr>
        <tr><td>20/4</td><td>ca. 36 mol</td><td>4,8 kWh · ca. 1,68 €</td></tr>
      </table></div>
      <p class="ideal">Beispielwerte. In der Blüte wird die Lampe meist heller gestellt (oft 600 bis 900 PPFD), damit die kürzeren Tage trotzdem genug Licht bringen. Deine eigenen Werte rechnet der <a href="licht-rechner.html">Licht-Rechner</a> aus, die Kosten der <a href="stromkosten-rechner.html">Stromkosten-Rechner</a>.</p>
      <p>Tipp für den Winter: Leg die Lichtphase in die Nacht. Dann wärmt die Lampe, wenn es im Raum am kältesten ist, und mit einem dynamischen Stromtarif ist Strom nachts oft günstiger.</p>
    </section>''',
    links=[("licht-rechner.html", "Licht-Rechner", "PPFD und DLI für deine Lampe und Lichtstunden."),
           ("stromkosten-rechner.html", "Stromkosten-Rechner", "Was 18/6 oder 12/12 bei deinem Strompreis kostet."),
           ("strompreis-lichtplan.html", "Strompreis-Lichtplan", "Licht an, wenn der Strom am billigsten ist.")],
    faq=[("Ist 18/6 oder 20/4 besser im Wachstum?", "Beides funktioniert. <strong>18/6</strong> ist der Standard. <strong>20/4</strong> bringt etwas mehr Licht pro Tag, kostet aber rund 11 % mehr Strom für die Lampe und macht mehr Wärme."),
         ("Wann stelle ich auf 12/12 um?", "Bei photoperiodischen Sorten, wenn die Pflanze etwa ein Drittel bis die Hälfte der nutzbaren Höhe erreicht hat. In der Blüte wächst sie oft noch deutlich, das zeigt der <a href=\'stretch-rechner.html\'>Stretch-Rechner</a>."),
         ("Brauchen Autoflower 12/12?", "Nein. Autoflower blühen von selbst und bleiben den ganzen Grow auf 18/6 oder 20/4. Mit 12/12 bekommen sie nur weniger Licht.")]),

  dict(datei="ratgeber-autoflower-oder-photoperiodisch.html", bild="erntezeit-rechner", seite="licht",
    titel="Autoflower oder photoperiodisch: Was passt zu dir?",
    h1="Autoflower oder photoperiodisch?",
    intro="Der Unterschied einfach erklärt, die Vor- und Nachteile im Vergleich und eine kurze Entscheidungshilfe für deinen nächsten Grow.",
    beschreibung="Autoflower oder photoperiodisch? Unterschied, Dauer, Ertrag, Licht und Fehlerverzeihen im Vergleich, mit kurzer Entscheidungshilfe für Anfänger.",
    inhalt='''
    <section class="card">
      <h2>Der Unterschied in einem Satz</h2>
      <p><strong>Photoperiodische Pflanzen</strong> blühen erst, wenn die Tage kürzer werden, drinnen also nach der Umstellung auf 12 Stunden Licht. <strong>Autoflower</strong> blühen nach etwa 3 bis 5 Wochen von selbst, egal wie lange die Lampe brennt.</p>
      <h2>Der Vergleich</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th></th><th>Autoflower</th><th>Photoperiodisch</th></tr>
        <tr><td><b>Start der Blüte</b></td><td>von selbst</td><td>du bestimmst ihn mit 12/12</td></tr>
        <tr><td><b>Dauer ab Keimung</b></td><td>ca. 9 bis 12 Wochen</td><td>oft 12 bis 16 Wochen</td></tr>
        <tr><td><b>Licht drinnen</b></td><td>18/6 oder 20/4 bis zum Ende</td><td>18/6 im Wachstum, dann 12/12</td></tr>
        <tr><td><b>Ertrag pro Fläche</b></td><td>meist niedriger, grob 30 % weniger</td><td>meist höher</td></tr>
        <tr><td><b>Fehler ausgleichen</b></td><td>schwer, die Uhr läuft weiter</td><td>leichter, das Wachstum lässt sich verlängern</td></tr>
        <tr><td><b>Lichtlecks in der Blüte</b></td><td>unkritisch für den Blühstart</td><td>können stören, Dunkelheit muss dunkel sein</td></tr>
      </table></div>
      <h2>Autoflower passt zu dir, wenn …</h2>
      <ul>
        <li>du möglichst <strong>bald ernten</strong> willst.</li>
        <li>dein Zelt <strong>niedrig</strong> ist. Autoflower bleiben oft kleiner.</li>
        <li>du alle Pflanzen beim <strong>gleichen Lichtzyklus</strong> lassen willst, auch wenn sie unterschiedlich alt sind.</li>
        <li>du dein Zelt nachts nicht ganz dunkel bekommst.</li>
      </ul>
      <p class="ideal">Wichtig bei Autoflower: am besten gleich in den Endtopf, nicht umtopfen und nur vorsichtig trainieren. Jede Pause beim Wachsen kostet Ertrag.</p>
      <h2>Photoperiodisch passt zu dir, wenn …</h2>
      <ul>
        <li>du <strong>mehr Ertrag</strong> pro Pflanze möchtest. Das zählt, weil du in Deutschland höchstens 3 Pflanzen gleichzeitig haben darfst.</li>
        <li>du die <strong>Höhe steuern</strong> willst, weil du den Start der Blüte selbst wählst.</li>
        <li>du gern <strong>trainierst</strong>, also herunterbindest oder schneidest, und der Pflanze Zeit zur Erholung geben willst.</li>
        <li>du dein Zelt wirklich dunkel bekommst.</li>
      </ul>
      <h2>Und der Strom?</h2>
      <p>Autoflower sind schneller fertig, bekommen aber jeden Tag länger Licht. Ein Rechenbeispiel nur für eine 240-W-Lampe auf voller Leistung bei 0,35 € pro kWh:</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Grow</th><th>Laufzeit</th><th>Strom Lampe</th></tr>
        <tr><td>Autoflower</td><td>11 Wochen mit 18/6</td><td>ca. 333 kWh · ca. 116 €</td></tr>
        <tr><td>Photoperiodisch</td><td>5 Wochen 18/6 und 9 Wochen 12/12</td><td>ca. 333 kWh · ca. 116 €</td></tr>
      </table></div>
      <p>In diesem Beispiel ist der Lampenstrom also gleich, der photoperiodische Grow dauert nur 3 Wochen länger. Lüfter und Heizung laufen in der Zeit mit. Deine Zahlen rechnet der <a href="stromkosten-rechner.html">Stromkosten-Rechner</a> aus.</p>
      <p>Wie viele Wochen die Blüte dauert, steht im Ratgeber <a href="ratgeber-bluetezeit.html">Blütezeit</a>, alles zu den Lichtstunden unter <a href="ratgeber-lichtzyklus.html">Lichtzyklus</a>.</p>
    </section>''',
    links=[("erntezeit-rechner.html", "Erntezeit-Rechner", "Ungefähres Erntedatum für Autoflower und photoperiodische Pflanzen."),
           ("ertrags-rechner.html", "Ertrags-Rechner", "Vergleiche den geschätzten Ertrag beider Typen in deinem Zelt."),
           ("licht-rechner.html", "Licht-Rechner", "Genug Licht bei 18/6 oder 12/12?")],
    faq=[("Was ist besser für Anfänger?", "Beides geht. <strong>Autoflower</strong> sind schnell und einfach beim Licht. <strong>Photoperiodische</strong> Pflanzen verzeihen Fehler besser, weil du ihnen vor der Blüte mehr Zeit geben kannst."),
         ("Kann ich beide im selben Zelt anbauen?", "Ja, solange die photoperiodische Pflanze noch wächst, passen beide zu 18/6. Stellst du auf <strong>12/12</strong> um, bekommt die Autoflower weniger Licht und bringt meist weniger."),
         ("Haben Autoflower weniger Wirkstoff?", "Nicht automatisch. Das hängt vor allem von der <strong>Sorte</strong> ab und nicht allein davon, ob sie von selbst blüht.")]),
  dict(datei="ratgeber-wurzelfaeule-dwc.html", bild="dwc-rechner", seite="dwc",
    titel="Wurzelfäule im DWC erkennen und verhindern",
    h1="Wurzelfäule im DWC: erkennen und verhindern",
    intro="Woran du kranke Wurzeln erkennst, warum sie im Wassertank so schnell entstehen und was du sofort tun kannst.",
    beschreibung="Wurzelfäule im DWC: Anzeichen an Wurzeln, Wasser und Blättern, die häufigsten Ursachen, Sofortmaßnahmen und Vorbeugung mit Wassertemperatur 18 bis 21 °C.",
    inhalt='''
    <section class="card">
      <h2>So erkennst du sie</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th></th><th>Gesund</th><th>Verdacht auf Fäule</th></tr>
        <tr><td><b>Farbe</b></td><td>weiß bis cremefarben</td><td>braun oder grau</td></tr>
        <tr><td><b>Gefühl</b></td><td>fest und elastisch</td><td>weich, schleimig, reißt leicht ab</td></tr>
        <tr><td><b>Geruch</b></td><td>frisch oder neutral</td><td>muffig, faulig</td></tr>
        <tr><td><b>Wasser</b></td><td>klar, je nach Dünger gefärbt</td><td>trüb, schleimiger Belag</td></tr>
        <tr><td><b>Pflanze</b></td><td>trinkt und wächst</td><td>hängt schlapp, trinkt kaum, Blätter werden gelb</td></tr>
      </table></div>
      <p class="ideal">Manche Dünger und Zusätze färben die Wurzeln braun. Bleiben sie fest und riechen nicht, ist das meist nur Farbe.</p>
      <h2>Die häufigsten Ursachen</h2>
      <ul>
        <li><strong>Zu warmes Wasser:</strong> Ideal sind 18 bis 21 °C. Über etwa 23 °C hält das Wasser deutlich weniger Sauerstoff und Keime vermehren sich schneller.</li>
        <li><strong>Zu wenig Sauerstoff:</strong> Luftpumpe zu schwach, Sprudelstein verstopft oder Pumpe ausgefallen.</li>
        <li><strong>Licht im Tank:</strong> Bei Licht wachsen Algen, die den Wurzeln schaden.</li>
        <li><strong>Schmutz:</strong> abgestorbene Pflanzenteile, ein ungereinigter Tank oder organische Zusätze, die das Wasser kippen lassen.</li>
      </ul>
      <h2>Das tust du sofort</h2>
      <ol class="fehler-liste">
        <li><div><b>Wassertemperatur und Pumpe prüfen</b><span>Zuerst die Ursache finden, sonst kommt die Fäule zurück.</span></div></li>
        <li><div><b>Kranke Wurzeln entfernen</b><span>Matschige Teile vorsichtig mit einer sauberen Schere abschneiden und den Rest mit kühlem Wasser (ca. 20 °C) abspülen.</span></div></li>
        <li><div><b>Tank reinigen</b><span>Alles leeren, Tank, Sprudelstein und Schlauch gründlich säubern und gut ausspülen.</span></div></li>
        <li><div><b>Frisch ansetzen</b><span>Neue Lösung mit etwas geringerer Düngerstärke, pH 5,5 bis 6,0.</span></div></li>
        <li><div><b>Bei Bedarf ein Mittel für Hydrosysteme</b><span>Es gibt Reinigungsmittel und nützliche Bakterien für DWC. Halte dich genau an die Anleitung und verwende nicht beides gleichzeitig, denn Reinigungsmittel töten auch die Bakterien.</span></div></li>
      </ol>
      <p>Neue weiße Wurzelspitzen nach einigen Tagen sind das beste Zeichen. Braune Wurzeln werden meist nicht wieder weiß.</p>
      <h2>So beugst du vor</h2>
      <ul>
        <li>Wassertemperatur täglich messen. Im Sommer helfen ein kühlerer Standort, ein isolierter Tank oder ein Wasserkühler.</li>
        <li>Luftpumpe rund um die Uhr laufen lassen. Unser <a href="dwc-rechner.html">DWC-Rechner</a> rechnet mindestens <strong>1 Liter Luft pro Minute je 4 Liter Wasser</strong>, bei 20 Litern also 5 l/min.</li>
        <li>Tank und Deckel lichtdicht halten.</li>
        <li>Etwa alle 7 bis 10 Tage komplett wechseln und den Tank dabei auswischen.</li>
        <li>Nur Hydro-Dünger verwenden, keine organischen Erddünger.</li>
      </ul>
    </section>''',
    links=[("dwc-rechner.html", "DWC-Rechner", "Dünger, pH, Luftpumpe und Wassertemperatur für deinen Tank prüfen."),
           ("ec-rechner.html", "EC-Rechner", "Wasser für die neue Lösung auf den richtigen EC mischen."),
           ("klima-rechner.html", "Heizung- & Kühlung-Rechner", "Wie warm wird es in deinem Zelt?")],
    faq=[("Kann sich eine Pflanze von Wurzelfäule erholen?", "Oft ja, wenn du früh reagierst und die Ursache behebst. Achte auf <strong>neue weiße Wurzeln</strong>. Ist fast der ganze Wurzelballen matschig, sind die Chancen schlecht."),
         ("Welche Wassertemperatur beugt Wurzelfäule vor?", "<strong>18 bis 21 °C</strong> sind ideal. Über etwa 23 °C steigt das Risiko stark."),
         ("Sind braune Wurzeln immer faul?", "Nein. Dünger und Zusätze können sie färben. Verdächtig wird es, wenn sie <strong>schleimig</strong> sind, leicht abreißen oder faulig riechen.")]),
  dict(datei="ratgeber-ec-wert.html", bild="ec-rechner", seite="ec",
    titel="EC-Wert einfach erklärt: Richtwerte beim Growen",
    h1="EC-Wert einfach erklärt",
    intro="Was die Zahl auf deinem EC-Messgerät bedeutet, welche Werte als Richtwert taugen und was du tust, wenn sie zu hoch oder zu niedrig ist.",
    beschreibung="EC-Wert beim Growen einfach erklärt: Richtwerte für Erde, Coco und Hydro nach Phase, richtig messen, Leitungswasser beachten, ppm umrechnen und Fehler lösen.",
    inhalt='''
    <section class="card">
      <h2>Was ist der EC-Wert?</h2>
      <p>EC heißt elektrische Leitfähigkeit und wird meist in <strong>mS/cm</strong> angegeben. Dünger besteht zum großen Teil aus Salzen. Je mehr davon im Wasser gelöst ist, desto besser leitet es Strom und desto höher ist der EC. Er zeigt dir also, <strong>wie stark</strong> deine Nährlösung ist, aber nicht, welche Nährstoffe drin sind.</p>
      <h2>Richtwerte nach Phase und Medium</h2>
      <p>Die Werte stammen aus den Herstellerschemata von CANNA für <a href="duengeschema-canna-terra.html">Erde</a>, <a href="duengeschema-canna-coco.html">Coco</a> und <a href="duengeschema-canna-aqua.html">DWC und Umlauf (Aqua)</a>. Es sind Gesamtwerte, das Leitungswasser ist also schon mitgezählt.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Phase</th><th>Erde</th><th>Coco</th><th>DWC</th></tr>
        <tr><td><b>Bewurzelung</b></td><td style="white-space:nowrap">1,2–1,6</td><td style="white-space:nowrap">1,8–2,2</td><td style="white-space:nowrap">1,4–1,8</td></tr>
        <tr><td><b>Wachstum</b></td><td style="white-space:nowrap">1,5–1,9</td><td style="white-space:nowrap">1,8–2,2</td><td style="white-space:nowrap">1,6–2,0</td></tr>
        <tr><td><b>Blüte</b></td><td style="white-space:nowrap">1,7–2,1</td><td style="white-space:nowrap">2,0–2,4</td><td style="white-space:nowrap">1,8–2,2</td></tr>
        <tr><td><b>Blüte, Spitze</b></td><td style="white-space:nowrap">2,1–2,5</td><td style="white-space:nowrap">2,4–2,9</td><td style="white-space:nowrap">2,2–2,7</td></tr>
      </table></div>
      <p class="ideal">Das sind eher kräftige Werte. Als Anfänger startest du besser darunter und steigerst nur, wenn die Pflanze es verträgt. Andere Dünger haben eigene Werte, es zählt immer das Schema deiner Marke. Vorgedüngte Erde braucht am Anfang oft gar keinen Dünger.</p>
      <h2>So misst du richtig</h2>
      <ol>
        <li>Zuerst den EC vom <strong>Leitungswasser</strong> messen und merken.</li>
        <li>Dünger einzeln einrühren.</li>
        <li>EC der fertigen Lösung messen. Ist er zu niedrig, etwas Dünger dazu. Ist er zu hoch, mit Wasser verdünnen.</li>
        <li>Ganz zum Schluss den <a href="ratgeber-ph-wert.html">pH-Wert</a> einstellen.</li>
      </ol>
      <p>Beispiel: Dein Wasser hat EC 0,4 und du willst auf 1,6 kommen. Dann macht der Dünger 1,2 aus. Hat dein Wasser schon 0,8, bleiben für den Dünger nur noch 0,8 übrig. Dann hilft es, das Wasser mit Osmose- oder Regenwasser zu mischen. Die Mengen rechnet der <a href="ec-rechner.html">EC-Rechner</a>.</p>
      <h2>Zu hoch oder zu niedrig?</h2>
      <ol class="fehler-liste">
        <li><div><b>Zu viel Dünger</b><span>Braune, verbrannte Blattspitzen und sehr dunkelgrüne Blätter. Schwächer düngen. Mehr dazu bei <a href="diagnose-ueberduengung.html">Überdüngung</a>.</span></div></li>
        <li><div><b>Zu wenig Dünger</b><span>Die Pflanze wird blass, oft zuerst an den unteren Blättern. Prüf auch den pH-Wert, bevor du mehr gibst.</span></div></li>
        <li><div><b>DWC: EC im Tank steigt</b><span>Die Pflanze trinkt mehr, als sie frisst. Mit reinem Wasser auffüllen.</span></div></li>
        <li><div><b>DWC: EC im Tank fällt</b><span>Sie ist hungrig. Mit Nährlösung auffüllen.</span></div></li>
      </ol>
      <h2>EC und ppm</h2>
      <p>Manche Messgeräte zeigen <strong>ppm</strong> statt EC. Es gibt zwei übliche Umrechnungen: Bei der 500er-Skala sind EC 1,0 gleich 500 ppm, bei der 700er-Skala 700 ppm. Schau in der Anleitung nach, welche dein Gerät nutzt. Steht auf dem Gerät µS/cm, gilt: 1000 µS/cm sind EC 1,0.</p>
    </section>''',
    links=[("ec-rechner.html", "EC-Rechner", "Leitungs- und Osmosewasser auf deinen Ziel-EC mischen."),
           ("duenger-rechner.html", "Dünger-Rechner", "Menge in ml für deine Düngermarke und Woche."),
           ("dwc-rechner.html", "DWC-Rechner", "Nachfüllen nach EC im Tank.")],
    faq=[("Welcher EC-Wert ist gut für Anfänger?", "Starte unter den Werten deines Düngeschemas und steigere langsam. Bei Erde sind in der Blüte grob <strong>1,7 bis 2,1</strong> laut CANNA schon der übliche Bereich, mehr muss es am Anfang nicht sein."),
         ("Brauche ich ein EC-Messgerät?", "Für <strong>Coco und DWC</strong> solltest du eines haben. In vorgedüngter Erde kommst du am Anfang oft ohne aus, ein <strong>pH-Messgerät</strong> ist dort wichtiger."),
         ("Zählt das Leitungswasser beim EC mit?", "Ja. Der gemessene Wert ist immer die Summe aus Wasser und Dünger. Deshalb misst du zuerst das Wasser allein.")]),
  dict(datei="ratgeber-erster-grow.html", bild="setup-planer", seite="zelt",
    titel="Der erste Grow: Ablauf Woche für Woche",
    h1="Dein erster Grow: Woche für Woche",
    intro="Was wann passiert und was du in welcher Woche tun musst, von der Vorbereitung bis ins Glas.",
    beschreibung="Der erste Grow Woche für Woche erklärt: Vorbereitung, Keimung, Wachstum, Blüte, Ernte, Trocknen und Fermentieren. Mit Zeitplan, Klimawerten und Anfängerfehlern.",
    inhalt='''
    <section class="card">
      <h2>Vorab: Was gesetzlich gilt</h2>
      <p>In Deutschland dürfen Erwachsene am eigenen Wohnsitz bis zu <strong>3 Pflanzen gleichzeitig</strong> für den eigenen Bedarf anbauen. Zu Hause sind höchstens <strong>50 g getrocknet</strong> erlaubt. Pflanzen und Ernte müssen vor Kindern und Jugendlichen gesichert sein.</p>
      <h2>Der Zeitplan im Überblick</h2>
      <p>Das Beispiel gilt für eine <strong>Autoflower in Erde</strong>, weil sie den einfachsten Ablauf hat: Das Licht bleibt gleich und die Blüte startet von selbst. Rechne mit etwa 10 bis 12 Wochen vom Keimen bis zur Ernte. Jede Pflanze hat ihr eigenes Tempo.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Woche</th><th>Phase</th><th>Das ist zu tun</th></tr>
        <tr><td style="white-space:nowrap"><b>0</b></td><td>Vorbereiten</td><td>Zelt, Lampe und Lüftung aufbauen, ein paar Tage leer testen.</td></tr>
        <tr><td style="white-space:nowrap"><b>1</b></td><td>Keimung</td><td>Warm und leicht feucht halten, nicht ertränken.</td></tr>
        <tr><td style="white-space:nowrap"><b>2–3</b></td><td>Wachstum</td><td>Vorsichtig gießen, Lampe nicht zu nah, noch kaum oder gar nicht düngen.</td></tr>
        <tr><td style="white-space:nowrap"><b>4–5</b></td><td>Vorblüte</td><td>Erste weiße Härchen. Triebe bei Bedarf sanft zur Seite binden, Blütedünger beginnen.</td></tr>
        <tr><td style="white-space:nowrap"><b>6–8</b></td><td>Blüte</td><td>Luftfeuchte senken, regelmäßig auf Schimmel und Schädlinge schauen.</td></tr>
        <tr><td style="white-space:nowrap"><b>9–11</b></td><td>Reife</td><td>Trichome mit der Lupe prüfen und ernten, wenn sie passen.</td></tr>
        <tr><td style="white-space:nowrap"><b>danach</b></td><td>Trocknen</td><td>7 bis 14 Tage dunkel bei 15–18 °C und 55–62 % Luftfeuchte.</td></tr>
        <tr><td style="white-space:nowrap"><b>danach</b></td><td>Fermentieren</td><td>2 bis 4 Wochen im Glas, anfangs täglich kurz lüften.</td></tr>
      </table></div>
      <p class="ideal">Insgesamt solltest du also grob <strong>4 Monate</strong> einplanen.</p>
      <h2>Licht und Klima</h2>
      <p>Autoflower bekommen die ganze Zeit meist <strong>18 Stunden Licht</strong> und 6 Stunden dunkel. Bei photoperiodischen Sorten startest du die Blüte selbst, indem du auf <a href="ratgeber-lichtzyklus.html">12/12</a> umstellst. Dadurch dauert der Grow meist länger.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Phase</th><th>Temperatur</th><th>Luftfeuchte</th></tr>
        <tr><td><b>Keimling</b></td><td style="white-space:nowrap">22–26 °C</td><td style="white-space:nowrap">65–75 %</td></tr>
        <tr><td><b>Wachstum</b></td><td style="white-space:nowrap">22–26 °C</td><td style="white-space:nowrap">55–65 %</td></tr>
        <tr><td><b>Blüte</b></td><td style="white-space:nowrap">22–26 °C</td><td style="white-space:nowrap">45–55 %</td></tr>
        <tr><td><b>Späte Blüte</b></td><td style="white-space:nowrap">22–26 °C</td><td style="white-space:nowrap">40–50 %</td></tr>
      </table></div>
      <h2>Die häufigsten Anfängerfehler</h2>
      <ol class="fehler-liste">
        <li><div><b>Zu oft gießen</b><span>Erst wieder gießen, wenn der Topf spürbar leichter ist und die obere Erde trocken wirkt.</span></div></li>
        <li><div><b>Zu viel Dünger</b><span>Vorgedüngte Erde reicht am Anfang oft. Starte schwach. Beim Gießwasser zählt auch der <a href="ratgeber-ph-wert.html">pH-Wert</a>.</span></div></li>
        <li><div><b>Gleich mehrere Dinge ändern</b><span>Ändere bei Problemen nur eine Sache und warte ein paar Tage.</span></div></li>
        <li><div><b>Zu früh ernten</b><span>Nicht nach Kalender, sondern nach <a href="ratgeber-wann-ernten.html">Trichomen</a> entscheiden.</span></div></li>
      </ol>
      <h2>Was brauchst du und was kostet es?</h2>
      <p>Für den Anfang reicht ein kleines Zelt. Unser <a href="growzelt-groessen.html">Größenvergleich</a> rechnet für ein 60×60-Zelt mit 1 Autoflower grob <strong>390 bis 800 €</strong> Anschaffung, für 100×100 mit 2 Autoflowern grob <strong>600 bis 1250 €</strong>. Deine eigene Liste erstellt der <a href="setup-planer.html">Setup-Planer</a>. Willst du alles Schritt für Schritt begleiten lassen, nutze <a href="grow-starten.html">Grow starten</a>.</p>
    </section>''',
    links=[("setup-planer.html", "Setup-Planer", "Was du für dein Zelt brauchst und was es ungefähr kostet."),
           ("erntezeit-rechner.html", "Erntezeit-Rechner", "Ungefähres Erntedatum ab deinem Keimtag."),
           ("mein-grow.html", "Plan &amp; Termine", "Deine Termine und Aufgaben im Blick.")],
    faq=[("Wie lange dauert der erste Grow?", "Bei einer Autoflower etwa <strong>10 bis 12 Wochen</strong> vom Keimen bis zur Ernte. Mit Trocknen und Fermentieren solltest du grob <strong>4 Monate</strong> einplanen."),
         ("Autoflower oder photoperiodisch für Anfänger?", "Viele starten mit <strong>Autoflower</strong>, weil das Licht gleich bleibt. Dafür kannst du Fehler schlechter ausgleichen, denn die Pflanze wartet nicht. Mehr im Ratgeber <a href=\"ratgeber-autoflower-oder-photoperiodisch.html\">Autoflower oder photoperiodisch</a>."),
         ("Wie viele Pflanzen darf ich anbauen?", "Nach dem KCanG höchstens <strong>3 Pflanzen gleichzeitig</strong> pro volljähriger Person am eigenen Wohnsitz.")]),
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
import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from ratgeber_gruppen import uebersicht as _gruppiert
liste = _gruppiert([dict(href=s["datei"], h1=s["h1"], intro=s["intro"], de=s["datei"]) for s in SEITEN], "de")
uebersicht = kopf("ratgeber.html", "Grow-Ratgeber: Licht, pH-Wert, Luftfeuchte und Mängel", "Kurze, verständliche Grow-Ratgeber mit Tabellen und Richtwerten, jeweils mit passendem Rechner zum direkten Ausrechnen.", "index") + f'''  <header>
    <h1>Ratgeber</h1>
    <p>Kurze Antworten auf die häufigsten Grow-Fragen, mit Tabellen und dem passenden Rechner.</p>
  </header>

  <main>{liste}
  </main>

''' + FOOT
open(f"{ROOT}/ratgeber.html", "w", encoding="utf-8").write(uebersicht)
print(len(SEITEN), "Ratgeber + Übersicht")
