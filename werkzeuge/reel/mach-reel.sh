#!/bin/bash
# Fertiges Kurz-Reel aus einer JSON-Datei: Bilder rendern, eigenen Beat erzeugen, Video bauen.
# Aufruf (im Projektordner): bash werkzeuge/reel/mach-reel.sh werkzeuge/reel/kurz/<name>.json druck/reel-kurz-<name>.mp4 [seed] [transponieren]
# Ab 01/2027 automatisch Vorlage 2.0 (reel-kurz2.html + musik_kurz2.py, Loop, -14 LUFS). Alte Vorlage: STIL=1 davor setzen.
# Beschreibung aller Felder: werkzeuge/reel/LIESMICH.md
set -e
D="$(cd "$(dirname "$0")" && pwd)"
JSON="$(realpath "$1")"; ZIEL="$2"; SEED="${3:-$RANDOM}"; TRANS="${4:-0}"
TMP="$(mktemp -d)"
node "$D/render-kurz.js" "$JSON" "$TMP/f"
if [ -f "$TMP/f/takt.json" ]; then
  python3 "$D/musik_kurz2.py" "$TMP/m.wav" "$TMP/f/takt.json" "$SEED" "$TRANS"
  TB=$(python3 -c "import json;print(json.load(open('$TMP/f/takt.json'))['titelbild'])")
  META=(-metadata "comment=titelbild=$TB")
else
  python3 "$D/musik_kurz.py" "$TMP/m.wav" "$SEED" "$TRANS"
  META=()
fi
ffmpeg -y -loglevel error -framerate 30 -i "$TMP/f/%04d.jpg" -i "$TMP/m.wav" -c:v libx264 -pix_fmt yuv420p -crf 19 -preset medium -r 30 -c:a aac -b:a 192k -shortest "${META[@]}" -movflags +faststart "$ZIEL"
rm -rf "$TMP"
echo "fertig: $ZIEL"
