#!/bin/bash
# Werbe-Reel 3 komplett bauen: Screenshots neu aufnehmen, Bilder rendern, Musik erzeugen, Video bauen.
# Aufruf im Projektordner: bash werkzeuge/reel/mach-werbung3.sh [ziel.mp4]
# Braucht den lokalen Server: python3 -m http.server 8765 (wird sonst kurz selbst gestartet)
set -e
D="$(cd "$(dirname "$0")" && pwd)"
ZIEL="${1:-druck/reel-werbung3.mp4}"
TMP="$(mktemp -d)"
if ! curl -s -o /dev/null http://localhost:8765/; then python3 -m http.server 8765 >/dev/null 2>&1 & SRV=$!; sleep 1; fi
node "$D/werbung3-shots.js"
[ -n "$SRV" ] && kill $SRV
# drei Teile parallel rendern
for k in 0 1 2; do TEIL=$k/3 node "$D/render-werbung3.js" "$TMP/f" & done; wait
python3 "$D/musik_werbung3.py" "$TMP/m.wav"
ffmpeg -y -loglevel error -framerate 30 -i "$TMP/f/%04d.jpg" -i "$TMP/m.wav" -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 18 -preset slow \
  -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart "$ZIEL"
rm -rf "$TMP"
echo "fertig: $ZIEL"
