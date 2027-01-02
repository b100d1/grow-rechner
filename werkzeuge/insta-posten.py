#!/usr/bin/env python3
"""Postet fällige Beiträge (Karussells) und Reels aus instagram/PLAN.md auf @dergrowrechner.

Aufruf:
  python3 werkzeuge/insta-posten.py              # alles posten, was jetzt fällig ist
  python3 werkzeuge/insta-posten.py --probe      # nichts posten, nur zeigen, was fällig wäre
  python3 werkzeuge/insta-posten.py --probe --datum 2026-12-23 --zeit 23:00
  python3 werkzeuge/insta-posten.py --container-test 2026-12-23
        # legt für die Einträge des Tages nur Container an (Instagram lädt die Dateien),
        # veröffentlicht aber nichts. Container verfallen nach 24 Stunden von selbst.

Der Zugriffsschlüssel steckt nicht im Skript: Der Netzwerk-Proxy der Cloud-Umgebung
setzt ihn bei Anfragen an graph.facebook.com ein ("Bearer proxy-injected" wird ersetzt).

Regeln aus PLAN.md:
  Reel 12:00. Beitrag Di und Fr 17:00, sonst 18:30, Feiertage 18:30.
  Storys bleiben Handarbeit (Sticker gehen über die Schnittstelle nicht).
Karussell-Ordner dürfen neben NN.jpg ein NN.mp4 enthalten (animierte Seite, nicht für 01): dann wird das
Video gepostet. Geht das schief, postet das Skript dieselben Seiten automatisch als Bilder.
Nach dem Posten wird der Status in PLAN.md auf "automatisch gepostet" gesetzt.
"""
import argparse
import datetime as dt
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from zoneinfo import ZoneInfo

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLAN = os.path.join(WURZEL, "instagram", "PLAN.md")
TEXTE = os.path.join(WURZEL, "instagram", "TEXTE.md")
SEITE = "https://grow-rechner.com/"
API = "https://graph.facebook.com/v21.0/"
IG_ID = "17841479871234803"  # @dergrowrechner
TOKEN = os.environ.get("INSTA_TOKEN", "proxy-injected")
BERLIN = ZoneInfo("Europe/Berlin")
START = dt.date(2026, 12, 22)  # ab hier übernimmt die Automatik
FEIERTAGE = {(12, 24), (12, 25), (12, 26), (12, 31), (1, 1)}
OFFENE_STATUS = {"geplant", "bereit", "erinnert"}
VORLAUF = dt.timedelta(minutes=10)  # Auslöser darf etwas früher kommen
SPAETESTENS = dt.time(23, 0)  # danach nichts mehr vom selben Tag nachholen


# ---------------------------------------------------------------- Plan lesen
def plan_zeilen():
    with open(PLAN, encoding="utf-8") as f:
        zeilen = f.read().split("\n")
    eintraege = []
    for nr, z in enumerate(zeilen):
        if not z.startswith("| 20"):
            continue
        teile = [t.strip() for t in z.strip().strip("|").split("|")]
        if len(teile) != 5:
            continue
        datum, typ, inhalt, dateien, status = teile
        try:
            tag = dt.date.fromisoformat(datum)
        except ValueError:
            continue
        eintraege.append(dict(zeile=nr, datum=tag, typ=typ, inhalt=inhalt,
                              dateien=dateien, status=status))
    return zeilen, eintraege


def uhrzeit(e):
    if e["typ"] == "Reel":
        return dt.time(12, 0)
    d = e["datum"]
    if (d.month, d.day) in FEIERTAGE:
        return dt.time(18, 30)
    if d.weekday() in (1, 4):  # Dienstag, Freitag
        return dt.time(17, 0)
    return dt.time(18, 30)


def faellig(jetzt):
    _, eintraege = plan_zeilen()
    heute = jetzt.date()
    raus = []
    for e in eintraege:
        if e["typ"] not in ("Beitrag", "Reel"):
            continue
        if e["datum"] != heute or e["datum"] < START:
            continue
        if e["status"] not in OFFENE_STATUS:
            continue
        start = dt.datetime.combine(heute, uhrzeit(e), BERLIN) - VORLAUF
        ende = dt.datetime.combine(heute, SPAETESTENS, BERLIN)
        if start <= jetzt <= ende:
            raus.append(e)
    return raus


# ---------------------------------------------------------------- Dateien und Texte
def medien(e):
    """Liefert (art, [relative Pfade]) oder wirft ValueError."""
    d = e["dateien"]
    if "Mit KI erstellt" in e["inhalt"]:
        raise ValueError("KI-Kennzeichnung geht nur in der App, bitte von Hand posten")
    if "noch erstellen" in d:
        raise ValueError("Dateien sind laut Plan noch nicht erstellt")
    if e["typ"] == "Reel":
        pfad = d.split(",")[0].strip()
        if not pfad.endswith(".mp4") or not os.path.isfile(os.path.join(WURZEL, pfad)):
            raise ValueError(f"Reel-Datei fehlt: {pfad}")
        return "reel", [pfad]
    ordner = d.split(",")[0].strip().rstrip("/")
    voll = os.path.join(WURZEL, ordner)
    if not os.path.isdir(voll):
        raise ValueError(f"Ordner fehlt: {ordner}")
    bilder = sorted(b for b in os.listdir(voll) if re.fullmatch(r"\d+\.jpe?g", b))
    if not bilder:
        raise ValueError(f"Keine Bilder in {ordner}")
    if len(bilder) > 10:
        raise ValueError(f"{len(bilder)} Bilder in {ordner}, Instagram erlaubt höchstens 10")
    # Animierte Seiten (Vorlage 2.0): liegt neben 02.jpg ein 02.mp4, wird das Video gepostet.
    # Die erste Seite bleibt immer ein Bild (Titelbild im Profilraster).
    teile = []
    for b in bilder:
        video = re.sub(r"\.jpe?g$", ".mp4", b)
        if not b.startswith("01.") and os.path.isfile(os.path.join(voll, video)):
            teile.append(f"{ordner}/{video}")
        else:
            teile.append(f"{ordner}/{b}")
    return "karussell", teile


def bildunterschrift(e):
    with open(TEXTE, encoding="utf-8") as f:
        zeilen = f.read().split("\n")
    if e["typ"] == "Reel":
        schluessel = [f"`{e['dateien'].split(',')[0].strip()}`"]
    else:
        name = e["dateien"].split(",")[0].strip().rstrip("/").split("/")[-1]
        schluessel = [f"### {name} ", f"(`{name}`", f"`instagram/{name}`"]
    for i, z in enumerate(zeilen):
        if not z.startswith("### "):
            continue
        if not any(s in z + " " for s in schluessel):
            continue
        j = i + 1
        while j < len(zeilen) and not zeilen[j].strip():
            j += 1
        if j >= len(zeilen) or not zeilen[j].startswith("```"):
            continue
        k = j + 1
        text = []
        while k < len(zeilen) and not zeilen[k].startswith("```"):
            text.append(zeilen[k])
            k += 1
        return "\n".join(text).strip()
    raise ValueError("Keine Bildunterschrift in TEXTE.md gefunden")


# ---------------------------------------------------------------- Schnittstelle
def api(pfad, daten=None, methode="GET"):
    url = API + pfad
    kopf = {"Authorization": f"Bearer {TOKEN}"}
    body = None
    if methode == "GET" and daten:
        url += "?" + urllib.parse.urlencode(daten)
    elif daten is not None:
        body = urllib.parse.urlencode(daten).encode()
    anfrage = urllib.request.Request(url, data=body, headers=kopf, method=methode)
    try:
        with urllib.request.urlopen(anfrage, timeout=120) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as f:
        text = f.read().decode(errors="replace")
        raise RuntimeError(f"Instagram-Fehler {f.code} bei {pfad}: {text}") from None


def warte_fertig(container, minuten=10):
    ende = time.time() + minuten * 60
    while time.time() < ende:
        s = api(container, {"fields": "status_code,status"})
        code = s.get("status_code")
        if code == "FINISHED":
            return
        if code in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"Container {container}: {s}")
        time.sleep(10)
    raise RuntimeError(f"Container {container} nach {minuten} Minuten nicht fertig")


def titelbild_ms(pfad):
    """Zeitpunkt (ms) fürs Reel-Titelbild: das Bild mit dem meisten Inhalt in den ersten 4 Sekunden.
    Das erste Bild ist bei uns leerer Hintergrund, weil der Titel erst einblendet."""
    import subprocess, tempfile
    voll = os.path.join(WURZEL, pfad)
    # Reels der Vorlage 2.0 tragen den besten Zeitpunkt im Video selbst (Kommentar "titelbild=1.6")
    try:
        kommentar = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format_tags=comment",
                                    "-of", "default=nw=1:nk=1", voll], capture_output=True, text=True, timeout=30).stdout
        m = re.search(r"titelbild=([\d.]+)", kommentar)
        if m:
            return int(float(m.group(1)) * 1000)
    except Exception:
        pass
    best, best_ms = -1, 2000
    try:
        with tempfile.TemporaryDirectory() as tmp:
            for ms in range(500, 4001, 250):
                ziel = os.path.join(tmp, f"{ms}.png")
                subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", str(ms / 1000), "-i", voll,
                                "-frames:v", "1", "-vf", "scale=270:-1", ziel], check=True, timeout=60)
                groesse = os.path.getsize(ziel)
                if groesse > best:
                    best, best_ms = groesse, ms
    except Exception as fehler:
        print(f"Titelbild: ffmpeg ging nicht ({fehler}), nehme 2,0 s")
    return best_ms


def container_anlegen(art, pfade, text):
    if art == "reel":
        ms = titelbild_ms(pfade[0])
        print(f"Titelbild bei {ms / 1000:.2f} s")
        c = api(f"{IG_ID}/media", {"media_type": "REELS", "video_url": SEITE + pfade[0],
                                    "caption": text, "share_to_feed": "true",
                                    "thumb_offset": str(ms)}, "POST")["id"]
        warte_fertig(c)
        return c
    if any(p.endswith(".mp4") for p in pfade):
        try:
            return karussell_anlegen(pfade, text)
        except RuntimeError as f:
            # Sicherheitsnetz: Klappt es mit Videos nicht, die Seiten als Bilder posten
            print(f"Karussell mit Video ging nicht ({f}), nehme nur Bilder")
            pfade = [re.sub(r"\.mp4$", ".jpg", p) for p in pfade]
    return karussell_anlegen(pfade, text)


def karussell_anlegen(pfade, text):
    kinder = []
    for p in pfade:
        if p.endswith(".mp4"):
            k = api(f"{IG_ID}/media", {"media_type": "VIDEO", "video_url": SEITE + p, "is_carousel_item": "true"}, "POST")["id"]
        else:
            k = api(f"{IG_ID}/media", {"image_url": SEITE + p, "is_carousel_item": "true"}, "POST")["id"]
        kinder.append(k)
    for k, p in zip(kinder, pfade):
        warte_fertig(k, 10 if p.endswith(".mp4") else 3)
    if len(kinder) == 1:
        c = api(f"{IG_ID}/media", {"image_url": SEITE + pfade[0], "caption": text}, "POST")["id"]
    else:
        c = api(f"{IG_ID}/media", {"media_type": "CAROUSEL", "children": ",".join(kinder),
                                    "caption": text}, "POST")["id"]
    warte_fertig(c, 3)
    return c


def veroeffentlichen(container):
    m = api(f"{IG_ID}/media_publish", {"creation_id": container}, "POST")["id"]
    info = api(m, {"fields": "permalink"})
    return m, info.get("permalink", "")


def status_setzen(e, neu):
    zeilen, _ = plan_zeilen()
    alt = zeilen[e["zeile"]]
    teile = alt.rstrip().rstrip("|").rsplit("|", 1)
    zeilen[e["zeile"]] = f"{teile[0]}| {neu} |"
    with open(PLAN, "w", encoding="utf-8") as f:
        f.write("\n".join(zeilen))


# ---------------------------------------------------------------- Ablauf
def vorbereiten(e):
    art, pfade = medien(e)
    text = bildunterschrift(e)
    if len(text) > 2200:
        raise ValueError(f"Bildunterschrift zu lang ({len(text)} Zeichen)")
    return art, pfade, text


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--probe", action="store_true")
    ap.add_argument("--datum")
    ap.add_argument("--zeit")
    ap.add_argument("--container-test")
    a = ap.parse_args()

    if a.container_test:
        tag = dt.date.fromisoformat(a.container_test)
        _, eintraege = plan_zeilen()
        for e in eintraege:
            if e["datum"] == tag and e["typ"] in ("Beitrag", "Reel") and e["status"] in OFFENE_STATUS:
                art, pfade, text = vorbereiten(e)
                c = container_anlegen(art, pfade, text)
                print(f"OK Container {c} für {e['typ']} {e['inhalt']} (nicht veröffentlicht)")
        return

    jetzt = dt.datetime.now(BERLIN)
    if a.datum or a.zeit:
        tag = dt.date.fromisoformat(a.datum) if a.datum else jetzt.date()
        zeit = dt.time.fromisoformat(a.zeit) if a.zeit else jetzt.time()
        jetzt = dt.datetime.combine(tag, zeit, BERLIN)

    liste = faellig(jetzt)
    if not liste:
        print(f"{jetzt:%d.%m. %H:%M}: nichts fällig")
        return
    fehler = 0
    for e in liste:
        kopf = f"{e['datum']:%d.%m.} {uhrzeit(e):%H:%M} {e['typ']}: {e['inhalt']}"
        try:
            art, pfade, text = vorbereiten(e)
        except ValueError as f:
            print(f"ÜBERSPRUNGEN {kopf}: {f}")
            fehler += 1
            continue
        if a.probe:
            print(f"WÜRDE POSTEN {kopf}\n  {art}: {', '.join(pfade)}\n  Text: {text[:80]!r}…")
            continue
        try:
            c = container_anlegen(art, pfade, text)
            mid, link = veroeffentlichen(c)
        except RuntimeError as f:
            print(f"FEHLER {kopf}: {f}")
            fehler += 1
            continue
        status_setzen(e, f"automatisch gepostet {link}".strip())
        print(f"GEPOSTET {kopf} → {link}")
    sys.exit(1 if fehler else 0)


if __name__ == "__main__":
    main()
