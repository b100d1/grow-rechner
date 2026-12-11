#!/usr/bin/env python3
# Erzeugt die Zeltgrößen-Seiten (DE: growzelt-<b>x<t>.html, EN: en/grow-tent-<b>x<t>.html) plus Übersicht.
# Werte kommen direkt aus dem Setup-Planer: vorher  node werkzeuge/zelt_daten.js  ausführen.
# Aufruf aus dem Projektordner: python3 werkzeuge/zelt_seiten.py
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from infoseiten import seite, ROOT

D = json.loads((ROOT / "werkzeuge" / "zelt_daten.json").read_text(encoding="utf-8"))
FUSS = {"60x60x160": "2×2", "80x80x160": "2.5×2.5", "100x100x200": "3×3", "120x60x180": "4×2", "120x120x200": "4×4", "150x150x200": "5×5", "240x120x200": "8×4"}
EN_NAMEN = {"Growzelt": "Grow tent", "LED-Growlampe": "LED grow light", "Lampenaufhängung (Rollen)": "Light hangers (ratchets)", "Rohrlüfter (EC, mit Drehzahlregler)": "Inline fan (EC, with speed control)",
            "Aktivkohlefilter": "Carbon filter", "Abluftschlauch + Schellen": "Ducting + clamps", "Clip-Ventilator": "Clip fan", "Stofftöpfe": "Fabric pots", "Erde (Light-Mix)": "Soil (light mix)",
            "Dünger (Wachstum + Blüte)": "Nutrients (veg + bloom)", "pH-Messgerät + pH-Minus": "pH meter + pH down", "EC-Messgerät": "EC meter", "Thermo-Hygrometer": "Thermo-hygrometer",
            "Zeitschaltuhr": "Timer", "Dosierspritzen / Messbecher": "Syringes / measuring cup"}


def de(x, n=0):
    return f"{x:,.{n}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def en(x, n=0):
    return f"{x:,.{n}f}"


def kurz(z):                       # "80x80x160" → "80x80"
    return "x".join(z.split("x")[:2])


def name(z, sep="×"):
    b, t, _ = z.split("x")
    return f"{b}{sep}{t}"


def seite_de(z, v):
    a, ph = v["auto"], v["photo"]
    b, t, h = map(int, z.split("x"))
    bedarf = a["m3h"] / 1.25
    hmin, hmax = h - 30 - 50, h - 30 - 40
    liste = "".join(f"<tr><td>{n}{' <small>(sinnvoll)</small>' if s == 'sinnvoll' else ''}</td><td>{sp}</td><td>{de(mi)}–{de(ma)} €</td></tr>" for n, sp, mi, ma, s in a["liste"])
    andere = " ".join(f'<a href="growzelt-{kurz(y)}.html">{name(y)}</a>' for y in D if y != z)
    pf = a["pflanzen"]
    hoehe_txt = ("Bei 160 cm Höhe wird es mit photoperiodischen Sorten schnell eng, weil sie in der Blüte stark in die Höhe schießen. Autoflower oder flach gehaltene Pflanzen (LST) passen besser."
                 if h < 180 else "Die Höhe reicht auch für photoperiodische Sorten, wenn du den Stretch nach dem Umstellen auf 12/12 einplanst.")
    pflanzen_txt = (f"In ein {name(z)}-Zelt passt gut <strong>eine</strong> große Pflanze." if pf == 1 else
                    f"Für ein {name(z)}-Zelt sind <strong>{pf} Pflanzen</strong> eine gute Wahl." if pf == 2 else
                    f"Die Fläche reicht locker für <strong>3 Pflanzen</strong>, das gesetzliche Maximum im privaten Eigenanbau.")
    inhalt = f'''
    <section class="card">
      <h2>Das Wichtigste auf einen Blick</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><td>Fläche / Volumen</td><td><strong>{de(a["flaeche"], 2)} m²</strong> · {de(a["flaeche"] * h / 100, 2)} m³</td></tr>
        <tr><td>Pflanzen</td><td><strong>{pf}</strong> (höchstens 3 pro Person erlaubt)</td></tr>
        <tr><td>LED für die Blüte</td><td><strong>{de(a["wMin"])}–{de(a["wMax"])} W</strong> echte Leistung</td></tr>
        <tr><td>Abluft mit Aktivkohlefilter</td><td><strong>ca. {de(round(bedarf / 10) * 10)} m³/h</strong> · Rohrlüfter {a["mm"]} mm</td></tr>
        <tr><td>Töpfe</td><td>{pf} × {a["topfL"]} Liter</td></tr>
        <tr><td>Umluft</td><td>{a["umluftN"]} Clip-Ventilator{"en" if a["umluftN"] > 1 else ""}</td></tr>
        <tr><td>Anschaffung</td><td><strong>ca. {de(a["summeMin"])}–{de(a["summeMax"])} €</strong></td></tr>
        <tr><td>Strom pro Grow (0,35 €/kWh)</td><td>Autoflower ca. {de(a["strom"])} € · Photoperiode ca. {de(ph["strom"])} €</td></tr>
      </table></div>
      <p class="ideal">Alle Werte rechnet der <a href="setup-planer.html?zelt={z}&amp;pflanzen={pf}">Setup-Planer</a> mit denselben Formeln. Dort kannst du Pflanzenzahl, Medium und Strompreis anpassen. Du überlegst ein fertiges Set zu kaufen? Lies vorher <a href="ratgeber-growzelt-komplettset.html">Growzelt Komplettset: Was muss drin sein?</a></p>
    </section>

    <section class="card">
      <h2>Die Einkaufsliste für {name(z)}</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Was</th><th>Größe</th><th>Richtpreis</th></tr>{liste}
      </table></div>
      <p style="margin-bottom:0"><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="setup-planer.html?zelt={z}&amp;pflanzen={pf}">Einkaufsliste mit echten Produkten und Preisen →</a></p>
    </section>

    <section class="card">
      <h2>Worauf es bei {name(z)} ankommt</h2>
      <h3>Wie viele Pflanzen?</h3>
      <p>{pflanzen_txt} Pro Pflanze sind es dann etwa {de(a["flaeche"] / pf, 2)} m². Weniger, dafür größere Pflanzen sind für Einsteiger meist einfacher als viele kleine.</p>
      <h3>Licht</h3>
      <p>Entscheidend ist die <strong>echte Leistungsaufnahme</strong> der LED, nicht die Zahl auf der Verpackung. {de(a["wMin"])}–{de(a["wMax"])} W gelten für eine gute LED mit etwa 2,5 µmol/J. Im Wachstum reicht etwa die Hälfte bis zwei Drittel, gedimmt. Mehr dazu im <a href="ratgeber-led-watt-growzelt.html">Ratgeber LED-Watt</a>.</p>
      <h3>Höhe</h3>
      <p>Nach Topf (ca. 30 cm) und Lampe mit Abstand (ca. 40–50 cm) bleiben bei {h} cm Zelthöhe etwa <strong>{hmin}–{hmax} cm</strong> für die Pflanze. {hoehe_txt}</p>
      <h3>Abluft und Geruch</h3>
      <p>Die Luft im Zelt sollte etwa einmal pro Minute ausgetauscht werden. Mit Aktivkohlefilter sind das hier rund {de(round(bedarf / 10) * 10)} m³/h. Ein {a["mm"]}-mm-Lüfter mit Drehzahlregler schafft das mit Reserve und bleibt gedrosselt leise. Mehr im <a href="ratgeber-rohrluefter-growzelt.html">Ratgeber Rohrlüfter</a>.</p>
    </section>

    <section class="card">
      <h2>Andere Zeltgrößen</h2>
      <div class="chip-liste">{andere} <a href="growzelt-groessen.html">Alle Größen im Vergleich</a></div>
    </section>'''
    return dict(datei=f"growzelt-{kurz(z)}.html", lang="de", gegenstueck=f"en/grow-tent-{kurz(z)}.html", bild="setup-planer", empfehlungen="zelt",
                titel=f"Growzelt {name(z)} einrichten: LED, Lüfter, Kosten und Einkaufsliste",
                beschreibung=f"Growzelt {name(z)} cm ({h} cm hoch): Wie viel Watt LED ({de(a['wMin'])}–{de(a['wMax'])} W), welcher Lüfter ({a['mm']} mm), wie viele Pflanzen, was es kostet und was Strom pro Grow kostet.",
                h1=f"Growzelt {name(z)} einrichten",
                intro=f"Alles für ein {name(z)}-Zelt mit {h} cm Höhe: passende LED, Abluft, Töpfe, Einkaufsliste mit Richtpreisen und Stromkosten pro Grow.",
                inhalt=inhalt,
                links=[(f"setup-planer.html?zelt={z}&amp;pflanzen={pf}", "Setup-Planer", f"Komplette Einkaufsliste für {name(z)} mit echten Produkten und Preisen."),
                       ("licht-rechner.html", "Licht-Rechner", "PPFD und DLI für deine Lampe und Zeltgröße."),
                       ("zelt-rechner.html", "Abluft-Rechner", "Lüfter und Filter mit Zuschlägen für warme Räume und lange Rohre.")],
                faq=[(f"Wie viel Watt LED für ein {name(z)}-Zelt?", f"Für die Blüte etwa <strong>{de(a['wMin'])}–{de(a['wMax'])} Watt echte Leistung</strong> bei einer guten LED. Im Wachstum reicht etwa die Hälfte bis zwei Drittel, gedimmt."),
                     (f"Welcher Lüfter für ein {name(z)}-Zelt?", f"Mit Aktivkohlefilter brauchst du rund <strong>{de(round(bedarf / 10) * 10)} m³/h</strong>. Ein Rohrlüfter mit <strong>{a['mm']} mm</strong> und Drehzahlregler passt."),
                     (f"Was kostet ein {name(z)}-Growzelt komplett?", f"Für die Grundausstattung etwa <strong>{de(a['summeMin'])}–{de(a['summeMax'])} €</strong>. Dazu kommen Strom und Erde, pro Grow etwa {de(a['strom'] + a['verbrauch'])} € bei Autoflower.")])


def seite_en(z, v):
    a, ph = v["auto"], v["photo"]
    b, t, h = map(int, z.split("x"))
    bedarf = a["m3h"] / 1.25
    hmin, hmax = h - 30 - 50, h - 30 - 40
    cfm = lambda m3h: round(m3h * 0.5886 / 5) * 5
    liste = "".join(f"<tr><td>{EN_NAMEN.get(n, n)}{' <small>(useful)</small>' if s == 'sinnvoll' else ''}</td><td>{sp.replace('Liter', 'liters').replace('ca. ', 'approx. ').replace('echte Leistung', 'actual power').replace('mind. ', 'min. ')}</td><td>€{en(mi)}–{en(ma)}</td></tr>" for n, sp, mi, ma, s in a["liste"])
    andere = " ".join(f'<a href="grow-tent-{kurz(y)}.html">{name(y)}</a>' for y in D if y != z)
    pf = a["pflanzen"]
    ft = FUSS[z]
    inhalt = f'''
    <section class="card">
      <h2>At a glance</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><td>Area / volume</td><td><strong>{en(a["flaeche"], 2)} m²</strong> (about {ft} ft) · {en(a["flaeche"] * h / 100, 2)} m³</td></tr>
        <tr><td>Plants</td><td><strong>{pf}</strong></td></tr>
        <tr><td>LED for flowering</td><td><strong>{en(a["wMin"])}–{en(a["wMax"])} W</strong> actual power draw</td></tr>
        <tr><td>Exhaust with carbon filter</td><td><strong>approx. {en(round(bedarf / 10) * 10)} m³/h</strong> (~{cfm(bedarf)} CFM) · {a["mm"]} mm ({round(a["mm"] / 25.4)}") inline fan</td></tr>
        <tr><td>Pots</td><td>{pf} × {a["topfL"]} liters (~{round(a["topfL"] / 3.785)} gal)</td></tr>
        <tr><td>Air circulation</td><td>{a["umluftN"]} clip fan{"s" if a["umluftN"] > 1 else ""}</td></tr>
        <tr><td>Setup cost</td><td><strong>approx. €{en(a["summeMin"])}–{en(a["summeMax"])}</strong></td></tr>
        <tr><td>Electricity per grow (€0.35/kWh)</td><td>Autoflower approx. €{en(a["strom"])} · photoperiod approx. €{en(ph["strom"])}</td></tr>
      </table></div>
      <p class="ideal">All values come from the <a href="setup-planner.html?zelt={z}&amp;pflanzen={pf}">setup planner</a> with the same formulas. There you can change plant count, medium and electricity price. Thinking about buying a ready-made kit? Read <a href="guide-grow-tent-kit.html">Grow tent kit: what should be included?</a> first.</p>
    </section>

    <section class="card">
      <h2>Shopping list for {name(z)}</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>What</th><th>Size</th><th>Typical price</th></tr>{liste}
      </table></div>
    </section>

    <section class="card">
      <h2>What matters in a {name(z)} tent</h2>
      <h3>How many plants?</h3>
      <p>{pf} plant{"s" if pf > 1 else ""} fit{"s" if pf == 1 else ""} well, about {en(a["flaeche"] / pf, 2)} m² each. Fewer, bigger plants are usually easier for beginners than many small ones. Check how many plants are allowed where you live.</p>
      <h3>Light</h3>
      <p>What counts is the LED's <strong>actual power draw</strong>, not the number on the box. {en(a["wMin"])}–{en(a["wMax"])} W applies to a good LED at about 2.5 µmol/J. In veg, half to two thirds is enough, dimmed.</p>
      <h3>Height</h3>
      <p>After the pot (about 30 cm) and the lamp with its distance (about 40–50 cm), a {h} cm tall tent leaves roughly <strong>{hmin}–{hmax} cm</strong> for the plant. {"With 160 cm, photoperiod strains get tight because they stretch a lot in flower. Autoflowers or plants kept flat with LST fit better." if h < 180 else "That's enough for photoperiod strains too, as long as you plan for the stretch after switching to 12/12."}</p>
      <h3>Exhaust and smell</h3>
      <p>The air in the tent should be exchanged about once a minute. With a carbon filter that's roughly {en(round(bedarf / 10) * 10)} m³/h here. A {a["mm"]} mm fan with speed control handles it with reserve and stays quiet when turned down.</p>
    </section>

    <section class="card">
      <h2>Other tent sizes</h2>
      <div class="chip-liste">{andere} <a href="grow-tent-sizes.html">Compare all sizes</a></div>
    </section>'''
    return dict(datei=f"en/grow-tent-{kurz(z)}.html", lang="en", gegenstueck=f"growzelt-{kurz(z)}.html", bild="en-setup-planner",
                titel=f"{name(z)} cm ({ft} ft) Grow Tent Setup: LED, Fan, Cost & Shopping List",
                beschreibung=f"{name(z)} cm grow tent ({h} cm tall, about {ft} ft): how many watts of LED ({en(a['wMin'])}–{en(a['wMax'])} W), which fan ({a['mm']} mm), how many plants, setup cost and electricity per grow.",
                h1=f"Setting up a {name(z)} grow tent",
                intro=f"Everything for a {name(z)} cm tent ({ft} ft, {h} cm tall): matching LED, exhaust, pots, shopping list with typical prices and electricity cost per grow.",
                inhalt=inhalt,
                links=[(f"setup-planner.html?zelt={z}&amp;pflanzen={pf}", "Setup planner", f"Full shopping list for {name(z)} with costs and electricity."),
                       ("light-calculator.html", "Light calculator", "PPFD and DLI for your lamp and tent size."),
                       ("grow-tent-calculator.html", "Tent & fan calculator", "Fan and filter with extras for warm rooms and long ducts.")],
                faq=[(f"How many watts of LED for a {name(z)} tent?", f"For flowering about <strong>{en(a['wMin'])}–{en(a['wMax'])} W actual power</strong> with a good LED. In veg, half to two thirds is enough, dimmed."),
                     (f"Which fan for a {name(z)} tent?", f"With a carbon filter you need about <strong>{en(round(bedarf / 10) * 10)} m³/h</strong> (~{cfm(bedarf)} CFM). A <strong>{a['mm']} mm</strong> inline fan with speed control fits."),
                     (f"How much does a complete {name(z)} grow tent setup cost?", f"About <strong>€{en(a['summeMin'])}–{en(a['summeMax'])}</strong> for the basic equipment, plus electricity and soil per grow.")])


def uebersicht(lang):
    deu = lang == "de"
    zeilen = "".join(
        (f'<tr><td><a href="growzelt-{kurz(z)}.html"><strong>{name(z)}</strong></a> × {z.split("x")[2]} cm</td><td>{v["auto"]["pflanzen"]}</td><td>{de(v["auto"]["wMin"])}–{de(v["auto"]["wMax"])} W</td><td>{v["auto"]["mm"]} mm</td><td>{de(v["auto"]["summeMin"])}–{de(v["auto"]["summeMax"])} €</td></tr>' if deu else
         f'<tr><td><a href="grow-tent-{kurz(z)}.html"><strong>{name(z)}</strong></a> × {z.split("x")[2]} cm ({FUSS[z]} ft)</td><td>{v["auto"]["pflanzen"]}</td><td>{en(v["auto"]["wMin"])}–{en(v["auto"]["wMax"])} W</td><td>{v["auto"]["mm"]} mm</td><td>€{en(v["auto"]["summeMin"])}–{en(v["auto"]["summeMax"])}</td></tr>')
        for z, v in D.items())
    kopf = "<tr><th>Zelt</th><th>Pflanzen</th><th>LED Blüte</th><th>Lüfter</th><th>Anschaffung</th></tr>" if deu else "<tr><th>Tent</th><th>Plants</th><th>LED flower</th><th>Fan</th><th>Setup cost</th></tr>"
    inhalt = f'''
    <section class="card">
      <h2>{"Alle Größen im Vergleich" if deu else "All sizes compared"}</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">{kopf}{zeilen}</table></div>
      <p class="ideal">{"Tipp: Für den ersten Grow ist 80×80 oder 100×100 ein guter Start. Groß genug für 1–3 Pflanzen, aber noch günstig in Anschaffung und Strom." if deu else "Tip: for a first grow, 80×80 or 100×100 is a good start. Big enough for 1–3 plants, still cheap to buy and run."}</p>
    </section>'''
    if deu:
        return dict(datei="growzelt-groessen.html", lang="de", gegenstueck="en/grow-tent-sizes.html", bild="setup-planer", empfehlungen="zelt",
                    titel="Growzelt-Größen im Vergleich: Welche Größe für wie viele Pflanzen?",
                    beschreibung="Growzelt 60×60 bis 240×120 im Vergleich: Pflanzen, LED-Watt, Lüfter und Anschaffungskosten auf einen Blick, mit Einkaufsliste für jede Größe.",
                    h1="Welche Growzelt-Größe passt zu dir?", intro="Von 60×60 bis 240×120: Pflanzen, Licht, Abluft und Kosten für jede gängige Zeltgröße auf einen Blick.",
                    inhalt=inhalt, links=[("setup-planer.html", "Setup-Planer", "Einkaufsliste für jede Größe, auch eigene Maße."), ("zelt-rechner.html", "Abluft-Rechner", "Lüfter und Filter genau berechnen."), ("stromkosten-rechner.html", "Stromkosten-Rechner", "Was kostet dein Zelt im Monat?")],
                    faq=[("Welche Growzelt-Größe für Anfänger?", "Für den ersten Grow sind <strong>80×80 oder 100×100 cm</strong> ein guter Start: Platz für 1–3 Pflanzen, überschaubare Kosten."),
                         ("Welche Zeltgröße für 3 Pflanzen?", "Ab etwa <strong>100×100 cm</strong> haben 3 Pflanzen genug Platz, bequemer wird es mit 120×120 cm.")])
    return dict(datei="en/grow-tent-sizes.html", lang="en", gegenstueck="growzelt-groessen.html", bild="en-setup-planner",
                titel="Grow Tent Sizes Compared: Which Size for How Many Plants?",
                beschreibung="Grow tents from 60×60 to 240×120 cm (2×2 to 8×4 ft) compared: plants, LED watts, fan and setup cost at a glance, with a shopping list for each size.",
                h1="Which grow tent size is right for you?", intro="From 60×60 to 240×120 cm (2×2 to 8×4 ft): plants, light, exhaust and cost for every common tent size at a glance.",
                inhalt=inhalt, links=[("setup-planner.html", "Setup planner", "Shopping list for any size, custom dimensions too."), ("grow-tent-calculator.html", "Tent & fan calculator", "Calculate fan and filter exactly."), ("electricity-cost-calculator.html", "Electricity cost calculator", "What does your tent cost per month?")],
                faq=[("Which grow tent size for beginners?", "For a first grow, <strong>80×80 or 100×100 cm</strong> (about 2.5×2.5 or 3×3 ft) is a good start: room for 1–3 plants, manageable costs."),
                     ("Which tent size for 3 plants?", "From about <strong>100×100 cm</strong> (3×3 ft) three plants have enough room, 120×120 cm (4×4 ft) is more comfortable.")])


SEITEN = [uebersicht("de"), uebersicht("en")]
for z, v in D.items():
    SEITEN += [seite_de(z, v), seite_en(z, v)]

if __name__ == "__main__":
    for s in SEITEN:
        (ROOT / s["datei"]).write_text(seite(s), encoding="utf-8")
    print(len(SEITEN), "Zeltgrößen-Seiten geschrieben")
