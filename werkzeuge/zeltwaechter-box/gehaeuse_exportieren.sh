#!/usr/bin/env bash
# Exportiert alle Gehäuseteile als STL nach box/ (braucht OpenSCAD).
# Aufruf aus dem Projektordner: bash werkzeuge/zeltwaechter-box/gehaeuse_exportieren.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
Q=werkzeuge/zeltwaechter-box/gehaeuse.scad
mkdir -p box
rm -f box/zeltwaechter-box-*.stl
for t in box boxdeckel sensorkopf sensordeckel haltering haken; do
  openscad -q -D "teil=\"$t\"" -o "box/zeltwaechter-box-$t.stl" "$Q"
done
for r in 16 19 22 25; do
  openscad -q -D 'teil="klemme"' -D "rohr=$r" -o "box/zeltwaechter-box-klemme-$r.stl" "$Q"
  openscad -q -D 'teil="klemme_schraeg"' -D "rohr=$r" -o "box/zeltwaechter-box-klemme-schraeg-$r.stl" "$Q"
done
echo "fertig: box/*.stl"
