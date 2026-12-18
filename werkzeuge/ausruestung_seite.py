#!/usr/bin/env python3
# ============================================================
# GROW-RECHNER – Ausrüstung vergleichen (ausruestung.html), NUR DEUTSCH
# Partnerlinks gibt es nur auf deutschen Seiten (CLAUDE.md), daher keine englische Fassung.
# Inhalt und Preise lädt ausruestung.js aus produkte-shop.json.
# Aufruf: python3 werkzeuge/ausruestung_seite.py && python3 werkzeuge/nachbearbeiten.py
# ============================================================
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from infoseiten import seite, ROOT

INHALT = '''
    <div id="arBox"><noscript><p>Für die Preise braucht es JavaScript.</p></noscript></div>
    <section class="card">
      <h2>So wählen wir aus</h2>
      <ul>
        <li>Grundlage ist deine Zeltgröße. Watt und Abluft rechnen wir genauso aus wie im <a href="setup-planer.html">Setup-Planer</a>.</li>
        <li>Preise kommen täglich aus dem Katalog von grow-shop24. Wir zeigen nur, was gerade lieferbar ist.</li>
        <li>Keine Samen, keine Stecklinge, kein Zubehör zum Konsum.</li>
        <li>Alles hier ist Werbung (Partnerlinks). Die Rechner, das Cockpit und das Tagebuch bleiben davon unabhängig und kostenlos.</li>
      </ul>
      <p><a class="teilen-knopf" href="setup-planer.html">Komplettes Setup mit Kosten planen →</a></p>
    </section>
    <script src="funktionen.js?v=1"></script>
    <script src="ausruestung.js?v=1"></script>'''

SEITE = dict(datei="ausruestung.html", lang="de", gegenstueck=None, bild="index", og_typ="website",
             titel="Grow-Ausrüstung vergleichen: Zelt, LED, Abluft nach Zeltgröße",
             beschreibung="Growzelt, LED, Abluft, Filter und Messgeräte passend zu deiner Zeltgröße, mit aktuellem Preis. Anzeige: Partnerlinks zu grow-shop24.",
             h1="Ausrüstung vergleichen",
             intro="Zeltgröße wählen und passende Geräte mit aktuellem Preis sehen. <span class=\"anzeige-label\">Anzeige</span>",
             inhalt=INHALT,
             links=[("setup-planer.html", "Setup-Planer", "Was du brauchst und was es kostet."), ("licht-rechner.html", "Licht-Rechner", "Wie viel Watt für deine Fläche."),
                    ("zelt-rechner.html", "Zelt- & Abluft-Rechner", "Welcher Lüfter passt.")])

if __name__ == "__main__":
    (ROOT / SEITE["datei"]).write_text(seite(SEITE), encoding="utf-8")
    print("geschrieben:", SEITE["datei"])
