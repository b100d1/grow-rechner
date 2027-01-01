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

# ------------------------------------------------------------
# Englische Ratgeber (Gegenstück zu den deutschen ratgeber-*.html)
# ------------------------------------------------------------
EN_GUIDES = []

EN_GUIDES.append(dict(
  datei="en/guide-led-watts-grow-tent.html", lang="en", gegenstueck="ratgeber-led-watt-growzelt.html", bild="en-light-calculator",
  titel="How Many LED Watts for My Grow Tent? Chart for Every Tent Size",
  beschreibung="How many watts of LED for a 2x2, 3x3, 4x4 or 5x5 grow tent? Chart with real power draw for veg and flower, and why the number on the box is often wrong.",
  h1="How many LED watts does my tent need?",
  intro="The short answer for every common tent size, plus why the wattage on the box often isn't the real number.",
  inhalt='''
    <figure class="banner ratgeber-foto">
      <img src="../bilder/zelt-led.jpg" width="1200" height="792" alt="Grow tent with an LED over an even canopy" loading="lazy" style="aspect-ratio:1200/792">
      <figcaption>From my tent: one LED, an even canopy right into the corners.</figcaption>
    </figure>
    <section class="card">
      <h2>The chart</h2>
      <p>Real power draw of a good LED (about 2.5 µmol/J) for <strong>flowering</strong> at 600–900 µmol/m²/s. In veg, about half to two thirds of that is enough (use the dimmer).</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Tent size</th><th>Area</th><th>LED for flowering</th><th>Plants</th></tr>
        <tr><td>60 × 60 cm (2×2 ft)</td><td>0.36 m²</td><td><strong>100–150 W</strong></td><td>1</td></tr>
        <tr><td>80 × 80 cm (2.7×2.7 ft)</td><td>0.64 m²</td><td><strong>180–270 W</strong></td><td>1–2</td></tr>
        <tr><td>100 × 100 cm (3×3 ft)</td><td>1.00 m²</td><td><strong>280–420 W</strong></td><td>2–3</td></tr>
        <tr><td>120 × 120 cm (4×4 ft)</td><td>1.44 m²</td><td><strong>410–610 W</strong></td><td>3–4</td></tr>
        <tr><td>150 × 150 cm (5×5 ft)</td><td>2.25 m²</td><td><strong>640–950 W</strong></td><td>4–6</td></tr>
      </table></div>
      <h2>Real watts, not marketing watts</h2>
      <p>Many cheap lights are sold as “1000 W” but only draw 100 W from the wall. What matters is the <strong>actual power draw</strong>. It's usually printed small on the label or in the spec sheet (“actual power”). The surest way is a plug-in power meter.</p>
      <h2>Why PPFD matters more than watts</h2>
      <p>Plants don't care about watts, only about how much usable light reaches them (PPFD, in µmol/m²/s). An efficient LED turns 200 W into more light than a cheap one. If you know your light's efficiency, the light calculator works out PPFD and DLI for you.</p>
    </section>''',
  links=[("light-calculator.html", "Light calculator", "PPFD and DLI for your light and tent size."),
         ("setup-planner.html", "Setup planner", "Complete shopping list with the right wattage."),
         ("electricity-cost-calculator.html", "Electricity cost calculator", "What does the light cost per grow?")],
  faq=[("How many LED watts for a 2x2 tent?", "For flowering about <strong>100–150 real watts</strong> from a good LED. In veg, about half of that, dimmed."),
       ("How many LED watts for a 4x4 tent?", "For flowering about <strong>410–610 real watts</strong>. With very efficient lights the lower end is enough."),
       ("Is a cheap “1000 W” LED enough?", "Usually not. “1000 W” is often just a comparison figure. The real draw is frequently only 100–150 W. Check the label.")]))

EN_GUIDES.append(dict(
  datei="en/guide-ph.html", lang="en", gegenstueck="ratgeber-ph-wert.html", bild="en-nutrient-calculator",
  titel="The Right pH for Soil, Coco and Hydro",
  beschreibung="What pH for soil, coco and hydro? Target ranges, how to measure, how to adjust with pH down, and common mistakes, explained simply.",
  h1="The right pH when watering",
  intro="Why pH decides between deficiencies and healthy plants, which values are right and how to adjust it.",
  inhalt='''
    <section class="card">
      <h2>Target ranges</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Medium</th><th>pH of your water</th></tr>
        <tr><td>Soil</td><td><strong>6.0 – 6.8</strong></td></tr>
        <tr><td>Coco</td><td><strong>5.6 – 6.2</strong></td></tr>
        <tr><td>Hydro / DWC</td><td><strong>5.5 – 6.0</strong></td></tr>
      </table></div>
      <p class="ideal">Pre-fertilized all-in-one or living soils usually don't need pH adjustment. Follow the manufacturer's advice.</p>
      <h2>Why pH matters so much</h2>
      <p>Every nutrient is only taken up well within a certain pH range. Outside of it, nutrients get “locked out”: the plant shows deficiencies even though there's enough fertilizer in the water. Typically you'll see several symptoms at once, such as yellow leaves and rusty spots.</p>
      <h2>How to adjust it</h2>
      <ol>
        <li>Add <strong>all nutrients</strong> to the water first and stir.</li>
        <li><strong>Then</strong> measure the pH. Nutrients change it.</li>
        <li>Adjust with <strong>pH down</strong> (or pH up) in small steps, stir, measure again.</li>
        <li>Check your pH meter regularly with calibration solution.</li>
      </ol>
    </section>''',
  links=[("nutrient-calculator.html", "Nutrient calculator", "Amounts in ml and target pH for your brand."),
         ("diagnosis.html", "Deficiency diagnosis", "Tick symptoms or analyze a photo."),
         ("ec-calculator.html", "Water & EC mixing", "Mix tap and RO water correctly.")],
  faq=[("What pH for soil?", "Your water should be around <strong>pH 6.0–6.8</strong>."),
       ("What pH for coco?", "For coco the target is about <strong>pH 5.6–6.2</strong>."),
       ("Measure before or after adding nutrients?", "<strong>After.</strong> Nutrients change the pH, so mix everything first, then measure and adjust.")]))

EN_GUIDES.append(dict(
  datei="en/guide-yellow-leaves.html", lang="en", gegenstueck="ratgeber-gelbe-blaetter.html", bild="en-diagnosis",
  titel="Yellow Leaves When Growing: Find the Cause and Fix It",
  beschreibung="Yellow leaves on your plant? Bottom, top, between the veins or with brown tips: the most common causes and fixes, plus free photo diagnosis.",
  h1="Yellow leaves: what's behind them?",
  intro="Where the leaves turn yellow usually tells you the cause. Here are the most common patterns and what to do about them.",
  inhalt='''
    <section class="card">
      <h2>The most common patterns</h2>
      <ol class="fehler-liste">
        <li><div><b>Lower, older leaves turn evenly yellow</b><span>Usually <strong>nitrogen deficiency</strong>. The plant pulls nitrogen from old leaves. Normal in late flower, a sign of underfeeding in veg.</span></div></li>
        <li><div><b>Yellow between the veins, veins stay green</b><span>Typical of <strong>magnesium deficiency</strong>, often with soft water or coco. Frequently a <strong>wrong pH</strong> is behind it.</span></div></li>
        <li><div><b>New leaves at the top are yellow or very pale</b><span>Could be <strong>iron deficiency</strong>, usually from a pH that's too high. Right under the light it can also be <strong>light stress</strong>.</span></div></li>
        <li><div><b>Yellow with brown, burnt tips</b><span>Classic sign of <strong>overfeeding</strong>. Lower the dose and measure EC.</span></div></li>
        <li><div><b>Whole plant pale and droopy, soil always wet</b><span><strong>Overwatering.</strong> The roots get no air. Only water again when the pot feels clearly lighter.</span></div></li>
      </ol>
      <h2>Check pH first</h2>
      <p>With almost any deficiency symptom, check pH first. If it's off, the plant can't take up nutrients, and more fertilizer only makes it worse.</p>
    </section>''',
  links=[("diagnosis.html", "Deficiency diagnosis with AI", "Tick symptoms or analyze a photo."),
         ("guide-ph.html", "pH guide", "Target ranges for soil, coco and hydro."),
         ("watering-calculator.html", "Watering calculator", "How much water does your pot really need?")],
  faq=[("Why are the bottom leaves turning yellow?", "Usually <strong>nitrogen deficiency</strong>: the plant pulls nitrogen from old leaves. In late flower this is normal."),
       ("Are yellow leaves normal in flowering?", "In the <strong>last 2–3 weeks</strong>, yes. Earlier in flower it points to a deficiency or pH problem."),
       ("Can I check yellow leaves with a photo?", "Yes. The <strong>deficiency diagnosis</strong> on grow-rechner.com has a free AI photo analysis.")]))

EN_GUIDES.append(dict(
  datei="en/guide-humidity.html", lang="en", gegenstueck="ratgeber-luftfeuchtigkeit.html", bild="en-vpd-calculator",
  titel="Ideal Humidity in a Grow Tent: Values for Every Stage",
  beschreibung="What humidity in a grow tent? Guidelines for seedlings, veg, flower and drying, plus VPD explained simply.",
  h1="The ideal humidity in your tent",
  intro="From seedling to drying: which humidity fits when, and why you should always look at it together with temperature.",
  inhalt='''
    <section class="card">
      <h2>Guidelines at 22–26 °C (72–79 °F)</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Stage</th><th>Humidity</th><th>VPD</th></tr>
        <tr><td>Seedling / clone</td><td><strong>65–75 %</strong></td><td>0.4–0.8 kPa</td></tr>
        <tr><td>Veg</td><td><strong>55–65 %</strong></td><td>0.8–1.2 kPa</td></tr>
        <tr><td>Flower</td><td><strong>45–55 %</strong></td><td>1.2–1.6 kPa</td></tr>
        <tr><td>Late flower</td><td><strong>40–50 %</strong></td><td>1.2–1.6 kPa</td></tr>
        <tr><td>Drying (hanging)</td><td><strong>55–65 %</strong></td><td>at 15–21 °C</td></tr>
      </table></div>
      <h2>Why temperature belongs with it</h2>
      <p>60 % humidity at 20 °C is something completely different for the plant than 60 % at 28 °C. That's why experienced growers use <strong>VPD</strong> (vapor pressure deficit): it combines temperature and humidity into one number that shows how strongly the air “pulls” at the leaves.</p>
      <h2>Too humid or too dry?</h2>
      <ul>
        <li><strong>Too humid:</strong> risk of mold and powdery mildew, especially in dense buds. Helps: more exhaust, air circulation, a dehumidifier.</li>
        <li><strong>Too dry:</strong> plants close their stomata and grow slower, leaf edges curl. Helps: less exhaust, a tray of water, a humidifier.</li>
      </ul>
    </section>''',
  links=[("vpd-calculator.html", "VPD calculator", "Enter temperature and humidity, see the result instantly."),
         ("grow-tent-calculator.html", "Tent & fan calculator", "The right fan also controls humidity."),
         ("drying-calculator.html", "Drying calculator", "The right climate after harvest.")],
  faq=[("What humidity in flower?", "About <strong>45–55 %</strong>, in the last weeks rather <strong>40–50 %</strong>, so dense buds don't mold."),
       ("What humidity in veg?", "About <strong>55–65 %</strong> at 22–26 °C."),
       ("What is VPD?", "The <strong>vapor pressure deficit</strong>: one number from temperature and humidity that shows how well the plant can transpire and take up nutrients.")]))

EN_GUIDES.append(dict(
  datei="en/guide-when-to-harvest.html", lang="en", gegenstueck="ratgeber-wann-ernten.html", bild="en-harvest-calculator",
  titel="When to Harvest? Read the Trichomes for the Right Harvest Time",
  beschreibung="When to harvest: clear, cloudy or amber trichomes, why the pistils fool you, typical flowering times for autoflowers and photoperiods, and the most common mistakes right before harvest.",
  h1="When is the right time to harvest?",
  intro="Pistils, trichomes, flowering weeks: how to really tell your plant is ripe, and the mistakes that happen right before the finish line.",
  inhalt='''
    <section class="card">
      <h2>The trichomes decide</h2>
      <p>Trichomes are the tiny resin glands on buds and leaves. With the naked eye you only see sparkle; with a <strong>loupe of 30–60x magnification</strong> you can see their color. It changes in the last weeks of flower and is the most reliable sign of ripeness.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Trichomes</th><th>Look</th><th>Means</th></tr>
        <tr><td><strong>Clear</strong></td><td>see-through like glass</td><td>not ripe yet, wait</td></tr>
        <tr><td><strong>Cloudy</strong></td><td>milky, whitish</td><td>ripe, the usual harvest time</td></tr>
        <tr><td><strong>Amber</strong></td><td>yellowish to brownish</td><td>overripe, compounds start to degrade</td></tr>
      </table></div>
      <p class="ideal">Most growers harvest when almost all trichomes are cloudy and the first ones turn amber. A few days earlier or later is no drama.</p>
      <h2>Why the pistils fool you</h2>
      <p>The pistils (hairs) change from white to orange or brown. But that often happens weeks before the plant is ripe, for example after heat, dryness or touching. As a rough guide they're fine: lots of white, sticking-out hairs mean it's too early. For the exact moment, go by the trichomes.</p>
      <h2>How to check properly</h2>
      <ol class="fehler-liste">
        <li><div><b>Look at the buds, not the sugar leaves</b><span>The small leaves between the buds ripen earlier and often show amber while the bud itself is still clear.</span></div></li>
        <li><div><b>Check several spots</b><span>Buds at the top under the lamp usually ripen earlier than lower ones. If the difference is big, harvest in two rounds: top first, bottom a week later.</span></div></li>
        <li><div><b>From week 6 of flower, every 2–3 days</b><span>Enough for strains with 8–9 weeks of flower. For long haze strains, start at week 8.</span></div></li>
        <li><div><b>Good light</b><span>Under the grow light colors look off. Check in daylight or with an LED loupe.</span></div></li>
      </ol>
      <h2>Typical flowering times</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Plant</th><th>Flower</th><th>Seed to harvest</th></tr>
        <tr><td>Autoflower</td><td>approx. 6–8 weeks</td><td><strong>approx. 10–12 weeks</strong></td></tr>
        <tr><td>Photoperiod, indica-dominant</td><td>approx. 7–9 weeks</td><td>depends on veg time</td></tr>
        <tr><td>Photoperiod, sativa / haze</td><td>approx. 10–14 weeks</td><td>depends on veg time</td></tr>
      </table></div>
      <p>The breeder's number is a guideline and often on the short side. You'll find the flowering time of 100+ strains in the <a href="strains.html">strain library</a>, and the rough date for your grow in the <a href="harvest-calculator.html">harvest calculator</a>.</p>
      <h2>Common mistakes right before harvest</h2>
      <ul>
        <li><strong>Harvesting too early</strong> because the pistils are orange. Let the loupe decide.</li>
        <li><strong>Missing mold:</strong> in the dense buds of the last weeks, bud rot can grow from the inside. Keep humidity below 50 % and gently bend the fattest buds apart. More in <a href="diagnosis-bud-rot.html">spotting bud rot</a>.</li>
        <li><strong>Treating yellow leaves as a problem:</strong> in the last 2–3 weeks yellowing is normal, the plant uses up its reserves.</li>
        <li><strong>Drying too fast:</strong> what grew for weeks needs 7–14 days at about 15–18 °C (60–65 °F) and 55–62 % humidity.</li>
      </ul>
    </section>''',
  links=[("harvest-calculator.html", "Harvest calculator", "Rough harvest date from germination or start of flower."),
         ("strains.html", "Strain library", "Flowering time and family tree of 100+ strains."),
         ("drying-calculator.html", "Drying calculator", "After harvest: dry properly for your climate.")],
  faq=[("When is the best time to harvest?", "When most trichomes are <strong>cloudy</strong> and the first ones turn <strong>amber</strong>. Check with a loupe of about 30–60x, directly on the buds."),
       ("Can I go by the pistils?", "Only roughly. The pistils often turn orange weeks before the plant is ripe. The <strong>trichomes</strong> are more reliable."),
       ("How long does flowering take?", "Autoflowers flower about 6–8 weeks, indica-dominant strains 7–9 weeks, sativa and haze strains 10–14 weeks. The breeder's number is a guideline."),
       ("What do I do right after harvest?", "Dry slowly: about 7–14 days at 15–18 °C (60–65 °F) and 55–62 % humidity, dark and with gentle air movement. Then cure in jars.")]))

EN_GUIDES.append(dict(
  datei="en/guide-flowering-time.html", lang="en", gegenstueck="ratgeber-bluetezeit.html", bild="en-harvest-calculator",
  titel="How Long Does Flowering Take? Weeks for Autoflowers and Photoperiods",
  beschreibung="How long does flowering take? Guidelines for autoflowers, indica- and sativa-dominant strains, flowering explained week by week, and what makes it take longer.",
  h1="How long does flowering take?",
  intro="How many weeks to plan for flower, what happens in which week, and why the number on the pack is only a guideline.",
  inhalt='''
    <section class="card">
      <h2>The guidelines</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Plant</th><th>Flower</th><th>Seed to harvest</th></tr>
        <tr><td>Autoflower</td><td>approx. 6–8 weeks</td><td><strong>approx. 10–12 weeks</strong></td></tr>
        <tr><td>Photoperiod, indica-dominant</td><td><strong>approx. 7–9 weeks</strong></td><td>flower plus your veg time</td></tr>
        <tr><td>Photoperiod, sativa / haze</td><td><strong>approx. 10–14 weeks</strong></td><td>flower plus your veg time</td></tr>
      </table></div>
      <p class="ideal">With photoperiod strains you decide when flowering starts: by switching the light to 12 hours a day (12/12). Autoflowers start flowering on their own after about 3–5 weeks.</p>
      <h2>When does flowering start counting?</h2>
      <p>Many breeders count from the switch to 12/12, some only from the first visible bud sites. That's often one to two weeks apart, so plan with the upper end of the range. You'll find the flowering time of 100+ strains in the <a href="strains.html">strain library</a>.</p>
      <h2>Flowering week by week</h2>
      <p>Example: a photoperiod strain with about 9 weeks of flower. For shorter or longer strains the stages shift accordingly.</p>
      <ol class="fehler-liste">
        <li><div><b>Week 1–3: transition and stretch</b><span>The plant still grows a lot in height, often by half or even double. The first white pistils appear at the tips. Switch to bloom nutrients and keep an eye on the distance to the lamp.</span></div></li>
        <li><div><b>Week 4–6: buds form</b><span>Vertical growth stops, buds get bigger and the smell gets much stronger. Bring humidity down now, to about 45–55 %.</span></div></li>
        <li><div><b>Week 7–9: ripening</b><span>Buds get denser, many pistils turn orange and curl in. Lower leaves may turn yellow. From now on, check the trichomes with a loupe regularly.</span></div></li>
      </ol>
      <h2>What makes flowering take longer</h2>
      <ul>
        <li><strong>Genetics:</strong> sativa- and haze-dominant strains take much longer than indica-dominant ones.</li>
        <li><strong>Cold:</strong> constantly cool nights below about 17 °C (63 °F) slow down ripening.</li>
        <li><strong>Too little light:</strong> less light means slower development and looser buds.</li>
        <li><strong>Light during the dark period:</strong> even small light leaks can disturb and delay flowering.</li>
        <li><strong>Stress:</strong> late transplanting, pruning or strong deficiencies cost time.</li>
      </ul>
      <p>In the end, the trichomes decide when to harvest, not the calendar. More in the guide <a href="guide-when-to-harvest.html">When is the right time to harvest?</a></p>
    </section>''',
  links=[("harvest-calculator.html", "Harvest calculator", "Rough harvest date from germination or start of flower, with a schedule."),
         ("nutrient-calculator.html", "Nutrient calculator", "Bloom nutrients in ml for your watering can, week by week."),
         ("vpd-calculator.html", "VPD calculator", "Do temperature and humidity fit flowering?")],
  faq=[("How long do autoflowers flower?", "Usually about <strong>6–8 weeks</strong>. From seed to harvest it's often <strong>10–12 weeks</strong> in total."),
       ("How long do photoperiod strains flower?", "Indica-dominant strains take about <strong>7–9 weeks</strong>, sativa- and haze-dominant ones often <strong>10–14 weeks</strong>, counted from the switch to 12/12."),
       ("Why is my flowering taking longer than stated?", "The breeder's number is a guideline and on the short side. Cool nights, too little light, light leaks or stress often add one to two weeks.")]))

EN_GUIDES.append(dict(
  datei="en/guide-grow-tent-kit.html", lang="en", gegenstueck="ratgeber-growzelt-komplettset.html", bild="en-setup-planner",
  titel="Grow Tent Kit: What Should Be Included? Checklist & Costs",
  beschreibung="Grow tent kit checklist: every part you need, the right LED wattage and fan size for 2×2 to 4×4 ft tents, rough costs, and how to spot a bad kit.",
  h1="Grow tent kit: what should be included?",
  intro="Which parts a complete kit really needs, which sizes fit which tent, and how to spot a bad kit.",
  inhalt='''
    <section class="card">
      <h2>What every kit needs</h2>
      <ol class="fehler-liste">
        <li><div><b>Grow tent</b><span>Tight seams, a sturdy frame, light-proof zippers and ports for exhaust and cables.</span></div></li>
        <li><div><b>LED grow light</b><span>What counts is the real power draw in watts, not a claim like "replaces 1000 W".</span></div></li>
        <li><div><b>Inline fan with carbon filter</b><span>Removes heat and humidity and keeps the smell inside. Ideally an EC fan with a speed controller.</span></div></li>
        <li><div><b>Ducting and clamps</b><span>Same diameter as the fan and filter.</span></div></li>
        <li><div><b>Clip fan</b><span>Moves the air between the plants and helps prevent mold.</span></div></li>
        <li><div><b>Timer and light hangers</b><span>For fixed light hours and the right distance to the plants.</span></div></li>
        <li><div><b>Pots, soil and nutrients</b><span>Fabric pots with 15 to 20 liters (4 to 5 gallons) are a good start.</span></div></li>
        <li><div><b>Thermo-hygrometer and pH meter</b><span>Missing from many kits but essential: without readings you are growing blind.</span></div></li>
      </ol>
      <h2>Which sizes fit which tent</h2>
      <p>The values come from our <a href="setup-planner.html">setup planner</a> and assume LED in a room at normal temperature. LED = real power draw, cost = everything you need to start.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Tent</th><th>Plants</th><th>LED</th><th>Fan</th><th>Cost</th></tr>
        <tr><td><a href="grow-tent-60x60.html" style="white-space:nowrap">2×2 ft</a></td><td>1</td><td>100–150 W</td><td>4"</td><td>approx. 390–800 €</td></tr>
        <tr><td><a href="grow-tent-80x80.html" style="white-space:nowrap">2.6×2.6 ft</a></td><td>2</td><td>180–270 W</td><td>4"</td><td>approx. 480–980 €</td></tr>
        <tr><td><a href="grow-tent-100x100.html" style="white-space:nowrap">3.3×3.3 ft</a></td><td>2</td><td>280–420 W</td><td>4"</td><td>approx. 600–1,240 €</td></tr>
        <tr><td><a href="grow-tent-120x120.html" style="white-space:nowrap">4×4 ft</a></td><td>3</td><td>410–610 W</td><td>5"</td><td>approx. 780–1,590 €</td></tr>
      </table></div>
      <p class="ideal">Rough prices in euros, without seeds, for everything you need to start. Only grow where it is legal for you. All sizes: <a href="grow-tent-sizes.html">grow tent sizes</a>.</p>
      <h2>How to spot a bad kit</h2>
      <ul>
        <li><strong>Light too weak:</strong> if only an "equivalent" wattage is given and no real power draw, better skip it.</li>
        <li><strong>No carbon filter</strong>, or a filter that moves less air than the fan.</li>
        <li><strong>Fan without a controller:</strong> it always runs at full speed and is loud.</li>
        <li><strong>Tent too small for the light:</strong> it gets too hot at the top.</li>
      </ul>
      <p>A kit is convenient but not always cheaper. Buying tent, light and exhaust separately often works out better. The <a href="setup-planner.html">setup planner</a> builds the right shopping list for your tent size.</p>
    </section>''',
  links=[("setup-planner.html", "Setup planner", "Complete shopping list with the right light, exhaust and costs for your tent."),
         ("grow-tent-calculator.html", "Exhaust calculator", "Fan and filter sized exactly for your tent."),
         ("light-calculator.html", "Light calculator", "Is the kit light strong enough for your tent?")],
  faq=[("Is a grow tent kit worth it?", "For beginners often yes, because everything matches. But check the <strong>real wattage</strong> of the light and whether a <strong>carbon filter</strong> is included. Buying separately is sometimes better and not more expensive."),
       ("Which kit for beginners?", "An <strong>80 × 80 cm (2.6×2.6 ft)</strong> kit with an LED of about <strong>180–270 W</strong> real power and a 4-inch fan with filter is a good start for up to 2 plants."),
       ("What is often missing from kits?", "Usually a <strong>pH meter</strong>, a <strong>thermo-hygrometer</strong> and a <strong>timer</strong>. Without these three, the first grow gets hard.")]))

EN_GUIDES.append(dict(
  datei="en/guide-saving-electricity.html", lang="en", gegenstueck="ratgeber-strom-sparen.html", bild="en-electricity-cost-calculator",
  titel="Saving Electricity When Growing: What Really Helps (With Example)",
  beschreibung="Save electricity in your grow tent: example calculation for a 2.6×2.6 ft tent, how much the light and fan use, and 7 simple tips from LED and EC fans to cheap off-peak power.",
  h1="Saving electricity when growing",
  intro="Where the power in a grow tent goes, roughly what a grow costs, and simple steps to pay noticeably less.",
  inhalt='''
    <section class="card">
      <h2>Where the power goes</h2>
      <p>The <strong>light</strong> uses by far the most, followed by the <strong>exhaust fan</strong> because it runs around the clock. Clip fans, timers and meters hardly matter. So if you want to save, start with the light and the fan.</p>
      <h2>Example for an 80×80 cm (2.6×2.6 ft) tent</h2>
      <p>Assumptions: LED with 240 W real power draw, 4 weeks of veg at 18 hours of light, 9 weeks of flower at 12 hours, electricity at 0.35 € per kWh. Our <a href="electricity-cost-calculator.html">electricity cost calculator</a> works the same way.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Device</th><th>Usage</th><th>Cost per grow</th></tr>
        <tr><td>LED 240 W</td><td>approx. 302 kWh</td><td>approx. 106 €</td></tr>
        <tr><td>EC fan 30 W, 24 h</td><td>approx. 66 kWh</td><td>approx. 23 €</td></tr>
        <tr><td><b>Total</b></td><td><b>approx. 368 kWh</b></td><td><b>approx. 129 €</b></td></tr>
      </table></div>
      <p class="ideal">Example values. Work out your own numbers with the <a href="electricity-cost-calculator.html">electricity cost calculator</a>.</p>
      <h2>7 tips that really help</h2>
      <ol class="fehler-liste">
        <li><div><b>LED instead of an old HPS lamp</b><span>A 400 W HPS would use about 504 kWh in this example, around 70 € more per grow than the 240 W LED.</span></div></li>
        <li><div><b>Light sized to the tent</b><span>Too many watts means more power and more heat. The <a href="light-calculator.html">light calculator</a> shows what your tent needs.</span></div></li>
        <li><div><b>Dim during veg</b><span>Young plants need less light. Many LEDs can be dimmed, which saves power in the first weeks.</span></div></li>
        <li><div><b>EC fan with a controller</b><span>A basic 60 W fan at full speed would cost around 23 € more in this example than a throttled EC fan.</span></div></li>
        <li><div><b>Run the light in cheap hours</b><span>With a dynamic tariff, power is often cheaper at night and around midday. The <a href="electricity-price-light-schedule.html">electricity price light schedule</a> shows the best hours.</span></div></li>
        <li><div><b>Use the waste heat</b><span>In winter the light warms the tent. If it runs at night, when it is coldest, you often need no heater.</span></div></li>
        <li><div><b>No standby, nothing running for nothing</b><span>Timers for light and clip fan, and switch everything off after harvest.</span></div></li>
      </ol>
      <p>What the whole grow costs with equipment, soil and nutrients is shown in the <a href="grow-cost-calculator.html">grow cost calculator</a>.</p>
    </section>''',
  links=[("electricity-cost-calculator.html", "Electricity cost calculator", "What your light and fan cost per grow at your electricity price."),
         ("electricity-price-light-schedule.html", "Electricity price light schedule", "Lights on when power on the exchange is cheapest."),
         ("grow-cost-calculator.html", "Grow cost calculator", "All costs per grow at a glance.")],
  faq=[("How much electricity does a grow tent use?", "An <strong>80 × 80 cm (2.6×2.6 ft)</strong> tent with a 240 W LED and an EC fan uses roughly <strong>370 kWh</strong> per grow. At 0.35 € per kWh that is about <strong>130 €</strong>."),
       ("Does an LED really save power?", "Yes. For a similar result a modern LED needs far fewer watts than an old HPS lamp and makes less heat, so the exhaust has less work to do."),
       ("Is off-peak power worth it for growing?", "With a <strong>dynamic tariff</strong> often yes, because power can be cheaper at night and around midday. With a fixed tariff the time of day does not change the price.")]))

EN_GUIDES.append(dict(
  datei="en/guide-grow-tent-basement-winter.html", lang="en", gegenstueck="ratgeber-growzelt-keller-winter.html", bild="en-heating-cooling-calculator",
  titel="Grow Tent in a Basement: Keeping the Right Temperature in Winter",
  beschreibung="Grow tent in the basement too cold? The right temperature with lights on and off, the right heater wattage, insulation, exhaust and humidity in winter, explained simply.",
  h1="Grow tent in a basement: staying warm enough in winter",
  intro="In winter a basement or garage gets cold quickly, especially at night. Which temperatures are right and what really helps.",
  inhalt='''
    <section class="card">
      <h2>The right temperatures</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Stage</th><th>Lights on</th><th>Lights off</th></tr>
        <tr><td>Seedling / clone</td><td><strong>22–27 °C (72–81 °F)</strong></td><td>20–24 °C (68–75 °F)</td></tr>
        <tr><td>Veg</td><td><strong>22–28 °C (72–82 °F)</strong></td><td>18–24 °C (64–75 °F)</td></tr>
        <tr><td>Flower</td><td><strong>20–26 °C (68–79 °F)</strong></td><td>17–22 °C (63–72 °F)</td></tr>
      </table></div>
      <p class="ideal">Measured at plant height, not on the tent floor and not right under the light.</p>
      <h2>The real problem is the night</h2>
      <p>While the light is on, it heats the tent. A 240 W LED makes a 2.6×2.6 ft (80×80 cm) tent about 4–6 °C (7–11 °F) warmer than the room, depending on the exhaust. When the light goes off, that heat is gone and the tent cools down almost to room temperature. In a basement at 14 °C (57 °F) that means only around 14–15 °C (57–59 °F) in the tent at night. That is too cold for the plant.</p>
      <h2>What really helps</h2>
      <ol class="fehler-liste">
        <li><div><b>Move the light period into the night</b><span>Run the light when it's coldest, for example from 8 pm to 8 am. The lamp's heat then falls into the cold hours. It costs nothing extra.</span></div></li>
        <li><div><b>Throttle the exhaust with lights off</b><span>A fan with a controller or speed dial runs only as strong as needed at night. Don't switch it off completely, or humidity rises.</span></div></li>
        <li><div><b>Separate the tent from the cold floor</b><span>A board of styrofoam, foam insulation or wood under the tent keeps the cold away. Never put pots straight on a cold floor, cold roots slow growth.</span></div></li>
        <li><div><b>A small heater with a thermostat</b><span>A tent heater or small fan heater only switches on when it gets too cold. For a 2.6×2.6 ft tent in a basement, 100–200 W is usually enough. The heating &amp; cooling calculator works out the exact number.</span></div></li>
        <li><div><b>Don't water with ice-cold water</b><span>Tap water in a basement is often below 12 °C (54 °F). Let it reach about 18–22 °C (64–72 °F) first, for example overnight in a warm room.</span></div></li>
      </ol>
      <h2>Cold often means humid</h2>
      <p>Cold air holds little water. If the tent cools down a lot at night, humidity quickly climbs above 70 %. In flower that raises the risk of mold. Keep an eye on the values with a thermo-hygrometer with min/max memory. If it stays too humid, a small dehumidifier helps, and it also adds a little heat.</p>
      <h2>An example</h2>
      <p>Tent 80×80×160 cm (2.6×2.6×5.2 ft), LED with 240 W real power, basement at 14 °C (57 °F), flower. According to the heating &amp; cooling calculator the tent reaches about 19 °C (66 °F) with lights on and about 14.5 °C (58 °F) with lights off. Both are too cold. A heater of about <strong>200 W</strong> with a thermostat brings the tent into the target range.</p>
    </section>''',
  links=[("heating-cooling-calculator.html", "Heating & cooling calculator", "Tent temperature with lights on and off, and the right heater wattage."),
         ("vpd-calculator.html", "VPD calculator", "Do temperature and humidity match?"),
         ("electricity-cost-calculator.html", "Electricity cost calculator", "What does the heater cost on top?")],
  faq=[("How cold can a grow tent get at night?", "In flower it should stay at least about <strong>17 °C (63 °F)</strong> at night, in veg about <strong>18 °C (64 °F)</strong>. Below that the plant grows slower and humidity rises."),
       ("Which heater for a grow tent in a basement?", "Usually a small tent heater or fan heater with <strong>100–200 W</strong> and a thermostat is enough. In very cold rooms like a garage in winter it can be more."),
       ("Should I run the light at night in winter?", "Yes, that's the easiest trick. The lamp then heats during the coldest hours, and during the warmer day the light is off.")]))

EN_GUIDES.append(dict(
  datei="en/guide-inline-fan-grow-tent.html", lang="en", gegenstueck="ratgeber-rohrluefter-growzelt.html", bild="en-grow-tent-calculator",
  titel="Which Inline Fan for Which Grow Tent? Chart With CFM and Duct Size",
  beschreibung="Inline fan for your grow tent: chart with the exhaust you need in m³/h and CFM and the matching duct size (4, 5, 6 inch) for 2×2 to 8×4 ft tents. Calculated with a carbon filter, EC or AC fan, noise.",
  h1="Which inline fan fits my tent?",
  intro="The right fan size for every common tent size, calculated with a carbon filter, plus what matters when you buy one.",
  inhalt='''
    <section class="card">
      <h2>The chart</h2>
      <p>Rule of thumb: the air in the tent should be exchanged about <strong>once per minute</strong>. A carbon filter slows the air down, so 30 % is added. The fan recommendation also includes 25 % reserve, so the fan can run quietly at a lower speed.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Tent</th><th>Volume</th><th>Exhaust with filter</th><th>Inline fan</th></tr>
        <tr><td>60 × 60 × 160 cm (2×2 ft)</td><td>0.58 m³</td><td>approx. 40 m³/h (25 CFM)</td><td><strong>4 inch / 100 mm</strong> (approx. 150 CFM)</td></tr>
        <tr><td>80 × 80 × 160 cm (2.6×2.6 ft)</td><td>1.02 m³</td><td>approx. 80 m³/h (50 CFM)</td><td><strong>4 inch / 100 mm</strong> (approx. 150 CFM)</td></tr>
        <tr><td>120 × 60 × 180 cm (4×2 ft)</td><td>1.30 m³</td><td>approx. 100 m³/h (60 CFM)</td><td><strong>4 inch / 100 mm</strong> (approx. 150 CFM)</td></tr>
        <tr><td>100 × 100 × 200 cm (3.3×3.3 ft)</td><td>2.00 m³</td><td>approx. 160 m³/h (95 CFM)</td><td><strong>4 inch / 100 mm</strong> (approx. 150 CFM)</td></tr>
        <tr><td>150 × 80 × 200 cm (5×2.6 ft)</td><td>2.40 m³</td><td>approx. 190 m³/h (110 CFM)</td><td><strong>4 inch / 100 mm</strong> (approx. 150 CFM)</td></tr>
        <tr><td>120 × 120 × 200 cm (4×4 ft)</td><td>2.88 m³</td><td>approx. 220 m³/h (130 CFM)</td><td><strong>5 inch / 125 mm</strong> (approx. 235 CFM)</td></tr>
        <tr><td>150 × 150 × 200 cm (5×5 ft)</td><td>4.50 m³</td><td>approx. 350 m³/h (205 CFM)</td><td><strong>6 inch / 150 mm</strong> (approx. 350 CFM)</td></tr>
        <tr><td>240 × 120 × 200 cm (8×4 ft)</td><td>5.76 m³</td><td>approx. 450 m³/h (265 CFM)</td><td><strong>6 inch / 150 mm</strong> (approx. 350 CFM)</td></tr>
      </table></div>
      <p class="ideal">Calculated for LED in a room at normal temperature. With an HPS lamp, in a hot attic or with long ducts, go one size up.</p>
      <h2>What matters when you buy</h2>
      <ol class="fehler-liste">
        <li><div><b>EC fan instead of a basic AC fan</b><span>EC fans can be adjusted smoothly, are quieter and use less power. Many come with a controller that regulates by temperature or humidity.</span></div></li>
        <li><div><b>Filter and fan with the same size</b><span>The carbon filter needs the same diameter as the fan and must handle at least as much air.</span></div></li>
        <li><div><b>The rating is without resistance</b><span>With a filter and ducting, a fan often moves only 60–70 % of its rated airflow. That's why the chart has reserve.</span></div></li>
        <li><div><b>Quiet means throttled</b><span>A slightly bigger fan at half speed is usually quieter than a small one at full speed.</span></div></li>
      </ol>
    </section>''',
  links=[("grow-tent-calculator.html", "Tent & fan calculator", "Fan and filter for exactly your tent, with extras for HPS, warm rooms and long ducts."),
         ("heating-cooling-calculator.html", "Heating & cooling calculator", "How warm does your tent get with this exhaust?"),
         ("electricity-cost-calculator.html", "Electricity cost calculator", "What does the fan cost running around the clock?")],
  faq=[("Which inline fan for a 2×2 or 2.6×2.6 ft tent?", "With a carbon filter you need about <strong>50 CFM</strong> (80 m³/h). A <strong>4 inch</strong> inline fan (about 150 CFM rated) is enough, ideally with a speed controller."),
       ("Which inline fan for a 4×4 ft tent?", "About <strong>130 CFM</strong> (220 m³/h) with a carbon filter. A <strong>5 inch</strong> fan with about 235 CFM has enough reserve."),
       ("4 inch or 5 inch?", "Up to about 2.5 m³ (88 cu ft) of tent volume, 4 inch is enough. Above that, with an HPS lamp or in a warm room, rather 5 inch, run at lower speed.")]))

EN_GUIDES.append(dict(
  datei="en/guide-dehumidifier-grow-tent.html", lang="en", gegenstueck="ratgeber-luftentfeuchter-growzelt.html", bild="en-vpd-calculator",
  titel="Dehumidifier for a Grow Tent: What Size Do I Need?",
  beschreibung="Dehumidifier for your grow tent: when you need one, which size in liters or pints per day fits your number of plants, and why the rating on the box is much lower in real conditions.",
  h1="Which dehumidifier for a grow tent?",
  intro="When you need a dehumidifier, how big it should be and why the number on the box is misleading.",
  inhalt='''
    <section class="card">
      <h2>Do you need one at all?</h2>
      <p>Almost all the water you give evaporates back into the air through the leaves. As long as the exhaust pulls in dry room air, it carries that moisture out. A dehumidifier is worth it mainly when:</p>
      <ul>
        <li>humidity in <strong>late flower</strong> stays above about 55 %,</li>
        <li>the tent is in a <strong>damp basement</strong> or the room air is already humid,</li>
        <li>you throttle the exhaust at night so it doesn't get too cold in winter.</li>
      </ul>
      <h2>What size?</h2>
      <p>Rule of thumb: the dehumidifier must pull about as much water out of the air as you water per day. But the rating on the box (e.g. “12 L/day”) is usually measured at 30 °C (86 °F) and 80 % humidity. At 24 °C (75 °F) and 55 %, units often manage only a third to half of that. So: <strong>daily watering amount times 2 to 3</strong>.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Setup in flower</th><th>Water per day (approx.)</th><th>Dehumidifier rating</th></tr>
        <tr><td>1 plant, 3 gal pot</td><td>0.5–1 L</td><td><strong>from 3 L (6 pints)/day</strong></td></tr>
        <tr><td>3 plants, 5 gal pots</td><td>2–4 L</td><td><strong>from 10 L (21 pints)/day</strong></td></tr>
        <tr><td>6 plants or a large room</td><td>5–8 L</td><td><strong>from 20 L (42 pints)/day</strong></td></tr>
      </table></div>
      <p class="ideal">Guidelines. How much you really water is worked out by the watering calculator.</p>
      <h2>What to look for</h2>
      <ul>
        <li><strong>Humidistat:</strong> the unit switches itself off at the set humidity.</li>
        <li><strong>Continuous drain:</strong> a hose connection saves emptying the tank every day.</li>
        <li><strong>Heat:</strong> a compressor dehumidifier also heats. Handy in winter, less so in summer.</li>
      </ul>
    </section>''',
  links=[("vpd-calculator.html", "VPD calculator", "Is your humidity too high for the stage?"),
         ("watering-calculator.html", "Watering calculator", "How much water do you give per day?"),
         ("heating-cooling-calculator.html", "Heating & cooling calculator", "How warm and humid does it get in the tent at night?")],
  faq=[("How big should a dehumidifier for a grow tent be?", "Rule of thumb: daily watering times 2 to 3, because the box rating is measured at 30 °C and 80 %. For 3 plants in flower, about <strong>10 liters (21 pints) per day</strong> on the box makes sense."),
       ("At what humidity do I need a dehumidifier?", "When humidity in flower stays above <strong>55 %</strong> despite the exhaust, in late flower already above 50 %."),
       ("Does the dehumidifier go inside the tent or outside?", "Small units can go inside. Bigger ones often stand outside, and the exhaust pulls in the dried room air. Both work.")]))

EN_GUIDES.append(dict(
  datei="en/guide-light-cycle.html", lang="en", gegenstueck="ratgeber-lichtzyklus.html", bild="en-light-calculator",
  titel="Light Cycle Explained: 18/6, 20/4 or 12/12?",
  beschreibung="Light cycles for growing explained simply: 18/6 and 20/4 in veg, 12/12 to trigger flowering, the autoflower exception, daily light (DLI) and power costs compared.",
  h1="Light cycle: 18/6, 20/4 or 12/12?",
  intro="How many hours of light your plant needs in each phase, why darkness matters so much in flower, and what each cycle costs in power.",
  inhalt='''
    <section class="card">
      <h2>The three common cycles</h2>
      <p>The numbers are hours of light and hours of darkness per day. 18/6 means 18 hours of light and 6 hours dark.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Cycle</th><th>Used for</th><th>Good to know</th></tr>
        <tr><td><b>18/6</b></td><td>Veg (photoperiod), autoflowers</td><td>The standard. Good growth, and the plant gets a rest every night.</td></tr>
        <tr><td><b>20/4</b></td><td>Veg, often for autoflowers</td><td>More light per day, but also more power and heat.</td></tr>
        <tr><td><b>12/12</b></td><td>Flower (photoperiod)</td><td>Triggers flowering. The 12 hours of darkness must be truly dark.</td></tr>
      </table></div>
      <h2>Photoperiod or autoflower?</h2>
      <ul>
        <li><strong>Photoperiod strains</strong> keep growing as long as they get long days. Flowering only starts when you switch to <strong>12/12</strong>, so you decide when.</li>
        <li><strong>Autoflowers</strong> flower on their own after a few weeks, no matter how long the light is on. They stay on 18/6 or 20/4 for the whole grow.</li>
      </ul>
      <h2>Why darkness matters in flower</h2>
      <p>Photoperiod plants “count” the darkness. If light keeps getting into the tent in flower, through an open zipper, a status LED or a wrongly set timer, it can stress the plant. In the worst case it forms hermaphrodite flowers. Find gaps with the <a href="light-leak-scanner.html">light leak scanner</a>.</p>
      <h2>Light and power compared</h2>
      <p>The daily amount of light is called DLI: PPFD × hours × 0.0036. Example with a 240 W LED and 0.35 € per kWh:</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Cycle</th><th>DLI at 500 PPFD</th><th>Light power per day</th></tr>
        <tr><td>12/12</td><td>approx. 22 mol</td><td>2.9 kWh · approx. 1.01 €</td></tr>
        <tr><td>18/6</td><td>approx. 32 mol</td><td>4.3 kWh · approx. 1.51 €</td></tr>
        <tr><td>20/4</td><td>approx. 36 mol</td><td>4.8 kWh · approx. 1.68 €</td></tr>
      </table></div>
      <p class="ideal">Example values. In flower the light is usually turned up (often 600 to 900 PPFD) so the shorter days still bring enough light. Work out your own numbers with the <a href="light-calculator.html">light calculator</a> and the costs with the <a href="electricity-cost-calculator.html">electricity cost calculator</a>.</p>
      <p>Winter tip: run the light phase at night. The lamp then warms the tent when the room is coldest, and with a dynamic tariff power is often cheaper at night.</p>
    </section>''',
  links=[("light-calculator.html", "Light calculator", "PPFD and DLI for your light and light hours."),
         ("electricity-cost-calculator.html", "Electricity cost calculator", "What 18/6 or 12/12 costs at your power price."),
         ("electricity-price-light-schedule.html", "Electricity price light schedule", "Lights on when power is cheapest.")],
  faq=[("Is 18/6 or 20/4 better in veg?", "Both work. <strong>18/6</strong> is the standard. <strong>20/4</strong> gives a bit more light per day but costs around 11 % more power for the light and makes more heat."),
       ("When do I switch to 12/12?", "For photoperiod strains, when the plant has reached about a third to half of the usable height. It often grows a lot more in flower, see the <a href=\'stretch-calculator.html\'>stretch calculator</a>."),
       ("Do autoflowers need 12/12?", "No. Autoflowers flower on their own and stay on 18/6 or 20/4 for the whole grow. On 12/12 they just get less light.")]))

EN_GUIDES.append(dict(
  datei="en/guide-autoflower-vs-photoperiod.html", lang="en", gegenstueck="ratgeber-autoflower-oder-photoperiodisch.html", bild="en-harvest-calculator",
  titel="Autoflower or Photoperiod: Which Suits You?",
  beschreibung="Autoflower or photoperiod? The difference, grow length, yield, light and how forgiving they are, compared, with a short decision guide for beginners.",
  h1="Autoflower or photoperiod?",
  intro="The difference explained simply, pros and cons side by side and a short guide to picking the right type for your next grow.",
  inhalt='''
    <section class="card">
      <h2>The difference in one sentence</h2>
      <p><strong>Photoperiod plants</strong> only flower when the days get shorter, so indoors after you switch to 12 hours of light. <strong>Autoflowers</strong> start flowering on their own after about 3 to 5 weeks, no matter how long the light is on.</p>
      <h2>Side by side</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th></th><th>Autoflower</th><th>Photoperiod</th></tr>
        <tr><td><b>Start of flower</b></td><td>on its own</td><td>you decide with 12/12</td></tr>
        <tr><td><b>Time from germination</b></td><td>approx. 9 to 12 weeks</td><td>often 12 to 16 weeks</td></tr>
        <tr><td><b>Light indoors</b></td><td>18/6 or 20/4 to the end</td><td>18/6 in veg, then 12/12</td></tr>
        <tr><td><b>Yield per area</b></td><td>usually lower, roughly 30 % less</td><td>usually higher</td></tr>
        <tr><td><b>Recovering from mistakes</b></td><td>hard, the clock keeps ticking</td><td>easier, you can extend veg</td></tr>
        <tr><td><b>Light leaks in flower</b></td><td>no problem for triggering flower</td><td>can cause trouble, dark must be dark</td></tr>
      </table></div>
      <h2>Autoflowers suit you if …</h2>
      <ul>
        <li>you want to <strong>harvest sooner</strong>.</li>
        <li>your tent is <strong>low</strong>. Autoflowers often stay smaller.</li>
        <li>you want to keep all plants on the <strong>same light cycle</strong>, even at different ages.</li>
        <li>you cannot get your tent completely dark at night.</li>
      </ul>
      <p class="ideal">Important with autoflowers: ideally start in the final pot, do not repot and train only gently. Every break in growth costs yield.</p>
      <h2>Photoperiod suits you if …</h2>
      <ul>
        <li>you want <strong>more yield</strong> per plant, which matters where the number of plants is limited by law.</li>
        <li>you want to <strong>control the height</strong>, because you choose when flowering starts.</li>
        <li>you like <strong>training</strong>, such as tying down or topping, and want to give the plant time to recover.</li>
        <li>you can keep your tent truly dark.</li>
      </ul>
      <h2>What about power?</h2>
      <p>Autoflowers finish faster but get more light every day. An example for the lamp only, 240 W at full power and 0.35 € per kWh:</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Grow</th><th>Run time</th><th>Light power</th></tr>
        <tr><td>Autoflower</td><td>11 weeks on 18/6</td><td>approx. 333 kWh · approx. 116 €</td></tr>
        <tr><td>Photoperiod</td><td>5 weeks 18/6 and 9 weeks 12/12</td><td>approx. 333 kWh · approx. 116 €</td></tr>
      </table></div>
      <p>In this example the lamp uses the same power, the photoperiod grow just takes 3 weeks longer. Fan and heating keep running during that time. Work out your own numbers with the <a href="electricity-cost-calculator.html">electricity cost calculator</a>.</p>
      <p>How many weeks flowering takes is covered in <a href="guide-flowering-time.html">flowering time</a>, and everything about light hours in <a href="guide-light-cycle.html">light cycle</a>.</p>
    </section>''',
  links=[("harvest-calculator.html", "Harvest calculator", "Estimated harvest date for autoflowers and photoperiod plants."),
         ("yield-calculator.html", "Yield calculator", "Compare the estimated yield of both types in your tent."),
         ("light-calculator.html", "Light calculator", "Enough light on 18/6 or 12/12?")],
  faq=[("Which is better for beginners?", "Both work. <strong>Autoflowers</strong> are quick and simple on light. <strong>Photoperiod</strong> plants forgive mistakes better because you can give them more time before flower."),
       ("Can I grow both in the same tent?", "Yes, while the photoperiod plant is still in veg both are happy on 18/6. Once you switch to <strong>12/12</strong>, the autoflower gets less light and usually yields less."),
       ("Are autoflowers weaker?", "Not automatically. That mainly depends on the <strong>strain</strong>, not just on whether it flowers on its own.")]))

EN_GUIDES.append(dict(
  datei="en/guide-root-rot-dwc.html", lang="en", gegenstueck="ratgeber-wurzelfaeule-dwc.html", bild="en-dwc-calculator",
  titel="Root Rot in DWC: How to Spot and Prevent It",
  beschreibung="Root rot in DWC: signs on roots, water and leaves, the most common causes, what to do right away and how to prevent it with a water temperature of 18 to 21 °C.",
  h1="Root rot in DWC: spot it and prevent it",
  intro="How to recognize sick roots, why rot develops so fast in a water reservoir and what you can do right away.",
  inhalt='''
    <section class="card">
      <h2>How to spot it</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th></th><th>Healthy</th><th>Signs of rot</th></tr>
        <tr><td><b>Color</b></td><td>white to cream</td><td>brown or grey</td></tr>
        <tr><td><b>Feel</b></td><td>firm and springy</td><td>soft, slimy, breaks off easily</td></tr>
        <tr><td><b>Smell</b></td><td>fresh or neutral</td><td>musty, rotten</td></tr>
        <tr><td><b>Water</b></td><td>clear, tinted by nutrients</td><td>cloudy, slimy film</td></tr>
        <tr><td><b>Plant</b></td><td>drinks and grows</td><td>droops, barely drinks, leaves turn yellow</td></tr>
      </table></div>
      <p class="ideal">Some nutrients and additives stain roots brown. If they stay firm and don't smell, it is usually just color.</p>
      <h2>Most common causes</h2>
      <ul>
        <li><strong>Water too warm:</strong> 18 to 21 °C (64 to 70 °F) is ideal. Above about 23 °C (73 °F) the water holds much less oxygen and germs multiply faster.</li>
        <li><strong>Too little oxygen:</strong> weak air pump, clogged air stone or pump failure.</li>
        <li><strong>Light in the reservoir:</strong> light lets algae grow, which harm the roots.</li>
        <li><strong>Dirt:</strong> dead plant material, an uncleaned reservoir or organic additives that make the water go bad.</li>
      </ul>
      <h2>What to do right away</h2>
      <ol class="fehler-liste">
        <li><div><b>Check water temperature and pump</b><span>Find the cause first, otherwise the rot comes back.</span></div></li>
        <li><div><b>Remove sick roots</b><span>Carefully cut off mushy parts with clean scissors and rinse the rest with cool water (about 20 °C / 68 °F).</span></div></li>
        <li><div><b>Clean the reservoir</b><span>Empty it completely, scrub reservoir, air stone and tubing and rinse well.</span></div></li>
        <li><div><b>Mix fresh solution</b><span>Slightly weaker nutrient strength, pH 5.5 to 6.0.</span></div></li>
        <li><div><b>A product for hydro systems if needed</b><span>There are cleaning agents and beneficial bacteria for DWC. Follow the instructions exactly and don't use both at once, because cleaners kill the bacteria too.</span></div></li>
      </ol>
      <p>New white root tips after a few days are the best sign. Brown roots usually won't turn white again.</p>
      <h2>How to prevent it</h2>
      <ul>
        <li>Measure water temperature daily. In summer a cooler spot, an insulated reservoir or a water chiller help.</li>
        <li>Run the air pump around the clock. Our <a href="dwc-calculator.html">DWC calculator</a> uses at least <strong>1 liter of air per minute for every 4 liters of water</strong>, so 5 L/min for 20 liters.</li>
        <li>Keep reservoir and lid light-proof.</li>
        <li>Change the solution completely every 7 to 10 days and wipe out the reservoir.</li>
        <li>Use hydro nutrients only, no organic soil fertilizers.</li>
      </ul>
    </section>''',
  links=[("dwc-calculator.html", "DWC calculator", "Check nutrients, pH, air pump and water temperature for your reservoir."),
         ("ec-calculator.html", "EC calculator", "Mix water for the fresh solution to the right EC."),
         ("heating-cooling-calculator.html", "Heating & cooling calculator", "How warm does your tent get?")],
  faq=[("Can a plant recover from root rot?", "Often yes, if you act early and fix the cause. Look for <strong>new white roots</strong>. If almost the whole root mass is mushy, chances are poor."),
       ("Which water temperature helps prevent root rot?", "<strong>18 to 21 °C</strong> (64 to 70 °F) is ideal. Above about 23 °C the risk rises sharply."),
       ("Are brown roots always rotten?", "No. Nutrients and additives can stain them. It is suspicious when they are <strong>slimy</strong>, break off easily or smell rotten.")]))

EN_GUIDES.append(dict(
  datei="en/guide-ec.html", lang="en", gegenstueck="ratgeber-ec-wert.html", bild="en-ec-calculator",
  titel="EC Explained Simply: Guide Values for Growing",
  beschreibung="EC in growing explained simply: guide values for soil, coco and hydro by stage, how to measure, why tap water counts, ppm conversion and fixes.",
  h1="EC explained simply",
  intro="What the number on your EC meter means, which values work as a guide and what to do when it is too high or too low.",
  inhalt='''
    <section class="card">
      <h2>What is EC?</h2>
      <p>EC stands for electrical conductivity and is usually given in <strong>mS/cm</strong>. Fertilizers are largely made of salts. The more of them are dissolved in water, the better it conducts electricity and the higher the EC. So it tells you <strong>how strong</strong> your nutrient solution is, but not which nutrients are in it.</p>
      <h2>Guide values by stage and medium</h2>
      <p>These values come from CANNA's feeding charts for <a href="feeding-chart-canna-terra.html">soil</a>, <a href="feeding-chart-canna-coco.html">coco</a> and <a href="feeding-chart-canna-aqua.html">DWC and recirculating systems (Aqua)</a>. They are total values, so your tap water is already included.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Stage</th><th>Soil</th><th>Coco</th><th>DWC</th></tr>
        <tr><td><b>Rooting</b></td><td style="white-space:nowrap">1.2–1.6</td><td style="white-space:nowrap">1.8–2.2</td><td style="white-space:nowrap">1.4–1.8</td></tr>
        <tr><td><b>Veg</b></td><td style="white-space:nowrap">1.5–1.9</td><td style="white-space:nowrap">1.8–2.2</td><td style="white-space:nowrap">1.6–2.0</td></tr>
        <tr><td><b>Flower</b></td><td style="white-space:nowrap">1.7–2.1</td><td style="white-space:nowrap">2.0–2.4</td><td style="white-space:nowrap">1.8–2.2</td></tr>
        <tr><td><b>Flower, peak</b></td><td style="white-space:nowrap">2.1–2.5</td><td style="white-space:nowrap">2.4–2.9</td><td style="white-space:nowrap">2.2–2.7</td></tr>
      </table></div>
      <p class="ideal">These are on the strong side. As a beginner, start lower and only increase if the plant handles it. Other brands have their own values, so your brand's chart is what counts. Pre-fertilized soil often needs no fertilizer at all in the beginning.</p>
      <h2>How to measure</h2>
      <ol>
        <li>First measure the EC of your <strong>tap water</strong> and note it.</li>
        <li>Stir in the fertilizers one at a time.</li>
        <li>Measure the EC of the finished solution. Too low: add a little fertilizer. Too high: dilute with water.</li>
        <li>Adjust the <a href="guide-ph.html">pH</a> last.</li>
      </ol>
      <p>Example: your water has EC 0.4 and you want to reach 1.6. The fertilizer then accounts for 1.2. If your water already has 0.8, only 0.8 is left for fertilizer. Mixing in reverse osmosis or rain water helps here. The <a href="ec-calculator.html">EC calculator</a> works out the amounts.</p>
      <h2>Too high or too low?</h2>
      <ol class="fehler-liste">
        <li><div><b>Too much fertilizer</b><span>Brown, burnt leaf tips and very dark green leaves. Feed weaker. More under <a href="diagnosis-nutrient-burn.html">nutrient burn</a>.</span></div></li>
        <li><div><b>Too little fertilizer</b><span>The plant turns pale, often on the lower leaves first. Check the pH too before giving more.</span></div></li>
        <li><div><b>DWC: tank EC rises</b><span>The plant drinks more than it feeds. Top up with plain water.</span></div></li>
        <li><div><b>DWC: tank EC falls</b><span>It is hungry. Top up with nutrient solution.</span></div></li>
      </ol>
      <h2>EC and ppm</h2>
      <p>Some meters show <strong>ppm</strong> instead of EC. There are two common conversions: on the 500 scale EC 1.0 equals 500 ppm, on the 700 scale 700 ppm. Check the manual to see which one your meter uses. If it shows µS/cm: 1000 µS/cm is EC 1.0.</p>
    </section>''',
  links=[("ec-calculator.html", "EC calculator", "Mix tap and RO water to your target EC."),
         ("nutrient-calculator.html", "Nutrient calculator", "Amounts in ml for your brand and week."),
         ("dwc-calculator.html", "DWC calculator", "Top up based on tank EC.")],
  faq=[("Which EC is good for beginners?", "Start below the values in your feeding chart and increase slowly. In soil, roughly <strong>1.7 to 2.1</strong> in flower is already the usual CANNA range, you don't need more at the start."),
       ("Do I need an EC meter?", "For <strong>coco and DWC</strong> you should have one. In pre-fertilized soil you can often do without at first, a <strong>pH meter</strong> matters more there."),
       ("Does tap water count towards EC?", "Yes. The reading is always the sum of water and fertilizer. That is why you measure the water on its own first.")]))

EN_GUIDES.append(dict(
  datei="en/guide-first-grow.html", lang="en", gegenstueck="ratgeber-erster-grow.html", bild="en-setup-planner",
  titel="Your First Grow: Week by Week",
  beschreibung="Your first grow explained week by week: preparation, germination, veg, flower, harvest, drying and curing. With timeline, climate values and beginner mistakes.",
  h1="Your first grow: week by week",
  intro="What happens when and what you need to do in which week, from preparation to the jar.",
  inhalt='''
    <section class="card">
      <h2>First: check your local law</h2>
      <p>Rules for home growing differ from country to country. Only grow where it is legal. In Germany, for example, adults may grow up to 3 plants at a time at their own home for personal use, keep at most 50 g dried there and must protect plants and harvest from children.</p>
      <h2>The timeline at a glance</h2>
      <p>The example is an <strong>autoflower in soil</strong> because it has the simplest routine: the light stays the same and flowering starts on its own. Expect about 10 to 12 weeks from germination to harvest. Every plant has its own pace.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Week</th><th>Stage</th><th>What to do</th></tr>
        <tr><td style="white-space:nowrap"><b>0</b></td><td>Preparation</td><td>Set up tent, light and ventilation, test it empty for a few days.</td></tr>
        <tr><td style="white-space:nowrap"><b>1</b></td><td>Germination</td><td>Keep warm and slightly moist, don't drown it.</td></tr>
        <tr><td style="white-space:nowrap"><b>2–3</b></td><td>Veg</td><td>Water carefully, don't hang the light too close, feed little or nothing yet.</td></tr>
        <tr><td style="white-space:nowrap"><b>4–5</b></td><td>Pre-flower</td><td>First white hairs. Gently tie shoots to the side if needed, start bloom nutrients.</td></tr>
        <tr><td style="white-space:nowrap"><b>6–8</b></td><td>Flower</td><td>Lower humidity, check regularly for mould and pests.</td></tr>
        <tr><td style="white-space:nowrap"><b>9–11</b></td><td>Ripening</td><td>Check trichomes with a loupe and harvest when they are ready.</td></tr>
        <tr><td style="white-space:nowrap"><b>after</b></td><td>Drying</td><td>7 to 14 days in the dark at 15–18 °C and 55–62 % humidity.</td></tr>
        <tr><td style="white-space:nowrap"><b>after</b></td><td>Curing</td><td>2 to 4 weeks in jars, open them briefly every day at first.</td></tr>
      </table></div>
      <p class="ideal">So plan for roughly <strong>4 months</strong> in total.</p>
      <h2>Light and climate</h2>
      <p>Autoflowers usually get <strong>18 hours of light</strong> and 6 hours of darkness the whole time. With photoperiod plants you start flowering yourself by switching to <a href="guide-light-cycle.html">12/12</a>, so the grow usually takes longer.</p>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Stage</th><th>Temperature</th><th>Humidity</th></tr>
        <tr><td><b>Seedling</b></td><td style="white-space:nowrap">22–26 °C</td><td style="white-space:nowrap">65–75 %</td></tr>
        <tr><td><b>Veg</b></td><td style="white-space:nowrap">22–26 °C</td><td style="white-space:nowrap">55–65 %</td></tr>
        <tr><td><b>Flower</b></td><td style="white-space:nowrap">22–26 °C</td><td style="white-space:nowrap">45–55 %</td></tr>
        <tr><td><b>Late flower</b></td><td style="white-space:nowrap">22–26 °C</td><td style="white-space:nowrap">40–50 %</td></tr>
      </table></div>
      <h2>Common beginner mistakes</h2>
      <ol class="fehler-liste">
        <li><div><b>Watering too often</b><span>Water again only when the pot feels clearly lighter and the top soil looks dry.</span></div></li>
        <li><div><b>Too much fertilizer</b><span>Pre-fertilized soil is often enough at first. Start weak. The <a href="guide-ph.html">pH</a> of your water matters too.</span></div></li>
        <li><div><b>Changing several things at once</b><span>When there is a problem, change only one thing and wait a few days.</span></div></li>
        <li><div><b>Harvesting too early</b><span>Decide by the <a href="guide-when-to-harvest.html">trichomes</a>, not by the calendar.</span></div></li>
      </ol>
      <h2>What do you need and what does it cost?</h2>
      <p>A small tent is enough to start. Our <a href="grow-tent-sizes.html">size comparison</a> estimates roughly <strong>€390 to €800</strong> for a 60×60 cm tent with 1 autoflower and <strong>€600 to €1,250</strong> for 100×100 cm with 2 autoflowers. The <a href="setup-planner.html">setup planner</a> builds your own list, and <a href="start-grow.html">Start your grow</a> sets up a diary and plan for you.</p>
    </section>''',
  links=[("setup-planner.html", "Setup planner", "What you need for your tent and roughly what it costs."),
         ("harvest-calculator.html", "Harvest calculator", "Estimated harvest date from your germination day."),
         ("my-grow.html", "Plan &amp; dates", "Your dates and tasks at a glance.")],
  faq=[("How long does a first grow take?", "About <strong>10 to 12 weeks</strong> from germination to harvest with an autoflower. Including drying and curing, plan for roughly <strong>4 months</strong>."),
       ("Autoflower or photoperiod for beginners?", "Many start with <strong>autoflowers</strong> because the light stays the same. Mistakes are harder to make up for, though, because the plant doesn't wait. More in <a href=\"guide-autoflower-vs-photoperiod.html\">autoflower vs photoperiod</a>."),
       ("How many plants can I grow?", "That depends on where you live. In Germany the limit is <strong>3 plants at a time</strong> per adult at their own home.")]))

# Übersicht der englischen Ratgeber
import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from ratgeber_gruppen import uebersicht as _gruppiert
_liste = _gruppiert([dict(href=g["datei"].split("/")[-1], h1=g["h1"], intro=g["intro"], de=g["gegenstueck"]) for g in EN_GUIDES], "en")
EN_GUIDES.append(dict(
  datei="en/guides.html", lang="en", gegenstueck="ratgeber.html", bild="en-index", og_typ="website",
  titel="Grow Guides: Light, pH, Humidity and Deficiencies",
  beschreibung="Short, easy grow guides with charts and guidelines, each with a matching calculator.",
  h1="Guides",
  intro="Short answers to the most common grow questions, with charts and the matching calculator.",
  inhalt=_liste))

SEITEN += EN_GUIDES
