# Inhalte für werkzeuge/infoseiten.py
# Jede Seite: datei, lang, gegenstueck (Datei in der anderen Sprache), titel, beschreibung, h1, intro, inhalt,
# optional: bild (vorschau/<bild>.jpg), links [(href, titel, text)], faq [(frage, antwort)], ld (JSON-LD), empfehlungen

SEITEN = []

# ------------------------------------------------------------
# Über mich
# ------------------------------------------------------------
SEITEN.append(dict(
  datei="ueber-mich.html", lang="de", gegenstueck="en/about.html", og_typ="profile",
  titel="Über mich: Wer hinter Grow-Rechner steckt",
  beschreibung="Grow-Rechner wird von Daniel betrieben, einem Hobby-Grower aus Ilsede in Niedersachsen. Warum es die Seite gibt, womit ich selbst grow und wie sich die Seite finanziert.",
  h1="Über mich",
  intro="Ich bin Daniel, Hobby-Grower aus Ilsede in Niedersachsen, und habe Grow-Rechner gebaut, weil ich beim eigenen Grow ständig etwas ausrechnen musste.",
  inhalt='''
    <figure class="banner ratgeber-foto">
      <img src="bilder/zelt-led.jpg" width="1200" height="792" alt="Mein Growzelt mit LED über einer gleichmäßigen Fläche aus Pflanzen" loading="lazy" style="aspect-ratio:1200/792">
      <figcaption>Aus meinem Zelt: eine LED, gleichmäßige Fläche bis in die Ecken.</figcaption>
    </figure>
    <section class="card">
      <h2>Warum es Grow-Rechner gibt</h2>
      <p>Wie viel ml Dünger kommen in meine 10-Liter-Kanne? Passt die Luftfeuchte zur Temperatur? Reicht mein Lüfter? Beim eigenen Grow hatte ich ständig solche Fragen. Die Antworten waren über Foren, Herstellerseiten und Videos verstreut, oft auf Englisch und mit Gallonen statt Litern.</p>
      <p>Darum habe ich angefangen, mir die Rechnungen selbst zu bauen. Daraus ist Grow-Rechner geworden: kostenlose Rechner auf Deutsch und Englisch, ohne Anmeldung, direkt am Handy.</p>
      <h2>Womit ich selbst grow</h2>
      <ol class="fehler-liste">
        <li><div><b>Zelt 150 × 80 × 200 cm</b><span>VIVOSUN Smart-Komplettset mit LED, Rohrlüfter und Controller.</span></div></li>
        <li><div><b>Klima</b><span>VIVOSUN AeroDrain D12 (Entfeuchter), AeroStream H05 (Befeuchter) und AeroFlux W70 (Heizung).</span></div></li>
      </ol>
      <p>Die Rechner nutze ich für genau dieses Setup. Was sich bei mir bewährt, fließt in die Seite ein.</p>
      <h2>Woher die Zahlen kommen</h2>
      <p>Die Düngeschemata stammen von den Herstellern (CANNA, BioBizz, Plagron, Athena, Terra Aquatica und andere) und sind auf Liter und Wochen umgerechnet. Klima- und Lichtwerte beruhen auf gängigen Richtwerten aus Gartenbau und Grow-Praxis. Alle Angaben sind ohne Gewähr. Wenn dir ein Fehler auffällt, schreib mir bitte.</p>
      <h2>Wie sich die Seite finanziert</h2>
      <p>Grow-Rechner ist kostenlos und zeigt keine Werbebanner. Bei manchen Rechnern empfehle ich passende Produkte mit Partnerlinks. Die sind immer als <strong>Anzeige</strong> gekennzeichnet. Kaufst du darüber, bekomme ich eine kleine Provision, für dich ändert sich am Preis nichts. Die Seite setzt keine Tracking-Cookies.</p>
      <h2>Für Anbauvereine</h2>
      <p>Mit dem <a href="verein.html">Vereins-Planer</a> planen Anbauvereinigungen die Düngung aller Zelte, drucken Gießpläne und QR-Aufkleber und teilen den Plan mit ihren Mitgliedern. Die Rechner lassen sich auch als <a href="einbetten.html">Widget</a> auf der eigenen Website einbauen. Ich komme aus der Region Braunschweig, Hildesheim und Salzgitter und bin gern persönlich ansprechbar.</p>
      <h2>Kontakt</h2>
      <p>E-Mail: <a href="mailto:growrechner.kontakt@gmail.com">growrechner.kontakt@gmail.com</a><br>Instagram: <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">@dergrowrechner</a></p>
    </section>''',
  ld={"@context": "https://schema.org", "@type": "AboutPage", "url": "https://grow-rechner.com/ueber-mich.html",
      "mainEntity": {"@type": "Person", "name": "Daniel", "homeLocation": {"@type": "Place", "name": "Ilsede, Niedersachsen"},
                     "sameAs": ["https://www.instagram.com/dergrowrechner/"]},
      "about": {"@type": "WebSite", "name": "Grow-Rechner", "url": "https://grow-rechner.com/"}},
))

SEITEN.append(dict(
  datei="en/about.html", lang="en", gegenstueck="ueber-mich.html", og_typ="profile",
  titel="About: Who's behind Grow Calculator",
  beschreibung="Grow Calculator is run by Daniel, a home grower from Lower Saxony, Germany. Why the site exists, what I grow with and how the site is funded.",
  h1="About me",
  intro="I'm Daniel, a home grower from Ilsede in Lower Saxony, Germany. I built Grow Calculator because I kept having to work things out during my own grows.",
  inhalt='''
    <figure class="banner ratgeber-foto">
      <img src="../bilder/zelt-led.jpg" width="1200" height="792" alt="My grow tent with an LED over an even canopy" loading="lazy" style="aspect-ratio:1200/792">
      <figcaption>From my tent: one LED, an even canopy right into the corners.</figcaption>
    </figure>
    <section class="card">
      <h2>Why Grow Calculator exists</h2>
      <p>How many ml of nutrients go into my watering can? Does my humidity match my temperature? Is my fan big enough? I kept asking myself these questions. The answers were scattered across forums, manufacturer sites and videos.</p>
      <p>So I started building the calculations myself. That became Grow Calculator: free calculators in English and German, no sign-up, made for your phone.</p>
      <h2>What I grow with</h2>
      <ol class="fehler-liste">
        <li><div><b>Tent 150 × 80 × 200 cm</b><span>VIVOSUN smart grow kit with LED, inline fan and controller.</span></div></li>
        <li><div><b>Climate</b><span>VIVOSUN AeroDrain D12 (dehumidifier), AeroStream H05 (humidifier) and AeroFlux W70 (heater).</span></div></li>
      </ol>
      <h2>Where the numbers come from</h2>
      <p>Feeding charts come from the manufacturers (CANNA, BioBizz, Plagron, Athena, Terra Aquatica and others), converted to liters and weeks. Climate and light values are common horticultural guidelines. No guarantee for any values. If you spot a mistake, please let me know.</p>
      <h2>How the site is funded</h2>
      <p>Grow Calculator is free and shows no banner ads. Some calculators recommend matching products with affiliate links, always marked as ads. The site sets no tracking cookies.</p>
      <h2>Contact</h2>
      <p>Email: <a href="mailto:growrechner.kontakt@gmail.com">growrechner.kontakt@gmail.com</a><br>Instagram: <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">@dergrowrechner</a></p>
    </section>''',
  ld={"@context": "https://schema.org", "@type": "AboutPage", "url": "https://grow-rechner.com/en/about.html",
      "mainEntity": {"@type": "Person", "name": "Daniel", "homeLocation": {"@type": "Place", "name": "Ilsede, Lower Saxony, Germany"},
                     "sameAs": ["https://www.instagram.com/dergrowrechner/"]}},
))
