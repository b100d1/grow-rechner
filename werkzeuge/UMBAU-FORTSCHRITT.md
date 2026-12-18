# Umbau „Übersichtlicher“ (Auftrag von Daniel, 15.12.2026: „Mach alles“)

Ziel: Ein Grow-Assistent legt alles auf einmal an, ein gemeinsames Grow-Profil für alle Rechner,
ein Cockpit statt vieler Einzelseiten, Tagebuch mit Reitern, aufgeräumte Startseite, Einfach/Profi-Schalter.
Immer DE + EN, testen (Playwright), nachbearbeiten.py, Commit + Push, IndexNow. Falls Kontingent nicht reicht:
am Donnerstag 17.12. hier weitermachen (Erinnerung eingeplant).

| Nr | Schritt | Dateien | Status |
|---|---|---|---|
| 2 | Gemeinsames Grow-Profil (grow-profil.js), füllt Rechner vor | grow-profil.js | ✅ 15.12. |
| 1 | Grow-Assistent | grow-starten.html, en/start-grow.html, grow-assistent.js | ✅ 15.12. |
| 1b | Assistent übersichtlicher: Startauswahl (neu/ändern), 4 Abschnitte + Prüfen, Ändern-Links, Prüfung der Eingaben, Abbrechen, Zwischenstand; Willkommenskarte auf heute.html (grow-willkommen.js); Mein Grow verlinkt den Assistenten | grow-assistent.js, grow-willkommen.js, heute_seite.py, mein-grow.html | ✅ 16.12. (PR) |
| 3 | Cockpit: heute.html heißt jetzt Cockpit (H1, Titel, Menü oben + App-Leiste), cockpit.js mit Schnellzugriff und „Passt gerade“ je Phase; Mein Grow bleibt für Termine/Düngung | cockpit.js, heute_seite.py, menue.js, wegweiser.js | ✅ 16.12. |
| 4 | Tagebuch mit Reitern (Heute, Verlauf, Auswertung, Technik), Zuordnung per data-reiter im Generator | tagebuch-reiter.js, tagebuch_seiten.py | ✅ 16.12. |
| 5 | Startseite: erster Knopf „Grow starten“, mit Grow „Mein Cockpit“ + Cockpit-Banner oben; Kacheln Grow starten + Cockpit | startseite_neu.py, startseite.js | ✅ 16.12. |
| 6 | Einfach/Profi-Schalter: im Menü (Fuß) und auf der Startseite (Bereiche-Leiste); Einfach blendet Spezial-Werkzeuge aus, neue Besucher starten mit Einfach | menue.js | ✅ 16.12. |
| – | Abschluss: alle Schritte in PR 2; nach Merge IndexNow | | ✅ 16.12. (PR) |

## Runde 2 (16.12.2026, „Erledige das alles so wie du willst“)

| Nr | Schritt | Dateien | Status |
|---|---|---|---|
| 1 | Neuheiten-Fenster nicht mehr bei Erstbesuch (grow-rechner:modus zählt nicht als Besuch) | neuigkeiten.js | ✅ |
| 2 | Eine Rechnung für alle: growPlanLesen nimmt zuerst den Grow-Guide (gleiches Modell wie Cockpit). Mein Grow = Reiter „Plan & Termine“ im Cockpit, ohne doppelte Aufgaben und altes Tagebuch-Formular | duenger-vorlagen.js, mein-grow.html, en/my-grow.html, wegweiser.js | ✅ |
| 3 | Startseite: kein Grow-Guide, Zwilling, Countdown mehr; Banner zeigt „heute gießen · N Aufgaben“ | startseite.js, startseite_neu.py, startseite_quelle_*.html | ✅ |
| 4 | Cockpit: Reiter Heute / Plan & Termine; Erinnerungen (Push + App-Symbol) zugeklappt; ohne Grow nur der Assistent (Keimdatum-Formular auf Wunsch); Zwilling/Countdown unter dem Schnellzugriff | heute_seite.py, cockpit.js, grow-willkommen.js | ✅ |
| 5 | Rechner: Ergebnis-Leiste über der App-Leiste, auch nach Scrollen; Erklärtexte unter dem Ergebnis zugeklappt („Mehr erfahren“) | rechner-layout.js | ✅ |
| 6 | Düngeschema-Wochenseiten: Wochen-Leiste oben, mit Grow „deine Woche“ markiert | schema_wochen.py | ✅ |

## Cockpit: Zeltwerte und Wächter-Foto (16.12.)

| Was | Dateien | Stand |
|---|---|---|
| Karte „Im Zelt gerade“ oben im Cockpit: Temperatur, Luftfeuchte, VPD, Licht mit „passt / zu hoch / zu niedrig“ je Phase, ein Rat, letztes Foto (Kamera 1 + 2), letzte Meldung, Profi: Min/Max 24 Std. Quelle: Fernblick-Worker (eigener Fernblick oder zuletzt geöffneter Fernblick-Link). Ohne Wächter: letzte Tagebuch-Werte + Link einfügen | zelt-jetzt.js, heute_seite.py | ✅ |
| Wächter schickt das Fernblick-Foto alle 10 statt 60 Minuten (Worker erlaubt ab 9 Min.), Texte + Datenschutz angepasst | zeltwaechter.js, neue_werkzeuge_seiten.py, datenschutz.html, en/privacy.html | ✅ |
| Extras (Daniel: „Erledige alles“): Ins Tagebuch übernehmen (Werte + Foto), Licht-Check nach Phase (Lichtstunden aus dem Fernblick), 24-Std.-Kurve (Profi), Wachstum im Vergleich (ein Foto pro Tag in IndexedDB grow-rechner-zeltfotos, daneben vor ~7 Tagen), Zeltwerte der letzten 12 Std. in der Morgen-Nachricht (sw.js liest /zelt-kennung.json aus dem Guide-Cache). Wächter schickt das Fernblick-Foto jetzt eigenständig alle 10 Min. | zelt-jetzt.js, sw.js, zeltwaechter.js, waechter-tagebuch.js | ✅ |

## Runde 3 (16.12.): Seite für Besucher rundum verbessern
- Setup-Planer: Knopf „Mit diesem Setup Grow starten“ füllt den Assistenten vor (grow-starten.html?ort=…&zelt=…&watt=…). grow-assistent.js liest die URL (vonUrl), Entwurf wird dann übersprungen.
- Startseite: leere „Meine Startseite“ steht für neue Besucher unten statt oben. Suche findet jetzt auch Ratgeber und Diagnose-Chips, einfacher Wortstamm. Kürzerer Platzhalter.
- Cockpit ohne Grow: Reiter ausgeblendet (außer alter Erntezeit-Plan).
- Dünger-Rechner: Gießwasser-Karte direkt nach dem Ergebnis.
- Teilen: nur der erste Knopf grün, Rest dezent (teilen-neben).
- menue.js v40, CACHE v123.
- Ideen für später: doppelte „Passende Rechner“/„Passt dazu“ zusammenlegen, Ratgeber-Übersicht nach Themen mit Diagnose-Links.

## Runde 4 (16.12.): Ideen aus Runde 3
- „Passende Rechner“ und „Passt dazu“ sind auf 135 Seiten eine Karte: nachbearbeiten.py hängt die Liste als „Mehr zum Thema“ in die vorhandene Karte (ohne doppelte Links). Seiten ohne eigene Karte behalten „Passt dazu“.
- Ratgeber-Übersicht (ratgeber.html, en/guides.html) nach Themen geordnet, oben „Problem an der Pflanze?“ mit 12 Diagnose-Chips. Gruppen in werkzeuge/ratgeber_gruppen.py.
- CACHE v124.

## Runde 5 (16.12.): Cockpit und Tagebuch
- Teilen-Knöpfe im dunklen Modus wieder lesbar (Spezifität in teilen-extra.js, v4).
- Cockpit mit Grow: feste Liste „Direkt ausrechnen“ wird ausgeblendet (Schnellzugriff + „Passt gerade“ reichen). Ohne Grow bleibt sie.
- „Grow beenden/löschen“ in grow-guide.js jetzt zugeklappt (<details id="ggVerwalten">), bei #ggPlatz offen.
- Einführung beim ersten Cockpit-Besuch (grow-rechner:cockpit-tour).
- Schnellzugriff „📷 Foto von heute“: Kamera, Foto als Tagebuch-Eintrag (tagebuch2 + IndexedDB grow-rechner-fotos).
- grow-guide.js v10, cockpit.js v3, CACHE v126.
- Willkommens-Karte für Erstbesucher (willkommen-tour.js, von menue.js geladen, Key grow-rechner:willkommen): Startseite nach 1,2 s, andere Seiten nach 8 s oder beim Scrollen. Nicht im Assistenten, Cockpit, eingebettet, Rechtsseiten.
- Fehler behoben: neuigkeiten.js zeigte „Neu seit deinem letzten Besuch“ schon beim Erstbesuch auf Rechnern (zuletzt/bewaesserung zählten als „war schon da“). Jetzt gleiche Whitelist wie Einfach/Profi. neuigkeiten.js v10, menue.js v42, CACHE v128.

## Runde 6 (16.12.): Neue Funktionen
- cockpit-extras.js: ⚠️ Frühwarnung (Tagebuch-Werte 7 Tage: pH, Temp, RF, VPD je Phase; Dünger-Vorrat ≤ 2 Wochen) und 📆 Wochenrückblick (So/Mo, Key grow-rechner:rueckblick).
- vorrat.js im Dünger-Rechner (DE + EN): Flaschen mit Restmenge und Verbrauch pro Woche, „Aus dem Ergebnis übernehmen“. Key grow-rechner:vorrat.
- tagebuch-extras.js: 🪴 einzelne Pflanzen (grow.pflanzen, eintrag.pflanze, Filter) und ⚖️ Ernte-Waage (grow.ernte, g/W, g/m², Vergleich). tagebuch.js v15 exportiert speichern, alles, pflanzeFilter.
- Neue Seite Urlaubs-Check (urlaubs-check.html / en/vacation-check.html, urlaubs-check.js), in Sitemap, llms.txt, Startseiten.
- Training-Helfer gab es schon (Tagesaufgaben toppen, lst-auto, entlauben mit Skizze).
- neuigkeiten.js STAND 10, menue.js v43, CACHE v130.

## 17.12.: „Grow beenden“ leichter finden (Daniel hat es nicht gefunden)
- Cockpit: Kachel „🏁 Beenden“ im Schnellzugriff, öffnet #ggVerwalten.
- heute.html#ggVerwalten klappt den Bereich auf und scrollt hin (grow-guide.js v11).
- Tagebuch: „🏁 Grow beenden“ und „✏️ Angaben ändern“ direkt unter der Grow-Auswahl (vorher nur im Reiter Technik).
- Assistent: dritte Wahl „🏁 Grow beenden“ (grow-assistent.js v5). cockpit.js v4, CACHE v131.

## Runde 7: Pflanzen-Ansicht im Cockpit (17.12.)
- cockpit-pflanze.js: Knopfleiste, Pflanzenkarte (Name, Foto, Tag/Phase/Ernte, Phasenbalken), „Aktueller Status“, „Nächste Aktion“.
- Status-Karte mit Umschalter „Live-Sensor“ / „Eingetragen“ (Key grow-rechner:status-quelle). Live kommt vom Zeltwächter (zelt-jetzt.js meldet Event zelt:live / window.ZELT_LIVE) oder direkt per Bluetooth-Thermometer (ble-sensor.js wird bei Bedarf geladen).
- neuigkeiten STAND 11, menue.js v44, CACHE v132.

## 17.12.: Seite übersichtlicher („nicht so zusammengewürfelt“)
- Rechner (rechner-layout.js v3): unter dem Ergebnis nur noch 2 Bereiche mit Aufklappern: 🧰 Mehr Werkzeuge (Karten mit Eingaben) und 📚 Gut zu wissen (Text + FAQ). Ausrüstung, Newsletter, Passende Rechner, Teilen bleiben.
- Cockpit (cockpit-ordnung.js, läuft zuletzt): feste Reihenfolge Pflanze, Heute zu tun, EIN Klima-Block, Schnellzugriff + Passt gerade, Zwilling + Countdown nebeneinander, Erinnerungen. „Nächste Aktion“ entfällt, Symbolleiste beschriftet, Überschriften einheitlich.
- Startseite: „⭐ Am meisten genutzt“ (6 Rechner), darunter „🧰 Alle Werkzeuge“ mit Reitern (ein Bereich sichtbar, gemerkt in grow-rechner:start-reiter), „Dein Grow & Genetik“ aufgeteilt in Grow begleiten, Genetik, Für Vereine (nur DE). start-neu.js v6, css v3. PC-Höhe 4364 → 2899 px.

## 17.12.: Tagebuch übersichtlicher
- Fehler behoben: rechner-layout.js (v4) gruppiert keine Karten mit data-reiter mehr (vorher landeten Karten aller Reiter in „Mehr Werkzeuge“ auf jedem Reiter).
- Formular: zwei Spalten, Reihenfolge Datum/Wasser, Temp/RF, EC/pH, VPD als Zeile, Blatt-Temperatur + PPFD zugeklappt (≈ 1356 → 966 px).
- tagebuch-ordnung.js: Verlauf zeigt 5 Einträge + „Ältere anzeigen“, Genetik-Bibliothek und Abzeichen zugeklappt, Grow-teilen-Häkchen linksbündig.

## 17.12.: Neue Startseite v2 live (Daniel: „Ja los“)
- startseite_neu.py baut jetzt bauen_v2 (alte Version mit --alt). start-v2.css v2 / start-v2.js v1, Vorschau-Seite gelöscht, CACHE v135.
- Aufbau: Kopf (Suche + 3 Schnellaufgaben), Dein Bereich (Grow-Karte mit einem Cockpit-Knopf oder Start-Karte, Favoriten), Beliebte Rechner (2er-Raster, ohne Favoriten), Alle Werkzeuge (Themen zum Aufklappen), Neu dabei, Ratgeber, Newsletter, Über Grow-Rechner.

## Plattform-Umbau, Etappe 1 (17.12.2026): Navigation, Seitenstruktur, Startseite
Plan und Bestandsaufnahme: Claude Doc „Plattform-Umbau: Bestandsaufnahme und Etappenplan“.
- **Eine Liste für alles:** `werkzeuge/bereiche.py` hält die 7 Rechner-Themen (KATEGORIEN), die Bereiche (BEREICHE) und die Symbole.
  Daraus entstehen: Datenblock in menue.js (zwischen `// BEREICHE-START` und `// BEREICHE-ENDE`), rechner.html / en/calculators.html,
  mein-bereich.html / en/my-area.html und die Startseite (startseite_neu.py importiert bereiche.py). Neuer Rechner: dort eintragen,
  dann `python3 werkzeuge/bereiche.py && python3 werkzeuge/startseite_neu.py && python3 werkzeuge/nachbearbeiten.py`.
- **Handy:** feste Leiste unten mit Home · Rechner · Mein Grow · Diagnose · Mehr (wegweiser.js). „Mehr“ öffnet ein Blatt mit allen Bereichen
  (menue.js, `window.GR_BEREICHE_OEFFNEN`). Kopfleiste am Handy nur Logo, Sprache, Hell/Dunkel. Leiste verschwindet beim Tippen, Inhalt hat Platz nach unten.
- **PC:** Kopfleiste Rechner ▾ (7 Themen) · Mein Grow · Diagnose · Wissen · Mehr ▾ (Bereiche).
- **Neue Seiten:** Alle Rechner (Filter, beliebte Rechner, 7 Themen, JSON-LD) und Mein Bereich (Hell/Dunkel, Einfach/Profi, Sprache, Zähler der
  gespeicherten Daten, Datensicherung, Push-Status, App-Status, Datenschutz). mein-bereich.js liest nur; zählt Fotos nur, wenn die Foto-Datenbank schon existiert.
- **Startseite:** zwei Einstiege (Mein Grow mit Grow-Karte, Rechner mit 7 Themen-Chips), Beliebte Rechner, „Alles für deinen Grow“ (Bereiche),
  Neu dabei, Wissen & Ratgeber, Über Grow-Rechner mit 3 Versprechen. Die lange Werkzeug-Liste ist weg, die Suche findet alles über `#s2Werkzeuge` (JSON).
- Keine Daten, Formeln oder Adressen geändert. style.css v33, menue.js v48, start-v2.js/css v2/v3, neuigkeiten STAND 13 (v14), CACHE v137.
- Baut auf PR 14 (Datensicherung) auf.

## Plattform-Umbau, Etappe 2 (18.12.2026): Grow-Cockpit und mehrere Projekte
- **Mehrere Projekte (grow-profil.js):** Jeder Grow im Tagebuch (grow-rechner:tagebuch2) ist ein Projekt. Der Grow im Cockpit steht wie bisher in
  grow-rechner:guide / :profil, damit alle Seiten, Push und Rechner unverändert funktionieren. Pläne der anderen Grows liegen in
  **grow-rechner:projekte** = `{ v: 1, plaene: { <growId>: { guide, profil, ernte, zeit } } }` (ernte = Erntezeit-Merkwerte).
  Neue Funktionen: `GROW_PROFIL.parken()`, `wechseln(id)`, `archivieren(id, an)` (setzt nur `grow.archiv`), `liste()`, `aktiveId()`.
  `uebertragen()` parkt den laufenden Plan, wenn ein ANDERER Grow angelegt wird (vorher ging er bei „Neuer Grow“ verloren) und nimmt
  keine Zustände wie beendet/gelöscht/ohne Plan mehr in den neuen Plan mit.
  Ziel ohne Plan: guide = `{ an: false, ohnePlan: true, projekt }` → Grow-Guide zeigt „hat noch keinen Plan“ mit Link
  `grow-starten.html?neu&projekt=<id>` (Assistent übernimmt Name, Sorte, Start und die Ausstattung des zuletzt geparkten Projekts).
  Beendeter Grow ohne Plan: guide = `{ an: false, beendet, grund, projekt }` → „Grow geschafft“-Karte.
- **Sicherheit:** vor jedem Wechsel legt projekte.js über `GR_SICHERUNG.schnappschuss("vor-wechsel")` einen Sicherungsstand an.
  grow-rechner:projekte ist in WICHTIG (datensicherung.js v2) und damit in Sicherung und Datei. Tagebuch-Grows, Einträge und Fotos werden nie verschoben.
  Eigene Aufgaben (grow-rechner:aufgaben) gelten für alle Grows.
- **Cockpit:** projekte.js (Leiste „Projekt“, aufklappbar: Laufend / Abgeschlossen / Archiv, Link heute.html#projekte),
  cockpit-verlauf.js (Nächste Termine aus Phasen, Ernte, Gießtag, eigene Aufgaben; Letzte Einträge; Aktuelle Fotos; leere Zustände),
  cockpit-pflanze.js v3 (Fortschritt in Prozent bis zur geschätzten Ernte), cockpit.js v5 (Schnellzugriff: Foto, Eintrag, Messwerte, Termin, Rechner,
  Dünger, Problem, Angaben, Beenden). cockpit-ordnung.js v2: Projekt, Kopf, Klima, Heute zu tun, Termine, Erinnerungen, Einträge, Fotos, Schnellzugriff, Zwilling/Countdown.
- Versionen: grow-profil v4, grow-guide v13, grow-assistent v6, menue.js v49, neuigkeiten STAND 14 (v15), CACHE v138. Keine Formel geändert.

## Plattform-Umbau, Etappe 3 (18.12.2026): Rechner, Diagnose, Planung, Wissen
- **Rechner-Kopf** (rechner-layout.js v6, Abschnitt 5): über der Überschrift „Alle Rechner › Thema“, unter dem Text „Im selben Thema“ mit den
  anderen Rechnern des Themas. Daten aus GR_NAV (bereiche.py). Nur Darstellung, keine Formel geändert.
- **Diagnose** (diagnose-tagebuch.js): Knopf „Im Tagebuch notieren“ unter den Ursachen. Schreibt einen Eintrag (Ursachen + Symptome als Notiz)
  beim aktiven Grow. Ohne Tagebuch-Grow kein Knopf. Die Ergebnis-Leiste am Handy gab es schon (rechner-layout.js).
- **Planung** (plan-kalender.js auf mein-grow.html / en/my-grow.html): Monatskalender mit Phasenfarbe, Keimung, Phasenwechsel, Ernte,
  Gießtagen (aus giessAlle/giessZuletzt) und eigenen Aufgaben (auch wiederholte, erledigte mit ✓). Tag antippen zeigt Details. Schreibt nichts.
- **Tagebuch-Suche** (tagebuch-ordnung.js v2): Suchfeld über dem Verlauf ab 3 Einträgen, filtert nach Text (mehrere Wörter = alle müssen passen).
- **Grow-Lexikon** (werkzeuge/lexikon_seite.py → grow-lexikon.html / en/grow-glossary.html): 31 Begriffe in 5 Gruppen, jeweils mit Rechner-
  oder Diagnose-Link, Suchfeld, JSON-LD DefinedTermSet. Verlinkt über bereiche.py (Wissen), Ratgeber-Übersicht (ratgeber_gruppen.py) und die
  Startseiten-Suche (startseite_neu.py nimmt jetzt auch die Unterseiten der Bereiche in #s2Werkzeuge auf). Sitemap, llms.txt, sw.js.
- Versionen: menue.js v50, neuigkeiten STAND 15 (v16), CACHE v139. IndexNow für grow-lexikon.html, en/grow-glossary.html, ratgeber.html,
  en/guides.html, index.html, en/index.html (Daniel lokal).

## Plattform-Umbau, Etappe 4 (18.12.2026): Produkte und Einnahmen vorbereiten
- **Ausrüstung vergleichen** (ausruestung.html, nur Deutsch, werkzeuge/ausruestung_seite.py + ausruestung.js): Zeltgröße wählen (aus dem Profil
  vorgewählt), je Kategorie bis zu 3 lieferbare Produkte aus produkte-shop.json mit Preis, sortierbar. Watt und Abluft mit denselben Formeln wie
  setup-planer.js, nur zum Filtern. Jede Karte „Anzeige“, Links rel="sponsored nofollow", Hinweistext. Keine Samen, Stecklinge, Konsumzubehör.
  Neuer Bereich „Ausrüstung“ in bereiche.py (nur DE, Symbol produkte), damit im Mehr-Menü und auf der deutschen Startseite.
- **funktionen.js:** eine Liste aller Funktionen mit an/frei. Heute alles frei, keine Bezahlschranke. `GR_FUNKTIONEN.an("partnerlinks")` schaltet die
  Produktübersicht ab. Mein Bereich zeigt „Alles kostenlos“ mit der Liste (mein-bereich.js v2).
- Versionen: menue.js v51, neuigkeiten STAND 16 (v17), CACHE v140. IndexNow: ausruestung.html, index.html, mein-bereich.html, en/my-area.html.
