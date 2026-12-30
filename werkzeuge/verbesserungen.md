# Verbesserungen für grow-rechner.com (Liste für den Seiten-Worker)

Der Seiten-Worker (geplante Aufgabe) nimmt bei jedem Lauf den obersten offenen Punkt, setzt ihn um und hakt ihn mit [x], Datum und kurzem Ergebnis ab.
Daniel kann jederzeit Punkte ergänzen oder umsortieren. Oben = zuerst.

Regeln: kleine, sichere Schritte. Kein Umbau des Designs, keine neuen Bezahldienste, keine neuen Partnerlinks, nichts löschen, keine Bezahlschranke.
Größere Ideen nur als neuen Punkt unten mit „(Rückfrage)“ eintragen und Daniel fragen.

## Offen

- [ ] Layout-Verschiebung (CLS) im VPD-Rechner beheben: rechner-layout sortiert die Ergebnis-Karte nach dem Laden um (CLS ca. 0,10). Ziel unter 0,05, Handy und PC.
- [ ] Layout-Verschiebung (CLS) auf heute.html beheben: cockpit-ordnung verschiebt #ggErinnern nach dem Laden (CLS ca. 0,15). Ziel unter 0,05.
- [ ] Verwaiste Seiten finden: Seiten aus sitemap.xml, auf die kaum interne Links zeigen (weniger als 3). Passende Links aus verwandten Rechnern, Ratgebern oder „Passt dazu“ setzen (im Generator, nicht nur im HTML).
- [ ] Kaputte Links prüfen: alle internen Links (200?) und externen Links (Stichprobe, 404 oder Weiterleitung auf Startseite) über alle Seiten. Gefundene Fehler im Generator beheben.
- [ ] Titel und Beschreibungen prüfen: doppelte <title>, Titel über 60 Zeichen, Beschreibungen unter 70 oder über 160 Zeichen. Die 20 auffälligsten im Generator verbessern (DE und EN).
- [ ] Barrierefreiheit: Bilder ohne alt, Knöpfe und Eingabefelder ohne Beschriftung, zu geringer Kontrast im dunklen Look. Die häufigsten Fehler zentral beheben (style.css bzw. Generatoren).
- [ ] Handy-Prüfung bei 360 px Breite über alle Seiten: waagerechtes Scrollen, abgeschnittene Tabellen, zu kleine Knöpfe. Gefundene Stellen beheben.
- [ ] hreflang-Paare prüfen: jede DE-Seite mit EN-Gegenstück verweist in beide Richtungen, keine Verweise auf fehlende Seiten.
- [ ] Strukturierte Daten prüfen (FAQPage, HowTo, BreadcrumbList): gültiges JSON, keine leeren Felder, FAQ-Text stimmt mit sichtbarem Text überein.
- [ ] Ladezeit der 10 meistbesuchten Seiten (laut neuestem Bericht in werkzeuge/berichte/) mit gedrosseltem Netz messen. Größte Bremse je Seite beheben (Bilder, Skripte, Schriften).

## Erledigt
