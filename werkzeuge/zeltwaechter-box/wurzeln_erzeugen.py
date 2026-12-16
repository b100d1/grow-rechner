#!/usr/bin/env python3
# Schreibt firmware/zeltwaechter-box/wurzeln.h: die Stamm-Zertifikate, mit denen die Box
# die HTTPS-Verbindung zum Fernblick-Server prüft (Cloudflare nutzt Let's Encrypt,
# Google Trust Services und SSL.com). Quelle: certifi (pip install certifi).
import certifi, pathlib, re
NAMEN = ["ISRG Root X1", "ISRG Root X2", "GTS Root R1", "GTS Root R3", "GTS Root R4",
         "SSL.com TLS RSA Root CA 2022", "SSL.com TLS ECC Root CA 2022",
         "SSL.com Root Certification Authority RSA", "SSL.com Root Certification Authority ECC"]
text = pathlib.Path(certifi.where()).read_text()
gefunden = {}
for block in text.split("\n\n"):
    m = re.search(r'# Label: "([^"]+)"', block)
    c = re.search(r"-----BEGIN CERTIFICATE-----.*?-----END CERTIFICATE-----", block, re.S)
    if m and c: gefunden[m.group(1)] = c.group(0)
fehlt = [n for n in NAMEN if n not in gefunden]
if fehlt: raise SystemExit("fehlt: " + ", ".join(fehlt))
ziel = pathlib.Path(__file__).resolve().parent / "firmware/zeltwaechter-box/wurzeln.h"
zeilen = ["// Automatisch erzeugt von werkzeuge/zeltwaechter-box/wurzeln_erzeugen.py", "#pragma once", "static const char WURZEL_ZERTIFIKATE[] ="]
for n in NAMEN:
    zeilen.append(f"  // {n}")
    zeilen += [f'  "{z}\\n"' for z in gefunden[n].splitlines()]
zeilen[-1] += ";"
ziel.write_text("\n".join(zeilen) + "\n")
print("geschrieben:", ziel, len(NAMEN), "Zertifikate")
