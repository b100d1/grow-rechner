# Redaktionsplan @dergrowrechner

Rhythmus: ab 07.12. jeden Tag ein Beitrag (Wunsch von Daniel), Reels wenn vorhanden am Sonntag. Posten zwischen 18 und 21 Uhr.
Storys (Teaser, Umfragen, Link-Sticker) um 15 Uhr posten, nicht mehr vormittags (Instagram-Statistik 09.12.: zweite Aktivitätsspitze ab 15 Uhr, Hauptspitze 18–21 Uhr).
Sonntags: Zahlen abfragen (Cloudflare Referer/Pfade, Instagram-Statistik) und Themen anpassen.
Titelbilder ab Dezember: Themenfarbe statt immer Grün (Skript: werkzeuge/insta-titelbild.js, Muster "ph").
  Klima/Abluft #2d6a6a · Licht/Reels senf #c9a227 · Dünger/pH terrakotta #b4542d · Gießen creme + blau #3b7dd8 · Ernte/Trocknen aubergine #5a3a5e · Wissen waldgrün #2f5e3b.
  Große Zahl als Blickfang. Fotos nur Technik oder Zelt von außen, KEINE Blüten-Nahaufnahmen als Titelbild.
  Vor dem Erinnern: Titelbild (01.jpg) des geplanten Beitrags im neuen Stil neu rendern, falls noch grün.
Profilraster: Instagram zeigt vom Titelbild nur die Mitte (ca. 810 × 1080 px, je 135 px Rand weg). Titeltexte deshalb mit 180 px Rand links/rechts, Skripte verkleinern zu breite Wörter automatisch. Vor dem Erinnern prüfen.
Statistik 12.11.–12.12. (150 Follower): 5 Reels, 393 Aufrufe (~80 pro Reel), 138 Likes, 0 Kommentare, 7 Mal geteilt, 2 Mal gespeichert. Reels erreichen fast nur Follower.
  Daraus seit 13.12.: Jede Bildunterschrift endet mit einer Frage, die man mit einem Wort beantworten kann (z. B. „Erde, Coco oder Hydro? 👇“), oder mit einem Kommentar-Wort („Schreib LICHT und ich schick dir den Link“) und Daniel beantwortet die Kommentare per DM.
  Reels: In der ersten Sekunde eine Frage oder Zahl im Bild, Länge unter 15 s, Wissens-Karussells mit „Zum Speichern 📌“. Für Reichweite: Collab-Beiträge mit anderen Accounts (z. B. Eric/ericedengrow, wenn er zusagt).
Google Kalender (seit 20.12., angepasst 21.12.): Jeder Eintrag steht als Termin in Daniels Kalender. Automatische Posts heißen „📸 Insta automatisch: …“ und haben keine Erinnerung. Storys und übersprungene Einträge heißen „📸 Insta VON HAND …“ mit Erinnerung 10 Min und Text zum Kopieren. Der tägliche Check (18:13) schickt nur noch Storys und Einträge, die insta-posten.py überspringt (--probe).
Statistik 20.11.–19.12. (238 Follower, +236 netto): 3.243 Aufrufe (27 % Nicht-Follower), 623 Betrachter, 349 Profilaufrufe. Stories 1,1 Tsd., Beiträge 1 Tsd., Reels 991 (Reels mit dem größten Anteil Nicht-Follower). Top: Karussell Kostenlose Rechner 274, Kurz-Reel Zu viel gegossen 245 (nach 1 Tag!), Reel Zu feucht/trocken 140. Zielgruppe 92 % Männer, 35–44 J. 49 %, 25–34 J. 28 %, DE 57 %, USA 14 %.
  Daraus seit 20.12.: Kurz-Reels mittags beibehalten (bringen neue Leute). Dienstags und freitags Beitrag um 17 Uhr (Follower dort 15–18 Uhr am aktivsten), sonst 18:30. Feiertage bleiben 18:30.
Woche 20. bis 26.12. (275 Follower): Am meisten Likes hatten Reels mit Frage oder Aha-Haken („Erntereif? Frag die KI“ 9, „Du rechnest noch im Kopf?“ 6). Reine Richtwerte-Reels nur 2 bis 3.
  Daraus seit 27.12.: Neue Kurz-Reels beginnen mit einer Frage an den Zuschauer (z. B. „Ist dein Topf zu klein?“) statt mit „Die Richtwerte …“.
Automatisch posten (seit 22.12.): werkzeuge/insta-posten.py postet Beiträge und Reels aus dieser Tabelle selbst über die Instagram-Schnittstelle (Reel 12:00, Beitrag Di/Fr 17:00, sonst 18:30, Feiertage 18:30) und setzt den Status auf „automatisch gepostet“ mit Link. Bilder und Videos lädt Instagram von grow-rechner.com, sie müssen also vorher gepusht und live sein. Text kommt aus TEXTE.md (erster ```-Block unter der passenden Überschrift). Storys (Sticker) und Reels mit „Mit KI erstellt“ bleiben Handarbeit. Schlüssel: Netzwerk-Geheimnis für graph.facebook.com (EAA-Token, läuft nach ca. 60 Tagen ab, dann neu erzeugen).
Kalender beim täglichen Check: Am 26.12. waren dort keine Kalender-Werkzeuge. Daniel wurde gebeten, den Konnektor Google Calendar bei der Aufgabe hinzuzufügen (nicht erneut fragen).
Vorlage 2.0 (seit 02.01.2027, Wunsch von Daniel: professioneller, mit Animation): Kurz-Reels bauen mit mach-reel.sh automatisch Motion Graphics im dunklen Look (Grafik aus der fett markierten Zahl, Loop, eigener Beat mit Whoosh/Pops, −14 LUFS, ca. 17–19 s), optional „Warte, was?“-Zahl per Feld `wow`. Karussells aus insta-wissen.js/insta-stammbaum.js im dunklen Look, Titelseite leuchtet in der Themenfarbe. `node werkzeuge/insta-wissen.js --video <ordner>` legt bis zu 2 animierte Seiten (NN.mp4) an, insta-posten.py postet sie mit (Rückfall auf Bilder). Alles in werkzeuge/reel/LIESMICH.md.
Regeln: keine Blütenfotos in frühen Beiträgen, keine Hashtags wie #weed/#cannabis, „Anzeige“ bei Partnerlinks.
| Datum | Typ | Inhalt | Dateien | Status |
|---|---|---|---|---|
| 2026-12-01 | Beitrag | Vorstellung | instagram/01-vorstellung | gepostet |
| 2026-12-01 | Beitrag | VPD einfach erklärt | instagram/02-vpd-erklaert | gepostet |
| 2026-12-01 | Beitrag | 5 Anfängerfehler | instagram/03-anfaengerfehler | gepostet |
| 2026-12-02 | Reel | JETZT NEU: Mängel erkennen mit KI | druck/reel-grow-rechner-ki.mp4 | erinnert |
| 2026-12-03 | Beitrag | Wie viel Watt LED fürs Zelt? (vorgezogen) | instagram/04-led-watt | erinnert |
| 2026-12-04 | Reel | 3 Zahlen entscheiden über deine Ernte (pH, VPD, PPFD) | druck/reel-3-zahlen.mp4 | erinnert |
| 2026-12-04 | Beitrag | Der pH-Wert entscheidet alles (vorgezogen) | instagram/05-ph-wert | erinnert |
| 2026-12-05 | Beitrag | 4 neue Werkzeuge (Heizung/Kühlung, Ertrag, Vereins-Planer, Bild teilen) | instagram/12-neue-werkzeuge | erinnert |
| 2026-12-06 | Reel | Was kostet dein erster Grow? | druck/reel-grow-kosten.mp4 | erinnert |
| 2026-12-07 | Story | Teaser vormittags: „Heute Abend: Woher kommt eigentlich Gelato?“ + Umfrage-Sticker „Weißt du's? Ja / Keine Ahnung“ (unten in die freie Fläche) | instagram/story-genetik-gelato.jpg | erinnert |
| 2026-12-07 | Beitrag | Genetik-Serie 1: Woher kommt eigentlich Gelato? | instagram/13-genetik-gelato | erinnert |
| 2026-12-08 | Story | NEU: Grow-Plan per Mail. Link-Sticker → grow-rechner.com/newsletter.html (Text: „Jetzt anmelden“) unten auf „hier anmelden“ | instagram/story-newsletter.jpg | gepostet (+ Umfrage story-newsletter-umfrage.jpg) |
| 2026-12-08 | Story | Umfrage „Wie lange blüht deine aktuelle Pflanze?“ + Link-Sticker → ratgeber-bluetezeit.html | instagram/story-bluete-umfrage.jpg, story-bluete-link.jpg | gepostet |
| 2026-12-08 | Beitrag | 4 Gründe für gelbe Blätter (→ Mangel-Diagnose) | instagram/16-gelbe-blaetter | erinnert |
| 2026-12-09 | Reel | Werbe-Reel 2: komplett animiert (Hook, Diagnose, Dünger, VPD, Stammbaum, Tagebuch, 15 Tools) | druck/reel-werbung-2.mp4 | gepostet |
| 2026-12-09 | Beitrag | Schimmel in der Blüte vermeiden (Luftfeuchte) | instagram/17-luftfeuchte-bluete | erinnert |
| 2026-12-09 | Reel | Kurz-Reel: VPD-Tabelle (passt zum Luftfeuchte-Post) | druck/reel-kurz-vpd.mp4 | erinnert |
| 2026-12-10 | Story | 15 Uhr: Teaser „Was kostet dein Zelt im Monat an Strom?“ + Umfrage „Unter 30 € / Über 30 € / Keine Ahnung“ (freie Fläche Mitte unten) | instagram/story-strom.jpg | erinnert |
| 2026-12-10 | Beitrag | So viel Strom frisst ein Zelt (→ Stromkosten-Rechner) (getauscht mit 15.12., passt besser zur Zielgruppe) | instagram/19-strom | erinnert |
| 2026-12-11 | Beitrag | 3 Teile, die in fast jedem Komplettset fehlen (→ Setup-Planer, passt zum neuen Ratgeber; auf Wunsch von Daniel) | instagram/60-komplettset | erinnert |
| 2026-12-11 | Story | Neu: Grow-Guide für jeden Tag, Link-Sticker → grow-rechner.com/#growGuide | instagram/story-grow-guide.jpg | erinnert |
| 2026-12-12 | Beitrag | ANZEIGE: Trocknen – Netz oder Beutel? (DryFerm, Code GROWRECHNER) | instagram/11-trocknen-netz-oder-beutel | erinnert |
| 2026-12-12 | Reel | Kurz-Reel: 4 Gründe für gelbe Blätter | druck/reel-kurz-gelb.mp4 | erinnert |
| 2026-12-13 | Beitrag | Die Wiege-Methode beim Gießen (vom 11.12. verschoben, Reel am frühen Abend, Beitrag später) | instagram/08-giessen | erinnert |
| 2026-12-13 | Reel | Die neue Startseite: dunkler Look, Lichtstaub, wachsende Pflanze, Handy-Ansicht (eigener Beat) | druck/reel-neue-startseite.mp4 | erinnert |
| 2026-12-13 | Story | 15 Uhr: Licht messen ohne Messgerät. Link-Sticker → grow-rechner.com/licht-messen.html in die freie Fläche unten, Umfrage-Sticker „Wie misst du dein Licht? Messgerät / Handy-App / Gar nicht“ | instagram/story-licht-messen.jpg | erinnert |
| 2026-12-14 | Story | Was brauchst du alles? Link-Sticker → grow-rechner.com/setup-planer.html (Partnerlinks grow-shop24 dort) | instagram/story-setup-planer.jpg | erinnert |
| 2026-12-14 | Beitrag | Genetik-Serie 2: Woher kommt eigentlich Wedding Cake? | instagram/14-genetik-wedding-cake | erinnert |
| 2026-12-14 | Reel | 12 Uhr: Werbe-Reel NEU im dunklen Look (Klima live, Grow-Guide, Licht messen, KI) | druck/reel-werbung-neu.mp4 | erinnert |
| 2026-12-15 | Story | 15 Uhr: Teaser „7 °C – Mir ist die Heizung ausgefallen“ + Quiz-Sticker „Was passiert bei 7 °C? Trocknet schneller / Trocknet langsamer (richtig)“ in die freie Fläche | instagram/story-heizung.jpg | erinnert |
| 2026-12-15 | Beitrag | So lief mein Trocknen wirklich: echte Controller-Daten (→ Grow-Tagebuch, CSV-Import) | instagram/61-trocknen-echte-daten | gepostet |
| 2026-12-16 | Reel | 12 Uhr: Kurz-Reel Richtig trocknen, 4 Regeln (verschoben vom 15.12., passt zum Trocknen-Beitrag vom Vorabend) | druck/reel-kurz-trocknen.mp4 | erinnert |
| 2026-12-15 | Story | 19 Uhr: Neu 1/6 Zeltwächter. Link-Sticker → grow-rechner.com/zeltwaechter.html | instagram/story-neu-1-zeltwaechter.jpg | erinnert |
| 2026-12-14 | Beitrag | Mittags: Was fehlt euch? Feedback-Aufruf | instagram/62-feedback | gepostet |
| 2026-12-15 | Reel | Low Budget: Zelt-Kontrolle live für ca. 5 € (früh, vor dem Trocknen-Reel) | druck/reel-budget-kontrolle.mp4 | gepostet |
| Reserve | Reel | Kurz-Reel Zeltwächter, 4 Punkte (heller Stil) | druck/reel-kurz-zeltwaechter.mp4 | Reserve |
| Reserve | Reel | Werbe-Reel „Dein Grow. Alles berechnet.“ (alter heller Look) | druck/reel-werbung.mp4 | Reserve |
| Reserve | Beitrag | Welcher Lüfter passt? (alter Stil, bei Bedarf neu rendern) | instagram/06-abluft | Reserve |
| 2026-12-22 | Reel | 12 Uhr: Kurz-Reel 3 PPFD-Stufen (verschoben vom 16.12.) | druck/reel-kurz-licht.mp4 | automatisch gepostet https://www.instagram.com/reel/DhP5n8LJsyc/ |
| 2026-12-22 | Story | 19 Uhr: Neu 2/6 Trichom-Check. Link-Sticker → grow-rechner.com/trichom-check.html | instagram/story-neu-2-trichom-check.jpg | erinnert |
| 2026-12-17 | Reel | 12 Uhr: 12 neue Funktionen (Ernte-Countdown, Trichom-Check, Grow-Vergleich, Sprachsteuerung) | druck/reel-neue-funktionen.mp4 | erinnert |
| Reserve | Beitrag | Was kostet eine Growbox? (am 17.12. gegen Zeltwächter-Anleitung getauscht) | instagram/09-was-kostet-growbox | bereit |
| 2026-12-14 | Reel | Zeltwächter im neuen Look (vorgezogen vom 17.12.) | druck/reel-zeltwaechter.mp4 | gepostet |
| – | Reel | Zeltwächter Anleitung, 38,5 s (laut Daniel schon früher gepostet) | druck/reel-zeltwaechter-anleitung.mp4 | gepostet |
| 2026-12-18 | Reel | 12 Uhr: Mehr aus deiner Pflanze rausholen (statt Zeltwächter-Anleitung, die war schon gepostet) | druck/reel-mehr-rausholen.mp4 | erinnert |
| 2026-12-17 | Beitrag | Altes Handy als Zeltwächter, Anleitung in 8 Folien (statt Growbox-Kosten, die rutscht nach) | instagram/63-zeltwaechter-anleitung | erinnert |
| 2026-12-18 | Story | 15 Uhr: Zeltwächter Anleitung mit Skizze + Umfrage „Altes Handy übrig?“. Link-Sticker → grow-rechner.com/zeltwaechter.html | instagram/story-zeltwaechter-anleitung.jpg | erinnert |
| 2026-12-23 | Story | 15 Uhr: Neu 3/6 Gieß-Erinnerung. Link-Sticker → grow-rechner.com/heute.html | instagram/story-neu-3-giess-erinnerung.jpg | erinnert |
| 2026-12-18 | Beitrag | 5 Zeichen, dass du zu viel gießt | instagram/22-zu-viel-giessen | erinnert |
| – | Story | Neu 4/6 Meine Startseite (entfällt: Startseite am 17.12. umgebaut, Favoriten jetzt in „Dein Bereich“) | instagram/story-neu-4-meine-startseite.jpg | entfällt |
| 2026-12-19 | Beitrag | 5 Schritte zum eigenen Steckling (→ Tagebuch: Mutterpflanzen) | instagram/24-stecklinge | erinnert |
| 2026-12-19 | Reel | 12 Uhr: Kurz-Reel Zu viel gegossen? 4 Warnzeichen (passt zum Gieß-Post vom 18.12.) | druck/reel-kurz-giessen.mp4 | erinnert |
| 2026-12-19 | Story | 15 Uhr: Neu 5/6 Sprachsteuerung. Link-Sticker → grow-rechner.com/sprachsteuerung.html | instagram/story-neu-5-sprachsteuerung.jpg | erinnert |
| 2026-12-20 | Beitrag | Der Sonntags-Check fürs Zelt (→ Grow-Tagebuch) | instagram/23-wochencheck | erinnert |
| 2026-12-20 | Story | 15 Uhr: Neu 6/6 Live-Klima per Bluetooth. Link-Sticker → grow-rechner.com/klima-live.html | instagram/story-neu-6-klima-live.jpg | erinnert |
| 2026-12-20 | Reel | 12 Uhr: Kurz-Reel Sonntags-Check, 4 Dinge (passt zum Wochencheck-Post am Abend) | druck/reel-kurz-wochencheck.mp4 | erinnert |
| 2026-12-21 | Beitrag | Genetik-Serie 3: Woher kommt eigentlich OG Kush? | instagram/15-genetik-og-kush | erinnert |
| 2026-12-21 | Reel | 12 Uhr: Kurz-Reel Dünger mischen, richtige Reihenfolge (Vorgeschmack auf den Post am 22.12.) | druck/reel-kurz-duenger-mischen.mp4 | erinnert |
| 2026-12-22 | Beitrag | Dünger mischen: die richtige Reihenfolge | instagram/20-duenger-mischen | automatisch gepostet https://www.instagram.com/p/DhQb_gHj1b0/ |
| 2026-12-23 | Beitrag | VPD-Tabelle zum Speichern (vom 13.12. verschoben) | instagram/18-vpd-tabelle | automatisch gepostet https://www.instagram.com/p/DhTLEqxD63q/ |
| 2026-12-23 | Reel | 12 Uhr: Kurz-Reel VPD ablesen in 4 Schritten (passt zur VPD-Tabelle am Abend) | druck/reel-kurz-vpd-lesen.mp4 | automatisch gepostet https://www.instagram.com/reel/DhSedF_MX1s/ |
| 2026-12-24 | Beitrag | Zu kalt im Zelt? Wintergrow-Tipps | instagram/31-winter-grow | automatisch gepostet https://www.instagram.com/p/DhVv3NTDzXs/ |
| 2026-12-24 | Reel | 12 Uhr: Kurz-Reel Zu kalt im Zelt? 4 Tricks (passt zum Winter-Post am Abend) | druck/reel-kurz-winter.mp4 | automatisch gepostet https://www.instagram.com/reel/DhVDQJoBrwk/ |
| 2026-12-25 | Beitrag | Wann ernten? Trichome lesen | instagram/32-trichome-ernte | automatisch gepostet https://www.instagram.com/p/DhYUp8iJa4c/ |
| 2026-12-25 | Reel | 12 Uhr: Erntereif? Kling-Clip als Hook + Trichom-Check (beim Posten „Mit KI erstellt“ anhaken) | druck/reel-erntereif.mp4 | von Hand gepostet https://www.instagram.com/reel/DhXm22eRHql/ |
| 2026-12-26 | Beitrag | Trocknen: die 60/60-Regel | instagram/33-trocknen-60-60 | automatisch gepostet https://www.instagram.com/p/Dha5fCmntXK/ |
| 2026-12-26 | Reel | 12 Uhr: Kurz-Reel Welcher Topf? Richtwerte in 4 Punkten (Vorgeschmack auf den Topfgrößen-Post am 30.12.) | druck/reel-kurz-topfgroesse.mp4 | automatisch gepostet https://www.instagram.com/reel/DhaMzy1Aklz/ |
| 2026-12-27 | Beitrag | Eigenanbau: Was ist erlaubt? | instagram/34-gesetz-eigenanbau | automatisch gepostet https://www.instagram.com/p/DhdePxmGFar/ |
| 2026-12-27 | Reel | 12 Uhr: Kurz-Reel Fermentieren im Glas, 4 Schritte (Vorgeschmack auf den Post am 29.12.) | druck/reel-kurz-fermentieren.mp4 | automatisch gepostet https://www.instagram.com/reel/DhcxoKVhGQ5/ |
| 2026-12-28 | Beitrag | Genetik-Serie 4: Skunk #1 | instagram/26-genetik-skunk-1 | automatisch gepostet https://www.instagram.com/p/DhgDD15jewU/ |
| 2026-12-28 | Reel | 12 Uhr: Kurz-Reel Mangel trotz Dünger? Oft ist es der pH-Wert (vom 22.12. verschoben, dort lief schon PPFD) | druck/reel-kurz-ph-wert.mp4 | automatisch gepostet https://www.instagram.com/reel/DhfWZtrNaXc/ |
| 2026-12-29 | Beitrag | Fermentieren im Glas | instagram/35-fermentieren | automatisch gepostet https://www.instagram.com/p/DhidjMfDyUU/ |
| 2026-12-29 | Reel | 12 Uhr: Kurz-Reel Autoflower oder Photoperiode? 4 Unterschiede (Vorgeschmack auf den Post am 01.01.) | druck/reel-kurz-auto-photo.mp4 | automatisch gepostet https://www.instagram.com/reel/Dhh7So8zrU-/ |
| 2026-12-30 | Beitrag | Welche Topfgröße? | instagram/36-topfgroesse | automatisch gepostet https://www.instagram.com/p/DhlMoxFDKA0/ |
| 2026-12-30 | Reel | 12 Uhr: Kurz-Reel 4 Vorsätze fürs Zelt (Vorgeschmack auf den Post am 31.12.) | druck/reel-kurz-vorsaetze.mp4 | automatisch gepostet https://www.instagram.com/reel/DhkgAObp9Lw/ |
| 2026-12-31 | Beitrag | 5 Vorsätze für 2027 | instagram/37-vorsaetze-2027 | automatisch gepostet https://www.instagram.com/p/Dhnxb9mDaFY/ |
| 2026-12-31 | Reel | 12 Uhr: Kurz-Reel 18/6 oder 12/12? Lichtzyklus in 4 Punkten (Vorgeschmack auf den Post am 03.01.) | druck/reel-kurz-lichtzyklus.mp4 | automatisch gepostet https://www.instagram.com/reel/DhnE06ihjb2/ |
| 2027-01-01 | Beitrag | Autoflower oder Photoperiode? | instagram/38-auto-oder-photo | automatisch gepostet https://www.instagram.com/p/DhqWPWjm926/ |
| 2027-01-01 | Reel | 12 Uhr: Kurz-Reel Erde oder Coco? 4 Punkte (Vorgeschmack auf den Post am 05.01.) | druck/reel-kurz-erde-coco.mp4 | automatisch gepostet https://www.instagram.com/reel/DhpplI_A3dt/ |
| 2027-01-02 | Beitrag | Wie viel Licht braucht deine Pflanze? PPFD & DLI | instagram/21-ppfd | geplant |
| 2027-01-02 | Reel | 12 Uhr: Kurz-Reel Brauchst du CalMag? 4 Fälle für Ja (Vorgeschmack auf den Post am 06.01.) | druck/reel-kurz-calmag.mp4 | automatisch gepostet https://www.instagram.com/reel/DhsOX5ER6Cw/ |
| 2027-01-03 | Beitrag | 18/6 und 12/12 erklärt | instagram/39-lichtzyklus | geplant |
| 2027-01-03 | Reel | 12 Uhr: Kurz-Reel pH-Meter kalibrieren in 4 Schritten (Vorgeschmack auf den Post am 07.01.) | druck/reel-kurz-ph-kalibrieren.mp4 | geplant |
| 2027-01-04 | Beitrag | Genetik-Serie 5: Northern Lights | instagram/27-genetik-northern-lights | geplant |
| 2027-01-04 | Reel | 12 Uhr: Kurz-Reel Kippt dein Sämling um? 4 Fehler (Vorgeschmack auf den Post am 09.01.) | druck/reel-kurz-saemlinge.mp4 | geplant |
| 2027-01-05 | Beitrag | Erde, Coco oder Hydro? | instagram/40-erde-coco-hydro | geplant |
| 2027-01-05 | Reel | 12 Uhr: Kurz-Reel Wie keimst du richtig? 3 Methoden (Vorgeschmack auf den Post am 08.01.) | druck/reel-kurz-keimen.mp4 | geplant |
| 2027-01-06 | Beitrag | Brauchst du CalMag? | instagram/41-calmag | geplant |
| 2027-01-06 | Reel | 12 Uhr: Kurz-Reel Nur eine dicke Spitze? LST in 4 Schritten (Vorgeschmack auf den Post am 10.01.) | druck/reel-kurz-lst.mp4 | geplant |
| 2027-01-07 | Beitrag | pH-Messgerät kalibrieren | instagram/42-ph-kalibrieren | geplant |
| 2027-01-07 | Reel | 12 Uhr: Kurz-Reel Zwei Spitzen statt einer? Topping in 4 Punkten (Vorgeschmack auf den Post am 12.01.) | druck/reel-kurz-topping.mp4 | geplant |
| 2027-01-08 | Beitrag | 3 Methoden zum Keimen | instagram/43-keimen | geplant |
| 2027-01-08 | Reel | 12 Uhr: Kurz-Reel Wie kalt darf es nachts werden? Tag und Nacht in 4 Punkten (Vorgeschmack auf den Post am 13.01.) | druck/reel-kurz-tag-nacht.mp4 | geplant |
| 2027-01-09 | Beitrag | 4 Fehler bei Sämlingen | instagram/44-saemling-fehler | geplant |
| 2027-01-10 | Beitrag | LST: Pflanze runterbinden | instagram/45-lst | geplant |
| 2027-01-11 | Beitrag | Genetik-Serie 6: White Widow | instagram/28-genetik-white-widow | geplant |
| 2027-01-12 | Beitrag | Topping und FIMming | instagram/46-topping | geplant |
| 2027-01-13 | Beitrag | Tag und Nacht im Zelt | instagram/47-tag-nacht-temperatur | geplant |
| 2027-01-14 | Beitrag | Spinnmilben erkennen | instagram/48-spinnmilben | geplant |
| 2027-01-15 | Beitrag | Trauermücken loswerden | instagram/49-trauermuecken | geplant |
| 2027-01-16 | Beitrag | Der Aktivkohlefilter | instagram/50-aktivkohlefilter | geplant |
| 2027-01-17 | Beitrag | Der Stretch nach dem Umstellen | instagram/51-stretch | geplant |
| 2027-01-18 | Beitrag | Genetik-Serie 7: Blue Dream | instagram/29-genetik-blue-dream | geplant |
| 2027-01-19 | Beitrag | Entlauben: ja oder nein? | instagram/52-entlauben | geplant |
| 2027-01-20 | Beitrag | Der EC-Wert einfach erklärt | instagram/53-ec-wert | geplant |
| 2027-01-21 | Beitrag | Spülen vor der Ernte: Mythos? | instagram/54-spuelen | geplant |
| 2027-01-22 | Beitrag | Zwitter erkennen | instagram/55-zwitter | geplant |
| 2027-01-23 | Beitrag | Ist Leitungswasser okay? | instagram/56-leitungswasser | geplant |
| 2027-01-24 | Beitrag | Gesunde Wurzeln erkennen | instagram/57-wurzeln | geplant |
| 2027-01-25 | Beitrag | Genetik-Serie 8: Amnesia Haze | instagram/30-genetik-amnesia-haze | geplant |
| 2027-01-26 | Story | Umfrage „Growst du dieses Jahr draußen? Ja / Nur drinnen“ + Teaser „Morgen: dein Outdoor-Kalender“ | instagram/story-outdoor.jpg (noch erstellen) | geplant |
| 2027-01-26 | Beitrag | Ertrag: Was ist realistisch? | instagram/58-ertrag | geplant |
| 2027-01-27 | Beitrag | Outdoor-Saison 2027 planen: Wann keimen, rausstellen, ernten? Regionen, Frost-Check, Live-Wetterwarnung (→ outdoor-kalender.html) | instagram/25-outdoor-kalender (noch erstellen, Farbe senf #c9a227) | geplant |
| 2027-01-28 | Story | Link-Sticker → grow-rechner.com/outdoor-kalender.html (Text: „Dein Outdoor-Plan“), Screenshot vom Zeitplan-Balken | instagram/story-outdoor-link.jpg (noch erstellen) | geplant |
| 2027-01-28 | Beitrag | Vorziehen für draußen | instagram/59-vorziehen-outdoor | geplant |

Wissens-Karussells: node werkzeuge/insta-wissen.js <ordner> (Inhalte im Skript, Themenfarben). Genetik-Serie: jeden Montag eine Sorte. Folien neu: node werkzeuge/insta-stammbaum.js <sorte-id> (Liste SERIE im Skript ergänzen). Farbe lila #5b3f73.
Texte zu den Beiträgen: instagram/TEXTE.md. Neue Themen-Ideen: Trocknen & Fermentieren (DryFerm, Anzeige),
All-in-One-Erde (CSC-Gronau-Tipp), Licht-Rechner/DLI, Erntezeitpunkt/Trichome (später, mit Foto).

## Auswertung 06.12. (erste Woche)
675 Aufrufe / 130 Betrachter in 30 Tagen, 68 % Follower, 32 % Nicht-Follower. Kommentare: 0.
Top: Story „Danke an den CSC Gronau“ (99, mit Markierung), Vorstellung (63), KI-Mängel (61), VPD (54), Reel 3 Zahlen (49).
Schwach: Werbe-/Ankündigungsposts (4 neue Werkzeuge 17, DryFerm-Stories 9–13), normale Stories ohne Sticker (7–14).
Folgerung: mehr Markierungen/Collabs mit Clubs, Wissens-Karussells vor Ankündigungen, jede Story mit Umfrage/Frage-Sticker, Beiträge mit einer konkreten Frage am Ende.
