# Logbuch der Worker

Jeder Worker trägt am Ende seines Laufs hier oben einen Eintrag ein (Format in werkzeuge/worker-standard.md) und liest vor dem Start die letzten 10 Einträge.

## Daniel sagt
<!-- Rückmeldungen von Daniel. Haben Vorrang. Neueste oben. -->
- 02.01.2027: Die Worker sind gut, müssen aber noch besser werden und noch bessere Ergebnisse liefern.
- 02.01.2027: Reels und Beiträge sollen professionell und animiert sein, so dass man sie öfter anschaut (Vorlage 2.0, siehe werkzeuge/reel/LIESMICH.md).
- 31.12.2026: Der Ideen-Worker soll neue Ideen einbringen und echten Mehrwert schaffen.

## Einträge
<!-- neueste oben -->

### 2027-01-02 · Seiten-Worker · Cockpit springt beim Laden nicht mehr
- Gemacht: heute.html und en/today.html zeichnen erst, wenn alle Skripte die Blöcke sortiert haben (rel=expect, im Generator heute_seite.py).
- Vorher → Nachher: CLS mit laufendem Grow 0,27 bis 0,45 → höchstens 0,006. Erstes Bild bei gedrosseltem Netz etwa 2,2 s → 2,6 s.
- Gelernt: Immer auch mit gespeichertem Grow messen (guide mit an:true plus tagebuch2). Ohne Daten sah das Problem viel kleiner aus.
- Nächster sinnvoller Schritt: CLS bei den anderen Rechnern messen. Später prüfen, ob die Cockpit-Skripte schneller laden können.

### 2027-01-02 · Einrichtung · Qualitätsstandard und Logbuch
- Gemacht: gemeinsamen Qualitätsstandard (worker-standard.md) und dieses Logbuch angelegt, alle Worker lesen beides vor dem Start.
- Vorher → Nachher: keine gemeinsame Messlatte → einheitlicher Standard mit Selbstprüfung und Vorher/Nachher-Werten.
- Gelernt: Worker sollen voneinander wissen, was gerade gemacht wurde, damit nichts doppelt passiert.
- Nächster sinnvoller Schritt: Jeder Worker misst vor und nach seiner Arbeit und schreibt es hier auf.

## Archiv
