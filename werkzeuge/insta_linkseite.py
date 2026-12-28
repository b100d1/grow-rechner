#!/usr/bin/env python3
# Erzeugt insta.html: Link-in-Bio-Seite für @dergrowrechner (nur DE, der Kanal ist deutsch).
# Oben die Rechner zu den letzten Instagram-Posts (aus instagram/PLAN.md und TEXTE.md), darunter feste Links.
# Aufruf: python3 werkzeuge/insta_linkseite.py   (läuft beim täglichen Instagram-Check mit)
import datetime as dt, html, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
E = html.escape
PLAN = (ROOT / "instagram" / "PLAN.md").read_text(encoding="utf-8")
TEXTE = (ROOT / "instagram" / "TEXTE.md").read_text(encoding="utf-8")

# Stichwort im Post-Text → passende Seite (erste Übereinstimmung gewinnt)
ZIELE = [
    ("eigenanbau:", "grow-starten.html", "🚀 Grow starten"),
    ("trichom", "trichom-check.html", "🔍 Trichom-Check"),
    ("zu kalt", "zelt-wetter.html", "🌦️ Zelt-Wetterbericht"),
    ("zeltwächter", "zeltwaechter.html", "📱 Zeltwächter"),
    ("stammbaum", "sorten.html", "🌳 Sorten-Lexikon"),
    ("sorten-lexikon", "sorten.html", "🌳 Sorten-Lexikon"),
    ("sämling", "licht-rechner.html", "💡 Licht-Rechner"),
    ("vpd", "vpd-rechner.html", "🌡️ VPD-Rechner"),
    ("dünger", "duenger-rechner.html", "🧪 Dünger-Rechner"),
    ("ph-", "duenger-rechner.html", "🧪 Dünger-Rechner"),
    ("calmag", "diagnose.html", "🩺 Mangel-Diagnose"),
    ("mangel", "diagnose.html", "🩺 Mangel-Diagnose"),
    ("gieß", "giess-rechner.html", "💧 Gieß-Rechner"),
    ("topf", "giess-rechner.html", "💧 Gieß-Rechner"),
    ("ppfd", "licht-rechner.html", "💡 Licht-Rechner"),
    ("licht", "licht-rechner.html", "💡 Licht-Rechner"),
    ("trockn", "trocknungs-rechner.html", "🍂 Trocknungs-Rechner"),
    ("ferment", "trocknungs-rechner.html", "🍂 Trocknungs-Rechner"),
    ("ernte", "erntezeit-rechner.html", "📅 Erntezeit-Rechner"),
    ("autoflower", "erntezeit-rechner.html", "📅 Erntezeit-Rechner"),
    ("keim", "erntezeit-rechner.html", "📅 Erntezeit-Rechner"),
    ("ertrag", "ertrags-rechner.html", "⚖️ Ertrags-Rechner"),
    ("ec-", "ec-rechner.html", "⚡ EC-Rechner"),
    ("kalt", "klima-rechner.html", "🌡️ Klima-Rechner"),
    ("klima", "klima-rechner.html", "🌡️ Klima-Rechner"),
    ("winter", "klima-rechner.html", "🌡️ Klima-Rechner"),
    ("tagebuch", "tagebuch.html", "📓 Grow-Tagebuch"),
    ("check", "tagebuch.html", "📓 Grow-Tagebuch"),
    ("steckling", "tagebuch.html", "📓 Grow-Tagebuch"),
]
FEST = [("grow-starten.html", "🚀 Grow starten", "Ein paar Fragen, dann steht dein Plan"),
        ("diagnose.html", "🔍 Pflanze krank?", "Foto hochladen, Ursache finden"),
        ("duengeschemata.html", "🧪 Alle Düngeschemata", "BioBizz, CANNA, Plagron und mehr"),
        ("newsletter.html", "✉️ Grow-Plan per Mail", "Jede Woche deine Düngermengen"),
        ("./", "🌱 Alle Rechner", "Zur Startseite")]


def text_zu(datei):
    key = datei.split("/")[-1].replace(".mp4", "").replace(".jpg", "")
    for teil in re.split(r"\n(?=### )", TEXTE):
        if key and key in teil.split("\n")[0]:
            m = re.search(r"```\n(.*?)```", teil, re.S)
            return m.group(1) if m else ""
    return ""


def eintraege(heute):
    out, gesehen = [], set()
    for z in PLAN.splitlines():
        t = [x.strip() for x in z.split("|")[1:-1]]
        if len(t) != 5 or not re.match(r"\d{4}-\d\d-\d\d", t[0]) or t[1] not in ("Beitrag", "Reel"):
            continue
        datum, typ, inhalt, dateien, status = t
        if datum > heute or status in ("entfällt",) or "geplant" == status and datum < heute:
            continue
        titel = re.sub(r"^\d+ Uhr: ", "", inhalt)
        titel = re.sub(r"^Kurz-Reel ", "", titel)
        titel = re.sub(r"\s*\(.*?\)\s*$", "", titel)
        suche = (titel + " " + text_zu(dateien)).lower()
        ziel = next(((u, n) for s, u, n in ZIELE if s in suche), ("./", "🌱 Alle Rechner"))
        out.append((datum, typ, titel, ziel))
    out.sort(key=lambda x: x[0], reverse=True)
    erg = []
    for d, typ, titel, ziel in out:
        if titel in gesehen:
            continue
        gesehen.add(titel); erg.append((d, typ, titel, ziel))
    return erg[:8]


def seite():
    heute = dt.date.today().isoformat()
    neu = "".join(f'''
      <a class="lib-karte" href="{u}"><span class="lib-typ">{"Reel" if typ == "Reel" else "Beitrag"} · {int(d[8:10])}.{int(d[5:7])}.</span><b>{E(titel)}</b><span class="lib-ziel">{E(n)} →</span></a>''' for d, typ, titel, (u, n) in eintraege(heute))
    fest = "".join(f'<a class="lib-fest" href="{u}"><b>{E(t)}</b><span>{E(s)}</span></a>' for u, t, s in FEST)
    return f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Link in Bio für Instagram (erzeugt mit werkzeuge/insta_linkseite.py aus instagram/PLAN.md – dort ändern) -->
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Grow-Rechner auf Instagram: die Links zu den Posts</title>
  <meta name="description" content="Die Rechner und Seiten zu den letzten Posts von @dergrowrechner auf Instagram. Kostenlos, ohne Anmeldung.">
  <meta name="robots" content="noindex, follow">
  <link rel="canonical" href="https://grow-rechner.com/insta.html">
  <link rel="stylesheet" href="style.css?v=35">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="manifest" href="manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
  <style>
    .lib {{ max-width: 560px; margin: 0 auto; padding: 1.2rem 1rem 3rem; }}
    .lib h1 {{ font-size: 1.6rem; margin: .4rem 0 .2rem; }}
    .lib-karte, .lib-fest {{ display: block; text-decoration: none; color: inherit; background: var(--card, #16261a); border: 1px solid var(--border, rgba(255,255,255,.1)); border-radius: 14px; padding: .8rem 1rem; margin: .55rem 0; }}
    .lib-karte b, .lib-fest b {{ display: block; font-size: 1.02rem; margin: .15rem 0; }}
    .lib-typ {{ font-size: .75rem; color: var(--muted); text-transform: uppercase; letter-spacing: .05em; }}
    .lib-ziel {{ color: var(--accent, #9be15d); font-weight: 600; font-size: .92rem; }}
    .lib-fest span {{ font-size: .85rem; color: var(--muted); }}
    .lib h2 {{ font-size: 1.05rem; margin: 1.6rem 0 .3rem; }}
  </style>
</head>
<body>
  <main class="lib">
    <p class="ideal" style="margin:0">@dergrowrechner</p>
    <h1>🌱 Grow-Rechner</h1>
    <p class="ideal" style="margin-top:0">Hier findest du den Rechner zu jedem Post. Kostenlos, ohne Anmeldung, alles bleibt auf deinem Handy.</p>
    <h2>Zu den letzten Posts</h2>{neu}
    <h2>Immer da</h2>
    {fest}
    <p class="ideal" style="margin-top:2rem">Grow-Rechner – Informationen für den legalen Eigenanbau gemäß KCanG, ab 18 Jahren. <a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a></p>
  </main>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
</body>
</html>
'''


if __name__ == "__main__":
    (ROOT / "insta.html").write_text(seite(), encoding="utf-8")
    print("insta.html geschrieben")
