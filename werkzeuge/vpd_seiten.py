#!/usr/bin/env python3
# Erzeugt VPD-Seiten pro Temperatur (DE: vpd-<T>-grad.html, EN: en/vpd-<T>c.html) und die Übersicht
# (vpd-tabelle.html, en/vpd-chart.html). Formel und Zielwerte wie im VPD-Rechner (Blatt 2 °C kühler).
# Aufruf aus dem Projektordner: python3 werkzeuge/vpd_seiten.py  (danach nachbearbeiten.py)
import math, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from infoseiten import seite, ROOT

TEMPS = list(range(18, 33))
RH = list(range(30, 90, 5))
OFFSET = 2
PHASEN = [("keimling", 0.4, 0.8), ("wachstum", 0.8, 1.2), ("bluete", 1.2, 1.6)]
PNAME = {"de": {"keimling": "Steckling / Keimling", "wachstum": "Wachstum", "bluete": "Blüte"},
         "en": {"keimling": "Seedling / clone", "wachstum": "Veg", "bluete": "Flower"}}
svp = lambda t: 0.6108 * math.exp(17.27 * t / (t + 237.3))
vpd = lambda t, rh: max(0.0, svp(t - OFFSET) - svp(t) * rh / 100)
rh_fuer = lambda t, v: (svp(t - OFFSET) - v) / svp(t) * 100
F = lambda t: round(t * 9 / 5 + 32)


def farbe(v):
    return ("#cfe0fa", "#1e2620") if v < 0.4 else ("#d8ecd2", "#1e2620") if v < 0.8 else ("#5f9e6e", "#fff") if v < 1.2 else ("#e2b93b", "#1e2620") if v < 1.6 else ("#d9776a", "#fff")


def z(x, lang, n=2):
    s = f"{x:.{n}f}"
    return s.replace(".", ",") if lang == "de" else s


def bereich(t, lo, hi):
    a, b = rh_fuer(t, hi), rh_fuer(t, lo)       # hoher VPD = niedrige Luftfeuchte
    a, b = max(0, round(a)), min(100, round(b))
    return a, b


def tabelle_zeile(t, lang):
    return "".join(f'<td style="background:{farbe(vpd(t, r))[0]};color:{farbe(vpd(t, r))[1]};text-align:center;font-weight:700">{z(vpd(t, r), lang)}</td>' for r in RH)


def senkrecht(t, lang):
    de = lang == "de"
    def bereich_name(v):
        if v < 0.4: return "zu feucht" if de else "too humid"
        if v < 0.8: return "Steckling" if de else "seedling / clone"
        if v < 1.2: return "Wachstum" if de else "veg"
        if v < 1.6: return "Blüte" if de else "flower"
        return "zu trocken" if de else "too dry"
    kopf = "<tr><th>Luftfeuchte</th><th>VPD</th><th>passt für</th></tr>" if de else "<tr><th>Humidity</th><th>VPD</th><th>good for</th></tr>"
    return kopf + "".join(f'<tr><td>{r} %</td><td style="background:{farbe(vpd(t, r))[0]};color:{farbe(vpd(t, r))[1]};font-weight:700;text-align:center">{z(vpd(t, r), lang)} kPa</td><td>{bereich_name(vpd(t, r))}</td></tr>' for r in RH)


def legende(lang):
    if lang == "de":
        return '<p class="ideal">Farben: <span style="background:#d8ecd2;color:#1e2620;padding:0 .4em">0,4–0,8 Steckling</span> · <span style="background:#5f9e6e;color:#fff;padding:0 .4em">0,8–1,2 Wachstum</span> · <span style="background:#e2b93b;color:#1e2620;padding:0 .4em">1,2–1,6 Blüte</span> · <span style="background:#cfe0fa;color:#1e2620;padding:0 .4em">zu feucht</span> · <span style="background:#d9776a;color:#fff;padding:0 .4em">zu trocken</span>. Werte in kPa, Blatt 2 °C kühler als die Luft.</p>'
    return '<p class="ideal">Colors: <span style="background:#d8ecd2;color:#1e2620;padding:0 .4em">0.4–0.8 seedling</span> · <span style="background:#5f9e6e;color:#fff;padding:0 .4em">0.8–1.2 veg</span> · <span style="background:#e2b93b;color:#1e2620;padding:0 .4em">1.2–1.6 flower</span> · <span style="background:#cfe0fa;color:#1e2620;padding:0 .4em">too humid</span> · <span style="background:#d9776a;color:#fff;padding:0 .4em">too dry</span>. Values in kPa, leaf 2 °C cooler than the air.</p>'


def bewertung(t, lang):
    de = lang == "de"
    if t < 20: return "Kühl: gut als Nachttemperatur, bei Licht an eher zu kalt. Die Pflanze wächst langsamer." if de else "Cool: fine as a night temperature, a bit cold with lights on. Growth slows down."
    if t < 22: return "Eher kühl: passt bei Licht aus und in der späten Blüte." if de else "On the cool side: good for lights off and late flower."
    if t <= 28: return "Ideal bei Licht an für Wachstum und Blüte." if de else "Ideal with lights on for veg and flower."
    if t <= 30: return "Warm: noch okay, die Luftfeuchte darf dann etwas höher sein. Abluft und Umluft im Blick behalten." if de else "Warm: still okay, humidity can be a bit higher. Keep an eye on exhaust and airflow."
    return "Zu warm: Die Pflanze gerät in Hitzestress. Abluft stärker, Lampe dimmen oder höher hängen." if de else "Too warm: the plant gets heat stress. More exhaust, dim or raise the lamp."


def temp_seite(t, lang):
    de = lang == "de"
    ber = {p: bereich(t, lo, hi) for p, lo, hi in PHASEN}
    mitte_w = round(sum(ber["wachstum"]) / 2)
    kopf = "".join(f"<th>{r} %</th>" for r in RH)
    nach = " ".join(f'<a href="{"vpd-%d-grad.html" % x if de else "vpd-%dc.html" % x}">{x} °C</a>' for x in TEMPS if x != t and abs(x - t) <= 4)
    ziele = "".join(f'<tr><td>{PNAME[lang][p]}</td><td>{z(lo, lang, 1)}–{z(hi, lang, 1)} kPa</td><td><strong>{ber[p][0]}–{ber[p][1]} %</strong></td></tr>' for p, lo, hi in PHASEN)
    rechner = f'{"vpd-rechner.html" if de else "vpd-calculator.html"}?temp={t}&amp;rh={mitte_w}&amp;offset=2&amp;phase=wachstum'
    if de:
        inhalt = f'''
    <section class="card">
      <h2>Die richtige Luftfeuchte bei {t} °C</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Phase</th><th>Ziel-VPD</th><th>Luftfeuchte bei {t} °C</th></tr>{ziele}
      </table></div>
      <p class="ideal">{bewertung(t, lang)}</p>
    </section>

    <section class="card">
      <h2>VPD bei {t} °C für jede Luftfeuchte</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">{senkrecht(t, lang)}</table></div>
      {legende(lang)}
      <p style="margin-bottom:0"><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="{rechner}">Im VPD-Rechner mit deinen Werten öffnen →</a></p>
    </section>

    <section class="card">
      <h2>So stellst du die Luftfeuchte ein</h2>
      <ul>
        <li><strong>VPD zu hoch</strong> (Luft zu trocken): Luftfeuchte erhöhen, zum Beispiel mit einem Luftbefeuchter, weniger Abluft oder einer Schale Wasser. Oder die Temperatur etwas senken.</li>
        <li><strong>VPD zu niedrig</strong> (Luft zu feucht): mehr Abluft, Umluft zwischen den Pflanzen, im Notfall ein Entfeuchter. In der Blüte erhöht zu feuchte Luft die Schimmelgefahr.</li>
        <li><strong>Nachts</strong> fällt die Temperatur und die Luftfeuchte steigt. Ein Hygrometer mit Min/Max-Anzeige zeigt dir, was in der Dunkelphase passiert.</li>
      </ul>
      <p>Die Werte gelten mit einem Blatt, das 2 °C kühler ist als die Luft. Unter LED ist der Unterschied oft größer. Den genauen Wert misst du mit einem Infrarot-Thermometer und trägst ihn im Rechner ein.</p>
    </section>

    <section class="card">
      <h2>Andere Temperaturen</h2>
      <div class="chip-liste">{nach} <a href="vpd-tabelle.html">Komplette VPD-Tabelle</a></div>
    </section>'''
        return dict(datei=f"vpd-{t}-grad.html", lang="de", gegenstueck=f"en/vpd-{t}c.html", bild="vpd-rechner",
                    titel=f"VPD bei {t} °C: Die richtige Luftfeuchtigkeit für jede Phase",
                    beschreibung=f"Welche Luftfeuchtigkeit bei {t} Grad? Wachstum {ber['wachstum'][0]}–{ber['wachstum'][1]} %, Blüte {ber['bluete'][0]}–{ber['bluete'][1]} %. VPD-Tabelle für {t} °C mit allen Werten von 30 bis 85 % Luftfeuchte.",
                    h1=f"VPD bei {t} °C: Welche Luftfeuchtigkeit?",
                    intro=f"Bei {t} °C Lufttemperatur brauchst du im Wachstum etwa {ber['wachstum'][0]}–{ber['wachstum'][1]} % und in der Blüte {ber['bluete'][0]}–{ber['bluete'][1]} % Luftfeuchte. Hier alle Werte auf einen Blick.",
                    inhalt=inhalt,
                    links=[(rechner, "VPD-Rechner", f"Mit {t} °C vorausgefüllt, deine Luftfeuchte und Blatt-Temperatur eintragen."),
                           ("klima-rechner.html", "Heizung- & Kühlung-Rechner", "Wie warm wird dein Zelt bei Licht an und aus?"),
                           ("ratgeber-luftfeuchtigkeit.html", "Ratgeber Luftfeuchtigkeit", "Richtwerte für jede Phase, auch fürs Trocknen.")],
                    faq=[(f"Welche Luftfeuchtigkeit bei {t} Grad in der Blüte?", f"Etwa <strong>{ber['bluete'][0]}–{ber['bluete'][1]} %</strong>. Das entspricht einem VPD von 1,2–1,6 kPa, mit einem Blatt 2 °C kühler als die Luft."),
                         (f"Welche Luftfeuchtigkeit bei {t} Grad im Wachstum?", f"Etwa <strong>{ber['wachstum'][0]}–{ber['wachstum'][1]} %</strong> (VPD 0,8–1,2 kPa)."),
                         (f"Was ist der VPD bei {t} °C und 60 % Luftfeuchte?", f"Etwa <strong>{z(vpd(t, 60), 'de')} kPa</strong>, wenn das Blatt 2 °C kühler ist als die Luft.")])
    inhalt = f'''
    <section class="card">
      <h2>The right humidity at {t} °C ({F(t)} °F)</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">
        <tr><th>Stage</th><th>Target VPD</th><th>Humidity at {t} °C</th></tr>{ziele}
      </table></div>
      <p class="ideal">{bewertung(t, lang)}</p>
    </section>

    <section class="card">
      <h2>VPD at {t} °C for every humidity</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">{senkrecht(t, lang)}</table></div>
      {legende(lang)}
      <p style="margin-bottom:0"><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="{rechner}">Open in the VPD calculator →</a></p>
    </section>

    <section class="card">
      <h2>How to adjust humidity</h2>
      <ul>
        <li><strong>VPD too high</strong> (air too dry): raise humidity with a humidifier, less exhaust or a tray of water. Or lower the temperature a little.</li>
        <li><strong>VPD too low</strong> (air too humid): more exhaust, airflow between the plants, a dehumidifier if needed. In flower, humid air raises the risk of mold.</li>
        <li><strong>At night</strong> the temperature drops and humidity rises. A hygrometer with min/max shows what happens during the dark period.</li>
      </ul>
      <p>Values assume a leaf 2 °C (about 4 °F) cooler than the air. Under LED the difference is often bigger. Measure it with an infrared thermometer and enter it in the calculator.</p>
    </section>

    <section class="card">
      <h2>Other temperatures</h2>
      <div class="chip-liste">{nach} <a href="vpd-chart.html">Full VPD chart</a></div>
    </section>'''
    return dict(datei=f"en/vpd-{t}c.html", lang="en", gegenstueck=f"vpd-{t}-grad.html", bild="en-vpd-calculator",
                titel=f"VPD at {t} °C ({F(t)} °F): The Right Humidity for Every Stage",
                beschreibung=f"What humidity at {t} °C / {F(t)} °F? Veg {ber['wachstum'][0]}–{ber['wachstum'][1]} %, flower {ber['bluete'][0]}–{ber['bluete'][1]} %. VPD chart for {t} °C with every value from 30 to 85 % RH.",
                h1=f"VPD at {t} °C ({F(t)} °F): which humidity?",
                intro=f"At {t} °C ({F(t)} °F) air temperature you need about {ber['wachstum'][0]}–{ber['wachstum'][1]} % humidity in veg and {ber['bluete'][0]}–{ber['bluete'][1]} % in flower. All values at a glance.",
                inhalt=inhalt,
                links=[(rechner, "VPD calculator", f"Prefilled with {t} °C, enter your humidity and leaf temperature."),
                       ("heating-cooling-calculator.html", "Heating & cooling calculator", "How warm does your tent get with lights on and off?"),
                       ("guide-humidity.html", "Guide: humidity", "Guidelines for every stage, drying too.")],
                faq=[(f"What humidity at {t} °C ({F(t)} °F) in flower?", f"About <strong>{ber['bluete'][0]}–{ber['bluete'][1]} %</strong>. That's a VPD of 1.2–1.6 kPa with a leaf 2 °C cooler than the air."),
                     (f"What humidity at {t} °C ({F(t)} °F) in veg?", f"About <strong>{ber['wachstum'][0]}–{ber['wachstum'][1]} %</strong> (VPD 0.8–1.2 kPa)."),
                     (f"What is the VPD at {t} °C and 60 % humidity?", f"About <strong>{z(vpd(t, 60), 'en')} kPa</strong>, with the leaf 2 °C cooler than the air.")])


def uebersicht(lang):
    de = lang == "de"
    kopf = "<tr><th>°C</th>" + "".join(f"<th>{r} %</th>" for r in RH) + "</tr>"
    zeilen = "".join(f'<tr><th><a href="{"vpd-%d-grad.html" % t if de else "vpd-%dc.html" % t}">{t} °C</a></th>{tabelle_zeile(t, lang)}</tr>' for t in TEMPS)
    inhalt = f'''
    <section class="card">
      <h2>{"Die komplette VPD-Tabelle" if de else "The full VPD chart"}</h2>
      <div class="tabelle-wrapper"><table class="info-tabelle">{kopf}{zeilen}</table></div>
      {legende(lang)}
      <p>{"Tipp: Auf eine Temperatur tippen, dann siehst du die passende Luftfeuchte für jede Phase." if de else "Tip: tap a temperature to see the right humidity for every stage."}</p>
      <p style="margin-bottom:0"><button type="button" class="teilen-knopf" onclick="window.print()">{"🖨 Drucken oder als PDF speichern" if de else "🖨 Print or save as PDF"}</button> <small class="ideal">{"Im Druckfenster „Als PDF speichern“ wählen. Zum Aufhängen am Zelt." if de else "Choose “Save as PDF” in the print dialog. Hang it next to your tent."}</small></p>
    </section>'''
    if de:
        return dict(datei="vpd-tabelle.html", lang="de", gegenstueck="en/vpd-chart.html", bild="vpd-rechner",
                    titel="VPD-Tabelle: Luftfeuchtigkeit und Temperatur im Growzelt", beschreibung="Die komplette VPD-Tabelle von 18 bis 32 °C und 30 bis 85 % Luftfeuchte, farbig nach Phase. Mit eigener Seite für jede Temperatur.",
                    h1="VPD-Tabelle fürs Growzelt", intro="Temperatur und Luftfeuchte ablesen, Farbe prüfen, fertig. Für jede Temperatur gibt es eine eigene Seite mit den Zielwerten pro Phase.",
                    inhalt=inhalt, links=[("vpd-rechner.html", "VPD-Rechner", "Mit deiner Blatt-Temperatur, für jede Phase."), ("ratgeber-luftfeuchtigkeit.html", "Ratgeber Luftfeuchtigkeit", "Richtwerte und was hilft."), ("klima-rechner.html", "Heizung- & Kühlung-Rechner", "Temperatur im Zelt bei Licht an und aus.")],
                    faq=[("Was ist ein guter VPD-Wert?", "Im Wachstum etwa <strong>0,8–1,2 kPa</strong>, in der Blüte <strong>1,2–1,6 kPa</strong>, bei Stecklingen 0,4–0,8 kPa."),
                         ("Warum Blatt 2 °C kühler?", "Blätter verdunsten Wasser und sind deshalb meist 1–3 °C kühler als die Luft. Der VPD wird am Blatt berechnet, deshalb zählt die Blatt-Temperatur.")])
    return dict(datei="en/vpd-chart.html", lang="en", gegenstueck="vpd-tabelle.html", bild="en-vpd-calculator",
                titel="VPD Chart: Humidity and Temperature in the Grow Tent", beschreibung="The full VPD chart from 18 to 32 °C (64–90 °F) and 30 to 85 % humidity, colored by stage. With a page for every temperature.",
                h1="VPD chart for your grow tent", intro="Read temperature and humidity, check the color, done. Every temperature has its own page with target values per stage.",
                inhalt=inhalt, links=[("vpd-calculator.html", "VPD calculator", "With your leaf temperature, for every stage."), ("guide-humidity.html", "Guide: humidity", "Guidelines and what helps."), ("heating-cooling-calculator.html", "Heating & cooling calculator", "Tent temperature with lights on and off.")],
                faq=[("What is a good VPD?", "About <strong>0.8–1.2 kPa</strong> in veg, <strong>1.2–1.6 kPa</strong> in flower, 0.4–0.8 kPa for seedlings and clones."),
                     ("Why a leaf 2 °C cooler?", "Leaves transpire and are usually 1–3 °C cooler than the air. VPD is calculated at the leaf, so the leaf temperature counts.")])


SEITEN = [uebersicht("de"), uebersicht("en")]
for t in TEMPS:
    SEITEN += [temp_seite(t, "de"), temp_seite(t, "en")]

if __name__ == "__main__":
    for s in SEITEN:
        (ROOT / s["datei"]).write_text(seite(s), encoding="utf-8")
    print(len(SEITEN), "VPD-Seiten geschrieben")
