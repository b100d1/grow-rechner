# Datensicherung (seit 17.12.2026)

## Was es gibt
- **Seite** `datensicherung.html` / `en/backup.html` (erzeugt mit `werkzeuge/neue_werkzeuge_seiten.py`, Funktion `sicherung_inhalt`).
  - Sicherung herunterladen (Datei `grow-rechner-sicherung-JJJJ-MM-TT.json`, auf Wunsch mit Fotos)
  - Sicherung wiederherstellen mit Vorschau (Gerät gegen Datei), Modus **Ergänzen** (Standard, nichts wird überschrieben) oder **Ersetzen**, danach **Rückgängig**
  - Automatische Stände der letzten 7 Tage (+ 5 Stände „vor dem Wiederherstellen“): zurückholen oder herunterladen
  - Speicher-Status: dauerhafter Speicher an/aus, belegter Platz, Hinweis für iPhone ohne Home-Bildschirm
- **Auf jeder Seite** (`datensicherung.js`, geladen von `menue.js`):
  - einmal am Tag automatischer Stand in IndexedDB `grow-rechner-sicherung` (nur wenn sich etwas geändert hat)
  - `navigator.storage.persist()` anfragen, sobald Grow-Daten da sind (in Firefox nur per Knopf, weil Firefox nachfragt)
  - Erinnerung im Cockpit und Tagebuch, wenn die letzte heruntergeladene Sicherung älter als 14 Tage ist (oder es nach 3 Tagen noch keine gibt). „Später“ = 7 Tage Ruhe.
- **Tagebuch-Import** (alter Knopf im Tagebuch) merkt jetzt vorher den Stand (`GR_SICHERUNG.schnappschuss`).

## Was gesichert wird
- alle localStorage-Schlüssel mit `grow-rechner:` am Anfang und `grow-wetter-ort`, außer `grow-rechner:sicherung` (Merkzettel der Sicherung selbst)
- Fotos aus IndexedDB `grow-rechner-fotos` / Speicher `fotos` (Tagebuch und Cockpit-Foto)
- **nicht**: `grow-rechner-waechter` (Zeltwächter) und `grow-rechner-zeltfotos` (Zeitraffer), weil groß und nur Zwischenspeicher

## Dateiformat
```
{ "format": "grow-rechner-sicherung", "version": 1, "quelle": "grow-rechner.com", "erstellt": ISO-Zeit,
  "schluessel": { "<localStorage-Schlüssel>": "<Text genau wie in localStorage>" },
  "fotos": { "<Foto-Schlüssel>": "data:image/...;base64,..." } }
```
Alte Tagebuch-Sicherungen (`{ grows, eintraege, ziele, genetiken, fotos }`) werden als `grow-rechner:tagebuch2` gelesen.
Neue Version des Formats: `version` erhöhen und in `dateiPruefen` eine Umwandlung von 1 auf 2 einbauen. Dateien mit höherer Version werden abgelehnt (Hinweis „Seite neu laden“).

## Regeln beim Wiederherstellen
- **Ergänzen:** Schlüssel, die auf dem Gerät fehlen, kommen dazu. `tagebuch2` wird zusammengeführt: Grows, Einträge und Genetiken nach `id` vereint, bei gleicher `id` gewinnt das Gerät. Fotos nur, wenn der Schlüssel fehlt.
- **Ersetzen:** alle Schlüssel aus der Datei werden geschrieben, wichtige Grow-Schlüssel (Muster `WICHTIG`), die nicht in der Datei sind, werden entfernt. Einstellungen ohne Gegenstück bleiben.
- Vorher immer Stand „vor-import“. Klappt das nicht (kein IndexedDB), wird abgebrochen und nichts geändert.
- Ist der Speicher voll, wird der alte Stand zurückgeschrieben und ein verständlicher Fehler gezeigt.

## Neue Daten-Schlüssel
Neue Funktionen sollen ihre Daten unter `grow-rechner:<name>` in localStorage ablegen, dann sind sie automatisch in der Sicherung.
Sind es echte Grow-Daten (nicht nur Einstellungen), den Namen im Muster `WICHTIG` in `datensicherung.js` ergänzen.
Neue IndexedDB-Datenbanken sind **nicht** automatisch dabei.

## Test
`/tmp`-Skript mit Playwright (lokaler Server Port 8765): Testdaten anlegen, Auto-Stand, Download mit Foto, alles löschen und wiederherstellen (1:1), Ergänzen, Rückgängig, Ersetzen, kaputte Datei, alte Tagebuch-Sicherung, Erinnerung im Cockpit, EN-Seite. 27 Prüfungen, alle grün.

# Eigene Aufgaben im Cockpit (seit 17.12.2026)
- `eigene-aufgaben.js` (vor grow-guide.js in heute.html / en/today.html, erzeugt mit `werkzeuge/heute_seite.py`)
- Daten: `grow-rechner:aufgaben` = `{ v: 1, liste: [{ id, titel, notiz, ab, alle (0 = einmal, sonst Tage), fertig, erledigt: [Daten] }] }`, ist in der Datensicherung (Muster `WICHTIG`)
- Wiederholte Aufgaben: nächster Termin = letzter Haken + Abstand. Verpasst = bleibt sichtbar mit „seit …“.
- Erledigt: einmalige verschwinden in „Heute erledigt“, ab morgen in „Erledigte Aufgaben“ (Zurückholen/Löschen). Grow-Guide-Aufgaben, die heute abgehakt sind, stehen zugeklappt unter „Heute erledigt“.
- grow-guide.js: legt `<div id="ggEigene">` an, ruft `EIGENE_AUFGABEN.zeichnen()`, zählt offene eigene Aufgaben im App-Symbol mit, `window.GROW_GUIDE_NEU` zeichnet neu.
- Noch nicht: eigene Aufgaben in der Morgen-Push-Nachricht und in „Nächste Aktion“ der Pflanzen-Ansicht (PR 13).

# Gespeicherte Berechnungen (seit 17.12.2026)
- `berechnungen.js` wird von `rechner-layout.js` auf jeder Rechnerseite nachgeladen (erkennt Ergebnis-Karte + Eingabe-Karten, setzt `window.__RL = { ergebnis, eingaben, kurz }`).
- Leiste in der Ergebnis-Karte: Speichern (mit Name), Gespeichert (Liste mit Öffnen, Umbenennen, Löschen), Ins Tagebuch (Notiz-Eintrag im aktiven Grow von `tagebuch2`).
- Daten: `grow-rechner:berechnungen` = `{ liste: [{ id, seite, rechner, name, zeit, werte, ergebnis }] }`, höchstens 100, ist in der Datensicherung (Muster `WICHTIG`).
- `?berechnung=<id>` öffnet einen Stand. Werte werden zweimal mit input/change-Ereignissen gesetzt, weil ui.js Segmentknöpfe und abhängige Felder nachzieht.
- Cockpit (heute.html / en/today.html): Karte „Gespeicherte Berechnungen“, nur Rechner der gleichen Sprache, höchstens 6.

# Tagebuch-Einträge bearbeiten (seit 17.12.2026)
- tagebuch.js (v16): ✎ an jedem Eintrag füllt das Formular, Speichern ersetzt den Eintrag an gleicher Stelle. `id`, Foto und Zusatzdaten (z. B. `ernte`) bleiben, ein neues Foto ersetzt das alte.

# SEO-Änderungen (17.12.2026)
- `werkzeuge/schema_wochen.py`: Titel und Beschreibungen der Düngeschema-Wochen sind jetzt eindeutig (wiederholte Phasen bekommen „(Schritt n)“). Titel bis 65 Zeichen, sonst kürzere Variante.
- 3 neue englische Ratgeber in `werkzeuge/infoseiten_inhalt.py` (Keller im Winter, Abluft, Luftentfeuchter), hreflang über `EN_GEGEN` in `werkzeuge/ratgeber.py`.
- Bewusst gelassen: lange Beschreibungen (über 170 Zeichen) auf ca. 590 Seiten, erst mit Search-Console-Zahlen entscheiden. Outdoor-Kalender hat noch keine englische Version.
- Nach dem Merge IndexNow lokal: neue Seiten plus geänderte Düngeschema-Seiten.
- Mehrere Projekte (Etappe 2): `grow-rechner:projekte` = `{ v: 1, plaene: { <growId>: { guide, profil, ernte, zeit } } }` hält die Pläne der Grows, die gerade nicht im Cockpit sind. Steht im Muster `WICHTIG`. Vor jedem Projektwechsel entsteht ein Sicherungsstand mit Grund `vor-wechsel`.
