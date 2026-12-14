#!/bin/bash
# Reel „Mehr aus deiner Pflanze rausholen“ im neuen Look. Aufruf im Projektordner (Server auf Port 8765):
#   bash werkzeuge/reel/neu/mach-mehr.sh druck/reel-mehr-rausholen.mp4
set -e
D="$(cd "$(dirname "$0")" && pwd)"; ZIEL="$(realpath -m "$1")"
TMP="$(mktemp -d)"
node "$D/aufnahme.js" "$D/vpd.json" "$TMP/vpd"
node "$D/aufnahme.js" "$D/duenger.json" "$TMP/duenger"
node "$D/aufnahme.js" "$D/licht.json" "$TMP/licht"
node "$D/aufnahme.js" "$D/alle-vergleich.json" "$TMP/vergleich"
KONFIG="$D/mehr-konfig.json" node "$D/render.js" "$TMP" "$TMP/f"
mkdir -p "$TMP/story"; (cd "$TMP" && python3 "$D/../musik_reel.py" >/dev/null)
ffmpeg -y -loglevel error -framerate 30 -i "$TMP/f/%04d.jpg" -i "$TMP/story/musik-reel.wav" -c:v libx264 -pix_fmt yuv420p -crf 19 -preset medium -c:a aac -b:a 192k -shortest -movflags +faststart "$ZIEL"
rm -rf "$TMP"; echo "fertig: $ZIEL"
