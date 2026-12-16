#!/usr/bin/env python3
# Erzeugt für jedes Düngeschema aus duenger-vorlagen.js eine eigene Seite mit der kompletten Tabelle:
#   DE: duengeschema-<key>.html   EN: en/feeding-chart-<key>.html
#   plus Übersichten duengeschemata.html und en/feeding-charts.html
# Aufruf aus dem Projektordner: python3 werkzeuge/schema_seiten.py   (braucht node)
# Die Daten kommen immer frisch aus duenger-vorlagen.js, also nach Änderungen dort einfach neu erzeugen.
import html, json, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = r"""
eval(require('fs').readFileSync(process.argv[1],'utf8')+';global.VORLAGEN=VORLAGEN;');
const out={};for(const [k,v] of Object.entries(VORLAGEN)){out[k]={marke:v.marke,titel:v.titel,medium:v.medium,wochen:v.wochen,ph:v.ph||null,ec:v.ec||null,wasser:!!v.wasser,ohneDuenger:!!v.ohneDuenger,
produkte:v.produkte.map(p=>({name:p.name,ml:p.ml,einheit:p.einheit||'ml',optional:!!p.optional,notiz:p.notiz||null})),hinweise:v.hinweise||[],quelle:v.quelle||null}}
process.stdout.write(JSON.stringify(out));
"""
DATEN = json.loads(subprocess.run(["node", "-e", JS, str(ROOT / "duenger-vorlagen.js")], capture_output=True, text=True, check=True).stdout)

LOGO = '<svg class="marke-zeichen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>'
E = html.escape

def L(x, lang):            # mehrsprachiger Text oder einfacher String
    return x.get(lang, x.get("de", "")) if isinstance(x, dict) else (x or "")

def zahl(n, lang):
    s = f"{n:.2f}".rstrip("0").rstrip(".") if isinstance(n, float) else str(n)
    return s.replace(".", ",") if lang == "de" else s

def wert(x, wasser):        # Rohwert einer Zelle → (anzeige-daten) ; None = leer
    if isinstance(x, dict) and "hart" in x: x = x[wasser]
    return x

def zelle(x, lang, einheit):
    if x is None: return '<td class="leer">–</td>'
    if x == "spray": return f'<td>{"Blattspray" if lang == "de" else "foliar spray"}</td>'
    if isinstance(x, dict) and "spray" in x: return f'<td>{"Blattspray" if lang == "de" else "foliar spray"} {zahl(x["spray"], lang)}</td>'
    if isinstance(x, list):
        return f'<td data-v="{x[0]},{x[1]}">{zahl(x[0], lang)}–{zahl(x[1], lang)}</td>'
    return f'<td data-v="{x}">{zahl(x, lang)}</td>'

def tabelle(v, lang, wasser):
    produkte = [p for p in v["produkte"]]
    ec = v["ec"]
    if isinstance(ec, dict): ec = ec.get(wasser)
    kopf = "".join(f'<th>{E(p["name"])}{" <small>(optional)</small>" if p["optional"] else ""}<br><small>{E(L(p["einheit"], lang))}/l</small></th>' for p in produkte)
    zeilen = []
    for i, w in enumerate(v["wochen"]):
        zellen = "".join(zelle(wert(p["ml"][i], wasser), lang, p["einheit"]) for p in produkte)
        ec_z = f'<td>{E(ec[i]) if ec and ec[i] else "–"}</td>' if ec else ""
        zeilen.append(f'<tr class="typ-{w.get("typ","")}"><td class="woche">{E(L(w, lang))}</td>{zellen}{ec_z}</tr>')
    ec_k = "<th>EC<br><small>mS/cm</small></th>" if ec else ""
    return f'<div class="tabelle-wrapper"><table class="info-tabelle schema-tabelle" data-wasser="{wasser}"><tr><th>{"Woche / Phase" if lang == "de" else "Week / stage"}</th>{kopf}{ec_k}</tr>{"".join(zeilen)}</table></div>'

def beispiel_faq(key, v, lang):
    # Datenbasierte Beispiel-Frage: Hauptprodukt in der ersten Blütewoche
    i = next((i for i, w in enumerate(v["wochen"]) if w.get("typ") == "bluete"), None)
    faq = []
    if i is not None:
        for p in v["produkte"]:
            x = wert(p["ml"][i], "hart")
            if isinstance(x, (int, float)) or isinstance(x, list):
                m = (x[0] + x[1]) / 2 if isinstance(x, list) else x
                if not m: continue
                woche = L(v["wochen"][i], lang)
                if lang == "de":
                    faq.append((f'Wie viel {p["name"]} in der Blüte bei {L(v["titel"], "de")}?',
                                f'In „{woche}“ laut Schema {zahl(x[0],"de")+"–"+zahl(x[1],"de") if isinstance(x, list) else zahl(x,"de")} {L(p["einheit"],"de")} pro Liter, also etwa <strong>{zahl(round(m*10,1),"de")} {L(p["einheit"],"de")} für eine 10-Liter-Kanne</strong>.'))
                else:
                    faq.append((f'How much {p["name"]} in flower with {L(v["titel"], "en")}?',
                                f'In “{woche}” the chart gives {zahl(x[0],"en")+"–"+zahl(x[1],"en") if isinstance(x, list) else zahl(x,"en")} {L(p["einheit"],"en")} per liter, so about <strong>{zahl(round(m*10,1),"en")} {L(p["einheit"],"en")} for a 10-liter can</strong> (about {zahl(round(m*3.785,1),"en")} per gallon).'))
                break
    if v["ph"]:
        faq.append(("Welcher pH-Wert?" if lang == "de" else "What pH?",
                    (f'Laut Schema <strong>pH {E(v["ph"])}</strong>. Den pH erst messen, wenn alle Dünger im Wasser sind.' if lang == "de"
                     else f'The chart gives <strong>pH {E(v["ph"].replace(",", "."))}</strong>. Measure pH only after all nutrients are mixed in.')))
    faq.append(("Gilt die Tabelle pro Liter?" if lang == "de" else "Are the values per liter?",
                ("Ja, alle Mengen sind pro Liter Wasser. Oben die Wassermenge eintragen, dann rechnet die Tabelle auf deine Kanne oder deinen Tank um." if lang == "de"
                 else "Yes, all amounts are per liter of water. Enter your water amount above and the table converts it for your can or reservoir.")))
    return faq

def seite(key, v, lang):
    en = lang == "en"; p = "../" if en else ""
    titel = L(v["titel"], lang); marke = L(v["marke"], lang); medium = L(v["medium"], lang)
    datei = f"en/feeding-chart-{key}.html" if en else f"duengeschema-{key}.html"
    gegen = f"duengeschema-{key}.html" if en else f"en/feeding-chart-{key}.html"
    url = f"https://grow-rechner.com/{datei}"
    # EN: Google-Suchen lauten meist „feed chart“ oder „feeding schedule“, viele Besucher aus den USA rechnen in Gallonen
    t_seite = (f"{titel} Düngeschema in ml pro Liter" if not en else f"{titel} Feed Chart & Schedule (ml/L + gal)")
    if len(t_seite) > 65:
        t_seite = f"{titel} Düngeschema" if not en else f"{titel} Feed Chart & Schedule"
    if len(t_seite) > 65 and en:
        t_seite = f"{titel} Feed Chart"
    desc = (f"Komplettes {titel} Düngeschema als Tabelle: alle Wochen mit ml pro Liter{', EC' if v['ec'] else ''}{' und pH' if v['ph'] else ''}. Mit Umrechner für deine Gießkanne oder deinen Tank."
            if not en else f"{titel} feed chart and feeding schedule: every week in ml per liter and per gallon{', EC' if v['ec'] else ''}{' and pH' if v['ph'] else ''}, with a converter for your watering can or reservoir.")
    wasserwahl = ""
    if v["wasser"]:
        wasserwahl = (f'<div><label for="wasser">{"Wasser" if not en else "Water"}</label><select id="wasser"><option value="hart">{"Leitungswasser (hart)" if not en else "Tap water (hard)"}</option><option value="weich">{"Weich / Osmose" if not en else "Soft / RO"}</option></select></div>')
    tab_hart = tabelle(v, lang, "hart")
    tab_weich = tabelle(v, lang, "weich").replace('class="tabelle-wrapper"', 'class="tabelle-wrapper" hidden') if v["wasser"] else ""
    hinweise = "".join(f"<li>{E(L(h, lang))}</li>" for h in v["hinweise"])
    quelle = L(v["quelle"], lang) if v["quelle"] else ""
    gleiche = [(k, x) for k, x in DATEN.items() if k != key and L(x["marke"], lang) == marke and not x["ohneDuenger"]]
    # Links auf die Wochen-Seiten (werkzeuge/schema_wochen.py), nur Wochen mit Dünger
    mit = [i for i in range(len(v["wochen"])) if any(pp["ml"][i] is not None for pp in v["produkte"])]
    wochen_html = "".join(f'<a class="chip-link" href="{("feeding-chart-%s-week-%d" if en else "duengeschema-%s-woche-%d") % (key, n + 1)}.html">{E(L(v["wochen"][i], lang))}</a>' for n, i in enumerate(mit))
    gleiche_html = "".join(f'<li><a href="{("feeding-chart-" if en else "duengeschema-") + k}.html">{E(L(x["titel"], lang))}</a> <small>({E(L(x["medium"], lang))})</small></li>' for k, x in gleiche)
    rechner = f'{p if not en else ""}{"duenger-rechner.html" if not en else "nutrient-calculator.html"}?vorlage={key}'
    faq = beispiel_faq(key, v, lang)
    faq_html = "".join(f"\n      <details><summary>{E(q)}</summary><p>{a}</p></details>" for q, a in faq)
    strip = lambda t: html.unescape(__import__("re").sub("<[^>]+>", "", t))
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in faq]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Grow-Rechner" if not en else "Grow Calculator", "item": "https://grow-rechner.com/" + ("en/" if en else "")},
            {"@type": "ListItem", "position": 2, "name": "Düngeschemata" if not en else "Feeding charts", "item": "https://grow-rechner.com/" + ("en/feeding-charts.html" if en else "duengeschemata.html")},
            {"@type": "ListItem", "position": 3, "name": titel, "item": url}]}]}
    shop = "" if en else f'\n    <section class="card"><div class="anzeige-kopf"><h2>{E(marke)}-Dünger kaufen</h2><span class="anzeige-label">Anzeige</span></div><p><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="https://www.grow-shop24.de/?ref=growrechner#fcee/mobile/m=and&q={E(marke).replace(" ", "+")}" target="_blank" rel="sponsored nofollow noopener">Alle {E(marke)}-Dünger bei grow-shop24 *</a></p><p class="werbehinweis">* Affiliate-Link: Wenn du über diesen Link kaufst, erhalten wir eine kleine Provision. Für dich ändert sich am Preis nichts.</p></section>\n'
    T = (lambda de, en_: en_ if en else de)
    return datei, f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Düngeschema-Seite (erzeugt mit werkzeuge/schema_seiten.py aus duenger-vorlagen.js – dort ändern) -->
<html lang="{lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{E(t_seite)}</title>
  <meta name="description" content="{E(desc)}">
  <link rel="canonical" href="{url}">
  <link rel="alternate" hreflang="de" href="https://grow-rechner.com/duengeschema-{key}.html">
  <link rel="alternate" hreflang="en" href="https://grow-rechner.com/en/feeding-chart-{key}.html">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="{"en_US" if en else "de_DE"}">
  <meta property="og:site_name" content="{"Grow Calculator" if en else "Grow-Rechner"}">
  <meta property="og:title" content="{E(t_seite)}">
  <meta property="og:description" content="{E(desc)}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/{"en-nutrient-calculator" if en else "duenger-rechner"}.jpg?v=4">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="{p}style.css?v=32">
  <link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="{p}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="{p}apple-touch-icon.png">
  <link rel="manifest" href="{p}manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>

<body>
  <nav class="kopfleiste" aria-label="{T("Hauptmenü", "Main")}">
    <a class="marke" href="./">{LOGO}<span>{T("Grow-Rechner", "Grow Calculator")}</span></a>
    <div class="nav-links sprache"><a href="{T("mein-grow.html", "my-grow.html")}">{T("Mein Grow", "My Grow")}</a><a class="sprache-link" href="{p + gegen if en else gegen}" hreflang="{T("en", "de")}" lang="{T("en", "de")}">{T("English", "Deutsch")}</a></div>
  </nav>
  <header>
    <p class="ideal" style="margin:0 0 .3rem"><a href="{T("duengeschemata.html", "feeding-charts.html")}">{T("Düngeschemata", "Feeding charts")}</a> › {E(marke)}</p>
    <h1>{E(titel)}: {T("Düngeschema", "feed chart & feeding schedule")}</h1>
    <p>{T(f"Alle Wochen auf einen Blick, in ml pro Liter{', mit EC' if v['ec'] else ''}. Für {E(medium)}. Trag deine Wassermenge ein, dann rechnet die Tabelle auf deine Kanne oder deinen Tank um.",
          f"Every week at a glance, in ml per liter{', with EC' if v['ec'] else ''}. For {E(medium)}. Enter your water amount in liters (1 gallon = 3.79 liters) and the table converts it for your can or reservoir. Each week also has its own page with amounts per gallon.")}</p>
  </header>

  <main>
    <section class="card">
      <div class="eingaben schema-steuerung">
        <div><label for="liter">{T("Wassermenge", "Water")} <small>({T("Liter", "liters")})</small></label><input id="liter" type="number" value="1" min="0.5" max="2000" step="0.5"></div>
        {wasserwahl}
      </div>
      <p class="ideal" id="einheitInfo" style="margin:.6rem 0 0">{T("Mengen pro 1 Liter Wasser.", "Amounts per 1 liter of water.")}</p>
      {tab_hart}{tab_weich}
      {f'<p class="ideal"><strong>{T("Ziel-pH", "Target pH")}: {E(v["ph"] if not en else v["ph"].replace(",", "."))}</strong></p>' if v["ph"] else ""}
      <p style="margin-bottom:0"><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="{rechner}">{T("Mit deiner Woche im Dünger-Rechner öffnen →", "Open in the nutrient calculator →")}</a>
      <button type="button" class="zuruecksetzen" onclick="window.print()">{T("🖨 Tabelle drucken", "🖨 Print chart")}</button></p>
    </section>

    <section class="card">
      <h2>{T("Gut zu wissen", "Good to know")}</h2>
      <ul>{hinweise}<li>{T("Jeden Dünger einzeln ins Wasser geben und umrühren, A und B nie unverdünnt zusammenkippen. pH erst ganz zum Schluss einstellen.", "Add each nutrient separately and stir. Never mix A and B undiluted. Adjust pH last.")}</li></ul>
      {f'<p class="ideal">{T("Quelle", "Source")}: {E(quelle)}. {T("Alle Angaben ohne Gewähr.", "No guarantee.")}</p>' if quelle else ""}
    </section>
    <section class="card"><h2>{T("Woche für Woche", "Week by week")}</h2><p class="ideal" style="text-align:left;margin-top:0">{T("Jede Woche einzeln, mit Mengen für 5, 10 und 20 Liter und Tipps zur Phase.", "Each week on its own, in ml per liter and per gallon (1 and 5 gal), with tips for the stage.")}</p><div class="chip-links">{wochen_html}</div></section>
{shop}
    {f'<section class="card"><h2>{T(f"Weitere Schemata von {E(marke)}", f"More {E(marke)} charts")}</h2><ul>{gleiche_html}</ul><p style="margin-bottom:0"><a href="{T("duengeschemata.html", "feeding-charts.html")}">{T("Alle Düngeschemata →", "All feeding charts →")}</a></p></section>' if gleiche else f'<p><a href="{T("duengeschemata.html", "feeding-charts.html")}">{T("Alle Düngeschemata →", "All feeding charts →")}</a></p>'}

    <section class="card faq">
      <h2>{T("Häufige Fragen", "FAQ")}</h2>{faq_html}
    </section>
    <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=2)}
    </script>
  </main>

  <footer>
    {T('<a href="./">← Alle Rechner</a> · <a href="duengeschemata.html">Alle Düngeschemata</a><br><br>Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>Alle Angaben ohne Gewähr.<br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="ueber-mich.html">Über mich</a>',
       '<a href="./">← All calculators</a> · <a href="feeding-charts.html">All feeding charts</a><br><br>For adults only. Only grow where home cultivation is legal where you live. All information without guarantee.<br><br><a href="../impressum.html">Imprint</a> (German) · <a href="privacy.html">Privacy policy</a> · <a href="about.html">About</a>')}
  </footer>
  <script>
    (function () {{
      const EN = {str(en).lower()};
      const f = n => EN ? (Math.round(n * 100) / 100).toString() : (Math.round(n * 100) / 100).toLocaleString("de-DE");
      const liter = document.getElementById("liter"), wasser = document.getElementById("wasser");
      function rechnen() {{
        const l = parseFloat(String(liter.value).replace(",", ".")) || 1;
        document.querySelectorAll(".schema-tabelle td[data-v]").forEach(td => {{
          const [a, b] = td.dataset.v.split(",").map(Number);
          td.textContent = b !== undefined && !isNaN(b) ? f(a * l) + "–" + f(b * l) : f(a * l);
        }});
        document.getElementById("einheitInfo").textContent = l === 1 ? (EN ? "Amounts per 1 liter of water." : "Mengen pro 1 Liter Wasser.") : (EN ? `Amounts for ${{f(l)}} liters of water.` : `Mengen für ${{f(l)}} Liter Wasser.`);
        document.querySelectorAll(".schema-tabelle th small").forEach(s => {{ if (/[/]l$/.test(s.dataset.orig || s.textContent)) {{ s.dataset.orig = s.dataset.orig || s.textContent; s.textContent = l === 1 ? s.dataset.orig : s.dataset.orig.replace("/l", ""); }} }});
      }}
      liter.addEventListener("input", rechnen);
      if (wasser) wasser.addEventListener("change", () => document.querySelectorAll(".schema-tabelle").forEach(t => t.closest(".tabelle-wrapper").hidden = t.dataset.wasser !== wasser.value));
      const q = new URLSearchParams(location.search).get("liter");
      if (q) {{ liter.value = q; rechnen(); }}
    }})();
  </script>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  <script src="{p}menue.js?v=39"></script>
  <script src="{p}ui.js"></script>
</body>
</html>
'''

def uebersicht(lang):
    en = lang == "en"; p = "../" if en else ""
    gruppen = {}
    for k, v in DATEN.items():
        if v["ohneDuenger"]: continue
        gruppen.setdefault(L(v["marke"], lang), []).append((k, v))
    bloecke = "".join(f'''
      <section class="card"><h2>{E(m)}</h2><ul class="schema-liste">{"".join(f'<li><a href="{("feeding-chart-" if en else "duengeschema-") + k}.html">{E(L(v["titel"], lang))}</a> <small>{E(L(v["medium"], lang))}</small></li>' for k, v in l)}</ul></section>''' for m, l in gruppen.items())
    datei = "en/feeding-charts.html" if en else "duengeschemata.html"
    titel = "Feeding Charts of All Major Brands as Tables" if en else "Düngeschemata aller großen Marken als Tabelle"
    desc = ("Feeding charts from CANNA, BioBizz, Plagron, Athena, Terra Aquatica, Hesi, Advanced Nutrients and DutchPro as tables in ml per liter, every week, with converter." if en
            else "Düngeschemata von CANNA, BioBizz, Plagron, Athena, Terra Aquatica, Hesi, Advanced Nutrients und DutchPro als Tabelle in ml pro Liter, für jede Woche, mit Umrechner.")
    return datei, f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Übersicht Düngeschemata (erzeugt mit werkzeuge/schema_seiten.py) -->
<html lang="{lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{E(titel)}</title>
  <meta name="description" content="{E(desc)}">
  <link rel="canonical" href="https://grow-rechner.com/{datei}">
  <link rel="alternate" hreflang="de" href="https://grow-rechner.com/duengeschemata.html">
  <link rel="alternate" hreflang="en" href="https://grow-rechner.com/en/feeding-charts.html">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{E(titel)}">
  <meta property="og:description" content="{E(desc)}">
  <meta property="og:url" content="https://grow-rechner.com/{datei}">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/{"en-nutrient-calculator" if en else "duenger-rechner"}.jpg?v=4">
  <link rel="stylesheet" href="{p}style.css?v=32">
  <link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
  <link rel="manifest" href="{p}manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>
<body>
  <nav class="kopfleiste" aria-label="{"Main" if en else "Hauptmenü"}">
    <a class="marke" href="./">{LOGO}<span>{"Grow Calculator" if en else "Grow-Rechner"}</span></a>
    <div class="nav-links sprache"><a href="{"my-grow.html" if en else "mein-grow.html"}">{"My Grow" if en else "Mein Grow"}</a><a class="sprache-link" href="{"../duengeschemata.html" if en else "en/feeding-charts.html"}">{"Deutsch" if en else "English"}</a></div>
  </nav>
  <header>
    <h1>{"Feeding charts" if en else "Düngeschemata"}</h1>
    <p>{"Every chart as a table, week by week in ml per liter. Pick your brand." if en else "Jedes Schema als Tabelle, Woche für Woche in ml pro Liter. Wähle deine Marke."}</p>
  </header>
  <main>{bloecke}
  </main>
  <footer>
    {'<a href="./">← All calculators</a><br><br>For adults only. All information without guarantee.<br><br><a href="../impressum.html">Imprint</a> (German) · <a href="privacy.html">Privacy policy</a>' if en else '<a href="./">← Alle Rechner</a><br><br>Grow-Rechner – Informationen für den legalen Eigenanbau gemäß KCanG, ab 18 Jahren. Alle Angaben ohne Gewähr.<br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a>'}
  </footer>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  <script src="{p}menue.js?v=39"></script>
  <script src="{p}ui.js"></script>
</body>
</html>
'''

def main():
    dateien = []
    for key, v in DATEN.items():
        if v["ohneDuenger"]: continue
        for lang in ("de", "en"):
            d, inhalt = seite(key, v, lang)
            (ROOT / d).write_text(inhalt, encoding="utf-8"); dateien.append(d)
    for lang in ("de", "en"):
        d, inhalt = uebersicht(lang)
        (ROOT / d).write_text(inhalt, encoding="utf-8"); dateien.append(d)
    (ROOT / "werkzeuge" / "schema_seiten_liste.txt").write_text("\n".join(dateien) + "\n", encoding="utf-8")
    print(len(dateien), "Seiten geschrieben")


if __name__ == "__main__":
    main()
