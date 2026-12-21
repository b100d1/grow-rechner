#!/usr/bin/env python3
# Erzeugt für jedes Düngeschema aus duenger-vorlagen.js eine eigene Seite mit der kompletten Tabelle:
#   DE: duengeschema-<key>.html   EN: en/feeding-chart-<key>.html
#   plus Übersichten duengeschemata.html und en/feeding-charts.html
# Aufruf aus dem Projektordner: python3 werkzeuge/schema_seiten.py   (braucht node)
# Die Daten kommen immer frisch aus duenger-vorlagen.js, also nach Änderungen dort einfach neu erzeugen.
import html, json, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = r"""
eval(require('fs').readFileSync(process.argv[1],'utf8')+';global.VORLAGEN=VORLAGEN;');
const out={};for(const [k,v] of Object.entries(VORLAGEN)){out[k]={marke:v.marke,titel:v.titel,medium:v.medium,wochen:v.wochen,ph:v.ph||null,ec:v.ec||null,wasser:!!v.wasser,ohneDuenger:!!v.ohneDuenger,
produkte:v.produkte.map(p=>({name:p.name,ml:p.ml,einheit:p.einheit||'ml',optional:!!p.optional,notiz:p.notiz||null})),hinweise:v.hinweise||[],quelle:v.quelle||null}}
process.stdout.write(JSON.stringify(out));
"""
DATEN = json.loads(subprocess.run(["node", "-e", JS, str(ROOT / "duenger-vorlagen.js")], capture_output=True, text=True, check=True).stdout)

LOGO = '<svg class="marke-zeichen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>'
E = html.escape

def L(x, lang):            # mehrsprachiger Text oder einfacher String
    return x.get(lang, x.get("de", "")) if isinstance(x, dict) else (x or "")

def zahl(n, lang):
    s = f"{n:.2f}".rstrip("0").rstrip(".") if isinstance(n, float) else str(n)
    return s.replace(".", ",") if lang == "de" else s

def wert(x, wasser):        # Rohwert einer Zelle → (anzeige-daten) ; None = leer
    if isinstance(x, dict) and "hart" in x: x = x[wasser]
    return x

def zelle(x, lang, einheit):
    if x is None: return '<td class="leer">–</td>'
    if x == "spray": return f'<td>{"Blattspray" if lang == "de" else "foliar spray"}</td>'
    if isinstance(x, dict) and "spray" in x: return f'<td>{"Blattspray" if lang == "de" else "foliar spray"} {zahl(x["spray"], lang)}</td>'
    if isinstance(x, list):
        return f'<td data-v="{x[0]},{x[1]}">{zahl(x[0], lang)}–{zahl(x[1], lang)}</td>'
    return f'<td data-v="{x}">{zahl(x, lang)}</td>'

def wochen_tage(v):
    # Tag-Spannen je Zeile (0 = Starttag). "Tag a–b" aus dem Text, sonst 7 Tage. None, wenn das Schema keine Wochen hat.
    import re as _re
    labels = [L(w, "de") for w in v["wochen"]]
    wochig = sum(1 for l in labels if "Woche" in l or _re.search(r"Tag \d+", l))
    if wochig < 0.7 * len(labels): return None
    out, tag = [], 0
    for l in labels:
        m = _re.search(r"Tag (\d+)[–-](\d+)", l)
        if m: von, bis = int(m.group(1)) - 1, int(m.group(2))
        else: von, bis = tag, tag + 7
        out.append((von, bis)); tag = bis
    return out

def zeilen_info(v, i, lang):
    teile = []
    for p in v["produkte"]:
        x = wert(p["ml"][i], "hart")
        if isinstance(x, list): t = f"{zahl(x[0], lang)}–{zahl(x[1], lang)}"
        elif isinstance(x, (int, float)) and x: t = zahl(x, lang)
        else: continue
        teile.append(f'{p["name"]} {t} {L(p["einheit"], lang)}/l')
    return ", ".join(teile) or ("nur Wasser" if lang == "de" else "plain water")

def tabelle(v, lang, wasser):
    produkte = [p for p in v["produkte"]]
    ec = v["ec"]
    if isinstance(ec, dict): ec = ec.get(wasser)
    kopf = "".join(f'<th>{E(p["name"])}{" <small>(optional)</small>" if p["optional"] else ""}<br><small>{E(L(p["einheit"], lang))}/l</small></th>' for p in produkte)
    zeilen = []
    for i, w in enumerate(v["wochen"]):
        zellen = "".join(zelle(wert(p["ml"][i], wasser), lang, p["einheit"]) for p in produkte)
        ec_z = f'<td>{E(ec[i]) if ec and ec[i] else "–"}</td>' if ec else ""
        tg = wochen_tage(v)
        attr = f' data-von="{tg[i][0]}" data-bis="{tg[i][1]}" data-info="{E(zeilen_info(v, i, lang))}"' if tg else ""
        zeilen.append(f'<tr class="typ-{w.get("typ","")}"{attr}><td class="woche">{E(L(w, lang))}</td>{zellen}{ec_z}</tr>')
    ec_k = "<th>EC<br><small>mS/cm</small></th>" if ec else ""
    return f'<div class="tabelle-wrapper"><table class="info-tabelle schema-tabelle" data-wasser="{wasser}"><tr><th>{"Woche / Phase" if lang == "de" else "Week / stage"}</th>{kopf}{ec_k}</tr>{"".join(zeilen)}</table></div>'

def beispiel_faq(key, v, lang):
    # Datenbasierte Beispiel-Frage: Hauptprodukt in der ersten Blütewoche
    i = next((i for i, w in enumerate(v["wochen"]) if w.get("typ") == "bluete"), None)
    faq = []
    if i is not None:
        for p in v["produkte"]:
            x = wert(p["ml"][i], "hart")
            if isinstance(x, (int, float)) or isinstance(x, list):
                m = (x[0] + x[1]) / 2 if isinstance(x, list) else x
                if not m: continue
                woche = L(v["wochen"][i], lang)
                if lang == "de":
                    faq.append((f'Wie viel {p["name"]} in der Blüte bei {L(v["titel"], "de")}?',
                                f'In „{woche}“ laut Schema {zahl(x[0],"de")+"–"+zahl(x[1],"de") if isinstance(x, list) else zahl(x,"de")} {L(p["einheit"],"de")} pro Liter, also etwa <strong>{zahl(round(m*10,1),"de")} {L(p["einheit"],"de")} für eine 10-Liter-Kanne</strong>.'))
                else:
                    faq.append((f'How much {p["name"]} in flower with {L(v["titel"], "en")}?',
                                f'In “{woche}” the chart gives {zahl(x[0],"en")+"–"+zahl(x[1],"en") if isinstance(x, list) else zahl(x,"en")} {L(p["einheit"],"en")} per liter, so about <strong>{zahl(round(m*10,1),"en")} {L(p["einheit"],"en")} for a 10-liter can</strong> (about {zahl(round(m*3.785,1),"en")} per gallon).'))
                break
    if v["ph"]:
        faq.append(("Welcher pH-Wert?" if lang == "de" else "What pH?",
                    (f'Laut Schema <strong>pH {E(v["ph"])}</strong>. Den pH erst messen, wenn alle Dünger im Wasser sind.' if lang == "de"
                     else f'The chart gives <strong>pH {E(v["ph"].replace(",", "."))}</strong>. Measure pH only after all nutrients are mixed in.')))
    faq.append(("Gilt die Tabelle pro Liter?" if lang == "de" else "Are the values per liter?",
                ("Ja, alle Mengen sind pro Liter Wasser. Oben die Wassermenge eintragen, dann rechnet die Tabelle auf deine Kanne oder deinen Tank um." if lang == "de"
                 else "Yes, all amounts are per liter of water. Enter your water amount above and the table converts it for your can or reservoir.")))
    return faq

# Zusatz-Inhalte für einzelne Schemata (eigener Text, mehr FAQ, eigener Titel). Für Seiten, die bei Google anziehen.
ZUSATZ = {
    "biobizz-allmix": {
        "titel": {"de": "BioBizz All-Mix Düngeschema: alle Wochen in ml pro Liter",
                  "en": "BioBizz All-Mix Feeding Schedule & Chart (ml/L + gal)"},
        "h1": {"de": "BioBizz All-Mix Düngeschema", "en": "BioBizz All-Mix feeding schedule & chart"},
        "desc": {"de": "BioBizz All-Mix Düngeschema für vorgedüngte Erde: Bio-Grow, Bio-Bloom und Top-Max Woche für Woche in ml pro Liter, Tabelle für 10 Liter, pH 6,2 bis 6,5 und typische Fehler.",
                 "en": "BioBizz All-Mix feeding schedule for pre-fertilized soil: Bio-Grow, Bio-Bloom and Top-Max week by week in ml per liter and per gallon, pH 6.2 to 6.5, and common mistakes."},
        "text": {
            "de": """
    <section class="card">
      <h2>So düngst du in All-Mix</h2>
      <p>All-Mix ist die <strong>stärker vorgedüngte Erde</strong> von BioBizz. Darin stecken unter anderem Wurmhumus und Guano. Deshalb ist das Schema hier sanfter als bei Light-Mix: <strong>Bio-Grow bleibt die ganze Zeit bei 1 ml pro Liter</strong>, in Light-Mix steigt es auf 2 bis 4 ml. Alg-A-Mic ist im All-Mix-Schema gar nicht vorgesehen.</p>
      <ul>
        <li><strong>Woche 1:</strong> nur Root-Juice für die Wurzeln. Die Erde reicht als Nahrung.</li>
        <li><strong>Woche 2:</strong> Bio-Grow mit 1 ml pro Liter dazu.</li>
        <li><strong>Ab der Blüte:</strong> Bio-Bloom steigt langsam von 1 auf 4 ml, Top-Max kommt mit 1 ml dazu und geht am Ende auf 4 ml.</li>
        <li><strong>Letzte Woche:</strong> nur Wasser.</li>
      </ul>
      <p>Bei Autoflowern oder einer jungen, schwachen Pflanze lieber mit der Hälfte anfangen. Biologische Dünger wirken langsam: Was du zu viel gibst, bleibt länger in der Erde.</p>
    </section>
{tabelle}
    <section class="card">
      <h2>Typische Fehler mit All-Mix</h2>
      <ul>
        <li><strong>Zu früh düngen:</strong> In frischer All-Mix haben junge Pflanzen genug Nahrung. Dunkelgrüne Blätter mit krallenartig nach unten gebogenen Spitzen zeigen zu viel Stickstoff. Mehr dazu bei <a href="diagnose-stickstoff-ueberschuss.html">Stickstoff-Überschuss</a>.</li>
        <li><strong>Das Light-Mix-Schema nehmen:</strong> Dann bekommt die Pflanze doppelt so viel Bio-Grow. Braune, trockene Spitzen zeigen <a href="diagnose-ueberduengung.html">Überdüngung</a>.</li>
        <li><strong>Zu nass halten:</strong> Biologische Erde braucht Luft. Erst gießen, wenn der Topf deutlich leichter ist. Der <a href="giess-rechner.html">Gieß-Rechner</a> hilft bei der Menge.</li>
        <li><strong>pH vergessen:</strong> Auch bei Bio-Dünger den pH zum Schluss auf 6,2 bis 6,5 bringen. Mehr im <a href="ratgeber-ph-wert.html">Ratgeber pH-Wert</a>.</li>
        <li><strong>In Autopot oder Hydro nutzen:</strong> Bio-Dünger verstopfen Schläuche und Ventile. Dort nur mineralisch düngen.</li>
      </ul>
    </section>""",
            "en": """
    <section class="card">
      <h2>How to feed in All-Mix</h2>
      <p>All-Mix is BioBizz's <strong>heavier pre-fertilized soil</strong>. It contains worm castings and guano, among other things. That's why its chart is gentler than the Light-Mix one: <strong>Bio-Grow stays at 1 ml per liter the whole time</strong>, while in Light-Mix it climbs to 2 to 4 ml. Alg-A-Mic isn't part of the All-Mix chart at all.</p>
      <ul>
        <li><strong>Week 1:</strong> only Root-Juice for the roots. The soil does the feeding.</li>
        <li><strong>Week 2:</strong> add Bio-Grow at 1 ml per liter (about 3.8 ml per gallon).</li>
        <li><strong>From flower on:</strong> Bio-Bloom rises slowly from 1 to 4 ml per liter, Top-Max starts at 1 ml and goes up to 4 ml at the end.</li>
        <li><strong>Last week:</strong> plain water only.</li>
      </ul>
      <p>With autoflowers or a young, weak plant, start at half strength. Organic nutrients work slowly: whatever you overfeed stays in the soil longer.</p>
    </section>
{tabelle}
    <section class="card">
      <h2>Common All-Mix mistakes</h2>
      <ul>
        <li><strong>Feeding too early:</strong> fresh All-Mix has enough food for young plants. Dark green leaves with tips clawing down mean too much nitrogen. See <a href="diagnosis-nitrogen-toxicity.html">nitrogen toxicity</a>.</li>
        <li><strong>Using the Light-Mix chart:</strong> your plant then gets twice the Bio-Grow. Brown, crispy tips are a sign of <a href="diagnosis-nutrient-burn.html">nutrient burn</a>.</li>
        <li><strong>Keeping it too wet:</strong> organic soil needs air. Water only when the pot feels clearly lighter. The <a href="watering-calculator.html">watering calculator</a> helps with the amount.</li>
        <li><strong>Skipping pH:</strong> even with organic nutrients, bring the pH to 6.2 to 6.5 at the end. More in the <a href="guide-ph.html">pH guide</a>.</li>
        <li><strong>Using it in Autopot or hydro:</strong> organic nutrients clog lines and valves. Use mineral nutrients there.</li>
      </ul>
    </section>""",
        },
        "faq": {
            "de": [
                ("Ab wann düngen in BioBizz All-Mix?", "In der ersten Woche nur Root-Juice, ab Woche 2 Bio-Grow mit 1 ml pro Liter. Laut BioBizz erst düngen, wenn die Pflanze 10 bis 15 cm groß ist oder 2 bis 4 Blattpaare hat. Bei Autoflowern ruhig eine Woche länger warten."),
                ("Was ist der Unterschied zwischen All-Mix und Light-Mix?", "All-Mix ist stärker vorgedüngt. Deshalb bleibt Bio-Grow bei 1 ml pro Liter, in Light-Mix steigt es bis auf 4 ml. Bio-Bloom und Top-Max sind in beiden Schemata gleich. Hier geht es zum <a href=\"duengeschema-biobizz-lightmix.html\">Light-Mix Düngeschema</a>."),
                ("Brauche ich Fish-Mix, wenn ich Bio-Grow nehme?", "Nein. Fish-Mix kann laut BioBizz Bio-Grow in der Wachstumsphase ersetzen. Spätestens zur Blüte zu Bio-Grow wechseln. Beides zusammen ist nicht nötig."),
                ("Wie oft düngen in All-Mix?", "Das Schema gilt pro Gießen. In der Erde reicht es oft, jedes zweite Mal mit Dünger zu gießen und dazwischen nur Wasser zu geben. Das ist sicherer als zu viel."),
            ],
            "en": [
                ("When do I start feeding in BioBizz All-Mix?", "Week 1 is Root-Juice only, Bio-Grow at 1 ml per liter (about 3.8 ml per gallon) starts in week 2. BioBizz recommends feeding once the plant is 10 to 15 cm (4 to 6 in) tall or has 2 to 4 sets of leaves. With autoflowers, waiting one more week is fine."),
                ("All-Mix vs Light-Mix: what's the difference?", "All-Mix is more heavily pre-fertilized. That's why Bio-Grow stays at 1 ml per liter, while in Light-Mix it goes up to 4 ml. Bio-Bloom and Top-Max are the same in both charts. See the <a href=\"feeding-chart-biobizz-lightmix.html\">Light-Mix feeding chart</a>."),
                ("Do I need Fish-Mix if I use Bio-Grow?", "No. According to BioBizz, Fish-Mix can replace Bio-Grow during veg. Switch to Bio-Grow by flower at the latest. You don't need both."),
                ("How often should I feed in All-Mix?", "The chart is per watering. In soil it's often enough to feed every second watering and give plain water in between. That's safer than overfeeding."),
                ("How much is 1 ml per liter in teaspoons per gallon?", "1 ml per liter is about 3.8 ml per gallon, which is roughly 3/4 of a teaspoon per gallon. 4 ml per liter is about 15 ml per gallon, or 1 tablespoon per gallon."),
            ],
        },
    },
    "canna-aqua": {
        "titel": {"de": "CANNA Aqua Düngeschema: Vega und Flores in ml pro Liter",
                  "en": "CANNA Aqua Feeding Chart: Vega & Flores (ml/L + gal)"},
        "h1": {"de": "CANNA Aqua Düngeschema (Vega und Flores)", "en": "CANNA Aqua feeding chart (Vega & Flores)"},
        "desc": {"de": "CANNA Aqua Düngeschema für DWC und Umlauf-Systeme: Aqua Vega und Aqua Flores A+B Woche für Woche in ml pro Liter, EC und pH, Tabelle für 10 Liter, Tank-Tipps und typische Fehler.",
                 "en": "CANNA Aqua feeding chart for DWC and recirculating systems: Aqua Vega and Aqua Flores A+B week by week in ml per liter and per gallon, with EC, pH, reservoir tips and common mistakes."},
        "text": {
            "de": """
    <section class="card">
      <h2>So düngst du mit CANNA Aqua</h2>
      <p>CANNA Aqua ist für <strong>Systeme mit Umlauf</strong>: DWC, NFT oder Ebbe-Flut, bei denen die Nährlösung im Tank bleibt und immer wieder an die Wurzeln kommt. Aqua hält den pH dort stabiler als CANNA Hydro. Läuft deine Lösung ab und wird weggegossen, nimm das <a href="duengeschema-canna-hydro.html">Hydro Schema</a>.</p>
      <ul>
        <li><strong>Bewurzelung und Wachstum:</strong> Aqua Vega A und B, immer gleich viel von beiden. Dazu Rhizotonic für die Wurzeln, am Anfang 4 ml, danach weniger.</li>
        <li><strong>Ab 12 Stunden Licht:</strong> erst noch zwei Wochen Aqua Vega (Wachstum II), dann Wechsel auf Aqua Flores A und B.</li>
        <li><strong>Mitte der Blüte:</strong> eine Woche PK 13/14, etwa 3 bis 4 Wochen vor der Ernte.</li>
        <li><strong>Letzte Woche:</strong> nur noch Cannazym und Cannaboost, ohne Hauptdünger.</li>
      </ul>
      <p>Die EC-Werte im Schema sind Gesamtwerte, gerechnet mit Wasser von EC 0,2. Hat dein Leitungswasser mehr, mischst du bis zum Ziel-EC und nicht stur nach ml.</p>
    </section>
{tabelle}
    <section class="card">
      <h2>Tank-Tipps für DWC und Umlauf</h2>
      <ul>
        <li><strong>Lösung regelmäßig wechseln:</strong> etwa alle 7 Tage den Tank leeren und frisch ansetzen. Dazwischen nur auffüllen.</li>
        <li><strong>EC beobachten:</strong> Steigt der EC, trinkt die Pflanze mehr Wasser als Nahrung, dann mit Wasser auffüllen. Fällt der EC, frisst sie mehr, dann mit Nährlösung auffüllen.</li>
        <li><strong>pH jeden Tag messen:</strong> Er wandert im Umlauf. Bereich 5,2 bis 6,2, gut ist ein Pendeln um 5,8.</li>
        <li><strong>Wassertemperatur 18 bis 22 °C:</strong> Wärmer heißt weniger Sauerstoff und mehr Risiko für faule Wurzeln.</li>
        <li><strong>Mischen:</strong> erst A, umrühren, dann B, dann die Zusätze, ganz zum Schluss pH einstellen. Der <a href="dwc-rechner.html">DWC-Rechner</a> rechnet die Mengen für deinen Tank aus.</li>
      </ul>
    </section>""",
            "en": """
    <section class="card">
      <h2>How to feed with CANNA Aqua</h2>
      <p>CANNA Aqua is made for <strong>recirculating systems</strong>: DWC, NFT or ebb and flow, where the nutrient solution stays in the reservoir and keeps coming back to the roots. Aqua keeps the pH more stable there than CANNA Hydro. If your solution drains away, use the <a href="feeding-chart-canna-hydro.html">Hydro feed chart</a> instead.</p>
      <ul>
        <li><strong>Rooting and veg:</strong> Aqua Vega A and B, always equal parts of both. Add Rhizotonic for the roots, 4 ml per liter at the start, less after that.</li>
        <li><strong>From 12 hours of light:</strong> two more weeks of Aqua Vega (Veg II), then switch to Aqua Flores A and B.</li>
        <li><strong>Mid flower:</strong> one week of PK 13/14, about 3 to 4 weeks before harvest.</li>
        <li><strong>Last week:</strong> only Cannazym and Cannaboost, no base nutrients.</li>
      </ul>
      <p>The EC values in the chart are totals, based on water with EC 0.2. If your tap water is higher, mix to the target EC rather than strictly by ml.</p>
    </section>
{tabelle}
    <section class="card">
      <h2>Reservoir tips for DWC and recirculating</h2>
      <ul>
        <li><strong>Change the solution regularly:</strong> empty the reservoir and mix fresh about every 7 days. Only top up in between.</li>
        <li><strong>Watch the EC:</strong> if EC rises, the plant drinks more water than food, so top up with plain water. If EC drops, it eats more, so top up with nutrient solution.</li>
        <li><strong>Check pH daily:</strong> it drifts in a recirculating system. Range 5.2 to 6.2, ideally swinging around 5.8.</li>
        <li><strong>Water temperature 18 to 22 °C (64 to 72 °F):</strong> warmer water holds less oxygen and raises the risk of root rot.</li>
        <li><strong>Mixing:</strong> A first, stir, then B, then additives, adjust pH at the very end. The <a href="dwc-calculator.html">DWC calculator</a> works out the amounts for your reservoir.</li>
      </ul>
    </section>""",
        },
        "faq": {
            "de": [
                ("CANNA Aqua oder CANNA Hydro?", "Aqua für Systeme mit Umlauf (DWC, NFT, Ebbe-Flut), Hydro für Systeme mit Ablauf, bei denen die Lösung weggegossen wird. Beide nicht mischen."),
                ("Wie viel CANNA Aqua Vega und Flores pro Liter?", "Aqua Vega A und B je 2,1 bis 3,6 ml pro Liter, Aqua Flores A und B je 2,6 bis 3,8 ml pro Liter. Von A und B immer gleich viel. Genauer ist es, nach dem EC im Schema zu mischen."),
                ("Wie oft muss ich die Nährlösung wechseln?", "Etwa einmal pro Woche komplett. Dazwischen auffüllen: mit Wasser, wenn der EC steigt, mit Nährlösung, wenn er fällt."),
                ("Kann ich CANNA Aqua in Erde oder Coco nutzen?", "Nein, dafür gibt es <a href=\"duengeschema-canna-terra.html\">CANNA Terra</a> und <a href=\"duengeschema-canna-coco.html\">CANNA Coco</a>. Alle CANNA-Linien im Vergleich findest du in der <a href=\"duengeschema-canna.html\">CANNA-Übersicht</a>."),
            ],
            "en": [
                ("CANNA Aqua or CANNA Hydro?", "Aqua for recirculating systems (DWC, NFT, ebb and flow), Hydro for run-to-waste where the solution drains away. Don't mix the two."),
                ("How much CANNA Aqua Vega and Flores per gallon?", "Aqua Vega A and B 2.1 to 3.6 ml per liter each, which is about 8 to 14 ml per gallon. Aqua Flores A and B 2.6 to 3.8 ml per liter each, about 10 to 14 ml per gallon. Always equal parts A and B. Mixing to the EC in the chart is more precise."),
                ("How often should I change the reservoir?", "About once a week completely. Top up in between: with plain water if EC rises, with nutrient solution if it drops."),
                ("Can I use CANNA Aqua in soil or coco?", "No, use <a href=\"feeding-chart-canna-terra.html\">CANNA Terra</a> for soil and <a href=\"feeding-chart-canna-coco.html\">CANNA Coco</a> for coco. Every CANNA line is compared in the <a href=\"feeding-chart-canna.html\">CANNA overview</a>."),
                ("What EC for CANNA Aqua?", "The chart goes from EC 1.4 to 1.8 when rooting up to 2.2 to 2.7 in mid flower, then back down to about 1.6 to 2.0. Those values include base water at EC 0.2."),
            ],
        },
    },
    "canna-coco": {
        "titel": {"de": "CANNA Coco A+B Düngeschema: alle Wochen in ml pro Liter",
                  "en": "CANNA Coco A & B Feed Chart (ml/L + gal)"},
        "h1": {"de": "CANNA Coco A+B Düngeschema", "en": "CANNA Coco A & B feed chart"},
        "desc": {"de": "CANNA Coco A+B Düngeschema: Coco A und B, Rhizotonic, Cannazym und PK 13/14 Woche für Woche in ml pro Liter, mit EC, pH 5,5 bis 6,2, Tabelle für 10 Liter und Coco-Tipps.",
                 "en": "CANNA Coco A & B feed chart: Coco A and B, Rhizotonic, Cannazym and PK 13/14 week by week in ml per liter and per gallon, with EC, pH 5.5 to 6.2 and coco tips."},
        "text": {
            "de": """
    <section class="card">
      <h2>So düngst du mit CANNA Coco</h2>
      <p>CANNA Coco A und B laufen <strong>den ganzen Grow lang</strong>, von der Bewurzelung bis zur Reife. Es gibt kein Wechsel auf einen Blütedünger. Von A und B nimmst du immer gleich viel, und zwar jeden für sich ins Wasser.</p>
      <ul>
        <li><strong>Bewurzelung:</strong> Coco A+B schwach, dazu 4 ml Rhizotonic.</li>
        <li><strong>Wachstum und Blüte:</strong> A+B steigen leicht, Cannazym hält das Coco sauber, Cannaboost ist optional.</li>
        <li><strong>Mitte der Blüte:</strong> eine Woche PK 13/14, etwa 3 bis 4 Wochen vor der Ernte.</li>
      </ul>
      <p>Die EC-Werte im Schema sind Gesamtwerte mit Wasser von EC 0,4. Coco ist in der Regel schon mit Calcium und Magnesium gepuffert. Bei weichem oder Osmosewasser hilft der Calmag Agent.</p>
    </section>
{tabelle}
    <section class="card">
      <h2>Coco-Tipps</h2>
      <ul>
        <li><strong>Öfter gießen, nie austrocknen lassen:</strong> Coco hält weniger Wasser als Erde. Lieber täglich kleinere Mengen.</li>
        <li><strong>Jedes Mal mit Dünger gießen:</strong> In Coco gibt es keine Nahrung im Substrat, auch nicht „jedes zweite Mal Wasser“ wie in Erde.</li>
        <li><strong>Etwas Ablauf:</strong> 10 bis 20 % Ablauf verhindern, dass sich Salze ansammeln.</li>
        <li><strong>pH 5,5 bis 6,2</strong>, ganz zum Schluss einstellen. Mehr im <a href="ratgeber-ph-wert.html">Ratgeber pH-Wert</a>.</li>
      </ul>
    </section>""",
            "en": """
    <section class="card">
      <h2>How to feed with CANNA Coco</h2>
      <p>CANNA Coco A and B run <strong>through the whole grow</strong>, from rooting to ripening. There's no switch to a bloom nutrient. Always use equal parts A and B, each added to the water on its own.</p>
      <ul>
        <li><strong>Rooting:</strong> Coco A+B at a low dose plus 4 ml Rhizotonic per liter.</li>
        <li><strong>Veg and flower:</strong> A+B rise slightly, Cannazym keeps the coco clean, Cannaboost is optional.</li>
        <li><strong>Mid flower:</strong> one week of PK 13/14, about 3 to 4 weeks before harvest.</li>
      </ul>
      <p>The EC values in the chart are totals with base water at EC 0.4. Coco is usually pre-buffered with calcium and magnesium. With soft or RO water, Calmag Agent helps.</p>
    </section>
{tabelle}
    <section class="card">
      <h2>Coco tips</h2>
      <ul>
        <li><strong>Water more often, never let it dry out:</strong> coco holds less water than soil. Smaller amounts daily are better.</li>
        <li><strong>Feed every watering:</strong> coco has no food in it, so no “plain water every other time” like in soil.</li>
        <li><strong>Some runoff:</strong> 10 to 20 % runoff keeps salts from building up.</li>
        <li><strong>pH 5.5 to 6.2</strong>, adjusted at the very end. More in the <a href="guide-ph.html">pH guide</a>.</li>
      </ul>
    </section>""",
        },
        "faq": {
            "de": [("Brauche ich bei CANNA Coco einen Blütedünger?", "Nein. Coco A+B ist für den ganzen Grow gemacht. In der Blüte kommen nur Zusätze wie PK 13/14 oder Cannaboost dazu."),
                   ("Wie oft düngen in Coco?", "Bei jedem Gießen. Coco hat selbst keine Nährstoffe, deshalb immer mit Dünger gießen und auf etwas Ablauf achten."),
                   ("Kann ich CANNA Coco in Erde nutzen?", "Besser nicht, für Erde ist <a href=\"duengeschema-canna-terra.html\">CANNA Terra</a> gemacht. Alle CANNA-Linien im Vergleich in der <a href=\"duengeschema-canna.html\">CANNA-Übersicht</a>.")],
            "en": [("Do I need a bloom nutrient with CANNA Coco?", "No. Coco A+B is made for the whole grow. In flower you only add boosters like PK 13/14 or Cannaboost."),
                   ("How often should I feed in coco?", "Every watering. Coco has no nutrients of its own, so always feed and aim for some runoff."),
                   ("Can I use CANNA Coco in soil?", "Better not, <a href=\"feeding-chart-canna-terra.html\">CANNA Terra</a> is made for soil. Every CANNA line is compared in the <a href=\"feeding-chart-canna.html\">CANNA overview</a>."),
                   ("How much CANNA Coco A and B per gallon?", "2.6 to 3.7 ml per liter each, which is about 10 to 14 ml per gallon of A and the same of B.")],
        },
    },
}

def zusatz_tabelle(key, v, lang):
    # Fertige Mengen der Hauptdünger: EN pro Gallone, DE für eine 10-Liter-Kanne
    en = lang == "en"; fak = 3.785 if en else 10
    haupt = [p for p in v["produkte"] if not p["optional"]]
    zeilen = ""
    for i, w in enumerate(v["wochen"]):
        werte = []
        for p in haupt:
            x = wert(p["ml"][i], "hart")
            if isinstance(x, list): x = (x[0] + x[1]) / 2
            werte.append(zahl(round(x * fak, 1), lang) if isinstance(x, (int, float)) and x else "–")
        zeilen += f"<tr><th scope=\"row\">{E(L(w, lang))}</th>" + "".join(f"<td>{z}</td>" for z in werte) + "</tr>"
    kopf = "".join(f"<th scope=\"col\">{E(p['name'])}</th>" for p in haupt)
    h2 = "Amounts per gallon (US)" if en else "Fertig gerechnet für eine 10-Liter-Kanne"
    info = ("ml per 1 US gallon (3.79 liters) of water, main nutrients only. 5 ml is about 1 teaspoon." if en
            else "ml für 10 Liter Wasser, nur die Hauptdünger. Die Zusätze stehen oben in der großen Tabelle.")
    return f'''    <section class="card">
      <h2>{h2}</h2>
      <p class="ideal" style="text-align:left;margin-top:0">{info}</p>
      <div class="tabelle-wrapper"><table class="schema-tabelle schema-fest"><thead><tr><th scope="col">{"Week" if en else "Woche"}</th>{kopf}</tr></thead><tbody>{zeilen}</tbody></table></div>
    </section>'''

def seite(key, v, lang):
    en = lang == "en"; p = "../" if en else ""
    titel = L(v["titel"], lang); marke = L(v["marke"], lang); medium = L(v["medium"], lang)
    datei = f"en/feeding-chart-{key}.html" if en else f"duengeschema-{key}.html"
    gegen = f"duengeschema-{key}.html" if en else f"en/feeding-chart-{key}.html"
    url = f"https://grow-rechner.com/{datei}"
    # EN: Google-Suchen lauten meist „feed chart“ oder „feeding schedule“, viele Besucher aus den USA rechnen in Gallonen
    t_seite = (f"{titel} Düngeschema in ml pro Liter" if not en else f"{titel} Feed Chart & Schedule (ml/L + gal)")
    if len(t_seite) > 65:
        t_seite = f"{titel} Düngeschema" if not en else f"{titel} Feed Chart & Schedule"
    if len(t_seite) > 65 and en:
        t_seite = f"{titel} Feed Chart"
    desc = (f"Komplettes {titel} Düngeschema als Tabelle: alle Wochen mit ml pro Liter{', EC' if v['ec'] else ''}{' und pH' if v['ph'] else ''}. Mit Umrechner für deine Gießkanne oder deinen Tank."
            if not en else f"{titel} feed chart and feeding schedule: every week in ml per liter and per gallon{', EC' if v['ec'] else ''}{' and pH' if v['ph'] else ''}, with a converter for your watering can or reservoir.")
    zu = ZUSATZ.get(key, {})
    if zu:
        t_seite = L(zu["titel"], lang); desc = L(zu["desc"], lang)
    zusatz_html = L(zu["text"], lang).replace("{tabelle}", zusatz_tabelle(key, v, lang)) if zu else ""
    wasserwahl = ""
    if v["wasser"]:
        wasserwahl = (f'<div><label for="wasser">{"Wasser" if not en else "Water"}</label><select id="wasser"><option value="hart">{"Leitungswasser (hart)" if not en else "Tap water (hard)"}</option><option value="weich">{"Weich / Osmose" if not en else "Soft / RO"}</option></select></div>')
    tab_hart = tabelle(v, lang, "hart")
    tab_weich = tabelle(v, lang, "weich").replace('class="tabelle-wrapper"', 'class="tabelle-wrapper" hidden') if v["wasser"] else ""
    hinweise = "".join(f"<li>{E(L(h, lang))}</li>" for h in v["hinweise"])
    quelle = L(v["quelle"], lang) if v["quelle"] else ""
    gleiche = [(k, x) for k, x in DATEN.items() if k != key and L(x["marke"], lang) == marke and not x["ohneDuenger"]]
    # Links auf die Wochen-Seiten (werkzeuge/schema_wochen.py), nur Wochen mit Dünger
    mit = [i for i in range(len(v["wochen"])) if any(pp["ml"][i] is not None for pp in v["produkte"])]
    wochen_html = "".join(f'<a class="chip-link" href="{("feeding-chart-%s-week-%d" if en else "duengeschema-%s-woche-%d") % (key, n + 1)}.html">{E(L(v["wochen"][i], lang))}</a>' for n, i in enumerate(mit))
    gleiche_html = "".join(f'<li><a href="{("feeding-chart-" if en else "duengeschema-") + k}.html">{E(L(x["titel"], lang))}</a> <small>({E(L(x["medium"], lang))})</small></li>' for k, x in gleiche)
    rechner = f'{p if not en else ""}{"duenger-rechner.html" if not en else "nutrient-calculator.html"}?vorlage={key}'
    faq = beispiel_faq(key, v, lang) + (zu["faq"][lang] if zu else [])
    faq_html = "".join(f"\n      <details><summary>{E(q)}</summary><p>{a}</p></details>" for q, a in faq)
    strip = lambda t: html.unescape(__import__("re").sub("<[^>]+>", "", t))
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in faq]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Grow-Rechner" if not en else "Grow Calculator", "item": "https://grow-rechner.com/" + ("en/" if en else "")},
            {"@type": "ListItem", "position": 2, "name": "Düngeschemata" if not en else "Feeding charts", "item": "https://grow-rechner.com/" + ("en/feeding-charts.html" if en else "duengeschemata.html")},
            {"@type": "ListItem", "position": 3, "name": titel, "item": url}]}]}
    shop = "" if en else f'\n    <section class="card"><div class="anzeige-kopf"><h2>{E(marke)}-Dünger kaufen</h2><span class="anzeige-label">Anzeige</span></div><p><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="https://www.grow-shop24.de/?ref=growrechner#fcee/mobile/m=and&q={E(marke).replace(" ", "+")}" target="_blank" rel="sponsored nofollow noopener">Alle {E(marke)}-Dünger bei grow-shop24 *</a></p><p class="werbehinweis">* Affiliate-Link: Wenn du über diesen Link kaufst, erhalten wir eine kleine Provision. Für dich ändert sich am Preis nichts.</p></section>\n'
    T = (lambda de, en_: en_ if en else de)
    return datei, f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Düngeschema-Seite (erzeugt mit werkzeuge/schema_seiten.py aus duenger-vorlagen.js – dort ändern) -->
<html lang="{lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{E(t_seite)}</title>
  <meta name="description" content="{E(desc)}">
  <link rel="canonical" href="{url}">
  <link rel="alternate" hreflang="de" href="https://grow-rechner.com/duengeschema-{key}.html">
  <link rel="alternate" hreflang="en" href="https://grow-rechner.com/en/feeding-chart-{key}.html">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="{"en_US" if en else "de_DE"}">
  <meta property="og:site_name" content="{"Grow Calculator" if en else "Grow-Rechner"}">
  <meta property="og:title" content="{E(t_seite)}">
  <meta property="og:description" content="{E(desc)}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/{"en-nutrient-calculator" if en else "duenger-rechner"}.jpg?v=4">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="{p}style.css?v=35">
  <style>.schema-tabelle tr.jetzt td {{ background: rgba(155,225,93,.18); }} .schema-tabelle tr.jetzt td.woche {{ font-weight: 700; box-shadow: inset 4px 0 0 #9be15d; }}</style>
  <link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="{p}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="{p}apple-touch-icon.png">
  <link rel="manifest" href="{p}manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>

<body>
  <nav class="kopfleiste" aria-label="{T("Hauptmenü", "Main")}">
    <a class="marke" href="./">{LOGO}<span>{T("Grow-Rechner", "Grow Calculator")}</span></a>
    <div class="nav-links sprache"><a href="{T("mein-grow.html", "my-grow.html")}">{T("Mein Grow", "My Grow")}</a><a class="sprache-link" href="{p + gegen if en else gegen}" hreflang="{T("en", "de")}" lang="{T("en", "de")}">{T("English", "Deutsch")}</a></div>
  </nav>
  <header>
    <p class="ideal" style="margin:0 0 .3rem"><a href="{T("duengeschemata.html", "feeding-charts.html")}">{T("Düngeschemata", "Feeding charts")}</a> › {E(marke)}</p>
    <h1>{E(L(zu["h1"], lang)) if zu else E(titel) + ": " + T("Düngeschema", "feed chart & feeding schedule")}</h1>
    <p>{T(f"Alle Wochen auf einen Blick, in ml pro Liter{', mit EC' if v['ec'] else ''}. Für {E(medium)}. Trag deine Wassermenge ein, dann rechnet die Tabelle auf deine Kanne oder deinen Tank um.",
          f"Every week at a glance, in ml per liter{', with EC' if v['ec'] else ''}. For {E(medium)}. Enter your water amount in liters (1 gallon = 3.79 liters) and the table converts it for your can or reservoir. Each week also has its own page with amounts per gallon.")}</p>
  </header>

  <main>
    <section class="card">
      <div class="eingaben schema-steuerung">
        <div><label for="liter">{T("Wassermenge", "Water")} <small>({T("Liter", "liters")})</small></label><input id="liter" type="number" value="1" min="0.5" max="2000" step="0.5"></div>
        {wasserwahl}
        {f'<div><label for="startdatum">{T("Start (Keimen / Steckling)", "Start date (germination / clone)")}</label><input id="startdatum" type="date"></div>' if wochen_tage(v) else ""}
      </div>
      {f'<p class="ideal" id="jetztInfo" style="margin:.5rem 0 0;text-align:left" hidden></p><p style="margin:.4rem 0 0"><button type="button" class="zuruecksetzen" id="icsKnopf" hidden>{T("📅 Düngetermine in den Kalender", "📅 Add feeding dates to calendar")}</button></p>' if wochen_tage(v) else ""}
      <p class="ideal" id="einheitInfo" style="margin:.6rem 0 0">{T("Mengen pro 1 Liter Wasser.", "Amounts per 1 liter of water.")}</p>
      {tab_hart}{tab_weich}
      {f'<p class="ideal"><strong>{T("Ziel-pH", "Target pH")}: {E(v["ph"] if not en else v["ph"].replace(",", "."))}</strong></p>' if v["ph"] else ""}
      <p style="margin-bottom:0"><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="{rechner}">{T("Mit deiner Woche im Dünger-Rechner öffnen →", "Open in the nutrient calculator →")}</a>
      <button type="button" class="zuruecksetzen" onclick="window.print()">{T("🖨 Drucken / als PDF", "🖨 Print / save as PDF")}</button></p>
    </section>
{zusatz_html}
    <section class="card">
      <h2>{T("Gut zu wissen", "Good to know")}</h2>
      <ul>{hinweise}<li>{T("Jeden Dünger einzeln ins Wasser geben und umrühren, A und B nie unverdünnt zusammenkippen. pH erst ganz zum Schluss einstellen.", "Add each nutrient separately and stir. Never mix A and B undiluted. Adjust pH last.")}</li></ul>
      {f'<p class="ideal">{T("Quelle", "Source")}: {E(quelle)}. {T("Alle Angaben ohne Gewähr.", "No guarantee.")}</p>' if quelle else ""}
    </section>
    <section class="card"><h2>{T("Woche für Woche", "Week by week")}</h2><p class="ideal" style="text-align:left;margin-top:0">{T("Jede Woche einzeln, mit Mengen für 5, 10 und 20 Liter und Tipps zur Phase.", "Each week on its own, in ml per liter and per gallon (1 and 5 gal), with tips for the stage.")}</p><div class="chip-links">{wochen_html}</div></section>
{shop}
    {f'<section class="card"><h2>{T(f"Weitere Schemata von {E(marke)}", f"More {E(marke)} charts")}</h2><ul>{gleiche_html}</ul>{(lambda mk: f'<p><a href="{("feeding-chart-" if en else "duengeschema-") + mk}.html">' + T(f"Alle {E(marke)}-Schemata im Vergleich →", f"All {E(marke)} charts compared →") + '</a></p>' if mk else "")(marke_von(v, lang))}<p style="margin-bottom:0"><a href="{T("duengeschemata.html", "feeding-charts.html")}">{T("Alle Düngeschemata →", "All feeding charts →")}</a></p></section>' if gleiche else f'<p><a href="{T("duengeschemata.html", "feeding-charts.html")}">{T("Alle Düngeschemata →", "All feeding charts →")}</a></p>'}

    <section class="card faq">
      <h2>{T("Häufige Fragen", "FAQ")}</h2>{faq_html}
    </section>
    <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=2)}
    </script>
  </main>

  <footer>
    {T('<a href="./">← Alle Rechner</a> · <a href="duengeschemata.html">Alle Düngeschemata</a><br><br>Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>Alle Angaben ohne Gewähr.<br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="ueber-mich.html">Über mich</a>',
       '<a href="./">← All calculators</a> · <a href="feeding-charts.html">All feeding charts</a><br><br>For adults only. Only grow where home cultivation is legal where you live. All information without guarantee.<br><br><a href="../impressum.html">Imprint</a> (German) · <a href="privacy.html">Privacy policy</a> · <a href="about.html">About</a>')}
  </footer>
  <script>
    (function () {{
      const EN = {str(en).lower()};
      const f = n => EN ? (Math.round(n * 100) / 100).toString() : (Math.round(n * 100) / 100).toLocaleString("de-DE");
      const liter = document.getElementById("liter"), wasser = document.getElementById("wasser");
      function rechnen() {{
        const l = parseFloat(String(liter.value).replace(",", ".")) || 1;
        document.querySelectorAll(".schema-tabelle td[data-v]").forEach(td => {{
          const [a, b] = td.dataset.v.split(",").map(Number);
          td.textContent = b !== undefined && !isNaN(b) ? f(a * l) + "–" + f(b * l) : f(a * l);
        }});
        document.getElementById("einheitInfo").textContent = l === 1 ? (EN ? "Amounts per 1 liter of water." : "Mengen pro 1 Liter Wasser.") : (EN ? `Amounts for ${{f(l)}} liters of water.` : `Mengen für ${{f(l)}} Liter Wasser.`);
        document.querySelectorAll(".schema-tabelle th small").forEach(s => {{ if (/[/]l$/.test(s.dataset.orig || s.textContent)) {{ s.dataset.orig = s.dataset.orig || s.textContent; s.textContent = l === 1 ? s.dataset.orig : s.dataset.orig.replace("/l", ""); }} }});
      }}
      liter.addEventListener("input", rechnen);
      if (wasser) wasser.addEventListener("change", () => document.querySelectorAll(".schema-tabelle").forEach(t => t.closest(".tabelle-wrapper").hidden = t.dataset.wasser !== wasser.value));
      // Startdatum: aktuelle Woche markieren und Termine als .ics
      const sd = document.getElementById("startdatum");
      if (sd) {{
        const KEY = "grow-rechner:schema-start:{key}";
        const zeilenAlle = () => [...document.querySelectorAll(".schema-tabelle tr[data-von]")];
        const tagNr = d => Math.floor((Date.now() - new Date(d + "T00:00:00")) / 864e5);
        function markieren() {{
          const d = sd.value, info = document.getElementById("jetztInfo"), ics = document.getElementById("icsKnopf");
          zeilenAlle().forEach(z => z.classList.remove("jetzt"));
          try {{ d ? localStorage.setItem(KEY, d) : localStorage.removeItem(KEY); }} catch (e) {{}}
          if (!d) {{ info.hidden = true; ics.hidden = true; return; }}
          const t = tagNr(d); let treffer = null;
          zeilenAlle().forEach(z => {{ if (t >= +z.dataset.von && t < +z.dataset.bis) {{ z.classList.add("jetzt"); treffer = treffer || z; }} }});
          const erste = document.querySelector(".schema-tabelle tr[data-von]");
          info.hidden = false; ics.hidden = false;
          info.textContent = t < 0 ? (EN ? `Starts in ${{-t}} days.` : `Start in ${{-t}} Tagen.`)
            : treffer ? (EN ? `Today is day ${{t + 1}}: ${{treffer.querySelector(".woche").textContent}} (highlighted).` : `Heute ist Tag ${{t + 1}}: ${{treffer.querySelector(".woche").textContent}} (markiert).`)
            : (EN ? `Day ${{t + 1}}: the chart is finished.` : `Tag ${{t + 1}}: das Schema ist durch.`);
        }}
        function ics() {{
          const d = sd.value; if (!d) return;
          const f = x => x.toISOString().slice(0, 10).replace(/-/g, "");
          const plus = n => {{ const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return x; }};
          const BS = String.fromCharCode(92), NL = String.fromCharCode(10), CRLF = String.fromCharCode(13, 10);
          const esc = s => String(s).split(BS).join(BS + BS).replace(/[;,]/g, m => BS + m).split(NL).join(BS + "n");
          const titel = document.querySelector("h1").textContent.trim();
          const gesehen = new Set(); const ev = [];
          zeilenAlle().forEach((z, i) => {{ if (z.closest(".tabelle-wrapper").hidden || gesehen.has(z.dataset.von)) return; gesehen.add(z.dataset.von);
            ev.push(["BEGIN:VEVENT", "UID:" + d + "-" + i + "-{key}@grow-rechner.com", "DTSTAMP:" + f(new Date()) + "T000000Z", "DTSTART;VALUE=DATE:" + f(plus(+z.dataset.von)), "DTEND;VALUE=DATE:" + f(plus(+z.dataset.von + 1)),
              "SUMMARY:" + esc("🌱 " + z.querySelector(".woche").textContent), "DESCRIPTION:" + esc(z.dataset.info + NL + titel + NL + location.href.split("?")[0]), "END:VEVENT"].join(CRLF)); }});
          const txt = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//grow-rechner.com//Duengeplan//DE", ...ev, "END:VCALENDAR"].join(CRLF);
          const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], {{ type: "text/calendar" }})); a.download = "duengeplan-{key}.ics"; a.click();
        }}
        try {{ const alt = localStorage.getItem(KEY); if (alt) sd.value = alt; }} catch (e) {{}}
        sd.addEventListener("change", markieren); document.getElementById("icsKnopf").addEventListener("click", ics);
        if (wasser) wasser.addEventListener("change", markieren);
        markieren();
      }}
      const q = new URLSearchParams(location.search).get("liter");
      if (q) {{ liter.value = q; rechnen(); }}
    }})();
  </script>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  <script src="{p}menue.js?v=52"></script>
  <script src="{p}ui.js"></script>
</body>
</html>
'''

# ---- Marken-Übersichten (BioBizz, CANNA): Texte in werkzeuge/marken_inhalt.py ----
import sys as _sys
_sys.path.insert(0, str(ROOT / "werkzeuge"))
from marken_inhalt import MARKEN

def spanne(ml):
    # kleinster bis größter Wert über alle Wochen (hartes Wasser), als Text
    vals = []
    for x in ml:
        x = wert(x, "hart")
        if isinstance(x, list): vals += [x[0], x[1]]
        elif isinstance(x, (int, float)) and x: vals.append(x)
    vals = [v for v in vals if v]
    if not vals: return None
    return (min(vals), max(vals))

def marke_seite(mk, m, lang):
    en = lang == "en"; p = "../" if en else ""
    T = (lambda de, en_: en_ if en else de)
    pre = "feeding-chart-" if en else "duengeschema-"
    datei = f"en/feeding-chart-{mk}.html" if en else f"duengeschema-{mk}.html"
    url = f"https://grow-rechner.com/{datei}"
    keys = [k for k in m["wahl"] if k in DATEN]
    titel = L(m["titel"], lang); desc = L(m["desc"], lang)
    zt = lambda a, b: zahl(a, lang) if a == b else f"{zahl(a, lang)}–{zahl(b, lang)}"
    # Karten: welches Schema
    karten = "".join(f'''
        <li><a href="{pre}{k}.html"><strong>{E(L(DATEN[k]["titel"], lang))}</strong></a><br><span>{L(m["wahl"][k], lang)}</span>{f' <small>pH {E(DATEN[k]["ph"] if not en else DATEN[k]["ph"].replace(",", "."))}</small>' if DATEN[k]["ph"] else ""}</li>''' for k in keys)
    # Vergleichstabelle: Produkt × Schema, Spanne ml/l
    namen = []
    for k in keys:
        for pr in DATEN[k]["produkte"]:
            if pr["name"] not in namen: namen.append(pr["name"])
    kurz = lambda k: E(L(DATEN[k]["titel"], lang).replace("BioBizz – ", "").replace("CANNA ", "").split(" (")[0])
    kopf = "".join(f'<th scope="col">{kurz(k)}</th>' for k in keys)
    zeilen = ""
    for n in namen:
        zellen = ""
        for k in keys:
            pr = next((x for x in DATEN[k]["produkte"] if x["name"] == n), None)
            s = spanne(pr["ml"]) if pr else None
            zellen += f"<td>{zt(*s) if s else '–'}</td>"
        zeilen += f'<tr><th scope="row">{E(n)}</th>{zellen}</tr>'
    zeilen += '<tr><th scope="row">pH</th>' + "".join(f'<td>{E((DATEN[k]["ph"] or "–") if not en else (DATEN[k]["ph"] or "–").replace(",", "."))}</td>' for k in keys) + "</tr>"
    produkte = "".join(f"<li><strong>{E(n)}:</strong> {E(t)}</li>" for n, t in m["produkte"][lang])
    tipps = "".join(f"<li>{E(t)}</li>" for t in m["tipps"][lang])
    faq = m["faq"][lang]
    faq_html = "".join(f"\n      <details><summary>{E(q)}</summary><p>{a}</p></details>" for q, a in faq)
    strip = lambda t: html.unescape(__import__("re").sub("<[^>]+>", "", t))
    wochen = "".join(f'<a class="chip-link" href="{pre}{k}.html">{kurz(k)}</a>' for k in keys)
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in faq]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": T("Grow-Rechner", "Grow Calculator"), "item": "https://grow-rechner.com/" + ("en/" if en else "")},
            {"@type": "ListItem", "position": 2, "name": T("Düngeschemata", "Feeding charts"), "item": "https://grow-rechner.com/" + ("en/feeding-charts.html" if en else "duengeschemata.html")},
            {"@type": "ListItem", "position": 3, "name": m["marke"], "item": url}]}]}
    shop = "" if en else f'\n    <section class="card"><div class="anzeige-kopf"><h2>{E(m["marke"])}-Dünger kaufen</h2><span class="anzeige-label">Anzeige</span></div><p><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="https://www.grow-shop24.de/?ref=growrechner#fcee/mobile/m=and&q={E(m["marke"])}" target="_blank" rel="sponsored nofollow noopener">Alle {E(m["marke"])}-Dünger bei grow-shop24 *</a></p><p class="werbehinweis">* Affiliate-Link: Wenn du über diesen Link kaufst, erhalten wir eine kleine Provision. Für dich ändert sich am Preis nichts.</p></section>\n'
    gal = T("", " 1 ml per liter is about 3.8 ml per US gallon.")
    return datei, f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Marken-Übersicht (erzeugt mit werkzeuge/schema_seiten.py, Texte in werkzeuge/marken_inhalt.py – dort ändern) -->
<html lang="{lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{E(titel)}</title>
  <meta name="description" content="{E(desc)}">
  <link rel="canonical" href="{url}">
  <link rel="alternate" hreflang="de" href="https://grow-rechner.com/duengeschema-{mk}.html">
  <link rel="alternate" hreflang="en" href="https://grow-rechner.com/en/feeding-chart-{mk}.html">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="{"en_US" if en else "de_DE"}">
  <meta property="og:site_name" content="{"Grow Calculator" if en else "Grow-Rechner"}">
  <meta property="og:title" content="{E(titel)}">
  <meta property="og:description" content="{E(desc)}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/{"en-nutrient-calculator" if en else "duenger-rechner"}.jpg?v=4">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="{p}style.css?v=35">
  <link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="{p}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="{p}apple-touch-icon.png">
  <link rel="manifest" href="{p}manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>

<body>
  <nav class="kopfleiste" aria-label="{T("Hauptmenü", "Main")}">
    <a class="marke" href="./">{LOGO}<span>{T("Grow-Rechner", "Grow Calculator")}</span></a>
    <div class="nav-links sprache"><a href="{T("mein-grow.html", "my-grow.html")}">{T("Mein Grow", "My Grow")}</a><a class="sprache-link" href="{T(f"en/feeding-chart-{mk}.html", f"../duengeschema-{mk}.html")}" hreflang="{T("en", "de")}" lang="{T("en", "de")}">{T("English", "Deutsch")}</a></div>
  </nav>
  <header>
    <p class="ideal" style="margin:0 0 .3rem"><a href="{T("duengeschemata.html", "feeding-charts.html")}">{T("Düngeschemata", "Feeding charts")}</a> › {E(m["marke"])}</p>
    <h1>{E(L(m["h1"], lang))}</h1>
    <p>{E(L(m["intro"], lang))}</p>
  </header>

  <main>
    <section class="card">
      <h2>{T("Welches Schema brauche ich?", "Which chart do I need?")}</h2>
      <ul class="schema-liste marken-wahl">{karten}
      </ul>
    </section>

    <section class="card">
      <h2>{T("Alle Schemata im Vergleich", "All charts compared")}</h2>
      <p class="ideal" style="text-align:left;margin-top:0">{T("Kleinste bis größte Menge über den ganzen Grow, pro Liter (ml, bei Pulver g). Die genauen Mengen für jede Woche stehen im jeweiligen Schema.", "Lowest to highest amount over the whole grow, per liter (ml, g for powder). Exact amounts for every week are in each chart.")}{gal}</p>
      <div class="tabelle-wrapper"><table class="schema-tabelle schema-fest"><thead><tr><th scope="col">{T("Dünger", "Nutrient")}</th>{kopf}</tr></thead><tbody>{zeilen}</tbody></table></div>
      <div class="chip-links" style="margin-top:.8rem">{wochen}</div>
    </section>

    <section class="card">
      <h2>{T("Was macht welcher Dünger?", "What does each nutrient do?")}</h2>
      <ul>{produkte}</ul>
      <p>{L(m["basis"], lang)}</p>
    </section>

    <section class="card">
      <h2>{T("Tipps und typische Fehler", "Tips and common mistakes")}</h2>
      <ul>{tipps}</ul>
      <p style="margin-bottom:0"><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="{T("duenger-rechner.html", "nutrient-calculator.html")}">{T("Mengen im Dünger-Rechner ausrechnen →", "Work out amounts in the nutrient calculator →")}</a></p>
    </section>
{shop}
    <section class="card faq">
      <h2>{T("Häufige Fragen", "FAQ")}</h2>{faq_html}
    </section>
    <p><a href="{T("duengeschemata.html", "feeding-charts.html")}">{T("Alle Düngeschemata →", "All feeding charts →")}</a></p>
    <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=2)}
    </script>
  </main>

  <footer>
    {T('<a href="./">← Alle Rechner</a> · <a href="duengeschemata.html">Alle Düngeschemata</a><br><br>Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>Alle Angaben ohne Gewähr.<br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="ueber-mich.html">Über mich</a>',
       '<a href="./">← All calculators</a> · <a href="feeding-charts.html">All feeding charts</a><br><br>For adults only. Only grow where home cultivation is legal where you live. All information without guarantee.<br><br><a href="../impressum.html">Imprint</a> (German) · <a href="privacy.html">Privacy policy</a> · <a href="about.html">About</a>')}
  </footer>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  <script src="{p}menue.js?v=52"></script>
  <script src="{p}ui.js"></script>
</body>
</html>
'''

def marke_von(v, lang):
    # Schlüssel der Marken-Übersicht zu einem Schema, falls es eine gibt
    n = L(v["marke"], lang).lower()
    return next((mk for mk, m in MARKEN.items() if m["marke"].lower() == n), None)

def uebersicht(lang):
    en = lang == "en"; p = "../" if en else ""
    gruppen = {}
    for k, v in DATEN.items():
        if v["ohneDuenger"]: continue
        gruppen.setdefault(L(v["marke"], lang), []).append((k, v))
    bloecke = "".join(f'''
      <section class="card"><h2>{E(m)}</h2>{(lambda mk: f'<p style="margin-top:0"><a href="{("feeding-chart-" if en else "duengeschema-") + mk}.html">{("All " + E(m) + " charts compared →") if en else ("Alle " + E(m) + "-Schemata im Vergleich →")}</a></p>' if mk else "")(marke_von(l[0][1], lang))}<ul class="schema-liste">{"".join(f'<li><a href="{("feeding-chart-" if en else "duengeschema-") + k}.html">{E(L(v["titel"], lang))}</a> <small>{E(L(v["medium"], lang))}</small></li>' for k, v in l)}</ul></section>''' for m, l in gruppen.items())
    datei = "en/feeding-charts.html" if en else "duengeschemata.html"
    titel = "Feeding Charts of All Major Brands as Tables" if en else "Düngeschemata aller großen Marken als Tabelle"
    desc = ("Feeding charts from CANNA, BioBizz, Plagron, Athena, Terra Aquatica, Hesi, Advanced Nutrients and DutchPro as tables in ml per liter, every week, with converter." if en
            else "Düngeschemata von CANNA, BioBizz, Plagron, Athena, Terra Aquatica, Hesi, Advanced Nutrients und DutchPro als Tabelle in ml pro Liter, für jede Woche, mit Umrechner.")
    return datei, f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Übersicht Düngeschemata (erzeugt mit werkzeuge/schema_seiten.py) -->
<html lang="{lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{E(titel)}</title>
  <meta name="description" content="{E(desc)}">
  <link rel="canonical" href="https://grow-rechner.com/{datei}">
  <link rel="alternate" hreflang="de" href="https://grow-rechner.com/duengeschemata.html">
  <link rel="alternate" hreflang="en" href="https://grow-rechner.com/en/feeding-charts.html">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{E(titel)}">
  <meta property="og:description" content="{E(desc)}">
  <meta property="og:url" content="https://grow-rechner.com/{datei}">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/{"en-nutrient-calculator" if en else "duenger-rechner"}.jpg?v=4">
  <link rel="stylesheet" href="{p}style.css?v=35">
  <link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
  <link rel="manifest" href="{p}manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>
<body>
  <nav class="kopfleiste" aria-label="{"Main" if en else "Hauptmenü"}">
    <a class="marke" href="./">{LOGO}<span>{"Grow Calculator" if en else "Grow-Rechner"}</span></a>
    <div class="nav-links sprache"><a href="{"my-grow.html" if en else "mein-grow.html"}">{"My Grow" if en else "Mein Grow"}</a><a class="sprache-link" href="{"../duengeschemata.html" if en else "en/feeding-charts.html"}">{"Deutsch" if en else "English"}</a></div>
  </nav>
  <header>
    <h1>{"Feeding charts" if en else "Düngeschemata"}</h1>
    <p>{"Every chart as a table, week by week in ml per liter. Pick your brand." if en else "Jedes Schema als Tabelle, Woche für Woche in ml pro Liter. Wähle deine Marke."}</p>
  </header>
  <main>{bloecke}
  </main>
  <footer>
    {'<a href="./">← All calculators</a><br><br>For adults only. All information without guarantee.<br><br><a href="../impressum.html">Imprint</a> (German) · <a href="privacy.html">Privacy policy</a>' if en else '<a href="./">← Alle Rechner</a><br><br>Grow-Rechner – Informationen für den legalen Eigenanbau gemäß KCanG, ab 18 Jahren. Alle Angaben ohne Gewähr.<br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a>'}
  </footer>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  <script src="{p}menue.js?v=52"></script>
  <script src="{p}ui.js"></script>
</body>
</html>
'''

def main():
    dateien = []
    for key, v in DATEN.items():
        if v["ohneDuenger"]: continue
        for lang in ("de", "en"):
            d, inhalt = seite(key, v, lang)
            (ROOT / d).write_text(inhalt, encoding="utf-8"); dateien.append(d)
    for mk, m in MARKEN.items():
        for lang in ("de", "en"):
            d, inhalt = marke_seite(mk, m, lang)
            (ROOT / d).write_text(inhalt, encoding="utf-8"); dateien.append(d)
    for lang in ("de", "en"):
        d, inhalt = uebersicht(lang)
        (ROOT / d).write_text(inhalt, encoding="utf-8"); dateien.append(d)
    (ROOT / "werkzeuge" / "schema_seiten_liste.txt").write_text("\n".join(dateien) + "\n", encoding="utf-8")
    print(len(dateien), "Seiten geschrieben")


if __name__ == "__main__":
    main()
