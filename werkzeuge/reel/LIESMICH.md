# Kurz-Reels und Karussells, Vorlage 2.0 (ab Januar 2027)

## Kurz-Reel bauen

```
bash werkzeuge/reel/mach-reel.sh werkzeuge/reel/kurz/<name>.json druck/reel-kurz-<name>.mp4 [seed] [transponieren]
```

Dauert gut eine Minute. Die JSON-Dateien sind dieselben wie vorher (Aufbau wie `kurz/beispiel.json`), alle alten Dateien laufen ohne Änderung und kommen automatisch im neuen Stil heraus.

Was die Vorlage 2.0 (`reel-kurz2.html` + `musik_kurz2.py`) macht:

- Dunkler Grow-Room-Look der Seite (Farben und Schriften aus style.css), Lichtstaub, weiche Kamerafahrt.
- Hook: Die Frage steht ab dem ersten Bild (gutes Titelbild), Zahl knallt rein und zählt hoch.
- Pro Punkt: kinetische Überschrift, Grafik, Untertitel-Text mit markierten fetten Wörtern, Tipp-Karte.
- Die Grafik entsteht automatisch aus der ersten Zahl im Punkt (erst die `<b>…</b>`-Stellen, dann Titel, dann Text; der Tipp zählt nicht):
  - `°C` → Thermometer, `%` → Ring, `pH 7,0` → pH-Skala, `Stunden` → 24-Stunden-Uhr,
  - `Tage`/`Wochen` → Kalender-Kästchen, `PPFD`/`Liter`/`kPa` → Balken-Skala, `cm` → Lineal, `4.–6. Blattknoten` → Pflanze mit Knoten.
  - Ohne Zahl: großes, selbst gezeichnetes Icon (passend zum Stichwort, siehe `werkzeuge/insta-icons.js`).
- Übergänge im Takt (Wisch mit Lichtstreifen, Zoom, Kreis), Fortschrittsbalken oben, Schluss mit grow-rechner.com, Speichern und Teilen.
- Loop: Das Ende geht nahtlos in den Anfang über (Bild und Ton), das lädt zum zweiten Anschauen ein.
- Ton: eigener Beat mit 124 BPM, Whoosh vor jedem Schnitt, Einschlag auf dem Schnitt, Pops und Zähl-Ticks genau auf den Animationen, Riser zum Loop. Lautheit −14 LUFS. Alles synthetisch, keine fremden Samples.
- Länge: Hook 4 Schläge, je Punkt 6 Schläge (bei 3 Punkten 8), Schluss bis zum vollen Takt. 4 Punkte ≈ 17,4 s, mit „Warte, was?“ ≈ 19,4 s.
- Das Video trägt den besten Zeitpunkt fürs Titelbild als Kommentar (`titelbild=1.6`), insta-posten.py nimmt ihn automatisch.

### Neue, freiwillige Felder im JSON

| Feld | Beispiel | Wirkung |
|---|---|---|
| `wow` | `{"vor": "Warte, was?", "zahl": "10–15 %", "einheit": "mehr Luftfeuchte", "text": "So stark steigt sie oft, wenn nachts das <b>Licht ausgeht</b>.", "nach": 2}` | Eigene Szene mit einer überraschenden Zahl (zählt hoch, wackelt, Einschlag im Ton). `nach`: hinter welchem Punkt (Standard: Mitte). Nur Fakten, die schon im Plan oder auf der Seite stehen. |
| Punkt als Objekt | `{"titel": "…", "text": "…", "tipp": "…", "farbe": "#6cb8ff", "icon": "lampe"}` | Statt der Liste `[titel, text, tipp, farbe]`. `icon` erzwingt ein Icon (Namen in `insta-icons.js`). |
| `cta.iconName` | `"kalender"` | Icon im Schluss, sonst aus dem Emoji in `cta.icon` oder dem Text. |
| `schlaegeProPunkt` | `8` | Mehr Zeit pro Punkt (Standard 6, bei 3 Punkten 8). |
| `bpm` | `118` | Anderes Tempo (Standard 124). |
| `stil` | `1` | Alte Vorlage (helle Folien, 12,5 s). Auch per `STIL=1 bash mach-reel.sh …`. |

Tipps: Hook als Frage an den Zuschauer (PLAN.md), Titel kurz halten (die Schrift passt sich an, aber 2 Zeilen wirken am besten), in jedem Punkt eine Zahl fett markieren, dann gibt es eine Grafik.

Einzelbilder prüfen: `node werkzeuge/reel/render-kurz.js werkzeuge/reel/kurz/<name>.json /tmp/bilder 0,1.6,4.4,7.3` (Zeiten in Sekunden). Warnungen „passt nicht“ zeigen Texte, die trotz kleinerer Schrift nicht in ihren Kasten passen.

Sichere Ränder: Inhalt liegt zwischen y = 240 und 1520 (von 1920) und seitlich mindestens 90 px vom Rand, unten rechts bleibt Platz für die Instagram-Knöpfe.

## Karussells (insta-wissen.js, insta-stammbaum.js)

Gleiche Aufrufe wie vorher, neues Design automatisch:

```
node werkzeuge/insta-wissen.js [--video] <ordner …>
node werkzeuge/insta-stammbaum.js [--video] <sorte-id …>
```

- Dunkler Look der Seite, Titelseite leuchtet in der Themenfarbe (klima, licht, duenger, giessen, wissen, ernte), große Zahl mit Verlauf.
- Fortschritts-Punkte oben, „Wischen“-Pfeile und Leuchtkante rechts, Schlussseite mit grow-rechner.com, Speichern, Teilen und der Kommentar-Frage.
- Listen werden zu Karten mit Haken oder Nummern, Bereiche wie „300–600“ in `stufen` und Tabellen bekommen automatisch Balken auf einer gemeinsamen Skala, jede Seite ein passendes Icon.
- `--video`: bis zu 2 Seiten mit Liste, Tabelle, Stufen oder Punkt bekommen zusätzlich ein animiertes `NN.mp4` (6 s, baut sich auf). insta-posten.py postet dann das Video an dieser Stelle (Seite 1 bleibt immer ein Bild). Klappt das bei Instagram nicht, postet es automatisch nur die Bilder. Ohne `--video` werden alte `NN.mp4` im Ordner gelöscht, damit nie ein veraltetes Video gepostet wird.
- Eine Seite gezielt animieren: `{ video: true }` als erstes Element der Folie.
- Genetik-Serie mit `--video`: Die Stammbaum-Seite wird ein Video (Großeltern, Eltern, Sorte erscheinen nacheinander, die Linien zeichnen sich), dazu „Was daraus wurde“ (sonst „Ganz am Anfang“). Auch hier gilt: ohne `--video` neu gerendert werden die Videos gelöscht.
