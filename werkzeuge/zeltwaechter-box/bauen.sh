#!/usr/bin/env bash
# Baut die Firmware der Zeltwächter-Box und legt eine einzige Datei für das Aufspielen
# im Browser ab: box/zeltwaechter-box.bin (ab Adresse 0x0, Bootloader + Partitionen + Programm).
# Braucht arduino-cli mit dem esp32-Core 3.3 (arduino-cli core install esp32:esp32@3.3.0).
# Aufruf aus dem Projektordner: bash werkzeuge/zeltwaechter-box/bauen.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
AC=${ARDUINO_CLI:-arduino-cli}
AUS=$(mktemp -d)
EXTRA=()
# ohne Arduino-ctags (z. B. im Container) das System-ctags nehmen; der Code steht in main.cpp und braucht keine Prototypen
if command -v ctags >/dev/null; then EXTRA+=(--build-property "runtime.tools.ctags.path=$(dirname "$(command -v ctags)")"); fi
$AC ${ARDUINO_CONFIG:+--config-file "$ARDUINO_CONFIG"} compile \
  -b "esp32:esp32:esp32cam:FlashMode=dio,FlashFreq=40,PartitionScheme=huge_app" \
  "${EXTRA[@]}" --output-dir "$AUS" werkzeuge/zeltwaechter-box/firmware/zeltwaechter-box
CORE=$(ls -d ~/.arduino15/packages/esp32/hardware/esp32/3.* | sort -V | tail -1)
ESPTOOL=$(ls -d ~/.arduino15/packages/esp32/tools/esptool_py/*/esptool | sort -V | tail -1)
mkdir -p box
"$ESPTOOL" --chip esp32 merge-bin -o box/zeltwaechter-box.bin --flash-mode dio --flash-freq 40m --flash-size 4MB \
  0x1000 "$AUS/zeltwaechter-box.ino.bootloader.bin" 0x8000 "$AUS/zeltwaechter-box.ino.partitions.bin" \
  0xe000 "$CORE/tools/partitions/boot_app0.bin" 0x10000 "$AUS/zeltwaechter-box.ino.bin"
VERSION=$(grep -oP '#define FW_VERSION "\K[^"]+' werkzeuge/zeltwaechter-box/firmware/zeltwaechter-box/main.cpp)
printf '{"version":"%s","datei":"zeltwaechter-box.bin","groesse":%s}\n' "$VERSION" "$(stat -c %s box/zeltwaechter-box.bin)" > box/firmware.json
rm -rf "$AUS"
echo "fertig: box/zeltwaechter-box.bin (Version $VERSION)"
