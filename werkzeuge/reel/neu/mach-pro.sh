#!/bin/bash
# Reel „Zeltwächter Pro“ im neuen Look. Aufruf im Projektordner (Server auf Port 8765):
#   bash werkzeuge/reel/neu/mach-pro.sh druck/reel-zeltwaechter-pro.mp4
set -e
D="$(cd "$(dirname "$0")" && pwd)"; ZIEL="$(realpath -m "$1")"
TMP="$(mktemp -d)"
for k in notfall ki kamera woche; do node "$D/aufnahme.js" "$D/pro-$k.json" "$TMP/$k"; done
KONFIG="$D/pro-konfig.json" node "$D/render.js" "$TMP" "$TMP/f"
mkdir -p "$TMP/story"; (cd "$TMP" && python3 "$D/../musik_reel.py" >/dev/null)
ffmpeg -y -loglevel error -framerate 30 -i "$TMP/f/%04d.jpg" -i "$TMP/story/musik-reel.wav" -c:v libx264 -pix_fmt yuv420p -crf 19 -preset medium -c:a aac -b:a 192k -shortest -movflags +faststart "$ZIEL"
rm -rf "$TMP"; echo "fertig: $ZIEL"
