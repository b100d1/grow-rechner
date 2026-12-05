#!/usr/bin/env python3
# Meldet neue/geänderte Seiten per IndexNow an Bing (und Yandex, Seznam, Naver).
# Aufruf: python3 werkzeuge/indexnow.py seite1.html en/seite2.html ...
#         python3 werkzeuge/indexnow.py --alle   (alle URLs aus sitemap.xml)
import json, re, sys, urllib.request, pathlib
KEY = "eeddd922960e453368bfa875b09f14dc"
HOST = "grow-rechner.com"
root = pathlib.Path(__file__).resolve().parent.parent
if sys.argv[1:] == ["--alle"]:
    urls = re.findall(r"<loc>(.*?)</loc>", (root / "sitemap.xml").read_text())
else:
    urls = [u if u.startswith("http") else f"https://{HOST}/{u.lstrip('/')}" for u in sys.argv[1:]]
if not urls: sys.exit("Keine URLs angegeben.")
daten = json.dumps({"host": HOST, "key": KEY, "keyLocation": f"https://{HOST}/{KEY}.txt", "urlList": urls}).encode()
req = urllib.request.Request("https://api.indexnow.org/indexnow", data=daten, headers={"Content-Type": "application/json; charset=utf-8"})
try:
    with urllib.request.urlopen(req, timeout=30) as r: print("IndexNow:", r.status, "für", len(urls), "URLs")
except urllib.error.HTTPError as e:
    print("IndexNow Fehler:", e.code, e.read()[:300]); sys.exit(1)
