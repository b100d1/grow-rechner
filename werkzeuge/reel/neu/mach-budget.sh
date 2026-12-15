#!/bin/bash
# Reel „Zelt-Kontrolle live für ca. 5 Euro“ im neuen Look. Aufruf im Projektordner (Server auf Port 8765):
#   bash werkzeuge/reel/neu/mach-budget.sh druck/reel-budget-kontrolle.mp4
set -e
D="$(cd "$(dirname "$0")" && pwd)"; A="$D/../anleitung"; ZIEL="$(realpath -m "$1")"
TMP="$(mktemp -d)"
node "$D/aufnahme.js" "$A/a-seite.json" "$TMP/handy"
node "$D/aufnahme.js" "$A/a-sensor.json" "$TMP/sensor"
node "$D/aufnahme.js" "$A/a-fernblick.json" "$TMP/live"
node "$D/aufnahme.js" "$A/a-alarm.json" "$TMP/alarm"
KONFIG="$D/budget-konfig.json" node "$D/render.js" "$TMP" "$TMP/f"
mkdir -p "$TMP/story"; (cd "$TMP" && python3 "$D/../musik_reel.py" >/dev/null)
ffmpeg -y -loglevel error -framerate 30 -i "$TMP/f/%04d.jpg" -i "$TMP/story/musik-reel.wav" -c:v libx264 -pix_fmt yuv420p -crf 19 -preset medium -c:a aac -b:a 192k -shortest -movflags +faststart "$ZIEL"
rm -rf "$TMP"; echo "fertig: $ZIEL"
