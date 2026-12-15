#!/bin/bash
# Erklärvideo „Zeltwächter ganz einfach“ (34 s), komplett gezeichnet. Aufruf im Projektordner:
#   bash werkzeuge/reel/einfach/mach.sh druck/video-zeltwaechter-einfach.mp4
set -e
D="$(cd "$(dirname "$0")" && pwd)"; ZIEL="$(realpath -m "$1")"
TMP="$(mktemp -d)"
node "$D/render.js" "$TMP/f"
mkdir -p "$TMP/story"; (cd "$TMP" && DAUER=34 python3 "$D/../musik_reel.py" >/dev/null)
ffmpeg -y -loglevel error -framerate 30 -i "$TMP/f/%04d.jpg" -i "$TMP/story/musik-reel.wav" -c:v libx264 -pix_fmt yuv420p -crf 19 -preset medium -c:a aac -b:a 192k -shortest -movflags +faststart "$ZIEL"
rm -rf "$TMP"; echo "fertig: $ZIEL"
