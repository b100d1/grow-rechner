#!/usr/bin/env python3
# Sorten-Lexikon: erzeugt aus werkzeuge/sorten_daten.py
#   DE: sorte-<id>.html, sorten.html     EN: en/strain-<id>.html, en/strains.html
#   sorten-daten.js (für die Suche im Grow-Tagebuch)
# Aufruf aus dem Projektordner: python3 werkzeuge/sorten_seiten.py
import urllib.parse
import html, json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from sorten_daten import S

ROOT = pathlib.Path(__file__).resolve().parent.parent
E = html.escape
LOGO = '<svg class="marke-zeichen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>'
ART = {"L": ("Landrasse", "Landrace"), "S": ("Sorte", "Strain"), "P": ("Pheno / Schnitt", "Pheno / cut"), "Z": ("Zwischenkreuzung", "Intermediate cross")}
CSS_ART = {"L": "sorte", "S": "kreuzung", "P": "pheno", "Z": "sorte"}
STAND = {"g": ("weithin gesichert", "widely accepted"), "z": ("laut Züchter", "according to the breeder"), "u": ("umstritten / unklar", "disputed / unclear")}
STAND_LANG = {"g": ("Diese Abstammung ist in der Szene weithin anerkannt.", "This lineage is widely accepted."),
              "z": ("Die Abstammung beruht auf Angaben des Züchters und lässt sich nicht unabhängig prüfen.", "The lineage is based on the breeder's information and cannot be independently verified."),
              "u": ("Die Abstammung ist umstritten oder nur teilweise bekannt. Hier steht die am häufigsten genannte Version.", "The lineage is disputed or only partly known. This page shows the version cited most often.")}

def seite_da(i): return S[i]["k"] != "Z"
def datei(i, en): return f"en/strain-{i}.html" if en else f"sorte-{i}.html"
def link(i, en): return f"strain-{i}.html" if en else f"sorte-{i}.html"
def T(en, de, e): return e if en else de

def kinder(i): return [k for k, v in S.items() if i in (v["m"], v["v"])]
def nachfahren(i, out=None):
    out = out if out is not None else []
    for k in kinder(i):
        if k not in out: out.append(k); nachfahren(k, out)
    return out
def vorfahren(i, out=None):
    out = out if out is not None else []
    for e in (S[i]["m"], S[i]["v"]):
        if e and e not in out: out.append(e); vorfahren(e, out)
    return out

def eltern_text(i, en):
    v = S[i]; m, f = v["m"], v["v"]
    nm = lambda x: S[x]["n"]
    if m and f and m == f: return f"{nm(m)} × {nm(m)}"
    if m and f: return f"{nm(m)} × {nm(f)}"
    if m: return T(en, f"{nm(m)} × unbekannt", f"{nm(m)} × unknown") if v["k"] != "P" else T(en, f"Auswahl aus {nm(m)}", f"selection from {nm(m)}")
    return T(en, "unbekannt", "unknown")

def baum(wurzel, en):
    """Stammbaum als eingerückte Liste (gleich wie im Tagebuch)."""
    schon = set()
    def rollen(m, v):
        if m and m == v: return [(m, "♀×♂")]
        if m and v: return [(m, "♀"), (v, "♂")]
        return [(m or v, T(en, "aus", "from"))] if (m or v) else []
    def li(i, rolle, tiefe, pfad):
        v = S[i]; doppelt = i in schon or i in pfad; schon.add(i)
        el = [] if doppelt or tiefe > 12 else rollen(v["m"], v["v"])
        unter = f"<ul>{''.join(li(e, r, tiefe + 1, pfad | {i}) for e, r in el)}</ul>" if el else ""
        zusatz = T(en, " · siehe oben", " · see above") if doppelt else (f" · {E(v['z'])}" if v["z"] and v["k"] != "Z" and tiefe < 3 else "")
        inhalt = f'<b>{f"<i>{rolle}</i>" if rolle else ""}{E(v["n"])}</b><small>{ART[v["k"]][en]}{zusatz}</small>'
        cls = f'sb-knoten sb-{CSS_ART[v["k"]]}{" sb-aktiv" if tiefe == 0 else ""}'
        k = f'<a class="{cls}" href="{link(i, en)}">{inhalt}</a>' if seite_da(i) and tiefe > 0 else f'<span class="{cls}">{inhalt}</span>'
        return f'<li>{k}{unter}</li>'
    return f'<ul class="sb-liste">{li(wurzel, "", 0, frozenset())}</ul>'

def kopf(en, titel, desc, url, gegen_url, p):
    return f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Sorten-Lexikon (erzeugt mit werkzeuge/sorten_seiten.py aus sorten_daten.py – dort ändern) -->
<html lang="{"en" if en else "de"}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{E(titel)}</title>
  <meta name="description" content="{E(desc)}">
  <link rel="canonical" href="{url}">
  <link rel="alternate" hreflang="de" href="{url if not en else gegen_url}">
  <link rel="alternate" hreflang="en" href="{url if en else gegen_url}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="{"en_US" if en else "de_DE"}">
  <meta property="og:site_name" content="{"Grow Calculator" if en else "Grow-Rechner"}">
  <meta property="og:title" content="{E(titel)}">
  <meta property="og:description" content="{E(desc)}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/index.jpg?v=4">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="{p}style.css?v=35">
  <link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="{p}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="{p}apple-touch-icon.png">
  <link rel="manifest" href="{p}manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>
'''

def fuss(en, p, extra=""):
    f = T(en, '<a href="./">← Alle Rechner</a> · <a href="sorten.html">Sorten-Lexikon</a> · <a href="tagebuch.html">Grow-Tagebuch</a><br><br>Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>Alle Angaben ohne Gewähr.<br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="ueber-mich.html">Über mich</a>',
          '<a href="./">← All calculators</a> · <a href="strains.html">Strain library</a> · <a href="diary.html">Grow diary</a><br><br>For adults only. Only grow where home cultivation is legal where you live. All information without guarantee.<br><br><a href="../impressum.html">Imprint</a> (German) · <a href="privacy.html">Privacy policy</a> · <a href="about.html">About</a>')
    return f'''
  <footer>
    {f}
  </footer>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
{extra}  <script src="{p}menue.js?v=52"></script>
  <script src="{p}ui.js"></script>
</body>
</html>
'''

def nav(en, p, gegen):
    return f'''<body>
  <nav class="kopfleiste" aria-label="{T(en, "Hauptmenü", "Main")}">
    <a class="marke" href="./">{LOGO}<span>{T(en, "Grow-Rechner", "Grow Calculator")}</span></a>
    <div class="nav-links sprache"><a href="{T(en, "tagebuch.html", "diary.html")}">{T(en, "Grow-Tagebuch", "Grow diary")}</a><a class="sprache-link" href="{p + gegen if en else gegen}" hreflang="{T(en, "en", "de")}" lang="{T(en, "en", "de")}">{T(en, "English", "Deutsch")}</a></div>
  </nav>
'''

def chips(ids, en):
    ids = [i for i in ids if seite_da(i)]
    return "".join(f'<a class="tb-chip" href="{link(i, en)}">{E(S[i]["n"])}</a>' for i in ids)


# Anbau-Planung: Indoor-Blütezeit und Outdoor-Ernte je Region (Daten wie outdoor.js, Saison 2027)
import datetime as _dt
REGIONEN = [("nord", "Norddeutschland / Küste", "Northern Germany / coast", (8, 5), (10, 25)),
            ("mitte", "Mitte / Flachland", "Central Germany / lowlands", (7, 31), (10, 20)),
            ("sued", "Süden / Weinbaugebiete", "Southern Germany / wine regions", (7, 27), (10, 25)),
            ("hoch", "Mittelgebirge / Alpenvorland", "Low mountains / alpine foothills", (7, 31), (10, 1))]
MONAT_EN = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
MONAT_DE = ["", "Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."]


def wochen_max(b):
    try:
        return int(str(b).replace("-", "–").split("–")[-1])
    except ValueError:
        return None


def planung(i, en):
    v = S[i]; n = v["n"]; w = wochen_max(v["b"])
    if not w:
        return ""
    zeilen = ""
    for _, de_n, en_n, (bm, bt), (fm, ft) in REGIONEN:
        ernte = _dt.date(2027, bm, bt) + _dt.timedelta(weeks=w)
        puffer = (_dt.date(2027, fm, ft) - ernte).days
        datum = f"{ernte.day}. {MONAT_DE[ernte.month]}" if not en else f"{MONAT_EN[ernte.month]} {ernte.day}"
        urteil = (T(en, "✅ passt", "✅ fine") if puffer >= 14 else T(en, "⚠️ knapp", "⚠️ tight") if puffer >= 0 else T(en, "❌ zu spät", "❌ too late"))
        zeilen += f"<tr><td>{T(en, de_n, en_n)}</td><td><strong>{T(en, 'ca. ', 'approx. ')}{datum}</strong></td><td>{urteil}</td></tr>"
    p = "../" if en else ""
    rechner = T(en, "erntezeit-rechner.html", "harvest-calculator.html") + f"?typ=photo&amp;bluete={w}"
    outdoor_link = T(en, f' Deinen eigenen Zeitplan mit Region und Live-Wetterwarnungen erstellt der <a href="outdoor-kalender.html">Outdoor-Kalender</a>.', "")
    return f"""
    <section class="card">
      <h2>{T(en, f"Wann ist {E(n)} fertig?", f"When is {E(n)} ready?")}</h2>
      <p>{T(en, f"<strong>Indoor</strong> blüht {E(n)} etwa {v['b']} Wochen ab der Umstellung auf 12/12.", f"<strong>Indoors</strong>, {E(n)} flowers for about {v['b']} weeks from the switch to 12/12.")}
</p>
      <p class="sorte-knoepfe" style="display:flex;flex-wrap:wrap;gap:.5rem"><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="{rechner}">{T(en, "⏱ Erntetermin ausrechnen", "⏱ Work out harvest date")}</a>
      <a class="zuruecksetzen" style="display:inline-block;text-decoration:none" href="{T(en, "grow-starten.html", "start-grow.html")}?neu&amp;typ=photo&amp;sorte={urllib.parse.quote(n)}">{T(en, f"🚀 Grow mit {E(n)} starten", f"🚀 Start a grow with {E(n)}")}</a></p>
      <h3>{T(en, "Outdoor in Deutschland (Saison 2027)", "Outdoors in Germany (2027 season)")}</h3>
      <div class="tabelle-wrapper"><table class="info-tabelle"><tr><th>{T(en, "Region", "Region")}</th><th>{T(en, "Ernte", "Harvest")}</th><th>{T(en, "vor dem ersten Frost?", "before first frost?")}</th></tr>{zeilen}</table></div>
      <p class="ideal" style="margin-bottom:0">{T(en, f"Grobe Richtwerte: Blütebeginn durch die Tageslänge, plus {w} Wochen Blüte. Wetter und Standort verschieben das um 1–2 Wochen.", f"Rough guide: flowering starts with day length, plus {w} weeks of flower. Weather and location shift it by 1–2 weeks.")}{outdoor_link}</p>
    </section>
"""

def seite(i, en):
    v = S[i]; p = "../" if en else ""; n = v["n"]
    url = "https://grow-rechner.com/" + datei(i, en); gegen = datei(i, not en)
    et = eltern_text(i, en)
    landrasse = v["k"] == "L"
    titel = (f"{n}: {T(en, 'Herkunft & Nachkommen', 'origin & offspring')}" if landrasse else f"{n}: {T(en, 'Abstammung & Stammbaum', 'lineage & family tree')}") + T(en, " | Grow-Rechner", " | Grow Calculator")
    if landrasse:
        desc = T(en, f"{n} ist eine Landrasse aus {v['z']}. Stammbaum und alle Sorten im Lexikon, die {n} in ihrer Abstammung haben.",
                 f"{n} is a landrace from {v['z']}. Family tree and every strain in the library with {n} in its lineage.")
    else:
        desc = T(en, f"Woher kommt {n}? Abstammung: {et}. Stammbaum über mehrere Generationen, Züchter, Blütezeit und Nachkommen.",
                 f"Where does {n} come from? Lineage: {et}. Family tree across several generations, breeder, flowering time and offspring.")
    nf = nachfahren(i); vf = vorfahren(i)
    direkt = [k for k in kinder(i)]
    weitere = [k for k in nf if k not in direkt]
    landr = [k for k in vf if S[k]["k"] == "L"]
    fakten = [(T(en, "Art", "Type"), ART[v["k"]][en])]
    if not landrasse: fakten.append((T(en, "Abstammung", "Lineage"), E(et)))
    if v["z"]: fakten.append((T(en, "Herkunft / Züchter", "Origin / breeder") if not landrasse else T(en, "Region", "Region"), E(v["z"])))
    if v["j"]: fakten.append((T(en, "Zeit", "Era"), E(v["j"].replace("er", "s") if en else v["j"])))
    if v["b"]: fakten.append((T(en, "Blütezeit (ca.)", "Flowering (approx.)"), f'{v["b"]} {T(en, "Wochen", "weeks")}'))
    if not landrasse: fakten.append((T(en, "Stand der Angabe", "Confidence"), STAND[v["s"]][en]))
    if landr and not landrasse: fakten.append((T(en, "Landrassen im Stammbaum", "Landraces in the tree"), ", ".join(f'<a href="{link(k, en)}">{E(S[k]["n"])}</a>' for k in landr)))
    fakten_html = "".join(f"<tr><th>{a}</th><td>{b}</td></tr>" for a, b in fakten)
    zusatz = v["en" if en else "de"]
    faq = []
    if not landrasse:
        faq.append((T(en, f"Woraus ist {n} gekreuzt?", f"What is {n} a cross of?"),
                    T(en, f"{n} stammt laut der häufigsten Angabe von {et} ab. {STAND_LANG[v['s']][0]}", f"According to the most common account, {n} comes from {et}. {STAND_LANG[v['s']][1]}")))
    if v["z"] and not landrasse:
        faq.append((T(en, f"Wer hat {n} gezüchtet?", f"Who bred {n}?"), T(en, f"{n} wird {v['z']} zugeschrieben.", f"{n} is attributed to {v['z']}.")))
    if v["b"]:
        faq.append((T(en, f"Wie lange blüht {n}?", f"How long does {n} flower?"),
                    T(en, f"Indoor etwa {v['b']} Wochen ab der Umstellung auf 12/12. Der genaue Erntezeitpunkt hängt vom Pheno ab, am besten an den Trichomen prüfen.",
                      f"Indoors about {v['b']} weeks from the switch to 12/12. The exact harvest time depends on the pheno, best checked on the trichomes.")))
    if nf:
        faq.append((T(en, f"Welche Sorten stammen von {n} ab?", f"Which strains descend from {n}?"),
                    T(en, f"Im Lexikon haben {len(nf)} Sorten {n} im Stammbaum, zum Beispiel ", f"In the library, {len(nf)} strains have {n} in their family tree, for example ") + ", ".join(S[k]["n"] for k in nf[:5]) + "."))
    faq_html = "".join(f"\n      <details><summary>{E(q)}</summary><p>{E(a)}</p></details>" for q, a in faq)
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": T(en, "Grow-Rechner", "Grow Calculator"), "item": "https://grow-rechner.com/" + ("en/" if en else "")},
            {"@type": "ListItem", "position": 2, "name": T(en, "Sorten-Lexikon", "Strain library"), "item": "https://grow-rechner.com/" + ("en/strains.html" if en else "sorten.html")},
            {"@type": "ListItem", "position": 3, "name": n, "item": url}]}]}
    if faq: ld["@graph"].insert(0, {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]})
    tb = T(en, "tagebuch.html", "diary.html") + f"#sorte={i}"
    intro = (T(en, f"Landrasse aus {E(v['z'])}. Hier siehst du, welche bekannten Sorten {E(n)} in ihrem Stammbaum haben.", f"Landrace from {E(v['z'])}. See which well-known strains have {E(n)} in their family tree.") if landrasse
             else T(en, f"{E(n)} stammt von <strong>{E(et)}</strong> ab. Der Stammbaum zeigt alle bekannten Vorfahren bis zu den Landrassen.", f"{E(n)} comes from <strong>{E(et)}</strong>. The family tree shows every known ancestor back to the landraces."))
    return kopf(en, titel, desc, url, "https://grow-rechner.com/" + gegen, p) + nav(en, p, gegen) + f'''  <header>
    <p class="ideal" style="margin:0 0 .3rem"><a href="{T(en, "sorten.html", "strains.html")}">{T(en, "Sorten-Lexikon", "Strain library")}</a> › {E(n)}</p>
    <h1>{E(n)}: {T(en, "Herkunft" if landrasse else "Abstammung & Stammbaum", "origin" if landrasse else "lineage & family tree")}</h1>
    <p>{intro}</p>
  </header>

  <main>
    <section class="card">
      <h2>{T(en, "Stammbaum", "Family tree")}</h2>
      <div class="stammbaum" data-stammbaum-sorte="{i}">{baum(i, en)}</div>
      <p class="ideal" style="margin-bottom:0">{STAND_LANG[v["s"]][en] if not landrasse else ""} {T(en, "Links steht die Sorte, rechts davon ihre Eltern (♀ Mutter, ♂ Vater), Großeltern und so weiter bis zu den Landrassen. Antippen öffnet die jeweilige Sorte.", "The strain is on the left, to the right its parents (♀ mother, ♂ father), grandparents and so on back to the landraces. Tap a name to open that strain.")}</p>
    </section>

    <section class="card">
      <h2>{T(en, "Steckbrief", "Profile")}</h2>
      <table class="sorte-fakten">{fakten_html}</table>
      {f"<p>{E(zusatz)}</p>" if zusatz else ""}
    </section>

{planung(i, en)}
    <section class="card ergebnis">
      <h2>{T(en, "Eigene Pflanzen dokumentieren", "Track your own plants")}</h2>
      <p>{T(en, f"Übernimm den Stammbaum von {E(n)} in dein Grow-Tagebuch. Dort hängst du deine eigenen Phenos, Mutterpflanzen und Kreuzungen direkt daran und siehst später, woher jede Pflanze kommt.", f"Copy the {E(n)} family tree into your grow diary. Attach your own phenos, mother plants and crosses to it and always see where each plant comes from.")}</p>
      <p style="margin-bottom:0"><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="{tb}">{T(en, "In mein Grow-Tagebuch übernehmen →", "Add to my grow diary →")}</a></p>
    </section>
{f"""
    <section class="card">
      <h2>{T(en, f"Direkte Nachkommen von {E(n)}", f"Direct offspring of {E(n)}")}</h2>
      <div class="gen-chips">{chips(direkt, en)}</div>
      {f'<h3>{T(en, "Weitere Sorten mit " + E(n) + " im Stammbaum", "More strains with " + E(n) + " in their tree")}</h3><div class="gen-chips">{chips(weitere, en)}</div>' if [k for k in weitere if seite_da(k)] else ""}
    </section>""" if [k for k in nf if seite_da(k)] else ""}

    <section class="card faq">
      <h2>{T(en, "Häufige Fragen", "FAQ")}</h2>{faq_html}
      <details><summary>{T(en, "Wie verlässlich sind die Angaben?", "How reliable is this information?")}</summary><p>{T(en, "Viele Züchter halten ihre Elternlinien geheim, und über manche Klassiker gibt es mehrere Geschichten. Wir zeigen die am häufigsten genannte Version und kennzeichnen, ob sie gesichert, nur vom Züchter angegeben oder umstritten ist. Unbekanntes bleibt unbekannt.", "Many breeders keep their parent lines secret, and some classics have several origin stories. We show the version cited most often and mark whether it is widely accepted, only stated by the breeder, or disputed. Unknown stays unknown.")}</p></details>
    </section>
    <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=2)}
    </script>
    <p><a href="{T(en, "sorten.html", "strains.html")}">{T(en, "← Alle Sorten im Lexikon", "← All strains in the library")}</a></p>
  </main>
''' + fuss(en, p, f'  <script src="{p}sorten-daten.js?v=1"></script>\n  <script src="{p}stammbaum.js?v=1"></script>\n')

def uebersicht(en):
    p = "../" if en else ""
    d = "en/strains.html" if en else "sorten.html"; gegen = "sorten.html" if en else "en/strains.html"
    url = "https://grow-rechner.com/" + d
    titel = T(en, "Sorten-Lexikon: Abstammung & Stammbaum bekannter Sorten | Grow-Rechner", "Strain library: lineage & family trees of well-known strains | Grow Calculator")
    desc = T(en, "Woher kommen Gelato, Wedding Cake, OG Kush oder Skunk #1? Über 100 Sorten und Landrassen mit Stammbaum, Züchter und Blütezeit, zum Übernehmen ins Grow-Tagebuch.",
             "Where do Gelato, Wedding Cake, OG Kush or Skunk #1 come from? Over 100 strains and landraces with family tree, breeder and flowering time, ready to add to your grow diary.")
    ids = sorted([i for i in S if seite_da(i)], key=lambda i: S[i]["n"].lower())
    gruppen = [("L", T(en, "Landrassen", "Landraces")), ("S", T(en, "Sorten", "Strains")), ("P", T(en, "Bekannte Phenos & Schnitte", "Well-known phenos & cuts"))]
    liste = "".join(f'''
    <section class="card"><h2>{t}</h2><ul class="sorten-liste">{"".join(f'<li data-such="{E((S[i]["n"] + " " + eltern_text(i, en)).lower())}"><a href="{link(i, en)}">{E(S[i]["n"])}</a> <small>{E(eltern_text(i, en)) if k != "L" else E(S[i]["z"])}</small></li>' for i in ids if S[i]["k"] == k)}</ul></section>''' for k, t in gruppen)
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": T(en, "Sorten-Lexikon", "Strain library"), "url": url, "inLanguage": "en" if en else "de"}
    return d, kopf(en, titel, desc, url, "https://grow-rechner.com/" + gegen, p) + nav(en, p, gegen) + f'''  <header>
    <h1>{T(en, "Sorten-Lexikon", "Strain library")}</h1>
    <p>{T(en, f"Woher kommt eine Sorte, und was steckt in ihr? {len(ids)} Sorten, Phenos und Landrassen mit Stammbaum über mehrere Generationen. Jeden Stammbaum kannst du in dein Grow-Tagebuch übernehmen und deine eigenen Kreuzungen daran hängen.", f"Where does a strain come from and what's in it? {len(ids)} strains, phenos and landraces with family trees across several generations. Copy any tree into your grow diary and attach your own crosses.")}</p>
  </header>

  <main>
    <section class="card">
      <label for="sortenSuche">{T(en, "Sorte suchen", "Search strain")}</label>
      <input id="sortenSuche" type="search" placeholder="{T(en, "z. B. Gelato, Kush, Haze …", "e.g. Gelato, Kush, Haze …")}" autocomplete="off" style="width:100%">
      <p class="ideal" id="sortenTreffer" style="margin-bottom:0"></p>
      <p style="margin:.6rem 0 0">🧬 <a href="{T(en, "kreuzung.html", "cross-planner.html")}">{T(en, "Zwei Sorten kreuzen: Kreuzungs-Planer →", "Cross two strains: cross planner →")}</a></p>
    </section>
{liste}
    <section class="card">
      <h2>{T(en, "Wie verlässlich ist das?", "How reliable is this?")}</h2>
      <p>{T(en, "Viele Züchter halten ihre Elternlinien geheim, und über manche Klassiker gibt es mehrere Geschichten. Jede Sorte ist deshalb gekennzeichnet: <strong>weithin gesichert</strong>, <strong>laut Züchter</strong> oder <strong>umstritten</strong>. Wir zeigen nur Abstammung und Grow-Eckdaten, keine Werbung für Samen.", "Many breeders keep their parent lines secret, and some classics have several origin stories. Every strain is therefore marked as <strong>widely accepted</strong>, <strong>according to the breeder</strong> or <strong>disputed</strong>. We only show lineage and grow basics, no seed advertising.")}</p>
      <p style="margin-bottom:0">{T(en, "Fehlt eine Sorte oder stimmt etwas nicht? Schreib an growrechner.kontakt@gmail.com.", "Missing a strain or spotted a mistake? Write to growrechner.kontakt@gmail.com.")}</p>
    </section>
    <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False)}
    </script>
    <script>
      (function () {{
        const f = document.getElementById("sortenSuche"), info = document.getElementById("sortenTreffer");
        const li = [...document.querySelectorAll(".sorten-liste li")];
        f.addEventListener("input", () => {{
          const q = f.value.trim().toLowerCase(); let n = 0;
          li.forEach(x => {{ const ja = !q || x.dataset.such.includes(q); x.hidden = !ja; if (ja) n++; }});
          document.querySelectorAll(".sorten-liste").forEach(u => u.closest("section").hidden = ![...u.children].some(x => !x.hidden));
          info.textContent = q ? n + {json.dumps(T(en, " Treffer", " results"))} : "";
        }});
      }})();
    </script>
  </main>
''' + fuss(en, p)

# ---------- schreiben ----------
dateien = []
for i in S:
    if not seite_da(i): continue
    for en in (False, True):
        d = datei(i, en); (ROOT / d).write_text(seite(i, en), encoding="utf-8"); dateien.append(d)
for en in (False, True):
    d, inhalt = uebersicht(en); (ROOT / d).write_text(inhalt, encoding="utf-8"); dateien.append(d)
kompakt = {i: [v["n"], v["k"], v["m"] or "", v["v"] or "", v["s"], v["z"], v["b"]] for i, v in S.items()}
(ROOT / "sorten-daten.js").write_text("// Erzeugt mit werkzeuge/sorten_seiten.py – nicht von Hand ändern.\n// id: [Name, Art L/S/P/Z, Mutter, Vater, Stand g/z/u, Züchter, Blütewochen]\nwindow.SORTEN = " + json.dumps(kompakt, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
(ROOT / "werkzeuge" / "sorten_seiten_liste.txt").write_text("\n".join(dateien) + "\n", encoding="utf-8")
print(len(dateien), "Seiten geschrieben, sorten-daten.js aktualisiert")
