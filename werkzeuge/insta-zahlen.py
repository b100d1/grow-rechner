#!/usr/bin/env python3
"""Liest Zahlen und Kommentare von @dergrowrechner über die Instagram-Schnittstelle (nur lesen, postet nichts).

Aufruf:
  python3 werkzeuge/insta-zahlen.py --kommentare   # neue Kommentare der letzten 14 Tage, mit erkanntem Kommentar-Wort
  python3 werkzeuge/insta-zahlen.py --statistik    # Follower und Zahlen der Posts der letzten 7 Tage

Schlüssel und Konto wie in werkzeuge/insta-posten.py (Netzwerk-Proxy setzt den Schlüssel ein).
Schon gemeldete Kommentare stehen in instagram/kommentare-gesehen.json, damit nichts doppelt kommt.
Reichweite, Speicherungen und Aufrufe brauchen das Recht instagram_manage_insights. Fehlt es,
steht das in der Ausgabe und die übrigen Zahlen kommen trotzdem.
"""
import datetime as dt
import importlib.util
import json
import os
import re
import sys

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_spec = importlib.util.spec_from_file_location("ip", os.path.join(WURZEL, "werkzeuge", "insta-posten.py"))
ip = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(ip)
_spec2 = importlib.util.spec_from_file_location("ls", os.path.join(WURZEL, "werkzeuge", "insta_linkseite.py"))
ls = importlib.util.module_from_spec(_spec2); _spec2.loader.exec_module(ls)

GESEHEN = os.path.join(WURZEL, "instagram", "kommentare-gesehen.json")
SEITE = "https://grow-rechner.com/"
# Kommentar-Wörter aus den Texten → Seite (sonst Stichwortsuche wie auf der Link-in-Bio-Seite)
WOERTER = {"DÜNGER": "duenger-rechner.html", "DUENGER": "duenger-rechner.html", "GIESSEN": "giess-rechner.html",
           "LICHT": "licht-rechner.html", "VPD": "vpd-rechner.html", "KALT": "klima-rechner.html",
           "LUPE": "trichom-check.html", "CHECK": "tagebuch.html", "TROCKNEN": "trocknungs-rechner.html",
           "KLIMA": "klima-rechner.html", "GUIDE": "heute.html", "KI": "frage.html"}


def medien(tage):
    grenze = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=tage)
    r = ip.api(f"{ip.IG_ID}/media?fields=id,caption,timestamp,permalink,like_count,comments_count,media_product_type&limit=40")
    out = []
    for m in r.get("data", []):
        t = dt.datetime.strptime(m["timestamp"], "%Y-%m-%dT%H:%M:%S%z")
        if t >= grenze:
            m["_zeit"] = t; out.append(m)
    return out


def titel(m):
    return (m.get("caption") or "").split("\n")[0][:60]


def ziel_fuer(text, caption):
    for w in re.findall(r"[A-ZÄÖÜ]{2,}", text or ""):
        if w in WOERTER:
            return w, SEITE + WOERTER[w]
    suche = ((text or "") + " " + (caption or "")).lower()
    for s, u, _ in ls.ZIELE:
        if s in suche:
            return None, SEITE + u
    return None, None


def kommentare():
    try:
        gesehen = set(json.load(open(GESEHEN)))
    except Exception:
        gesehen = set()
    neu = []
    for m in medien(14):
        if not m.get("comments_count"):
            continue
        for k in ip.api(f"{m['id']}/comments?fields=id,text,username,timestamp&limit=50").get("data", []):
            if k["id"] in gesehen or k.get("username") == "dergrowrechner":
                continue
            wort, link = ziel_fuer(k.get("text"), m.get("caption"))
            if not wort and not re.search(r"[A-Za-zÄÖÜäöüß]{3,}", k.get("text") or ""):
                link = None  # nur Emojis: kein Link-Vorschlag
            neu.append((m, k, wort, link)); gesehen.add(k["id"])
    if not neu:
        print("keine neuen Kommentare")
    for m, k, wort, link in neu:
        print(f"NEU @{k.get('username')} unter „{titel(m)}“: {k.get('text')!r}")
        print(f"    Post: {m.get('permalink')}")
        if link:
            print(f"    {'Kommentar-Wort ' + wort + ' → ' if wort else 'passender Link: '}{link}")
    os.makedirs(os.path.dirname(GESEHEN), exist_ok=True)
    json.dump(sorted(gesehen), open(GESEHEN, "w"), indent=0)
    return neu


def statistik():
    konto = ip.api(f"{ip.IG_ID}?fields=username,followers_count,media_count")
    print(f"@{konto['username']}: {konto['followers_count']} Follower, {konto['media_count']} Beiträge")
    ms = medien(7)
    insights_ok = True
    print(f"Posts der letzten 7 Tage: {len(ms)}")
    for m in sorted(ms, key=lambda x: x["_zeit"]):
        extra = ""
        if insights_ok:
            try:
                r = ip.api(f"{m['id']}/insights?metric=reach,saved,shares,views")
                w = {x["name"]: x["values"][0]["value"] for x in r.get("data", [])}
                extra = f" · Reichweite {w.get('reach', '?')} · Aufrufe {w.get('views', '?')} · gespeichert {w.get('saved', '?')} · geteilt {w.get('shares', '?')}"
            except Exception as e:
                if "(#10)" in str(e) or "permission" in str(e).lower():
                    insights_ok = False
                else:
                    extra = " · Statistik-Fehler"
        typ = "Reel" if m.get("media_product_type") == "REELS" else "Beitrag"
        print(f"  {m['_zeit'].astimezone(ip.BERLIN):%d.%m. %H:%M} {typ}: {titel(m)} · ❤️ {m.get('like_count', 0)} · 💬 {m.get('comments_count', 0)}{extra}")
    if not insights_ok:
        print("Hinweis: Reichweite/Aufrufe/Speicherungen fehlen, der Schlüssel hat das Recht instagram_manage_insights nicht.")


if __name__ == "__main__":
    if "--kommentare" in sys.argv:
        kommentare()
    elif "--statistik" in sys.argv:
        statistik()
    else:
        print(__doc__)
