#!/usr/bin/env python3
# Erzeugt „Licht messen mit dem Handy“: licht-messen.html und en/light-meter.html (Logik: licht-messen.js)
# Aufruf aus dem Projektordner: python3 werkzeuge/lichtmesser_seite.py  (danach nachbearbeiten.py)
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from infoseiten import seite, ROOT

SKIZZE = """<svg viewBox="0 0 320 170" width="100%" style="max-width:420px;display:block;margin:.4rem auto 0" role="img" aria-label="{alt}">
  <rect x="70" y="8" width="180" height="16" rx="5" fill="#2a3a2f"/><g fill="#f1c36b" opacity=".9"><circle cx="100" cy="16" r="3"/><circle cx="130" cy="16" r="3"/><circle cx="160" cy="16" r="3"/><circle cx="190" cy="16" r="3"/><circle cx="220" cy="16" r="3"/></g>
  <path d="M90 24 60 120M230 24 260 120M160 24v96" stroke="#f1c36b" stroke-width="2" opacity=".35"/>
  <path d="M40 128h240" stroke="#6b8f72" stroke-width="3"/>
  <path d="M95 118 145 118 140 128 90 128z" fill="#fff" stroke="#c9dccd"/>
  <text x="96" y="146" font-size="11" fill="#c9dccd" font-family="sans-serif">{papier}</text>
  <g transform="translate(205 62) rotate(-35)"><rect width="34" height="62" rx="7" fill="#131d16" stroke="#9be15d" stroke-width="2"/><circle cx="17" cy="12" r="5" fill="#9be15d"/></g>
  <path d="M206 92 150 118" stroke="#9be15d" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="222" y="150" font-size="11" fill="#c9dccd" font-family="sans-serif">{handy}</text>
</svg>"""


def inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    skizze = SKIZZE.format(alt=t("Skizze: Papier auf Höhe der Pflanzen, Handy schräg darüber", "Sketch: paper at canopy height, phone at an angle above"),
                           papier=t("weißes Papier", "white paper"), handy=t("Handy schräg", "phone at an angle"))
    return f'''
    <section class="card">
      <h2 style="margin-top:0">{t("So misst du", "How to measure")}</h2>
      {skizze}
      <ol>
        <li>{t("Lege ein <strong>weißes Blatt Druckerpapier</strong> flach auf Höhe der Pflanzenspitzen, Lampe an wie im Normalbetrieb.", "Put a <strong>white sheet of printer paper</strong> flat at canopy height, light on as usual.")}</li>
        <li>{t("Halte das Handy <strong>schräg von der Seite</strong>, etwa 20 cm entfernt. Das Papier soll die Bildmitte füllen, ohne Schatten vom Handy oder deiner Hand.", "Hold the phone <strong>at an angle from the side</strong>, about 20 cm away. The paper should fill the middle of the picture, without shadow from the phone or your hand.")}</li>
        <li>{t("Tippe unten auf „Foto aufnehmen“. Kein Blitz, kein Zoom, keine Filter.", "Tap “Take photo” below. No flash, no zoom, no filters.")}</li>
      </ol>
    </section>

    <section class="card" id="lichtMesser">
      <div class="eingaben">
        <div><label for="lmLampe">{t("Lampe", "Light")}</label><select id="lmLampe"></select></div>
        <div><label for="lmStunden">{t("Lichtstunden pro Tag", "Light hours per day")}</label><input id="lmStunden" type="number" inputmode="numeric" min="1" max="24" value="18"></div>
        <div><label for="lmOrt">{t("Messpunkt", "Spot")} <small>({t("optional, z. B. Mitte", "optional, e.g. centre")})</small></label><input id="lmOrt" type="text" maxlength="30"></div>
      </div>
      <p style="margin:.9rem 0 0"><label class="teilen-knopf" style="display:inline-block;cursor:pointer">📸 {t("Foto aufnehmen", "Take photo")}<input id="lmFoto" type="file" accept="image/jpeg,image/*" capture="environment" hidden></label></p>
      <p class="ideal" id="lmInfo" aria-live="polite" style="text-align:left;margin:.6rem 0 0"></p>
      <div id="lmErgebnis" hidden class="ergebnis" style="margin-top:1rem">
        <p style="margin:0;color:var(--muted)">{t("Lichtstärke (PPFD)", "Light intensity (PPFD)")}</p>
        <p style="margin:.1rem 0 .3rem;font-size:3rem;font-weight:700;line-height:1"><span id="lmPpfd">–</span> <small style="font-size:1.1rem">µmol/m²/s</small></p>
        <p id="lmBewertung" style="font-weight:700;margin:.2rem 0"></p>
        <p class="ideal" id="lmDetails" style="text-align:left;font-size:.85rem;margin:.2rem 0 .8rem"></p>
        <table class="info-tabelle"><tbody id="lmListe"></tbody></table>
        <p class="ideal" id="lmGleich" style="text-align:left;margin:.6rem 0"></p>
        <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin:0"><button type="button" class="zuruecksetzen" id="lmNeu">{t("Neue Messreihe", "New series")}</button><a class="zuruecksetzen" href="{t("licht-rechner.html", "light-calculator.html")}">{t("Zum Licht-Rechner", "Light calculator")} →</a></p>
      </div>
    </section>

    <section class="card">
      <h2>{t("Genauigkeit und Kalibrieren", "Accuracy and calibration")}</h2>
      <p style="margin-top:0">{t("Ohne Kalibrierung liegt die Messung meist innerhalb von etwa ±30 %. Das reicht, um zu sehen, ob dein Licht zur Phase passt und wie gleichmäßig es verteilt ist. Für violette „Blurple“-LEDs ist die Umrechnung zu ungenau.", "Without calibration the reading is usually within about ±30 %. That's enough to see whether your light fits the stage and how evenly it's spread. For purple “blurple” LEDs the conversion is too inaccurate.")}</p>
      <p>{t("Hast du einmal Zugriff auf ein echtes PPFD-Messgerät, zum Beispiel im Verein: am gleichen Punkt messen und den Wert eintragen. Dann ist dein Handy für alle weiteren Messungen kalibriert.", "If you ever get access to a real PPFD meter, for example at a club: measure the same spot and enter the value. Your phone is then calibrated for all future readings.")}</p>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;margin-bottom:0"><button type="button" class="zuruecksetzen" id="lmKalib">{t("Mit Messgerät kalibrieren", "Calibrate with a meter")}</button><button type="button" class="zuruecksetzen" id="lmKalibWeg">{t("Kalibrierung löschen", "Reset calibration")}</button><span class="teilen-info" id="lmKalibInfo"></span></p>
    </section>
    <script src="{p}licht-messen.js?v=1"></script>'''


SEITEN = [
    dict(datei="licht-messen.html", lang="de", gegenstueck="en/light-meter.html", bild="licht-rechner", og_typ="website",
         titel="Licht messen mit dem Handy: PPFD ohne Messgerät",
         beschreibung="Lichtstärke im Growzelt mit der Handykamera schätzen: Foto von einem weißen Blatt Papier machen, PPFD in µmol/m²/s und DLI ablesen. Kostenlos, ohne App, das Foto bleibt auf dem Handy.",
         h1="Licht messen mit dem Handy", intro="Wie viel Licht kommt bei deinen Pflanzen an? Ein Foto von einem weißen Blatt Papier reicht für eine gute Schätzung der PPFD, ohne App und ohne Messgerät.",
         inhalt=inhalt(False),
         links=[("licht-rechner.html", "Licht-Rechner", "Wie viel Watt und welche PPFD dein Zelt braucht."), ("ratgeber-led-watt-growzelt.html", "Wie viel Watt LED?", "Die kurze Antwort für jede Zeltgröße."), ("heute.html", "Grow-Guide heute", "Was heute in deinem Grow ansteht.")],
         faq=[("Wie genau ist die Messung mit dem Handy?", "Meist innerhalb von etwa ±30 %, je nach Handy. Das reicht, um zu sehen, ob dein Licht zu Keimling, Wachstum oder Blüte passt und ob die Ecken genug bekommen. Mit einer einmaligen Kalibrierung an einem echten Messgerät wird es deutlich genauer."),
              ("Warum ein weißes Blatt Papier?", "Das Papier verteilt das Licht gleichmäßig. Aus Belichtungszeit, Blende und ISO des Fotos und der Helligkeit des Papiers lässt sich ausrechnen, wie viel Licht darauf fällt."),
              ("Werden meine Fotos hochgeladen?", "Nein. Das Foto wird nur auf deinem Handy ausgewertet und nicht gespeichert."),
              ("Welche PPFD brauche ich?", "Grob: Keimlinge 100 bis 300, Wachstum 300 bis 600, Blüte 600 bis 900 µmol/m²/s. Mehr als etwa 1000 lohnt sich nur mit sehr gutem Klima und zusätzlichem CO₂.")]),
    dict(datei="en/light-meter.html", lang="en", gegenstueck="licht-messen.html", bild="en-light-calculator", og_typ="website",
         titel="Measure Grow Light With Your Phone: PPFD Without a Meter",
         beschreibung="Estimate the light in your grow tent with your phone camera: take a photo of a white sheet of paper and read PPFD in µmol/m²/s and DLI. Free, no app, the photo stays on your phone.",
         h1="Measure light with your phone", intro="How much light reaches your plants? A photo of a white sheet of paper is enough for a good PPFD estimate, no app and no meter needed.",
         inhalt=inhalt(True),
         links=[("light-calculator.html", "Light calculator", "How many watts and what PPFD your tent needs."), ("today.html", "Grow Guide today", "What's due in your grow today."), ("guides.html", "Guides", "Short answers to common grow questions.")],
         faq=[("How accurate is the phone measurement?", "Usually within about ±30 %, depending on the phone. That's enough to see whether your light fits seedlings, veg or flower and whether the corners get enough. A one-time calibration against a real meter makes it much more accurate."),
              ("Why a white sheet of paper?", "The paper spreads the light evenly. From the photo's shutter speed, aperture and ISO plus the brightness of the paper we can calculate how much light falls on it."),
              ("Are my photos uploaded?", "No. The photo is analysed only on your phone and not stored."),
              ("What PPFD do I need?", "Roughly: seedlings 100 to 300, veg 300 to 600, flower 600 to 900 µmol/m²/s. More than about 1000 only pays off with very good climate and added CO₂.")]),
]

if __name__ == "__main__":
    for s in SEITEN:
        (ROOT / s["datei"]).write_text(seite(s), encoding="utf-8")
        print("geschrieben:", s["datei"])
