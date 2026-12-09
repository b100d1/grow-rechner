#!/usr/bin/env python3
# Erzeugt Info-Seiten in DE und EN im Design der Seite:
#   ueber-mich.html / en/about.html, Vergleichsseiten, englische Ratgeber (en/guide-*.html)
# Aufruf aus dem Projektordner: python3 werkzeuge/infoseiten.py
# Inhalte stehen in werkzeuge/infoseiten_inhalt.py (SEITEN-Liste).
import html, json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from infoseiten_inhalt import SEITEN

ROOT = pathlib.Path(__file__).resolve().parent.parent
LOGO = '<svg class="marke-zeichen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>'

FOOT = {
 "de": '''<a href="./">← Alle Rechner</a> · <a href="ratgeber.html">Alle Ratgeber</a> · <a href="ueber-mich.html">Über mich</a><br><br>
    Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>
    Alle Angaben ohne Gewähr.
    <br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">Instagram</a>''',
 "en": '''<a href="./">← All calculators</a> · <a href="guides.html">All guides</a> · <a href="about.html">About</a><br><br>
    For adults only. Only grow where home cultivation is legal where you live. All information without guarantee.
    <br><br><a href="../impressum.html">Imprint</a> (German) · <a href="privacy.html">Privacy policy</a> · <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">Instagram</a>''',
}

def faq_block(faq, lang):
    if not faq: return ""
    sichtbar = "".join(f"\n      <details><summary>{q}</summary><p>{a}</p></details>" for q, a in faq)
    strip = lambda t: html.unescape(__import__("re").sub("<[^>]+>", "", t))
    ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": strip(q), "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in faq]}
    return f'''
    <section class="card faq">
      <h2>{"Häufige Fragen" if lang == "de" else "FAQ"}</h2>{sichtbar}
    </section>
    <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=2)}
    </script>
'''

def links_block(links, lang):
    if not links: return ""
    k = "".join(f'<li><div><b><a href="{h}">{t}</a></b><span>{d}</span></div></li>' for h, t, d in links)
    return f'''
    <section class="card passende">
      <h2>{"Direkt ausrechnen" if lang == "de" else "Calculate it"}</h2>
      <ol class="fehler-liste">{k}</ol>
    </section>
'''

def seite(s):
    lang, en = s["lang"], s["lang"] == "en"
    p = "../" if en else ""
    url = f"https://grow-rechner.com/{s['datei']}"
    gegen = s.get("gegenstueck")          # Datei in der anderen Sprache (Pfad ab Hauptordner)
    hreflang = ""
    if gegen:
        de_url = url if not en else f"https://grow-rechner.com/{gegen}"
        en_url = url if en else f"https://grow-rechner.com/{gegen}"
        hreflang = f'\n  <link rel="alternate" hreflang="de" href="{de_url}">\n  <link rel="alternate" hreflang="en" href="{en_url}">'
    sprachlink = ""
    if gegen:
        ziel = (p + gegen) if en else gegen
        sprachlink = f'<a class="sprache-link" href="{ziel}" hreflang="{"de" if en else "en"}" lang="{"de" if en else "en"}">{"Deutsch" if en else "English"}</a>'
    nav = (f'<a href="setup-planner.html">Setup Planner</a><a href="my-grow.html">My Grow</a><a href="diagnosis.html">Diagnosis</a>' if en
           else '<a href="setup-planer.html">Setup-Planer</a><a href="mein-grow.html">Mein Grow</a><a href="diagnose.html">Diagnose</a><a href="ratgeber.html">Ratgeber</a>') + sprachlink
    bild = s.get("bild", "index")
    ld = f'\n    <script type="application/ld+json">\n{json.dumps(s["ld"], ensure_ascii=False, indent=2)}\n    </script>' if s.get("ld") else ""
    empf = f'\n    <section id="empfehlungen" data-seite="{s["empfehlungen"]}"></section>\n' if s.get("empfehlungen") and not en else ""
    empf_js = f'\n  <script src="{p}empfehlungen.js?v=11"></script>' if empf else ""
    return f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Info-Seite (erzeugt mit werkzeuge/infoseiten.py – dort ändern) -->
<html lang="{lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{html.escape(s["titel"])} | {"Grow Calculator" if en else "Grow-Rechner"}</title>
  <meta name="description" content="{html.escape(s["beschreibung"])}">
  <link rel="canonical" href="{url}">{hreflang}
  <meta property="og:type" content="{s.get("og_typ", "article")}">
  <meta property="og:locale" content="{"en_US" if en else "de_DE"}">
  <meta property="og:site_name" content="{"Grow Calculator" if en else "Grow-Rechner"}">
  <meta property="og:title" content="{html.escape(s["titel"])}">
  <meta property="og:description" content="{html.escape(s["beschreibung"])}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/{bild}.jpg?v=3">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="{p}style.css?v=19">
  <link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="{p}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="{p}apple-touch-icon.png">
  <link rel="manifest" href="{p}manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>

<body>
  <nav class="kopfleiste" aria-label="{"Main" if en else "Hauptmenü"}">
    <a class="marke" href="./">{LOGO}<span>{"Grow Calculator" if en else "Grow-Rechner"}</span></a>
    <div class="nav-links sprache">{nav}</div>
  </nav>
  <header>
    <h1>{s["h1"]}</h1>
    <p>{s["intro"]}</p>
  </header>

  <main>{s["inhalt"]}
{links_block(s.get("links"), lang)}{empf}{faq_block(s.get("faq"), lang)}{ld}
  </main>

  <footer>
    {FOOT[lang]}
  </footer>{empf_js}
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  <script src="{p}menue.js?v=12"></script>
  <script src="{p}ui.js"></script>
</body>
</html>
'''

if __name__ == "__main__":
    for s in SEITEN:
        (ROOT / s["datei"]).write_text(seite(s), encoding="utf-8")
        print("geschrieben:", s["datei"])
