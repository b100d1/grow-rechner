#!/bin/bash
# Reel „Erntereif?“ mit Kling-Clip als Hook. Aufruf im Projektordner (Server auf Port 8765):
#   bash werkzeuge/reel/kling-trichom/mach.sh <kling-clip.mp4> druck/reel-erntereif.mp4
set -e
D="$(cd "$(dirname "$0")" && pwd)"; CLIP="$(realpath "$1")"; ZIEL="$(realpath -m "$2")"
TMP="$(mktemp -d)"; mkdir -p "$TMP/clip"
ffmpeg -loglevel error -i "$CLIP" -t 3.5 -vf "fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920" -q:v 2 "$TMP/clip/%04d.jpg"
for f in "$TMP"/clip/*.jpg; do n=$(basename "$f" .jpg); mv "$f" "$TMP/clip/$(printf %04d $((10#$n - 1))).jpg"; done
node "$D/../neu/aufnahme.js" "$D/aufnahme-trichom.json" "$TMP/trichom"
node "$D/render.js" "$TMP" "$TMP/f"
mkdir -p "$TMP/story"; (cd "$TMP" && DAUER=13.5 python3 "$D/../musik_reel.py" >/dev/null)
ffmpeg -y -loglevel error -framerate 30 -i "$TMP/f/%04d.jpg" -i "$TMP/story/musik-reel.wav" -c:v libx264 -pix_fmt yuv420p -crf 19 -preset medium -c:a aac -b:a 192k -shortest -movflags +faststart "$ZIEL"
rm -rf "$TMP"; echo "fertig: $ZIEL"
