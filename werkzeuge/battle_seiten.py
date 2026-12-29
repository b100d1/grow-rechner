#!/usr/bin/env python3
# Erzeugt die Battle-Seiten (nur Deutsch, der Battle gilt nur für Deutschland):
#   living-soil-battle.html  Infoseite für Teilnehmer: Battle-Modus Schritt für Schritt, Regeln kurz, FAQ
#   battle-jury.html         Jury-Seite: Battle-Pakete laden, vergleichen, bewerten, Rangliste (Logik: battle-jury.js)
# Logik im Tagebuch: battle-kern.js + battle.js, Stil: battle.css, Siegel: siegel-worker/
# Aufruf: python3 werkzeuge/battle_seiten.py  (danach nachbearbeiten.py)
#
# SICHTBAR = False: beide Seiten mit noindex, nicht in sitemap.xml / llms.txt / Menü.
# Wenn Daniel die Infoseite freigibt: SICHTBAR = True setzen, Skript laufen lassen. Dann bekommt die
# Infoseite index und einen Eintrag in sitemap.xml und llms.txt (die Jury-Seite bleibt immer noindex).
# Danach nachbearbeiten.py und IndexNow: python3 werkzeuge/indexnow.py living-soil-battle.html
import pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from infoseiten import seite, ROOT

SICHTBAR = False
NOINDEX = '\n  <meta name="robots" content="noindex, follow">'
CSS = '\n  <link rel="stylesheet" href="battle.css?v=5">'


def kopf_anpassen(html, noindex):
    html = html.replace('<meta name="viewport" content="width=device-width, initial-scale=1.0">',
                        '<meta name="viewport" content="width=device-width, initial-scale=1.0">' + (NOINDEX if noindex else ""), 1)
    return html.replace('<meta name="theme-color" content="#2f5e3b">', '<meta name="theme-color" content="#2f5e3b">' + CSS, 1)


SCHRITTE = [
    ("Einladung öffnen", "Von den Veranstaltern bekommst du deinen persönlichen Einladungslink. Tipp ihn an, dann erscheint im <a href=\"tagebuch.html\">Grow-Tagebuch</a> der Reiter „🏆 Battle“ mit deiner Startnummer. Hast du nur den Code? Trag ihn unten ein."),
    ("Battle-Grow anlegen", "Im Reiter „🏆 Battle“ legst du deinen Battle-Grow an, trägst Battle-Start, Wochen und Topfgröße ein und bestätigst, dass du mindestens 18 bist und in Deutschland wohnst."),
    ("Zettel drucken und Erinnerung holen", "Mit „Zettel drucken“ bekommst du für jede Woche einen Zettel mit deiner Startnummer. Mit „Erinnerung in den Kalender“ meldet sich dein Handy am vorletzten Tag jeder Battle-Woche. Hast du die Push-Nachricht vom Grow-Guide an, steht die Battle-Erinnerung auch dort drin."),
    ("Jede Woche fotografieren", "Tipp auf „📷 Aufnehmen“. Die Kamera zeigt einen Rahmen und das Foto der Vorwoche als Geisterbild. So stimmen Abstand und Winkel jede Woche. Zettel mit Nummer und Datum ins Bild, weißes Licht, kein Filter. Pflicht: ganze Pflanze von vorn und ein Blatt von oben, ab der Blüte dazu dieselbe Hauptblüte ganz nah."),
    ("Tagebuch führen", "Mindestens ein Eintrag pro Woche: gegossen, Beobachtung, Klima. Fehlt eine Woche, gibt es 1 Punkt Abzug. Hake jede Woche „nur mit Wasser gegossen“ an. Das einmalige Top-Dressing trägst du mit Datum, Inhalt und Menge im Battle-Bereich ein."),
    ("An die Jury senden", "Tipp auf „☁️ An die Jury senden“ und bestätige einmal dein Einverständnis. Dein Code steckt schon in der Einladung. Ab dann geht jedes neue Foto und jede fertige Woche automatisch zur Jury. Ohne Internet kannst du den Stand auch als Datei speichern und verschicken."),
    ("Sichern", "Deine Daten liegen nur auf deinem Handy. Mach im Battle jede Woche eine Sicherung („💾 Sicherung“) und leg die Datei in deine Cloud. So geht nichts verloren, auch nicht bei einem neuen Handy."),
]

REGELN = [
    ("Wer darf mitmachen?", "Nur ab 18 Jahren und mit Wohnsitz in Deutschland. Das Konsumcannabisgesetz (KCanG) wird eingehalten. Die Ernte darf weder verkauft noch verschenkt werden."),
    ("Topf und Erde", "Topf mit 25 bis 50 Litern. Gegossen wird nur mit Wasser. Ein einziges Top-Dressing ist erlaubt und muss mit Datum, Inhalt und Menge im Tagebuch stehen. Sonst keine Dünger und keine Zusätze."),
    ("Tagebuch", "Ein vollständiges Grow-Tagebuch beim Grow-Rechner über den ganzen Battle. Für jede fehlende Tagebuch-Woche 1 Punkt Abzug."),
    ("Fotos", "Jede Woche: ganze Pflanze von vorn mit immer gleichem Abstand, ein Blatt von oben, ab der Blüte dieselbe Hauptblüte ganz nah. Auf jedem Foto ein Zettel mit Startnummer und Datum. Weißes Licht, scharf, ohne Filter, keine KI-Bilder, nur Material aus diesem Battle. Fehlt das Foto für eine Wertungsrunde, gibt es dort 0 Punkte. Kein Konsum und keine Kinder in Bildern und Videos."),
    ("Bewertung", "Eine Jury mit bis zu 10 Mitgliedern vergibt in jeder Wertungsrunde 0 bis 10 Punkte, es zählt der Durchschnitt. Höchstens 100 Punkte: Wachstum 40, Gesundheit 30, Bud-Porn 30. Bei Gleichstand entscheidet zuerst Bud-Porn, dann Gesundheit."),
]


def info_inhalt():
    schritte = "".join(f'<li><b>{t}</b><br>{d}</li>' for t, d in SCHRITTE)
    regeln = "".join(f'<div class="bt-detail" style="margin:.5rem 0"><b>{t}</b><p style="margin:.3rem 0 0">{d}</p></div>' for t, d in REGELN)
    return f'''
    <section class="card">
      <h2>Worum es geht</h2>
      <p>Beim <b>Living Soil Battle 2027 „Back to the Roots“</b> wachsen bis zu 15 Pflanzen in lebendiger Erde um die Wette, nur mit Wasser. Start ist im Mai 2027. Veranstalter sind @mellow.liquid, @kingkonggrow_systems und @t_p_mystery_grow_shop. Eine Jury mit bis zu 10 Personen bewertet Wachstum, Gesundheit und die Blüten.</p>
      <p>Pflicht für alle Teilnehmer ist ein vollständiges Grow-Tagebuch hier beim Grow-Rechner. Damit das einfach geht, hat das Tagebuch einen <b>Battle-Modus</b>. Er zeigt dir jede Woche, was noch fehlt, hilft dir beim immer gleichen Foto und macht das Paket für die Jury.</p>
      <p style="margin-bottom:0;display:flex;gap:.6rem;flex-wrap:wrap"><a class="teilen-knopf" href="tagebuch.html">🏆 Zum Grow-Tagebuch</a><a class="zuruecksetzen" href="tagebuch.html?demo">🎬 Demo für Teilnehmer</a><a class="zuruecksetzen" href="battle-jury.html?demo">🎬 Demo für die Jury</a></p>
    </section>

    <section class="card">
      <h2>So nutzt du den Battle-Modus</h2>
      <ol class="bt-schritte" style="padding-left:1.3rem;display:grid;gap:.7rem">{schritte}</ol>
    </section>

    <section class="card" id="einladung">
      <h2>🏆 Einladung mit Code öffnen</h2>
      <p class="ideal" style="margin-top:0">Der Battle-Modus ist nur für eingeladene Teilnehmer. Trag hier deinen Teilnehmer-Code ein, dann öffnet sich dein Tagebuch mit dem Reiter „Battle“.</p>
      <form id="btEinlForm" style="display:flex;gap:.5rem;flex-wrap:wrap" onsubmit="event.preventDefault();var c=document.getElementById('btEinlCode').value.trim();if(c)location.href='tagebuch.html#battle='+encodeURIComponent(c);">
        <input id="btEinlCode" type="password" autocomplete="off" maxlength="120" placeholder="dein Teilnehmer-Code" aria-label="Teilnehmer-Code" style="flex:1;min-width:12rem">
        <button type="submit" class="teilen-knopf">Einladung öffnen</button>
      </form>
    </section>

    <section class="card">
      <h2>Was der Battle-Modus für dich prüft</h2>
      <ul>
        <li><b>Woche für Woche:</b> „Woche 5: 2 von 3 Fotos fehlen“, dazu Tagebuch und „nur Wasser“. Die Leiste zeigt alle Wochen: grün komplett, orange teilweise, rot verpasst.</li>
        <li><b>Foto-Hilfe:</b> Rahmen, Geisterbild der Vorwoche, Hinweis auf Zettel und weißes Licht. Nach dem Foto prüft das Tagebuch, ob das Bild zu dunkel, unscharf oder lila ist.</li>
        <li><b>Topf:</b> Warnung, wenn er nicht zwischen 25 und 50 Litern liegt.</li>
        <li><b>Dünger-Hinweis:</b> Schreibst du in eine Notiz etwas, das nach Dünger oder Zusatz klingt, erinnert dich das Tagebuch an die Regel.</li>
        <li><b>Erinnerung:</b> im Kalender, in der Push-Nachricht und als Hinweis, sobald eine Woche bald endet.</li>
        <li><b>Battle-Story:</b> eine schöne Zusammenfassung als Bild für deine Instagram-Story, mit deinem neuesten Foto und der Pflanze Woche für Woche.</li>
      </ul>
    </section>

    <section class="card">
      <h2>Fair für alle: Siegel und Zeitstempel</h2>
      <p>Jedes Battle-Foto bekommt beim Speichern einen Prüfwert (einen digitalen Fingerabdruck) und die Aufnahmezeit. Ist dein Handy online, holt das Tagebuch dazu ein <b>Siegel</b> von unserem Server: Der Server bestätigt mit seiner Uhrzeit, dass es genau dieses Foto zu dieser Zeit schon gab. Nach jeder Battle-Woche wird die ganze Woche so versiegelt, jede Woche hängt an der Vorwoche wie an einer Kette.</p>
      <p>Du kannst Einträge später noch ändern, zum Beispiel einen Tippfehler. Die Jury sieht dann aber „nachträglich geändert“. Fotos aus der Galerie gehen auch, die Jury sieht, dass sie nicht direkt mit der Kamera gemacht wurden, und von wann die Datei ist.</p>
      <p style="margin-bottom:0">Ehrlich gesagt: Das ist fälschungsarm, nicht fälschungssicher. Wer schummelt, fällt auf. Für alles Weitere zählt, wie im Regelwerk, die Vertrauensbasis.</p>
    </section>

    <section class="card">
      <h2>Die wichtigsten Regeln kurz</h2>
      {regeln}
      <p class="ideal" style="font-size:.88rem;margin-bottom:0">Verbindlich ist das Regelwerk der Veranstalter. Diese Seite fasst nur zusammen, was der Battle-Modus im Tagebuch prüft.</p>
    </section>

    <section class="card">
      <h2>Erst mal ausprobieren: die Demo</h2>
      <p>Mit Beispieldaten, ohne Code, dein echtes Tagebuch bleibt unberührt:</p>
      <ul><li><a href="tagebuch.html?demo">Demo für Teilnehmer</a>: Nr. 07 mitten im Battle, mit Aufgabenliste, Wochen, Kamera-Hilfe und Battle-Story.</li>
      <li><a href="battle-jury.html?demo">Demo für die Jury</a>: drei Beispiel-Teilnehmer, Vergleich, Bewertung und Rangliste.</li></ul>
    </section>

    <section class="card">
      <h2>Für die Jury</h2>
      <p style="margin-bottom:0">Die Jury lädt die Battle-Pakete auf der <a href="battle-jury.html">Jury-Seite</a>. Dort kommt nur rein, wer einen persönlichen Zugangscode von den Veranstaltern hat. Jede Bewertung ist mit dem Jury-Platz unterschrieben, gefälschte Bewertungen werden abgelehnt. Dort prüft sie Siegel und Prüfsummen, vergleicht alle Teilnehmer nebeneinander in derselben Woche und Ansicht, vergibt Punkte und erstellt die Rangliste als Bild für Instagram oder als PDF.</p>
    </section>

    <section class="card">
      <h2>Deine Daten</h2>
      <p style="margin-bottom:0">Dein Tagebuch bleibt auf deinem Handy. Für das Siegel geht nur der Prüfwert eines Fotos oder einer Woche an unseren Server. Erst wenn du auf „An die Jury senden“ tippst und einwilligst, speichern wir deinen Battle-Stand mit Fotos, damit die Jury ihn sieht. Nur die Jury kommt mit ihrem Zugangscode daran. Alles wird 60 Tage nach Battle-Ende automatisch gelöscht, auf Wunsch sofort. Mehr dazu im <a href="datenschutz.html#battle">Datenschutz</a>.</p>
    </section>'''


INFO_FAQ = [
    ("Muss ich mich anmelden?", "Nein. Das Grow-Tagebuch funktioniert ohne Konto. Deine Daten bleiben in deinem Browser auf deinem Handy."),
    ("Was passiert, wenn ich ein Foto vergesse?", "Das Tagebuch zeigt dir vor dem Wochenende, was noch fehlt, und erinnert dich. Ist die Woche vorbei, kannst du kein Foto mehr für diese Woche nachreichen. Fehlt das Foto für eine Wertungsrunde, gibt es dort 0 Punkte."),
    ("Kann ich ein Foto neu machen?", "Ja, während die Woche läuft. Es zählt immer das neueste Foto der Woche. Das alte bleibt im Tagebuch, du kannst es löschen."),
    ("Mein Handy war offline. Ist das schlimm?", "Nein. Das Siegel holt das Tagebuch nach, sobald du wieder online bist. Die Jury sieht dann eine etwas spätere Siegel-Zeit. Ein paar Stunden oder ein Tag sind kein Problem."),
    ("Wie bekommt die Jury meine Daten?", "Mit deinem Teilnehmer-Code sendest du deinen Stand direkt an die Jury, auf Wunsch automatisch. Ohne deine Einwilligung geht nichts raus. Ohne Internet geht es auch als Datei."),
    ("Wo bekomme ich den Teilnehmer-Code?", "Von den Veranstaltern, am besten gleich als Einladungslink. Jede Startnummer hat einen eigenen Code. Damit kann niemand unter deiner Nummer etwas senden."),
    ("Warum sehe ich im Tagebuch keinen Battle-Reiter?", "Der Reiter erscheint erst, wenn du deine Einladung geöffnet hast. Tipp deinen Einladungslink an oder trag den Code oben ein. Auf einem neuen Handy einfach noch einmal, oder die Sicherung laden."),
    ("Was ist, wenn mein Handy kaputt geht?", "Darum die wöchentliche Sicherung. Mit der Sicherungsdatei holst du auf dem neuen Handy unter Datensicherung alles zurück, auch die Fotos und Siegel."),
    ("Kann ich mehrere Pflanzen im Battle haben?", "Der Battle-Modus gilt für einen Grow. Hast du laut Regelwerk mehrere Battle-Pflanzen, leg für jede einen eigenen Grow an."),
]

JURY_INHALT = '''
    <div id="jury">
    <section class="card" id="jyLogin">
      <h2>🔐 Anmelden</h2>
      <p class="ideal" style="margin-top:0">Die Jury-Seite ist nur für die Jury. Jedes Jury-Mitglied hat einen eigenen Zugangscode oder einen persönlichen Link von den Veranstaltern.</p>
      <div class="eingaben">
        <div><label for="jyName">Dein Name</label><input id="jyName" type="text" maxlength="40" autocomplete="name" placeholder="z. B. Tobi"></div>
        <div><label for="jyCode">Zugangscode</label><input id="jyCode" type="password" maxlength="120" autocomplete="current-password" placeholder="wort-wort-wort-wort-1234"></div>
      </div>
      <label class="bt-check"><input type="checkbox" id="jyMerken" checked> Auf diesem Gerät angemeldet bleiben</label>
      <p style="margin:.7rem 0 0;display:flex;gap:.6rem;flex-wrap:wrap;align-items:center"><button type="button" class="teilen-knopf" id="jyAnmelden">Anmelden</button><span class="teilen-info" id="jyLoginInfo" aria-live="polite"></span></p>
    </section>
    <div id="jyBereich" hidden>
    <p class="jy-angemeldet" id="jyWer"></p>
    <section class="card">
      <h2>1. Teilnehmer <small class="ideal" id="jyAnzahl" style="font-size:.9rem"></small></h2>
      <p class="jy-serverzeile"><span id="jyServer"></span><button type="button" class="zuruecksetzen" id="jyNeu">🔄 Neu laden</button></p>
      <p class="ideal" style="margin:.3rem 0 .8rem">Die Teilnehmer senden ihren Stand direkt aus dem Tagebuch. Du siehst ihn hier automatisch, ohne Dateien.</p>
      <div class="jy-teilnehmer" id="jyTeilnehmer" style="margin-bottom:.8rem"></div>
      <details class="bt-klapp"><summary>Datei laden (Paket ohne Internet oder Bewertung eines anderen Jury-Mitglieds)</summary>
      <div class="jy-ablage" id="jyAblage">
        <p style="margin:0 0 .6rem">Battle-Pakete oder Bewertungs-Dateien (.json) hierher ziehen oder auswählen.</p>
        <label class="teilen-knopf tb-fotoknopf">📂 Dateien wählen<input id="jyDatei" type="file" accept="application/json,.json" multiple hidden></label>
        <p class="teilen-info" id="jyInfo" aria-live="polite" style="margin:.6rem 0 0"></p>
      </div>
      <p style="margin:.8rem 0 0"><button type="button" class="zuruecksetzen" id="jyLeeren">🗑 Geladene Dateien von diesem Gerät löschen</button></p>
      </details>
      <p class="ideal" style="font-size:.85rem;margin:.6rem 0 0">Jedes Paket wird geprüft: Prüfsumme, Prüfwert jedes Fotos, Server-Siegel jeder Woche und jedes Fotos, Kette der Wochen. Mehrere Pakete eines Teilnehmers werden zusammengeführt. Ändert sich eine versiegelte Woche zwischen zwei Paketen, steht das bei den Hinweisen. Alles bleibt in diesem Browser.</p>
    </section>

    <section class="card jy-nur" hidden>
      <h2>2. Nebeneinander vergleichen</h2>
      <div style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:end;margin-bottom:.8rem">
        <div><label for="jyWoche">Woche</label><select id="jyWoche" class="kein-segment"></select></div>
        <div class="segment" id="jyArt" role="group" aria-label="Ansicht"></div>
      </div>
      <div class="jy-grid" id="jyVergleich"></div>
    </section>

    <section class="card jy-nur" hidden>
      <h2>3. Bewerten</h2>
      <div class="eingaben">
        <div><label for="jyJuror">Dein Name (Jury)</label><input id="jyJuror" type="text" maxlength="40" placeholder="z. B. Tobi"></div>
        <div><label for="jyRunde">Wertungsrunde</label><select id="jyRunde" class="kein-segment"></select></div>
      </div>
      <p class="ideal" id="jyRundeInfo" style="margin:.6rem 0"></p>
      <div class="jy-grid" id="jyBewerten"></div>
      <details class="bt-klapp" style="margin-top:1rem"><summary>⚙️ Wertungsrunden einstellen</summary>
        <p class="ideal">Jede Runde ist ein Kriterium in einer bestimmten Battle-Woche. Standard: Wachstum 4 Runden (40 Punkte), Gesundheit 3 Runden (30), Bud-Porn 3 Runden (30). Die Wochen bitte mit den Veranstaltern abstimmen.</p>
        <div class="jy-runden" id="jyRunden"></div>
        <p class="ideal" id="jyRundenSumme" style="margin:.6rem 0"></p>
        <label class="bt-check"><input type="checkbox" id="jyStreng"> Streng: Fehlt irgendein Pflicht-Foto der Woche, gibt es 0 Punkte (sonst nur, wenn das Foto zur Runde fehlt).</label>
        <p style="margin:.6rem 0 0"><button type="button" class="zuruecksetzen" id="jyStandard">Standard wiederherstellen</button></p>
      </details>
      <details class="bt-klapp"><summary>👥 Bewertungen der Jury zusammenführen</summary>
        <p class="ideal">Bewertet jedes Jury-Mitglied auf dem eigenen Handy? Dann schickt jeder seine Bewertungs-Datei an eine Person. Die lädt alle Dateien oben bei „Datei laden“. Es zählt der Durchschnitt. Jede Datei ist vom Server mit dem Jury-Platz unterschrieben. Dateien ohne gültige Unterschrift werden nicht übernommen.</p>
        <p class="ideal" id="jyJuroren"></p>
        <p style="margin:0"><button type="button" class="teilen-knopf" id="jyExport">⬇ Meine Bewertung als Datei</button></p>
      </details>
    </section>

    <section class="card jy-nur" hidden>
      <h2>4. Rangliste</h2>
      <div id="jyRangliste"></div>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin:.6rem 0 0"><button type="button" class="teilen-knopf" id="jyBild">📲 Als Bild für Instagram</button><button type="button" class="zuruecksetzen" id="jyPdf">📄 Als PDF</button></p>
    </section>

    <section class="card jy-nur jy-filmkarte" hidden>
      <h2>🎬 Bud-Porn-Film</h2>
      <p class="ideal" style="margin-top:0">Der Film zum Battle: die Hauptblüten aller Teilnehmer Woche für Woche, mit Kamerafahrten, Lichteffekten und eigener Musik. Ist die Bewertung fertig, gibt es am Ende die Siegerehrung Platz 3, 2, 1. Entsteht direkt hier im Browser, im Hochformat für Instagram.</p>
      <label class="bt-check"><input type="checkbox" id="jyFilmTon" checked> Mit Musik</label>
      <p style="margin:.7rem 0 0"><button type="button" class="teilen-knopf" id="jyFilm">🎬 Film erstellen</button></p>
      <div id="jyFilmBox" hidden style="margin-top:.8rem"></div>
    </section>
    </div>
    </div>
    <script src="battle-kern.js?v=6"></script>
    <script src="battle-jury.js?v=7"></script>
    <script src="battle-film.js?v=1"></script>'''

SEITEN = [
    dict(datei="living-soil-battle.html", lang="de", bild="index", og_typ="article",
         titel="Living Soil Battle 2027: Battle-Modus im Grow-Tagebuch",
         beschreibung="So nutzt du beim Living Soil Battle 2027 das Grow-Tagebuch: Battle-Modus einschalten, Pflicht-Fotos mit Kamera-Hilfe, Tagebuch je Woche, Top-Dressing, Battle-Paket für die Jury. Ab 18, nur Deutschland.",
         h1="Living Soil Battle 2027 im Grow-Tagebuch", intro="Back to the Roots: lebendige Erde, nur Wasser, ein Tagebuch für alle. So nutzt du den Battle-Modus Schritt für Schritt.",
         inhalt=info_inhalt(), faq=INFO_FAQ, noindex=not SICHTBAR,
         links=[("tagebuch.html", "Grow-Tagebuch", "Hier schaltest du den Battle-Modus ein."), ("datensicherung.html", "Datensicherung", "Wöchentlich sichern und wiederherstellen."), ("battle-jury.html", "Jury-Seite", "Pakete prüfen, vergleichen und bewerten.")]),
    dict(datei="battle-jury.html", lang="de", bild="index", og_typ="website",
         titel="Battle-Jury: Pakete prüfen, vergleichen und bewerten",
         beschreibung="Jury-Werkzeug für Grow-Battles: Battle-Pakete aus dem Grow-Tagebuch laden, Siegel prüfen, alle Teilnehmer nebeneinander vergleichen, Punkte vergeben, Rangliste als Bild oder PDF.",
         h1="Battle-Jury", intro="Den Stand aller Teilnehmer sehen, prüfen, nebeneinander vergleichen und bewerten. Nur mit persönlichem Zugangscode.",
         inhalt=JURY_INHALT, noindex=True,
         links=[("living-soil-battle.html", "So funktioniert der Battle-Modus", "Die Anleitung für Teilnehmer.")]),
]


def eintragen():
    """Nur wenn SICHTBAR: Infoseite in sitemap.xml und llms.txt eintragen (einmalig)."""
    sm = ROOT / "sitemap.xml"; t = sm.read_text(encoding="utf-8")
    url = "https://grow-rechner.com/living-soil-battle.html"
    if url not in t:
        t = t.replace("</urlset>", f"  <url>\n    <loc>{url}</loc>\n  </url>\n</urlset>")
        sm.write_text(t, encoding="utf-8"); print("sitemap.xml: eingetragen")
    ll = ROOT / "llms.txt"; t = ll.read_text(encoding="utf-8")
    if "living-soil-battle.html" not in t:
        t = t.rstrip("\n") + "\n- [Living Soil Battle 2027 im Grow-Tagebuch](https://grow-rechner.com/living-soil-battle.html): Battle-Modus Schritt für Schritt (nur Deutschland)\n"
        ll.write_text(t, encoding="utf-8"); print("llms.txt: eingetragen")


if __name__ == "__main__":
    for s in SEITEN:
        (ROOT / s["datei"]).write_text(kopf_anpassen(seite(s), s["noindex"]), encoding="utf-8")
        print("geschrieben:", s["datei"])
    if SICHTBAR:
        eintragen()
