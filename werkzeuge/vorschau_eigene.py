#!/usr/bin/env python3
"""Rendert die festen Vorschaubilder der Rechner und Startseiten (vorschau/<name>.jpg)
im dunklen Grow-Room-Look. Aufruf: python3 werkzeuge/vorschau_eigene.py
Danach die Version ?v= der Bilder in HTML und Generatoren erhöhen (VERSION unten)."""
import json, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VERSION = 4
# datei: (h1, zeile, thema)
BILDER = {
    "index": ("Dein Grow. Durchgerechnet.", "Über 30 Rechner, Dünge-Schemata, Diagnose und Grow-Tagebuch. Alles an einem Ort.", "setup"),
    "en-index": ("Your grow. Calculated.", "30+ calculators, feeding charts, diagnosis and a grow diary. All in one place.", "setup"),
    "diagnose": ("Mangel-Diagnose", "Blatt-Symptome anklicken und sehen, was der Pflanze fehlt.", "mangel"),
    "en-diagnosis": ("Deficiency Diagnosis", "Click the leaf symptoms and see what your plant is missing.", "mangel"),
    "duenger-rechner": ("Dünger-Rechner", "Über 35 Dünge-Schemata in ml pro Liter. Mit Stärke in Prozent und Kalender.", "duenger"),
    "en-nutrient-calculator": ("Nutrient Calculator", "35+ feeding charts in ml per liter. Adjustable strength and calendar.", "duenger"),
    "dwc-rechner": ("DWC-Rechner", "Nährlösung, Luftpumpe und Wasserwechsel für dein DWC-System.", "giessen"),
    "en-dwc-calculator": ("DWC Calculator", "Nutrient solution, air pump and water changes for your DWC system.", "giessen"),
    "ec-rechner": ("Wasser- & EC-Mischrechner", "Leitungswasser und Osmose mischen und den Ziel-EC treffen.", "giessen"),
    "en-ec-calculator": ("Water & EC Mixing Calculator", "Mix tap and RO water and hit your target EC.", "giessen"),
    "giess-rechner": ("Gieß-Rechner", "Wie viel Wasser deine Pflanzen pro Tag brauchen, je Topf und Phase.", "giessen"),
    "en-watering-calculator": ("Watering Calculator", "How much water your plants need per day, by pot and phase.", "giessen"),
    "trocknungs-rechner": ("Trocknungs-Rechner", "Temperatur, Luftfeuchte und Tage bis zum perfekten Trocknen.", "ernte"),
    "en-drying-calculator": ("Drying Calculator", "Temperature, humidity and days to a perfect dry.", "ernte"),
    "erntezeit-rechner": ("Erntezeit-Rechner", "Wann deine Pflanzen reif sind. Indoor und outdoor.", "ernte"),
    "en-harvest-calculator": ("Harvest Calculator", "When your plants are ready. Indoor and outdoor.", "ernte"),
    "ertrags-rechner": ("Ertrags-Rechner", "Was dein Zelt mit deiner Lampe ungefähr bringt.", "ernte"),
    "en-yield-calculator": ("Yield Calculator", "Roughly what your tent and light will produce.", "ernte"),
    "stromkosten-rechner": ("Stromkosten-Rechner", "Was Lampe, Abluft und Co. pro Grow wirklich kosten.", "licht"),
    "en-electricity-cost-calculator": ("Electricity Cost Calculator", "What your light, fan and gear really cost per grow.", "licht"),
    "kosten-rechner": ("Grow-Kosten-Rechner", "Ausrüstung, Strom und Verbrauch. Die Kosten pro Grow auf einen Blick.", "setup"),
    "en-grow-cost-calculator": ("Grow Cost Calculator", "Gear, power and supplies. Your cost per grow at a glance.", "setup"),
    "licht-rechner": ("Licht-Rechner", "PPFD, DLI und Watt pro Fläche für deine LED.", "licht"),
    "en-light-calculator": ("Grow Light Calculator", "PPFD, DLI and watts per area for your LED.", "licht"),
    "setup-planer": ("Setup-Planer", "Zelt, Lampe, Abluft und Töpfe passend zusammenstellen.", "setup"),
    "en-setup-planner": ("Setup Planner", "Match tent, light, fan and pots the right way.", "setup"),
    "vpd-rechner": ("VPD-Rechner", "Temperatur und Luftfeuchte richtig einstellen, für jede Phase.", "klima"),
    "en-vpd-calculator": ("VPD Calculator", "Dial in temperature and humidity for every phase.", "klima"),
    "klima-rechner": ("Heizung- & Kühlung-Rechner", "Wie viel Heiz- oder Kühlleistung dein Growraum braucht.", "klima"),
    "en-heating-cooling-calculator": ("Heating & Cooling Calculator", "How much heating or cooling your grow room needs.", "klima"),
    "zelt-rechner": ("Zelt- & Abluft-Rechner", "Die passende Abluft und den Aktivkohlefilter für dein Zelt.", "abluft"),
    "en-grow-tent-calculator": ("Tent & Ventilation Calculator", "The right fan and carbon filter for your tent.", "abluft"),
    "verein": ("Vereins-Planer", "Fläche, Pflanzen, Ertrag und Kosten für deinen Anbauverein.", "verein"),
}

def main():
    auftraege = [dict(datei=f"{d}.jpg", h1=h, zeile=z, thema=t,
                      lang="en" if d.startswith("en-") else "de",
                      dach="Grow Calculator" if d.startswith("en-") else "Grow-Rechner")
                 for d, (h, z, t) in BILDER.items()]
    job = ROOT / "werkzeuge" / ".vorschau-eigene.json"
    job.write_text(json.dumps(auftraege, ensure_ascii=False), encoding="utf-8")
    subprocess.run(["node", str(ROOT / "werkzeuge" / "vorschau_render.js"), str(job)], check=True)
    job.unlink()
    # Version der festen Bilder überall angleichen
    namen = "|".join(map(re.escape, BILDER))
    muster = re.compile(r"vorschau/(" + namen + r")\.jpg(\?v=\d+)?(?=[\"'\s<)])")
    n = 0
    for p in list(ROOT.rglob("*.html")) + list((ROOT / "werkzeuge").glob("*.py")):
        if "node_modules" in p.parts or p.name == "vorschau_eigene.py":
            continue
        t = p.read_text(encoding="utf-8")
        neu = muster.sub(lambda m: f"vorschau/{m[1]}.jpg?v={VERSION}", t)
        if neu != t:
            p.write_text(neu, encoding="utf-8"); n += 1
    print("Dateien mit neuer Bildversion:", n)

if __name__ == "__main__":
    main()
