#!/usr/bin/env python3
# Erzeugt den Kreuzungs-Planer: kreuzung.html und en/cross-planner.html (Logik in kreuzung.js)
# Aufruf aus dem Projektordner: python3 werkzeuge/kreuzung_seite.py  (danach nachbearbeiten.py)
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from infoseiten import seite, ROOT


def inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    return f'''
    <section class="card">
      <div class="eingaben">
        <div><label for="kzMutter">{t("Mutter ♀", "Mother ♀")}</label><input id="kzMutter" type="text" list="kzListe" autocomplete="off" placeholder="{t("Sorte suchen", "Search strain")}"><small class="ideal" id="kzMutterInfo"></small></div>
        <div><label for="kzVater">{t("Vater ♂", "Father ♂")}</label><input id="kzVater" type="text" list="kzListe" autocomplete="off" placeholder="{t("Sorte suchen", "Search strain")}"><small class="ideal" id="kzVaterInfo"></small></div>
        <div><label for="kzGen">{t("Generation", "Generation")}</label><select id="kzGen"><option value="f1">F1</option><option value="f2">F2</option><option value="bx">{t("Rückkreuzung", "Backcross")}</option></select></div>
      </div>
      <datalist id="kzListe"></datalist>
      <p style="margin:.6rem 0 0"><button type="button" class="teilen-knopf" id="kzTausch">⇄ {t("Mutter und Vater tauschen", "Swap mother and father")}</button></p>
    </section>

    <div id="kzErgebnis" hidden>
    <section class="card ergebnis">
      <h2 id="kzTitel" style="margin-top:0"></h2>
      <p class="ideal" id="kzGenText" style="text-align:left"></p>
      <div class="stammbaum" id="kzBaum"></div>
      <p style="margin-bottom:0"><a class="teilen-knopf" id="kzTagebuch" style="display:inline-block;text-decoration:none" href="{t("tagebuch.html", "diary.html")}">{t("Als eigene Kreuzung ins Grow-Tagebuch →", "Add as your own cross to the grow diary →")}</a></p>
    </section>

    <section class="card">
      <h2>{t("Woraus besteht die Kreuzung?", "What is the cross made of?")}</h2>
      <p style="margin-top:0">{t("Rechnerische Anteile der ältesten bekannten Vorfahren, meist Landrassen. Jede einzelne Pflanze kann davon deutlich abweichen.", "Calculated shares of the oldest known ancestors, mostly landraces. Any single plant can differ a lot.")}</p>
      <div id="kzAnteile"></div>
    </section>

    <section class="card">
      <h2>{t("Blütezeit", "Flowering time")}</h2>
      <p id="kzBluete" style="margin:0"></p>
    </section>

    <section class="card">
      <h2>{t("Pheno-Suche: Wie viele Pflanzen brauchst du?", "Pheno hunting: how many plants do you need?")}</h2>
      <div class="eingaben"><div><label for="kzHaeufig">{t("Gesuchtes Merkmal taucht auf bei", "The trait you want shows up in")}</label>
        <select id="kzHaeufig"><option value="4">{t("1 von 4 Pflanzen", "1 in 4 plants")}</option><option value="10" selected>{t("1 von 10 Pflanzen", "1 in 10 plants")}</option><option value="20">{t("1 von 20 Pflanzen", "1 in 20 plants")}</option><option value="50">{t("1 von 50 Pflanzen", "1 in 50 plants")}</option></select></div></div>
      <p id="kzPheno"></p>
      <p class="ideal" style="margin-bottom:0">{t("Faustregel: Bei zwei unabhängigen Merkmalen, die du gleichzeitig willst, zeigt in einer F2 oft nur etwa 1 von 16 Pflanzen beide.", "Rule of thumb: for two independent traits you want together, often only about 1 in 16 plants in an F2 shows both.")}</p>
    </section>

    <section class="card">
      <h2>{t("Gut zu wissen", "Good to know")}</h2>
      <ul>
        <li>{t("<strong>Keine THC-Prognose:</strong> Wirkstoffgehalt hängt von vielen Genen, vom einzelnen Pheno und stark von Licht, Ernte und Trocknung ab. Eine Zahl daraus wäre geraten, deshalb zeigen wir keine.", "<strong>No THC forecast:</strong> potency depends on many genes, the individual pheno and strongly on light, harvest and drying. Any number would be a guess, so we don't show one.")}</li>
        <li>{t("<strong>Pollen fliegt:</strong> Eine männliche Pflanze im Zelt bestäubt alle weiblichen. Wer gezielt kreuzen will, trennt die Pflanzen und bestäubt nur einzelne Triebe mit einem Pinsel.", "<strong>Pollen travels:</strong> one male plant in the tent pollinates every female. If you want to cross on purpose, separate the plants and pollinate single branches with a brush.")}</li>
        <li>{t("<strong>Pflanzenzahl:</strong> Auch männliche Pflanzen zählen zu den höchstens 3 Pflanzen im privaten Eigenanbau.", "<strong>Plant count:</strong> male plants count too. Check how many plants you're allowed to grow where you live.")}</li>
        <li>{t("<strong>Die Angaben im Lexikon</strong> folgen der häufigsten Darstellung. Bei manchen Klassikern gibt es mehrere Geschichten, die Anteile sind dann nur so gut wie der Stammbaum.", "<strong>Library data</strong> follows the most common account. Some classics have several stories, so the shares are only as good as the family tree.")}</li>
      </ul>
    </section>
    </div>
    <script src="{p}sorten-daten.js?v=1"></script>
    <script src="{p}stammbaum.js?v=1"></script>
    <script src="{p}kreuzung.js?v=1"></script>'''


SEITEN = [
    dict(datei="kreuzung.html", lang="de", gegenstueck="en/cross-planner.html", bild="index",
         titel="Kreuzungs-Planer: Sorten kreuzen und Stammbaum sehen",
         beschreibung="Zwei Sorten kreuzen und sehen, was herauskommt: Stammbaum der Kreuzung, Anteile der Landrassen, Blütezeit, F1, F2 und Rückkreuzung erklärt, plus wie viele Pflanzen du für die Pheno-Suche brauchst.",
         h1="Kreuzungs-Planer", intro="Zwei Sorten aus dem Lexikon wählen und sehen, was in der Kreuzung steckt: Stammbaum, Landrassen-Anteile, Blütezeit und wie viele Pflanzen du für die Pheno-Suche brauchst.",
         inhalt=inhalt(False),
         links=[("sorten.html", "Sorten-Lexikon", "Über 100 Sorten mit Stammbaum."), ("tagebuch.html", "Grow-Tagebuch", "Eigene Kreuzungen, Mutterpflanzen und Stecklinge dokumentieren."), ("erntezeit-rechner.html", "Erntezeit-Rechner", "Zeitplan mit der Blütezeit deiner Kreuzung.")],
         faq=[("Kann man den THC-Gehalt einer Kreuzung vorhersagen?", "Nein, nicht seriös. Der Gehalt hängt von vielen Genen und dem einzelnen Pheno ab, und Licht, Ernte und Trocknung spielen stark mit. Deshalb zeigt der Planer bewusst keine THC-Zahl."),
              ("Was ist der Unterschied zwischen F1 und F2?", "<strong>F1</strong> ist die erste Generation aus zwei Eltern und meist recht einheitlich. <strong>F2</strong> entsteht aus zwei F1-Geschwistern. Dort spalten die Merkmale auf, die Pflanzen sind viel unterschiedlicher."),
              ("Was ist eine Rückkreuzung?", "Eine F1-Pflanze wird wieder mit einem Elternteil gekreuzt, meist der Mutter. Rechnerisch stammen dann etwa 75 % von dieser Seite, die Linie wird ihr ähnlicher.")]),
    dict(datei="en/cross-planner.html", lang="en", gegenstueck="kreuzung.html", bild="en-index",
         titel="Cross Planner: Cross Two Strains and See the Family Tree",
         beschreibung="Cross two strains and see what comes out: the family tree of the cross, landrace shares, flowering time, F1, F2 and backcross explained, plus how many plants you need for pheno hunting.",
         h1="Cross planner", intro="Pick two strains from the library and see what's in the cross: family tree, landrace shares, flowering time and how many plants you need for pheno hunting.",
         inhalt=inhalt(True),
         links=[("strains.html", "Strain library", "100+ strains with family trees."), ("diary.html", "Grow diary", "Track your own crosses, mother plants and clones."), ("harvest-calculator.html", "Harvest calculator", "Schedule with your cross's flowering time.")],
         faq=[("Can you predict the THC content of a cross?", "Not reliably. Potency depends on many genes and the individual pheno, and light, harvest and drying matter a lot. That's why the planner deliberately shows no THC number."),
              ("What's the difference between F1 and F2?", "<strong>F1</strong> is the first generation from two parents and usually fairly uniform. <strong>F2</strong> comes from two F1 siblings. Traits segregate there, so plants vary much more."),
              ("What is a backcross?", "An F1 plant is crossed back to one parent, usually the mother. On paper about 75 % then comes from that side, making the line more like her.")]),
]

if __name__ == "__main__":
    for s in SEITEN:
        (ROOT / s["datei"]).write_text(seite(s), encoding="utf-8")
        print("geschrieben:", s["datei"])
