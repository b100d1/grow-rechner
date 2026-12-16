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
