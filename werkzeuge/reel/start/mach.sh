#!/bin/bash
# Reel „Die neue Startseite“. Aufruf im Projektordner (lokaler Server auf Port 8765 muss laufen):
#   bash werkzeuge/reel/start/mach.sh druck/reel-neue-startseite.mp4
set -e
D="$(cd "$(dirname "$0")" && pwd)"; ZIEL="$(realpath -m "$1")"
TMP="$(mktemp -d)"
node "$D/aufnahme.js" http://localhost:8765/index.html 1280 800 1 5.8 "$TMP/pc" "0:0,3.6:0,5.6:430"
node "$D/aufnahme.js" http://localhost:8765/index.html 390 836 2 7.0 "$TMP/handy" "0:0,1.0:0,3.6:1500,6.0:2700"
node "$D/render.js" "$TMP" "$TMP/f"
mkdir -p "$TMP/story"; (cd "$TMP" && python3 "$D/../musik_reel.py" >/dev/null)
ffmpeg -y -loglevel error -framerate 30 -i "$TMP/f/%04d.jpg" -i "$TMP/story/musik-reel.wav" -c:v libx264 -pix_fmt yuv420p -crf 19 -preset medium -c:a aac -b:a 192k -shortest -movflags +faststart "$ZIEL"
rm -rf "$TMP"; echo "fertig: $ZIEL"
