# Ratgeber-Übersicht nach Themen (DE ratgeber.html und EN en/guides.html)
# Gruppen nach dem deutschen Dateinamen; EN-Guides werden über ihr Gegenstück zugeordnet.

GRUPPEN = [
    ("🚀", "Für den Anfang", "Getting started",
     ["ratgeber-erster-grow.html"]),
    ("🌱", "Gießen, Düngen und Probleme", "Watering, feeding and problems",
     ["ratgeber-gelbe-blaetter.html", "ratgeber-ph-wert.html", "ratgeber-ec-wert.html", "ratgeber-wurzelfaeule-dwc.html"]),
    ("🌡️", "Klima im Zelt", "Climate in the tent",
     ["ratgeber-luftfeuchtigkeit.html", "ratgeber-growzelt-keller-winter.html", "ratgeber-luftentfeuchter-growzelt.html"]),
    ("💡", "Licht, Lüftung und Ausstattung", "Light, airflow and equipment",
     ["ratgeber-led-watt-growzelt.html", "ratgeber-rohrluefter-growzelt.html", "ratgeber-growzelt-komplettset.html", "ratgeber-strom-sparen.html"]),
    ("🌾", "Blüte und Ernte", "Flowering and harvest",
     ["ratgeber-autoflower-oder-photoperiodisch.html", "ratgeber-bluetezeit.html", "ratgeber-wann-ernten.html"]),
]

DIAGNOSE = {
    "de": ("diagnose.html", "Mangel-Diagnose öffnen", [
        ("diagnose-stickstoffmangel.html", "Stickstoffmangel"), ("diagnose-magnesiummangel.html", "Magnesiummangel"),
        ("diagnose-kaliummangel.html", "Kaliummangel"), ("diagnose-ph-wert-falsch.html", "pH falsch"),
        ("diagnose-ueberduengung.html", "Überdüngung"), ("diagnose-staunaesse.html", "Staunässe"),
        ("diagnose-hitzestress.html", "Hitzestress"), ("diagnose-lichtstress.html", "Lichtstress"),
        ("diagnose-spinnmilben.html", "Spinnmilben"), ("diagnose-trauermuecken.html", "Trauermücken"),
        ("diagnose-echter-mehltau.html", "Mehltau"), ("diagnose-grauschimmel.html", "Grauschimmel")]),
    "en": ("diagnosis.html", "Open the diagnosis", [
        ("diagnosis-nitrogen-deficiency.html", "Nitrogen deficiency"), ("diagnosis-magnesium-deficiency.html", "Magnesium deficiency"),
        ("diagnosis-potassium-deficiency.html", "Potassium deficiency"), ("diagnosis-ph-lockout.html", "pH lockout"),
        ("diagnosis-nutrient-burn.html", "Nutrient burn"), ("diagnosis-overwatering.html", "Overwatering"),
        ("diagnosis-heat-stress.html", "Heat stress"), ("diagnosis-light-burn.html", "Light burn"),
        ("diagnosis-spider-mites.html", "Spider mites"), ("diagnosis-fungus-gnats.html", "Fungus gnats"),
        ("diagnosis-powdery-mildew.html", "Powdery mildew"), ("diagnosis-bud-rot.html", "Bud rot")]),
}


def uebersicht(seiten, lang):
    """seiten: Liste von dicts mit href, h1, intro und de (deutscher Dateiname)."""
    en = lang == "en"
    nach_de = {s["de"]: s for s in seiten}
    ziel, knopf, chips = DIAGNOSE[lang]
    chip_html = "".join(f'<a class="tb-chip" href="{h}">{t}</a>' for h, t in chips)
    raus = f'''
    <section class="card ratgeber-problem">
      <h2>{"🔍 Problem with your plant?" if en else "🔍 Problem an der Pflanze?"}</h2>
      <p>{"Tap what you see. Or upload a photo and let the diagnosis find the cause." if en else "Tipp an, was du siehst. Oder lade ein Foto hoch, die Diagnose findet die Ursache."}</p>
      <div class="gen-chips" style="margin:.6rem 0 .8rem">{chip_html}</div>
      <a class="teilen-knopf" href="{ziel}">{knopf}</a>
    </section>
    <section class="card ratgeber-lexikon">
      <h2>{"📖 Grow glossary" if en else "📖 Grow-Lexikon"}</h2>
      <p>{"VPD, EC, PPFD, stretch, trichomes: 31 terms explained simply, each with the matching calculator." if en else "VPD, EC, PPFD, Stretch, Trichome: 31 Begriffe einfach erklärt, jeweils mit dem passenden Rechner."}</p>
      <a class="teilen-knopf" href="{"grow-glossary.html" if en else "grow-lexikon.html"}">{"Open glossary" if en else "Zum Lexikon"} →</a>
    </section>'''
    benutzt = set()
    for sym, de_t, en_t, dateien in GRUPPEN:
        drin = [nach_de[d] for d in dateien if d in nach_de]
        if not drin:
            continue
        benutzt.update(s["de"] for s in drin)
        kach = "".join(f'''
        <a class="kachel" href="{s["href"]}"><h3>{s["h1"]}</h3><p>{s["intro"]}</p></a>''' for s in drin)
        raus += f'''
    <h2 class="ratgeber-gruppe" style="margin:1.8rem 0 .2rem">{sym} {en_t if en else de_t}</h2>
    <div class="kacheln" style="margin-top:.6rem">{kach}
    </div>'''
    rest = [s for s in seiten if s["de"] not in benutzt]
    if rest:
        kach = "".join(f'''
        <a class="kachel" href="{s["href"]}"><h3>{s["h1"]}</h3><p>{s["intro"]}</p></a>''' for s in rest)
        raus += f'''
    <h2 class="ratgeber-gruppe" style="margin:1.8rem 0 .2rem">📚 {"More guides" if en else "Weitere Ratgeber"}</h2>
    <div class="kacheln" style="margin-top:.6rem">{kach}
    </div>'''
    return raus
