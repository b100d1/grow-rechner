#!/usr/bin/env python3
# ============================================================
# GROW-RECHNER – Grow-Lexikon (grow-lexikon.html / en/grow-glossary.html)
# Die wichtigsten Begriffe in einfacher Sprache, jeweils mit dem passenden Rechner oder der Diagnose-Seite.
# Aufruf: python3 werkzeuge/lexikon_seite.py && python3 werkzeuge/nachbearbeiten.py
# ============================================================
import html, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from infoseiten import seite, ROOT

# (Gruppe, Begriff DE, Begriff EN, Erklärung DE, Erklärung EN, (Link DE, Link EN), (Linktext DE, Linktext EN))
GRUPPEN = [("klima", "🌡️ Klima & Licht", "🌡️ Climate & light"), ("wasser", "💧 Wasser & Nährstoffe", "💧 Water & nutrients"),
           ("phasen", "🌱 Phasen", "🌱 Stages"), ("pflege", "✂️ Pflege & Ernte", "✂️ Care & harvest"), ("probleme", "🔍 Probleme", "🔍 Problems")]

BEGRIFFE = [
    ("klima", "VPD", "VPD",
     "Dampfdruckdefizit. Eine Zahl aus Temperatur und Luftfeuchte, die sagt, wie stark die Pflanze Wasser verdunstet. Zu niedrig: Schimmelgefahr, zu hoch: Stress.",
     "Vapor pressure deficit. One number from temperature and humidity that tells how strongly the plant transpires. Too low: mould risk, too high: stress.",
     ("vpd-rechner.html", "vpd-calculator.html"), ("VPD-Rechner", "VPD calculator")),
    ("klima", "Luftfeuchtigkeit (RF)", "Relative humidity (RH)",
     "Wie viel Wasser in der Luft ist, in Prozent. Junge Pflanzen mögen es feuchter, in der späten Blüte lieber trockener.",
     "How much water is in the air, in percent. Young plants like it more humid, late flower prefers it drier.",
     ("vpd-tabelle.html", "vpd-chart.html"), ("VPD-Tabelle", "VPD chart")),
    ("klima", "Blatttemperatur", "Leaf temperature",
     "Die Blätter sind meist 1 bis 3 °C kühler als die Luft. Für einen genauen VPD-Wert zählt die Blatttemperatur.",
     "Leaves are usually 1 to 3 °C cooler than the air. For an exact VPD value, leaf temperature is what counts.",
     ("vpd-rechner.html", "vpd-calculator.html"), ("VPD-Rechner", "VPD calculator")),
    ("klima", "PPFD", "PPFD",
     "Wie viel nutzbares Licht pro Sekunde auf einer Fläche ankommt (µmol/m²/s). Damit misst du, ob die Lampe stark genug ist oder zu nah hängt.",
     "How much usable light reaches an area per second (µmol/m²/s). It shows whether your light is strong enough or too close.",
     ("licht-messen.html", "light-meter.html"), ("Licht messen", "Light meter")),
    ("klima", "DLI", "DLI",
     "Tageslichtmenge. Das ganze Licht eines Tages zusammengezählt (mol/m²/Tag). Hängt von PPFD und Lichtstunden ab.",
     "Daily light integral. All the light of one day added up (mol/m²/day). Depends on PPFD and light hours.",
     ("licht-rechner.html", "light-calculator.html"), ("Licht-Rechner", "Light calculator")),
    ("klima", "Abluft und Umluft", "Exhaust and circulation",
     "Abluft zieht warme, feuchte Luft aus dem Zelt, meist durch einen Aktivkohlefilter. Umluft bewegt die Luft im Zelt, damit die Blätter nicht im Stau stehen.",
     "Exhaust pulls warm, humid air out of the tent, usually through a carbon filter. Circulation moves the air inside so leaves don't sit in still air.",
     ("zelt-rechner.html", "grow-tent-calculator.html"), ("Zelt- & Abluft-Rechner", "Tent & exhaust calculator")),
    ("klima", "Lichtleck", "Light leak",
     "Licht, das in der Dunkelphase ins Zelt fällt. Bei photoperiodischen Pflanzen kann das die Blüte stören.",
     "Light that gets into the tent during the dark period. In photoperiod plants it can disturb flowering.",
     ("lichtleck-scanner.html", "light-leak-scanner.html"), ("Lichtleck-Scanner", "Light leak scanner")),
    ("wasser", "pH-Wert", "pH",
     "Wie sauer das Gießwasser ist. Stimmt er nicht, kann die Pflanze Nährstoffe nicht aufnehmen, obwohl genug da ist. Erde etwa 6,0 bis 7,0, Coco und Hydro etwa 5,5 bis 6,2.",
     "How acidic the water is. If it's off, the plant can't take up nutrients even when there are enough. Soil about 6.0 to 7.0, coco and hydro about 5.5 to 6.2.",
     ("diagnose-ph-wert-falsch.html", "diagnosis-ph-lockout.html"), ("pH-Probleme erkennen", "Spot pH problems")),
    ("wasser", "EC-Wert", "EC",
     "Elektrische Leitfähigkeit. Zeigt, wie viel Dünger (Salze) im Wasser gelöst ist. Höherer EC heißt stärker gedüngt.",
     "Electrical conductivity. Shows how much fertiliser (salts) is dissolved in the water. Higher EC means stronger feeding.",
     ("ec-rechner.html", "ec-calculator.html"), ("EC-Mischrechner", "EC calculator")),
    ("wasser", "Düngeschema", "Feeding chart",
     "Die Anleitung des Herstellers: welcher Dünger in welcher Woche wie viel pro Liter. Meist eher großzügig, oft reicht weniger.",
     "The maker's plan: which nutrient, which week, how much per liter. Usually generous, often less is enough.",
     ("duengeschemata.html", "feeding-charts.html"), ("Düngeschemata", "Feeding charts")),
    ("wasser", "CalMag", "CalMag",
     "Zusatz aus Calcium und Magnesium. Wichtig bei weichem Wasser, Osmosewasser und Coco.",
     "A supplement with calcium and magnesium. Important with soft water, RO water and coco.",
     ("duenger-rechner.html", "nutrient-calculator.html"), ("Dünger-Rechner", "Nutrient calculator")),
    ("wasser", "Drainwasser (Run-off)", "Run-off",
     "Das Wasser, das beim Gießen unten aus dem Topf läuft. Ein wenig davon spült Salze aus, besonders in Coco.",
     "The water that runs out of the bottom of the pot. A little of it flushes out salts, especially in coco.",
     ("giess-rechner.html", "watering-calculator.html"), ("Gieß-Rechner", "Watering calculator")),
    ("wasser", "Coco", "Coco",
     "Kokossubstrat statt Erde. Speichert Wasser gut, braucht aber von Anfang an Dünger und öfter Wasser.",
     "Coconut substrate instead of soil. Holds water well, but needs nutrients from the start and more frequent watering.",
     ("giess-rechner.html", "watering-calculator.html"), ("Gieß-Rechner", "Watering calculator")),
    ("wasser", "DWC (Hydro)", "DWC (hydro)",
     "Deep Water Culture. Die Wurzeln hängen in Nährlösung, eine Luftpumpe bringt Sauerstoff. Wächst schnell, braucht aber Kontrolle von pH und EC.",
     "Deep water culture. The roots hang in nutrient solution, an air pump adds oxygen. Grows fast but needs pH and EC checks.",
     ("dwc-rechner.html", "dwc-calculator.html"), ("DWC-Rechner", "DWC calculator")),
    ("wasser", "AutoPot", "AutoPot",
     "Topf mit Wassertank und Ventil. Die Pflanze holt sich das Wasser selbst, du füllst nur den Tank nach.",
     "A pot with a water tank and valve. The plant takes water by itself, you only refill the tank.",
     ("urlaubs-check.html", "vacation-check.html"), ("Urlaubs-Check", "Vacation check")),
    ("phasen", "Photoperiodisch", "Photoperiod",
     "Pflanzen, die erst blühen, wenn die Nacht lang genug ist. Drinnen stellst du dafür das Licht auf 12 Stunden an, 12 Stunden aus.",
     "Plants that only flower once the nights are long enough. Indoors you switch the light to 12 hours on, 12 hours off.",
     ("erntezeit-rechner.html", "harvest-calculator.html"), ("Erntezeit-Rechner", "Harvest calculator")),
    ("phasen", "Autoflower", "Autoflower",
     "Pflanzen, die nach einigen Wochen von selbst blühen, egal wie lange das Licht an ist. Meist schneller fertig und kleiner.",
     "Plants that start flowering by themselves after a few weeks, no matter how long the light is on. Usually faster and smaller.",
     ("erntezeit-rechner.html", "harvest-calculator.html"), ("Erntezeit-Rechner", "Harvest calculator")),
    ("phasen", "Wachstumsphase", "Vegetative stage",
     "Die Zeit vor der Blüte. Die Pflanze bildet Blätter, Äste und Wurzeln.",
     "The time before flowering. The plant grows leaves, branches and roots.",
     ("mein-grow.html", "my-grow.html"), ("Plan & Termine", "Plan & dates")),
    ("phasen", "Stretch", "Stretch",
     "In den ersten zwei bis drei Wochen der Blüte wächst die Pflanze noch einmal stark in die Höhe, oft auf das Doppelte.",
     "In the first two to three weeks of flower the plant shoots up again, often doubling its height.",
     ("stretch-rechner.html", "stretch-calculator.html"), ("Stretch-Rechner", "Stretch calculator")),
    ("phasen", "Blüte", "Flowering",
     "Die Phase, in der sich die Blüten bilden und reifen. Je nach Sorte etwa 8 bis 10 Wochen.",
     "The stage where buds form and ripen. Depending on the strain about 8 to 10 weeks.",
     ("erntezeit-rechner.html", "harvest-calculator.html"), ("Erntezeit-Rechner", "Harvest calculator")),
    ("pflege", "Trichome", "Trichomes",
     "Die kleinen Harzdrüsen auf den Blüten. Ihre Farbe (klar, milchig, bernstein) zeigt, ob die Pflanze erntereif ist.",
     "The tiny resin glands on the buds. Their colour (clear, milky, amber) shows whether the plant is ready.",
     ("trichom-check.html", "trichome-check.html"), ("Trichom-Check", "Trichome check")),
    ("pflege", "Spülen", "Flushing",
     "Die letzten Tage vor der Ernte nur noch Wasser ohne Dünger geben. Ob es viel bringt, ist umstritten.",
     "Giving plain water without nutrients in the last days before harvest. Whether it helps much is debated.",
     ("mein-grow.html", "my-grow.html"), ("Plan & Termine", "Plan & dates")),
    ("pflege", "Trocknen und Fermentieren", "Drying and curing",
     "Nach der Ernte hängen die Blüten etwa 10 bis 14 Tage bei rund 60 % Luftfeuchte. Danach reifen sie im Glas noch einige Wochen nach.",
     "After harvest the buds hang for about 10 to 14 days at around 60 % humidity. Then they keep curing in jars for a few weeks.",
     ("trocknungs-rechner.html", "drying-calculator.html"), ("Trocknungs-Rechner", "Drying calculator")),
    ("pflege", "Ertrag pro Watt", "Yield per watt",
     "Gramm getrocknete Ernte geteilt durch die Watt der Lampe. Gut, um Grows miteinander zu vergleichen.",
     "Grams of dried harvest divided by the light's watts. Handy for comparing grows.",
     ("ertrags-rechner.html", "yield-calculator.html"), ("Ertrags-Rechner", "Yield calculator")),
    ("probleme", "Nährstoffsperre (Lockout)", "Nutrient lockout",
     "Die Pflanze zeigt Mangel, obwohl genug Dünger da ist. Häufigster Grund ist ein falscher pH-Wert.",
     "The plant shows deficiencies although there's enough fertiliser. The most common cause is a wrong pH.",
     ("diagnose-ph-wert-falsch.html", "diagnosis-ph-lockout.html"), ("pH-Probleme erkennen", "Spot pH problems")),
    ("probleme", "Überdüngung", "Nutrient burn",
     "Zu viel Dünger. Erkennbar an braunen, verbrannten Blattspitzen.",
     "Too much fertiliser. You'll see brown, burnt leaf tips.",
     ("diagnose-ueberduengung.html", "diagnosis-nutrient-burn.html"), ("Überdüngung erkennen", "Spot nutrient burn")),
    ("probleme", "Staunässe", "Overwatering",
     "Die Erde bleibt dauernd nass, die Wurzeln bekommen keine Luft. Die Blätter hängen, obwohl genug Wasser da ist.",
     "The soil stays wet all the time and the roots get no air. Leaves droop although there's plenty of water.",
     ("diagnose-staunaesse.html", "diagnosis-overwatering.html"), ("Staunässe erkennen", "Spot overwatering")),
    ("probleme", "Trauermücken", "Fungus gnats",
     "Kleine schwarze Fliegen über feuchter Erde. Ihre Larven können junge Wurzeln schädigen.",
     "Small black flies above wet soil. Their larvae can damage young roots.",
     ("diagnose-trauermuecken.html", "diagnosis-fungus-gnats.html"), ("Trauermücken erkennen", "Spot fungus gnats")),
    ("probleme", "Spinnmilben", "Spider mites",
     "Winzige Schädlinge auf der Blattunterseite. Erst feine helle Pünktchen, später Gespinste.",
     "Tiny pests under the leaves. First fine pale dots, later webbing.",
     ("diagnose-spinnmilben.html", "diagnosis-spider-mites.html"), ("Spinnmilben erkennen", "Spot spider mites")),
    ("probleme", "Grauschimmel (Botrytis)", "Bud rot (botrytis)",
     "Schimmel innen in dicken Blüten, grau oder braun und matschig. Vorbeugen mit guter Luft und nicht zu hoher Luftfeuchte.",
     "Mould inside dense buds, grey or brown and mushy. Prevent it with good airflow and not too high humidity.",
     ("diagnose-grauschimmel.html", "diagnosis-bud-rot.html"), ("Grauschimmel erkennen", "Spot bud rot")),
    ("probleme", "Hitzestress", "Heat stress",
     "Zu warm im Zelt. Blätter rollen sich nach oben wie ein Taco.",
     "Too hot in the tent. Leaves curl up like a taco.",
     ("diagnose-hitzestress.html", "diagnosis-heat-stress.html"), ("Hitzestress erkennen", "Spot heat stress")),
]

E = html.escape


def slug(x):
    tab = str.maketrans({"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss", "Ä": "ae", "Ö": "oe", "Ü": "ue"})
    s = x.lower().translate(tab)
    return "".join(c if c.isalnum() else "-" for c in s).strip("-").replace("--", "-")


def inhalt(en):
    i = 1 if en else 0
    sortiert = lambda g: sorted([b for b in BEGRIFFE if b[0] == g], key=lambda b: b[2 if en else 1].lower())
    sprung = "".join(f'<a href="#{k}">{E(de if not en else enx)}</a>' for k, de, enx in GRUPPEN)
    teile = [f'''
    <section class="card lx-kopf">
      <label for="lxSuche" class="sr-only">{"Search terms" if en else "Begriff suchen"}</label>
      <input type="search" id="lxSuche" placeholder="{"🔎 Search, e.g. VPD, EC, trichomes" if en else "🔎 Suchen, z. B. VPD, EC, Trichome"}" autocomplete="off">
      <nav class="lx-sprung" aria-label="{"Topics" if en else "Themen"}">{sprung}</nav>
      <p class="lx-leer" hidden>{"No term found. Try the search at the top of the page." if en else "Kein Begriff gefunden. Probier die Suche oben auf der Seite."}</p>
    </section>''']
    for k, de, enx in GRUPPEN:
        eintraege = "".join(f'''
        <div class="lx-begriff" id="{slug(b[2] if en else b[1])}">
          <dt>{E(b[2] if en else b[1])}</dt>
          <dd>{E(b[4] if en else b[3])} <a href="{b[5][i]}">{E(b[6][i])} →</a></dd>
        </div>''' for b in sortiert(k))
        teile.append(f'''
    <section class="card lx-gruppe" id="{k}">
      <h2>{E(enx if en else de)}</h2>
      <dl>{eintraege}
      </dl>
    </section>''')
    teile.append('''
    <style>
      .lx-kopf input{width:100%;box-sizing:border-box}
      .lx-sprung{display:flex;gap:.4rem;overflow-x:auto;margin:.8rem 0 0;scrollbar-width:none}.lx-sprung::-webkit-scrollbar{display:none}
      .lx-sprung a{flex:none;font-size:.85rem;font-weight:600;padding:.4rem .8rem;border-radius:999px;border:1px solid var(--border);color:var(--text);text-decoration:none;white-space:nowrap}
      .lx-gruppe dl{margin:0}.lx-begriff{padding:.75rem 0;border-bottom:1px solid var(--border);scroll-margin-top:5rem}.lx-begriff:last-child{border-bottom:0}
      .lx-begriff dt{font-weight:700;font-size:1.05rem}.lx-begriff dd{margin:.25rem 0 0;color:var(--text);line-height:1.55}
      .lx-begriff dd a{white-space:nowrap;font-weight:600}.lx-begriff:target{background:rgba(155,225,93,.08);border-radius:10px;padding-left:.5rem}
      .lx-leer{color:var(--muted);margin:.8rem 0 0}
    </style>
    <script>
      (function () {
        const f = document.getElementById("lxSuche"); if (!f) return;
        const alle = [...document.querySelectorAll(".lx-begriff")], leer = document.querySelector(".lx-leer");
        f.addEventListener("input", () => {
          const q = f.value.trim().toLowerCase(); let n = 0;
          alle.forEach(b => { const ja = !q || b.textContent.toLowerCase().includes(q); b.hidden = !ja; if (ja) n++; });
          document.querySelectorAll(".lx-gruppe").forEach(g => { g.hidden = !!q && !g.querySelector(".lx-begriff:not([hidden])"); });
          leer.hidden = n > 0;
        });
      })();
    </script>''')
    return "".join(teile)


def ld(en):
    i = 1 if en else 0
    url = "https://grow-rechner.com/" + ("en/grow-glossary.html" if en else "grow-lexikon.html")
    return {"@context": "https://schema.org", "@type": "DefinedTermSet", "name": "Grow glossary" if en else "Grow-Lexikon", "url": url,
            "inLanguage": "en" if en else "de",
            "hasDefinedTerm": [{"@type": "DefinedTerm", "name": b[2 if en else 1], "description": b[4 if en else 3], "url": url + "#" + slug(b[2 if en else 1])} for b in BEGRIFFE]}


SEITEN = [
    dict(datei="grow-lexikon.html", lang="de", gegenstueck="en/grow-glossary.html", bild="index", og_typ="website",
         titel="Grow-Lexikon: VPD, EC, PPFD und mehr einfach erklärt",
         beschreibung=f"{len(BEGRIFFE)} Grow-Begriffe in einfacher Sprache: VPD, EC, pH, PPFD, DLI, Stretch, Trichome, Lockout und mehr, jeweils mit dem passenden Rechner.",
         h1="Grow-Lexikon", intro="Die wichtigsten Begriffe rund um deinen Grow, kurz und einfach erklärt. Zu jedem Begriff gibt es den passenden Rechner oder die Diagnose.",
         inhalt=inhalt(False), ld=ld(False),
         links=[("ratgeber.html", "Ratgeber", "Ausführliche Anleitungen nach Themen."), ("diagnose.html", "Mangel-Diagnose", "Symptome antippen, Ursache finden."), ("rechner.html", "Alle Rechner", "31 Rechner in 7 Themen.")]),
    dict(datei="en/grow-glossary.html", lang="en", gegenstueck="grow-lexikon.html", bild="en-index", og_typ="website",
         titel="Grow Glossary: VPD, EC, PPFD and More Explained Simply",
         beschreibung=f"{len(BEGRIFFE)} grow terms in plain language: VPD, EC, pH, PPFD, DLI, stretch, trichomes, lockout and more, each with the matching calculator.",
         h1="Grow glossary", intro="The key terms around your grow, explained short and simple. Each term links to the matching calculator or diagnosis.",
         inhalt=inhalt(True), ld=ld(True),
         links=[("guides.html", "Guides", "Detailed guides by topic."), ("diagnosis.html", "Deficiency diagnosis", "Tap symptoms, find the cause."), ("calculators.html", "All calculators", "31 calculators in 7 topics.")]),
]

if __name__ == "__main__":
    fehlt = [z for b in BEGRIFFE for z in (b[5][0], "en/" + b[5][1]) if not (ROOT / z).exists()]
    if fehlt:
        sys.exit("Linkziel fehlt: " + ", ".join(fehlt))
    for s in SEITEN:
        (ROOT / s["datei"]).write_text(seite(s), encoding="utf-8")
        print("geschrieben:", s["datei"])
