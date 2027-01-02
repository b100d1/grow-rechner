# Verbesserungen für grow-rechner.com (Liste für den Seiten-Worker)

Der Seiten-Worker (geplante Aufgabe) nimmt bei jedem Lauf den obersten offenen Punkt, setzt ihn um und hakt ihn mit [x], Datum und kurzem Ergebnis ab.
Daniel kann jederzeit Punkte ergänzen oder umsortieren. Oben = zuerst.

Regeln: kleine, sichere Schritte. Kein Umbau des Designs, keine neuen Bezahldienste, keine neuen Partnerlinks, nichts löschen, keine Bezahlschranke.
Größere Ideen nur als neuen Punkt unten mit „(Rückfrage)“ eintragen und Daniel fragen.

## Offen

- [ ] Layout-Verschiebung auch bei den anderen Rechnern messen (rechner-layout.js sortiert dort genauso um) und wie beim VPD-Rechner beheben: Skript direkt einbinden, `<link rel="expect" blocking="render" href="#rl-fertig">` im Kopf, Marke nach den Skripten (bei erzeugten Seiten im Generator).
- [ ] Verwaiste Seiten finden: Seiten aus sitemap.xml, auf die kaum interne Links zeigen (weniger als 3). Passende Links aus verwandten Rechnern, Ratgebern oder „Passt dazu“ setzen (im Generator, nicht nur im HTML).
- [ ] Kaputte Links prüfen: alle internen Links (200?) und externen Links (Stichprobe, 404 oder Weiterleitung auf Startseite) über alle Seiten. Gefundene Fehler im Generator beheben.
- [ ] Titel und Beschreibungen prüfen: doppelte <title>, Titel über 60 Zeichen, Beschreibungen unter 70 oder über 160 Zeichen. Die 20 auffälligsten im Generator verbessern (DE und EN).
- [ ] Barrierefreiheit: Bilder ohne alt, Knöpfe und Eingabefelder ohne Beschriftung, zu geringer Kontrast im dunklen Look. Die häufigsten Fehler zentral beheben (style.css bzw. Generatoren).
- [ ] Handy-Prüfung bei 360 px Breite über alle Seiten: waagerechtes Scrollen, abgeschnittene Tabellen, zu kleine Knöpfe. Gefundene Stellen beheben. Schon bekannt: Auf heute.html (365 px) und en/today.html (370 px) ragt die Kopfzeile bei 360 px rechts raus.
- [ ] hreflang-Paare prüfen: jede DE-Seite mit EN-Gegenstück verweist in beide Richtungen, keine Verweise auf fehlende Seiten.
- [ ] Strukturierte Daten prüfen (FAQPage, HowTo, BreadcrumbList): gültiges JSON, keine leeren Felder, FAQ-Text stimmt mit sichtbarem Text überein.
- [ ] Ladezeit der 10 meistbesuchten Seiten (laut neuestem Bericht in werkzeuge/berichte/) mit gedrosseltem Netz messen. Größte Bremse je Seite beheben (Bilder, Skripte, Schriften).

## Erledigt

- [x] 02.01.2027 Layout-Verschiebung im Cockpit (heute.html und en/today.html) behoben: Die Seite zeichnet erst, wenn alle Blöcke stehen, CLS mit laufendem Grow von bis zu 0,45 auf höchstens 0,006 (in Chrome gemessen).
- [x] 31.12.2026 Layout-Verschiebung im VPD-Rechner (DE und EN) behoben: Die Seite zeichnet erst, wenn das Layout steht, CLS am PC von bis zu 0,27 auf höchstens 0,023, Handy 0,00.
