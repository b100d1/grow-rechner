# grow-rechner.com – Regeln für die Arbeit an der Seite

- **Immer zweisprachig:** Jede neue Seite, jeder Ratgeber und jede neue Funktion entsteht gleichzeitig auf Deutsch und Englisch (en/…), mit hreflang-Verweisen in beide Richtungen, Eintrag in sitemap.xml und llms.txt und Verlinkung auf beiden Startseiten bzw. Übersichten. Ausnahmen nur, wo es inhaltlich nur für Deutschland gilt (z. B. Vereine/KCanG, Newsletter, Partnerlinks).
- Partnerlinks und Hilfsmittel (hilfsmittel.js) nur auf deutschen Seiten, immer als „Anzeige“ gekennzeichnet.
- Keine Werbung für Samen, Stecklinge oder Konsum.
- Navigation, Rechner-Übersicht (rechner.html) und Mein Bereich kommen aus werkzeuge/bereiche.py (eine Liste für alle Menüs). Neuer Rechner: dort eintragen und bereiche.py + startseite_neu.py laufen lassen.
- Grow-Lexikon (grow-lexikon.html, en/grow-glossary.html) erzeugt werkzeuge/lexikon_seite.py. Ausrüstung vergleichen (ausruestung.html, nur DE, Partnerlinks) erzeugt werkzeuge/ausruestung_seite.py.
- Battle-Modus (nur DE): Logik in battle-kern.js, battle.js (Tagebuch-Karte), battle-jury.js, battle-film.js (Bud-Porn-Film auf der Jury-Seite, baut per WebCodecs eine Instagram-taugliche MP4 mit mp4-muxer.js, MIT), Stil battle.css. Seiten living-soil-battle.html und battle-jury.html erzeugt werkzeuge/battle_seiten.py (SICHTBAR=False → noindex; zum Freigeben auf True setzen). Siegel-Dienst und Speicher: siegel-worker/ (Cloudflare-Worker grow-rechner-siegel mit KV „BATTLE“, Secrets SIEGEL_PRIVAT, JURY, TEILNEHMER; öffentlicher Schlüssel in battle-kern.js; Zugangscodes nie ins Repo). Reiter „Battle“ nur für Eingeladene (Link tagebuch.html#battle=CODE, Einladung in localStorage grow-rechner:battle-einladung). Demo: tagebuch.html?demo und battle-jury.html?demo mit Daten aus battle-demo/ (neu bauen: werkzeuge/battle_demo/).
- Funktions-Schalter für spätere Zusatzfunktionen: funktionen.js (heute alles frei, keine Bezahlschranke).
- Startseiten (index.html, en/index.html) erzeugt werkzeuge/startseite_neu.py; Texte für Setup, Anfängerfehler und „Wer steckt dahinter“ stehen in werkzeuge/startseite_quelle_de.html bzw. _en.html.
- Seiten werden mit den Python-Skripten in werkzeuge/ erzeugt (z. B. ratgeber.py für DE-Ratgeber, infoseiten.py für EN-Guides und Über-mich). Änderungen im Skript machen, nicht nur im HTML.
- Bei CSS-Änderungen die Version `style.css?v=` überall erhöhen, bei jeder Veröffentlichung `CACHE` in sw.js hochzählen.
- **Nach jedem Generator-Lauf** (neue oder neu erzeugte Seiten): `python3 werkzeuge/nachbearbeiten.py` ausführen. Das setzt die „Passt dazu“-Links und die eigenen Vorschaubilder (vorschau/s/), sonst gehen sie beim Neuerzeugen verloren. Neue Seiten vorher in sitemap.xml eintragen.
- Vor dem Commit: alle Seiten mit Playwright prüfen (lokaler Server auf Port 8765), danach IndexNow: `python3 werkzeuge/indexnow.py <seiten>`.
- Texte für Nutzer: Deutsch, einfache Sprache, keine Gedankenstriche als Satzzeichen.
