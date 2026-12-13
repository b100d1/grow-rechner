#!/usr/bin/env python3
# Erzeugt das Abgabebuch für Anbauvereinigungen: verein-abgabebuch.html (nur DE, KCanG)
# Logik: abgabebuch.js. Aufruf: python3 werkzeuge/abgabebuch_seite.py  (danach nachbearbeiten.py)
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from infoseiten import seite, ROOT

STIL = """
    <style>
      .ab-tab{width:100%;border-collapse:collapse;font-size:.92rem}
      .ab-tab th,.ab-tab td{text-align:left;padding:.45rem .4rem;border-bottom:1px solid var(--border);vertical-align:middle}
      .ab-tab th{font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
      .ab-balken{height:8px;border-radius:4px;background:var(--border);overflow:hidden;margin-bottom:.2rem;max-width:160px}
      .ab-balken span{display:block;height:100%}
      .ab-u21{font-size:.7rem;font-weight:700;color:#0b120d;background:#f1c36b;border-radius:6px;padding:.05rem .35rem;margin-left:.3rem}
      .ab-klein{background:none;border:1px solid var(--border);color:var(--muted);border-radius:8px;padding:.15rem .5rem;font-size:.8rem;cursor:pointer}
      .ab-fehler,.ab-hinweis,.ab-ok{margin:.35rem 0;padding:.55rem .8rem;border-radius:10px;font-size:.93rem}
      .ab-fehler{background:rgba(224,122,79,.15);border:1px solid #e07a4f}
      .ab-hinweis{background:rgba(241,195,107,.12);border:1px solid #f1c36b}
      .ab-ok{background:rgba(155,225,93,.12);border:1px solid var(--accent)}
      #abChargenListe{padding-left:1.1rem}#abChargenListe li{margin:.35rem 0}
      .ab-scroll{overflow-x:auto}
      @media print{.kopfleiste,.app-leiste,footer,.ab-nicht-drucken,header p{display:none!important}.card{break-inside:avoid;border:1px solid #999}}
    </style>"""


def inhalt():
    return STIL + '''
    <div id="abgabebuch">
    <section class="card ab-nicht-drucken" style="border-left:6px solid #f1c36b">
      <p style="margin:0"><strong>Beta, kostenlos.</strong> Alle Daten bleiben nur in diesem Browser auf diesem Gerät, nichts geht an uns. Die Aufzeichnungen müssen <strong>5 Jahre</strong> aufbewahrt werden: Exportiere deshalb regelmäßig ein Backup und die CSV-Datei. Keine Rechtsberatung, maßgeblich sind das KCanG und die Vorgaben eurer Landesbehörde.</p>
      <p class="ideal" id="abZahl" style="text-align:left;margin:.5rem 0 0"></p>
    </section>

    <section class="card ab-nicht-drucken">
      <h2>Abgabe erfassen</h2>
      <div class="eingaben">
        <div><label for="abMitglied">Mitglied</label><select id="abMitglied"></select></div>
        <div><label for="abArt">Was</label><select id="abArt"><option value="cannabis">Cannabis</option><option value="samen">Samen</option><option value="stecklinge">Stecklinge</option></select></div>
        <div id="abChargeFeld"><label for="abCharge">Charge</label><select id="abCharge"></select></div>
        <div><label for="abMenge" id="abMengeLabel">Menge (Gramm)</label><input id="abMenge" type="number" inputmode="decimal" min="0" step="0.1"></div>
        <div><label for="abDatum">Datum</label><input id="abDatum" type="date"></div>
      </div>
      <div id="abPruefung" aria-live="polite"></div>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;margin-bottom:0"><button type="button" class="teilen-knopf" id="abSpeichern">Abgabe speichern</button><span class="teilen-info" id="abInfo" aria-live="polite"></span></p>
    </section>

    <section class="card">
      <h2>Monatskonto</h2>
      <p class="ab-nicht-drucken" style="margin-top:0"><label for="abMonat" style="font-weight:700">Monat</label> <input id="abMonat" type="month"></p>
      <div class="ab-scroll" id="abKonto"></div>
      <h3>Abgaben im Monat</h3>
      <div class="ab-scroll" id="abListe"></div>
    </section>

    <section class="card ab-nicht-drucken">
      <h2>Mitglied hinzufügen</h2>
      <div class="eingaben">
        <div><label for="mVorname">Vorname</label><input id="mVorname" type="text" maxlength="60" autocomplete="off"></div>
        <div><label for="mNachname">Nachname</label><input id="mNachname" type="text" maxlength="60" autocomplete="off"></div>
        <div><label for="mJahr">Geburtsjahr</label><input id="mJahr" type="number" inputmode="numeric" min="1920" max="2010" placeholder="z. B. 1985"></div>
        <div><label for="mGeburt">Geburtsdatum <small>(nur nötig, wenn das Mitglied dieses Jahr 21 wird)</small></label><input id="mGeburt" type="date"></div>
        <div><label for="mNr">Mitgliedsnummer <small>(optional)</small></label><input id="mNr" type="text" maxlength="20" autocomplete="off"></div>
      </div>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;margin-bottom:0"><button type="button" class="teilen-knopf" id="abMitgliedNeu">Mitglied speichern</button><span class="teilen-info" id="mInfo" aria-live="polite"></span></p>
    </section>

    <section class="card ab-nicht-drucken">
      <h2>Chargen</h2>
      <p class="ideal" style="text-align:left;margin-top:0">Eine Charge ist eine Ernte einer Sorte mit gemessenem, durchschnittlichem THC-Gehalt. Er wird bei jeder Abgabe mit dokumentiert.</p>
      <div class="eingaben">
        <div><label for="cSorte">Sorte</label><input id="cSorte" type="text" maxlength="60" placeholder="z. B. Gelato"></div>
        <div><label for="cThc">THC-Gehalt (%)</label><input id="cThc" type="number" inputmode="decimal" min="0" max="40" step="0.1"></div>
        <div><label for="cCbd">CBD-Gehalt (%) <small>(optional)</small></label><input id="cCbd" type="number" inputmode="decimal" min="0" max="40" step="0.1"></div>
        <div><label for="cErnte">Erntedatum <small>(optional)</small></label><input id="cErnte" type="date"></div>
        <div><label for="cBestand">Menge der Charge in g <small>(optional)</small></label><input id="cBestand" type="number" inputmode="decimal" min="0" step="1"></div>
      </div>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center"><button type="button" class="teilen-knopf" id="abChargeNeu">Charge anlegen</button><span class="teilen-info" id="cInfo" aria-live="polite"></span></p>
      <ul id="abChargenListe"></ul>
    </section>

    <section class="card ab-nicht-drucken">
      <h2>Export und Backup</h2>
      <p style="margin-top:0">Für die Jahresmeldung bis zum <strong>31. Januar</strong>: alle Abgaben eines Jahres als CSV (Excel, LibreOffice). Prüfe, welches Format eure Behörde verlangt.</p>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center">
        <label for="abJahr" style="font-weight:700">Jahr</label> <select id="abJahr" style="width:auto"></select>
        <button type="button" class="teilen-knopf" id="abCsv">Abgaben als CSV</button>
        <button type="button" class="zuruecksetzen" id="abDrucken">Monat drucken</button>
      </p>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;margin-bottom:0">
        <button type="button" class="teilen-knopf" id="abBackup">Backup speichern</button>
        <label class="zuruecksetzen" style="cursor:pointer">Backup laden<input id="abImport" type="file" accept="application/json,.json" hidden></label>
      </p>
    </section>
    </div>
    <script src="abgabebuch.js?v=1"></script>'''


S = dict(datei="verein-abgabebuch.html", lang="de", bild="verein", og_typ="website",
         titel="Abgabebuch für Anbauvereine: Abgaben nach KCanG dokumentieren",
         beschreibung="Kostenloses Abgabebuch für Cannabis-Anbauvereinigungen: Abgaben an Mitglieder erfassen, Tages- und Monatsgrenzen nach § 19 KCanG automatisch prüfen, Chargen mit THC-Gehalt, CSV-Export für die Jahresmeldung. Daten bleiben im Browser.",
         h1="Abgabebuch für Anbauvereine",
         intro="Abgaben an Mitglieder erfassen und automatisch gegen die Grenzen aus dem KCanG prüfen: 25 g am Tag, 50 g im Monat, unter 21 höchstens 30 g mit maximal 10 % THC. Mit Monatskonto und Export für die Jahresmeldung.",
         inhalt=inhalt(),
         links=[("verein.html", "Vereins-Planer", "Fläche, Pflanzen, Ertrag und Kosten für euren Verein."), ("fuer-vereine.html", "Infos für Vereine", "Was der Grow-Rechner für Anbauvereine bietet."), ("duenger-rechner.html", "Dünger-Rechner", "Düngermengen für große Wassermengen.")],
         faq=[("Was muss bei jeder Abgabe dokumentiert werden?", "Nach § 26 KCanG unter anderem Name, Vorname und Geburtsjahr des Mitglieds, Datum, Menge in Gramm und der durchschnittliche THC-Gehalt. Die Aufzeichnungen sind 5 Jahre aufzubewahren, die Angaben des Vorjahres gehen bis zum 31. Januar an die zuständige Behörde."),
              ("Welche Grenzen prüft das Abgabebuch?", "Höchstens 25 g pro Tag und 50 g pro Kalendermonat je Mitglied. Für Mitglieder unter 21 höchstens 30 g im Monat und nur Cannabis mit höchstens 10 % THC. Bei Vermehrungsmaterial höchstens 7 Samen oder 5 Stecklinge im Monat, gemischt zusammen höchstens 5."),
              ("Wo werden die Daten gespeichert?", "Nur im Browser auf dem Gerät, auf dem ihr das Abgabebuch nutzt. Es gibt keinen Server und kein Konto. Deshalb regelmäßig ein Backup speichern, zum Beispiel auf einem USB-Stick, und nicht den Browser-Verlauf samt Website-Daten löschen."),
              ("Ersetzt das eine Vereinssoftware?", "Für kleine Vereine kann es den Start erleichtern. Es ist keine Rechtsberatung und keine geprüfte Fachsoftware. Maßgeblich sind das KCanG und die Vorgaben eurer Landesbehörde.")])

if __name__ == "__main__":
    (ROOT / S["datei"]).write_text(seite(S), encoding="utf-8")
    print("geschrieben:", S["datei"])
