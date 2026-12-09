#!/usr/bin/env python3
# Mangel- und Problemseiten aus werkzeuge/mangel_inhalt.py
#   DE: diagnose-<slug>.html     EN: en/diagnosis-<slug>.html
# Die Zeichnungen kommen aus diagnose-bilder.js (gleiche Symptom-Bilder wie in der Mangel-Diagnose).
# Aufruf aus dem Projektordner: python3 werkzeuge/mangel_seiten.py
import html, json, pathlib, subprocess, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from mangel_inhalt import THEMEN, GRUPPEN

ROOT = pathlib.Path(__file__).resolve().parent.parent
E = html.escape
LOGO = '<svg class="marke-zeichen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>'
RECHNER = {   # Schlüssel → (DE-Datei, DE-Name, EN-Datei, EN-Name)
    "duenger": ("duenger-rechner.html", "Dünger-Rechner", "nutrient-calculator.html", "Nutrient calculator"),
    "ph": ("ratgeber-ph-wert.html", "Ratgeber pH-Wert", "guide-ph.html", "pH guide"),
    "ec": ("ec-rechner.html", "EC-Mischrechner", "ec-calculator.html", "EC mixing calculator"),
    "licht": ("licht-rechner.html", "Licht-Rechner", "light-calculator.html", "Light calculator"),
    "giessen": ("giess-rechner.html", "Gieß-Rechner", "watering-calculator.html", "Watering calculator"),
    "klima": ("klima-rechner.html", "Heizung & Kühlung", "heating-cooling-calculator.html", "Heating & cooling calculator"),
    "zelt": ("zelt-rechner.html", "Zelt- & Abluft-Rechner", "grow-tent-calculator.html", "Grow tent & exhaust calculator"),
    "vpd": ("vpd-rechner.html", "VPD-Rechner", "vpd-calculator.html", "VPD calculator"),
    "trocknen": ("trocknungs-rechner.html", "Trocknungs-Rechner", "drying-calculator.html", "Drying calculator"),
}

def bilder():
    """Symptom-Zeichnungen aus diagnose-bilder.js (SVG-Inhalte, viewBox 0 0 40 40)."""
    js = (ROOT / "diagnose-bilder.js").read_text(encoding="utf-8")
    start, ende = js.index("(function () {"), js.index('document.querySelectorAll(".symptome')
    code = js[start:ende] + "return BILDER; })()"
    out = subprocess.run(["node", "-e", f"process.stdout.write(JSON.stringify({code}))"], capture_output=True, text=True, check=True).stdout
    return json.loads(out)

BILDER = bilder()

def datei(tid, en): return f"en/diagnosis-{THEMEN[tid]['en']}.html" if en else f"diagnose-{THEMEN[tid]['de']}.html"
def link(tid, en): return datei(tid, en).split("/")[-1]

def seite(tid, en):
    th = THEMEN[tid]; s = th["T"]["en" if en else "de"]; T = (lambda de, e: e if en else de)
    p = "../" if en else ""
    url = "https://grow-rechner.com/" + datei(tid, en)
    diag = T("diagnose.html", "diagnosis.html") + "?s=" + ",".join(th["sym"])
    bild = "".join(f'<svg viewBox="0 0 40 40" aria-hidden="true">{BILDER[x]}</svg>' for x in th["sym"][:2] if x in BILDER)
    liste = lambda xs: "".join(f"<li>{x}</li>" for x in xs)
    verw = "".join(f'<li>{t}{f" <a href=\"{link(z, en)}\">{T("Mehr dazu →", "More →")}</a>" if z else ""}</li>' for t, z in s["verwechslung"])
    rechner = "".join(f'<a class="tb-chip" href="{(r[2] if en else r[0])}">{(r[3] if en else r[1])}</a>' for r in (RECHNER[k] for k in th["rechner"]))
    andere = [k for k in THEMEN if k != tid]
    gleiche = [k for k in andere if THEMEN[k]["gruppe"] == th["gruppe"]] + [k for k in andere if THEMEN[k]["gruppe"] != th["gruppe"]]
    andere_html = "".join(f'<a class="tb-chip" href="{link(k, en)}">{E(THEMEN[k]["T"]["en" if en else "de"]["h1"].split(":")[0])}</a>' for k in gleiche[:10])
    faq_html = "".join(f"\n      <details><summary>{E(q)}</summary><p>{E(a)}</p></details>" for q, a in s["faq"])
    strip = lambda t: html.unescape(__import__("re").sub("<[^>]+>", "", t))
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in s["faq"]]},
        {"@type": "HowTo", "name": strip(s["h1"]) + T(" – so behebst du es", " – how to fix it"), "step": [{"@type": "HowToStep", "text": strip(x)} for x in s["loesung"]]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": T("Grow-Rechner", "Grow Calculator"), "item": "https://grow-rechner.com/" + ("en/" if en else "")},
            {"@type": "ListItem", "position": 2, "name": T("Mangel-Diagnose", "Deficiency diagnosis"), "item": "https://grow-rechner.com/" + T("diagnose.html", "en/diagnosis.html")},
            {"@type": "ListItem", "position": 3, "name": strip(s["h1"]).split(":")[0], "item": url}]}]}
    gegen = datei(tid, not en)
    return f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Mangel-/Problemseite (erzeugt mit werkzeuge/mangel_seiten.py aus mangel_inhalt.py – dort ändern) -->
<html lang="{"en" if en else "de"}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{E(s["titel"])} | {T("Grow-Rechner", "Grow Calculator")}</title>
  <meta name="description" content="{E(s["desc"])}">
  <link rel="canonical" href="{url}">
  <link rel="alternate" hreflang="de" href="https://grow-rechner.com/{datei(tid, False)}">
  <link rel="alternate" hreflang="en" href="https://grow-rechner.com/{datei(tid, True)}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="{"en_US" if en else "de_DE"}">
  <meta property="og:site_name" content="{T("Grow-Rechner", "Grow Calculator")}">
  <meta property="og:title" content="{E(s["titel"])}">
  <meta property="og:description" content="{E(s["desc"])}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/{"en-diagnosis" if en else "diagnose"}.jpg?v=3">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="{p}style.css?v=19">
  <link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="{p}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="{p}apple-touch-icon.png">
  <link rel="manifest" href="{p}manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>

<body>
  <nav class="kopfleiste" aria-label="{T("Hauptmenü", "Main")}">
    <a class="marke" href="./">{LOGO}<span>{T("Grow-Rechner", "Grow Calculator")}</span></a>
    <div class="nav-links sprache"><a href="{T("diagnose.html", "diagnosis.html")}">{T("Diagnose", "Diagnosis")}</a><a class="sprache-link" href="{p + gegen if en else gegen}" hreflang="{T("en", "de")}" lang="{T("en", "de")}">{T("English", "Deutsch")}</a></div>
  </nav>
  <header>
    <p class="ideal" style="margin:0 0 .3rem"><a href="{T("diagnose.html", "diagnosis.html")}">{T("Mangel-Diagnose", "Deficiency diagnosis")}</a> › {E(GRUPPEN[th["gruppe"]][1 if en else 0])}</p>
    <h1>{E(s["h1"])}</h1>
    <p>{s["intro"]}</p>
  </header>

  <main>
    <section class="card mg-erkennen">
      <div class="mg-bilder">{bild}</div>
      <h2>{T("So erkennst du es", "How to spot it")}</h2>
      <ul class="liste-check">{liste(s["erkennen"])}</ul>
    </section>

    <section class="card">
      <h2>{T("Häufige Ursachen", "Common causes")}</h2>
      <ul>{liste(s["ursachen"])}</ul>
    </section>

    <section class="card ergebnis mg-loesung">
      <h2>{T("So behebst du es", "How to fix it")}</h2>
      <ol class="mg-schritte">{liste(s["loesung"])}</ol>
      <p style="margin-bottom:0" class="gen-chips">{rechner}</p>
    </section>

{"" if en else f'    <section class="card hm-kasten" data-hilfsmittel-thema="{tid}" hidden></section>\n'}
    <section class="card">
      <h2>{T("Verwechslungsgefahr", "Easily confused with")}</h2>
      <ul>{verw}</ul>
      <h2>{T("Vorbeugen", "Prevention")}</h2>
      <ul style="margin-bottom:0">{liste(s["vorbeugen"])}</ul>
    </section>

    <section class="card nl-hinweis">
      <h2 style="margin-top:0">{T("Unsicher, was es ist?", "Not sure what it is?")}</h2>
      <p>{T("Die Mangel-Diagnose fragt die Symptome ab, die du siehst, und nennt die wahrscheinlichsten Ursachen. Auf Wunsch auch per Foto mit KI.", "The deficiency diagnosis asks which symptoms you see and lists the most likely causes. Optionally with a photo and AI.")}</p>
      <p style="margin-bottom:0"><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="{diag}">{T("Zur Mangel-Diagnose →", "Open the diagnosis →")}</a></p>
    </section>

    <section class="card faq">
      <h2>{T("Häufige Fragen", "FAQ")}</h2>{faq_html}
    </section>
    <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=2)}
    </script>

    <section class="card">
      <h2>{T("Weitere Mängel und Probleme", "More deficiencies and problems")}</h2>
      <div class="gen-chips">{andere_html}</div>
    </section>
  </main>

  <footer>
    {T('<a href="./">← Alle Rechner</a> · <a href="diagnose.html">Mangel-Diagnose</a><br><br>Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>Alle Angaben ohne Gewähr.<br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="ueber-mich.html">Über mich</a>',
       '<a href="./">← All calculators</a> · <a href="diagnosis.html">Deficiency diagnosis</a><br><br>For adults only. Only grow where home cultivation is legal where you live. All information without guarantee.<br><br><a href="../impressum.html">Imprint</a> (German) · <a href="privacy.html">Privacy policy</a> · <a href="about.html">About</a>')}
  </footer>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
{"" if en else '  <script src="hilfsmittel.js?v=1"></script>'}
  <script src="{p}menue.js?v=10"></script>
  <script src="{p}ui.js"></script>
</body>
</html>
'''

def uebersicht(en):
    """Kachel-Liste aller Seiten für diagnose.html / en/diagnosis.html."""
    T = (lambda de, e: e if en else de)
    teile = []
    for g, namen in GRUPPEN.items():
        ks = [k for k in THEMEN if THEMEN[k]["gruppe"] == g]
        teile.append(f'<h3>{E(namen[1 if en else 0])}</h3><div class="gen-chips">' + "".join(f'<a class="tb-chip" href="{link(k, en)}">{E(THEMEN[k]["T"]["en" if en else "de"]["h1"].split(":")[0])}</a>' for k in ks) + "</div>")
    return f'''<!-- MANGEL-UEBERSICHT (erzeugt mit werkzeuge/mangel_seiten.py) -->
    <section class="card" id="alleMaengel">
      <h2>{T("Alle Mängel und Probleme im Detail", "All deficiencies and problems in detail")}</h2>
      <p class="ideal" style="margin-top:0">{T("Erkennen, Ursachen, Lösung Schritt für Schritt und Verwechslungsgefahr.", "How to spot it, causes, a step-by-step fix and what it's easily confused with.")}</p>
      {"".join(teile)}
    </section>
    <!-- /MANGEL-UEBERSICHT -->'''

dateien = []
for tid in THEMEN:
    for en in (False, True):
        d = datei(tid, en); (ROOT / d).write_text(seite(tid, en), encoding="utf-8"); dateien.append(d)
# Übersicht in die Diagnose-Seiten einsetzen (vor dem Footer-Bereich, ersetzt eine frühere Fassung)
import re
for d, en in (("diagnose.html", False), ("en/diagnosis.html", True)):
    x = (ROOT / d).read_text(encoding="utf-8")
    block = uebersicht(en)
    if "<!-- MANGEL-UEBERSICHT" in x: x = re.sub(r"<!-- MANGEL-UEBERSICHT.*?<!-- /MANGEL-UEBERSICHT -->", lambda m: block, x, flags=re.S)
    else: x = x.replace("  </main>", "    " + block + "\n  </main>", 1)
    (ROOT / d).write_text(x, encoding="utf-8")
(ROOT / "werkzeuge" / "mangel_seiten_liste.txt").write_text("\n".join(dateien) + "\n", encoding="utf-8")
print(len(dateien), "Seiten geschrieben, Übersicht in diagnose.html und en/diagnosis.html")
