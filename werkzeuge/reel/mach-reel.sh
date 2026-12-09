#!/bin/bash
# Fertiges Kurz-Reel aus einer JSON-Datei: Bilder rendern, eigenen Beat erzeugen, Video bauen.
# Aufruf (im Projektordner): bash werkzeuge/reel/mach-reel.sh werkzeuge/reel/kurz/<name>.json druck/reel-kurz-<name>.mp4 [seed] [transponieren]
set -e
D="$(cd "$(dirname "$0")" && pwd)"
JSON="$(realpath "$1")"; ZIEL="$2"; SEED="${3:-$RANDOM}"; TRANS="${4:-0}"
TMP="$(mktemp -d)"
node "$D/render-kurz.js" "$JSON" "$TMP/f"
python3 "$D/musik_kurz.py" "$TMP/m.wav" "$SEED" "$TRANS"
ffmpeg -y -loglevel error -framerate 30 -i "$TMP/f/%04d.jpg" -i "$TMP/m.wav" -c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -c:a aac -b:a 192k -shortest -movflags +faststart "$ZIEL"
rm -rf "$TMP"
echo "fertig: $ZIEL"
