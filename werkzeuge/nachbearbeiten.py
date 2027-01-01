#!/usr/bin/env python3
# Nachbearbeitung ALLER Seiten aus sitemap.xml (nach jedem Generator-Lauf ausführen):
#  1. "Passt dazu": 4 thematisch passende Seiten als fester Block vor </main> (zwischen PASST-DAZU-Markern)
#  2. Vorschaubild: eigenes Bild pro Seite (vorschau/s/<name>.jpg, 1200×630) für WhatsApp/Facebook/Telegram,
#     außer bei Rechnern mit eigenem Screenshot-Vorschaubild. Bilder werden nur neu gerendert, wenn sich Titel/Text ändern.
# Aufruf aus dem Projektordner: python3 werkzeuge/nachbearbeiten.py   (Option --ohne-bilder)
import re, json, html, hashlib, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "werkzeuge" / "vorschau_cache.json"
OHNE_BILDER = "--ohne-bilder" in sys.argv

# Themen je Seite (Muster auf den Pfad ohne .html)
THEMEN = [
    ("klima", r"^(en/)?(vpd-rechner|klima-rechner|ratgeber-luftfeuchtigkeit|ratgeber-growzelt-keller-winter|ratgeber-luftentfeuchter-growzelt|diagnose-(grauschimmel|echter-mehltau|hitzestress)|vpd-calculator|heating-cooling-calculator|guide-humidity|guide-grow-tent-basement-winter|guide-dehumidifier-grow-tent|diagnosis-(bud-rot|powdery-mildew|heat-stress))$"),
    ("licht", r"^(en/)?(licht-rechner|ratgeber-led-watt-growzelt|diagnose-lichtstress|stromkosten-rechner|light-calculator|guide-led-watts-grow-tent|diagnosis-light-burn|electricity-cost-calculator|growzelt-\d.*|grow-tent-\d.*|growzelt-groessen|grow-tent-sizes)$"),
    ("abluft", r"^(en/)?(zelt-rechner|ratgeber-rohrluefter-growzelt|ratgeber-luftentfeuchter-growzelt|grow-tent-calculator|guide-inline-fan-grow-tent|guide-dehumidifier-grow-tent|growzelt-\d.*|grow-tent-\d.*|growzelt-groessen|grow-tent-sizes)$"),
    ("duenger", r"^(en/)?(duenger-rechner|duengeschema.*|ec-rechner|ratgeber-ph-wert|ratgeber-ec-wert|guide-ec|ratgeber-wurzelfaeule-dwc|guide-root-rot-dwc|dwc-rechner|nutrient-calculator|feeding-chart.*|ec-calculator|guide-ph|dwc-calculator|diagnose-(stickstoff.*|magnesiummangel|calciummangel|kaliummangel|eisenmangel|phosphormangel|ueberduengung|ph-wert-falsch)|diagnosis-(nitrogen.*|magnesium-deficiency|calcium-deficiency|potassium-deficiency|iron-deficiency|phosphorus-deficiency|nutrient-burn|ph-lockout))$"),
    ("mangel", r"^(en/)?(diagnose.*|ratgeber-gelbe-blaetter|ratgeber-wurzelfaeule-dwc|guide-root-rot-dwc|diagnosis.*|guide-yellow-leaves)$"),
    ("giessen", r"^(en/)?(giess-rechner|dwc-rechner|diagnose-(staunaesse|trauermuecken)|watering-calculator|dwc-calculator|diagnosis-(overwatering|fungus-gnats))$"),
    ("ernte", r"^(en/)?(erntezeit-rechner|trocknungs-rechner|ratgeber-wann-ernten|ratgeber-bluetezeit|ratgeber-autoflower-oder-photoperiodisch|guide-autoflower-vs-photoperiod|ertrags-rechner|harvest-calculator|drying-calculator|guide-when-to-harvest|guide-flowering-time|yield-calculator)$"),
    ("setup", r"^(en/)?(ratgeber-erster-grow|guide-first-grow|grow-starten|start-grow|setup-planer|growzelt-.*|kosten-rechner|stromkosten-rechner|zelt-rechner|ratgeber-led-watt-growzelt|setup-planner|grow-tent-.*|grow-cost-calculator|mein-grow|my-grow)$"),
    ("genetik", r"^(en/)?(sorten|sorte-.*|tagebuch|strains|strain-.*|diary|kreuzung|cross-planner)$"),
    ("outdoor", r"^(en/)?(outdoor-kalender|ratgeber-bluetezeit|guide-flowering-time|sorten|strains|erntezeit-rechner|harvest-calculator)$"),
    ("verein", r"^(verein|fuer-vereine)$"),
    ("schaedlinge", r"^(en/)?(diagnose-(spinnmilben|trauermuecken|echter-mehltau|grauschimmel)|diagnosis-(spider-mites|fungus-gnats|powdery-mildew|bud-rot))$"),
]
FAMILIE = [r"^(en/)?(sorte|strain)-", r"^(en/)?(duengeschema|feeding-chart)-", r"^(en/)?(diagnose|diagnosis)-", r"^(en/)?(growzelt|grow-tent)-\d"]
RECHNER = r"^(en/)?(.*-rechner|kreuzung|cross-planner|setup-planer|diagnose|.*-calculator|setup-planner|diagnosis|tagebuch|diary|mein-grow|my-grow|outdoor-kalender|sorten|strains|verein)$"
RATGEBER = r"^(en/)?(ratgeber-.*|guide-.*|growzelt-groessen|grow-tent-sizes)$"
AUSLASSEN = r"^(en/)?(index|impressum|datenschutz|privacy|404|newsletter-bestaetigen|newsletter-danke|grow-ansehen|shared-grow|beispiel-verein|einbetten|googled.*|about|ueber-mich|datensicherung|backup)$"

MARK_A, MARK_E = "<!-- PASST-DAZU -->", "<!-- /PASST-DAZU -->"
klar = lambda t: html.unescape(re.sub(r"<[^>]+>", "", t or "")).strip()


def seiten():
    for loc in re.findall(r"<loc>https://grow-rechner\.com/([^<]*)</loc>", (ROOT / "sitemap.xml").read_text(encoding="utf-8")):
        datei = loc if loc.endswith(".html") else (loc + "index.html" if loc.endswith("/") or loc == "" else loc)
        datei = datei or "index.html"
        p = ROOT / datei
        if not p.exists():
            continue
        t = p.read_text(encoding="utf-8")
        name = datei[:-5]
        yield dict(datei=datei, name=name, text=t, lang=(re.search(r'<html lang="(\w+)"', t) or [None, "de"])[1],
                   h1=klar((re.search(r"<h1[^>]*>(.*?)</h1>", t, re.S) or [None, ""])[1]),
                   titel=klar((re.search(r"<title>(.*?)</title>", t, re.S) or [None, ""])[1]).split(" | ")[0],
                   beschr=html.unescape((re.search(r'<meta name="description" content="([^"]*)"', t) or [None, ""])[1]),
                   themen={th for th, m in THEMEN if re.match(m, name)})


def gewicht(s):
    return 3 if re.match(RECHNER, s["name"]) else 2 if re.match(RATGEBER, s["name"]) else 1


def familie(name):
    for i, m in enumerate(FAMILIE):
        if re.match(m, name):
            return i
    return None


SORTEN = json.loads(re.search(r"window\.SORTEN\s*=\s*(\{.*\})", (ROOT / "sorten-daten.js").read_text(encoding="utf-8"), re.S).group(1))


def sorten_verwandt(s, alle):
    m = re.match(r"^(en/)?(sorte|strain)-(.+)$", s["name"])
    if not m or m.group(3) not in SORTEN:
        return None
    sid, en = m.group(3), bool(m.group(1))
    x = SORTEN[sid]
    ids = [i for i in (x[2], x[3]) if i] + [k for k, v in SORTEN.items() if sid in (v[2], v[3])]
    nach_name = {y["name"]: y for y in alle}
    pre = "en/strain-" if en else "sorte-"
    rel = [nach_name[pre + i] for i in dict.fromkeys(ids) if pre + i in nach_name][:2]
    feste = [nach_name.get(n) for n in (["en/strains", "en/harvest-calculator"] if en else ["sorten", "erntezeit-rechner", "outdoor-kalender"])]
    return (rel + [f for f in feste if f])[:4]


def passt_dazu(s, alle):
    sv = sorten_verwandt(s, alle)
    if sv:
        return sv
    kand = [x for x in alle if x["lang"] == s["lang"] and x["name"] != s["name"] and not re.match(AUSLASSEN, x["name"])]
    eigen_fam = familie(s["name"])
    def punkte(x):
        gemein = len(s["themen"] & x["themen"])
        return gemein * 10 + gewicht(x) * (3 if gemein else 1) + (0.5 if familie(x["name"]) is None else 0)
    kand.sort(key=lambda x: (-punkte(x), x["name"]))
    raus, fam_zahl = [], {}
    for x in kand:
        f = familie(x["name"])
        if f is not None and fam_zahl.get(f, 0) >= (2 if f == eigen_fam else 1):
            continue
        raus.append(x)
        if f is not None:
            fam_zahl[f] = fam_zahl.get(f, 0) + 1
        if len(raus) == 4:
            break
    return raus


def block(s, liste):
    en = s["lang"] == "en"
    tiefe = s["datei"].count("/")
    rel = lambda ziel: ("../" * tiefe + ziel) if not (en and ziel.startswith("en/")) else ziel[3:]
    li = "".join(f'<li><div><b><a href="{rel(x["datei"])}">{html.escape(x["h1"] or x["titel"])}</a></b><span>{html.escape(kurz(x["beschr"]))}</span></div></li>' for x in liste)
    return f'''{MARK_A}
    <section class="card passende passt-dazu">
      <h2>{"Related" if en else "Passt dazu"}</h2>
      <ol class="fehler-liste">{li}</ol>
    </section>
    {MARK_E}
'''


def block_innen(s, liste):
    """Gleiche Liste als Teil der vorhandenen Karte „Passende Rechner“ (eine Karte statt zwei)."""
    en = s["lang"] == "en"
    tiefe = s["datei"].count("/")
    rel = lambda ziel: ("../" * tiefe + ziel) if not (en and ziel.startswith("en/")) else ziel[3:]
    li = "".join(f'<li><div><b><a href="{rel(x["datei"])}">{html.escape(x["h1"] or x["titel"])}</a></b><span>{html.escape(kurz(x["beschr"]))}</span></div></li>' for x in liste)
    return f'''{MARK_A}
      <h3 class="passt-zwischen" style="margin:1.4rem 0 .4rem;font-size:1.05rem">{"More on this topic" if en else "Mehr zum Thema"}</h3>
      <ol class="fehler-liste">{li}</ol>
      {MARK_E}'''


# Karte „Passende Rechner“ bis kurz vor ihr </section>
PASSENDE = re.compile(r'<section class="card passende">.*?(?=\n?[ \t]*</section>)', re.S)


def kurz(t, n=110):
    t = t.strip()
    return t if len(t) <= n else t[:n].rsplit(" ", 1)[0] + " …"


# Wochen-Seiten der Düngeschemata (werkzeuge/schema_wochen.py) nutzen das feste Bild des Dünger-Rechners
WOCHEN_SEITE = re.compile(r"^(duengeschema-.+-woche-\d+|en/feeding-chart-.+-week-\d+)$")


def eigenes_bild(s):
    if WOCHEN_SEITE.match(s["name"]): return True
    stamm = s["name"].replace("en/", "en-")
    return (ROOT / "vorschau" / f"{stamm}.jpg").exists()


def bild_name(s):
    return "s/" + s["name"].replace("/", "-") + ".jpg"


def bilder_rendern(auftraege):
    if not auftraege:
        return
    (ROOT / "vorschau" / "s").mkdir(parents=True, exist_ok=True)
    job = ROOT / "werkzeuge" / ".vorschau-auftrag.json"
    job.write_text(json.dumps(auftraege, ensure_ascii=False), encoding="utf-8")
    subprocess.run(["node", str(ROOT / "werkzeuge" / "vorschau_render.js"), str(job)], check=True)
    job.unlink()


def main():
    alle = list(seiten())
    cache = json.loads(CACHE.read_text(encoding="utf-8")) if CACHE.exists() else {}
    auftraege, geaendert = [], 0
    for s in alle:
        t = s["text"]
        # 1. Passt dazu
        if not re.match(AUSLASSEN, s["name"]) and "</main>" in t:
            t = re.sub(r"[ \t]*" + re.escape(MARK_A) + r".*?" + re.escape(MARK_E) + r"\n?", "", t, flags=re.S)
            liste = passt_dazu(s, alle)
            m = PASSENDE.search(t)
            if m:
                # Seite hat schon „Passende Rechner“: Links dort anhängen (eine Karte statt zwei), ohne Doppelte
                en, tiefe = s["lang"] == "en", s["datei"].count("/")
                rel = lambda ziel: ("../" * tiefe + ziel) if not (en and ziel.startswith("en/")) else ziel[3:]
                da = set(re.findall(r'href="([^"]+)"', m.group(0)))
                liste = [x for x in liste if rel(x["datei"]) not in da]
                if liste:
                    t = t[:m.end()] + "\n      " + block_innen(s, liste) + t[m.end():]
            else:
                t = t.replace("  </main>", "    " + block(s, liste) + "  </main>", 1) if "  </main>" in t else t.replace("</main>", block(s, liste) + "</main>", 1)
        # 2. Vorschaubild
        if not eigenes_bild(s) and re.match(r"^(index|en/index)$", s["name"]) is None:
            bn = bild_name(s)
            dach = {"de": "Grow-Rechner", "en": "Grow Calculator"}[s["lang"]]
            text = s["h1"] or s["titel"]
            zeile = kurz(s["beschr"], 120)
            schluessel = hashlib.sha1(f"{text}|{zeile}|{s['lang']}|v2".encode()).hexdigest()
            if not OHNE_BILDER and (cache.get(bn) != schluessel or not (ROOT / "vorschau" / bn).exists()):
                auftraege.append(dict(datei=bn, h1=text, zeile=zeile, dach=dach, lang=s["lang"], thema=sorted(s["themen"])[0] if s["themen"] else ""))
                cache[bn] = schluessel
            if (ROOT / "vorschau" / bn).exists() or not OHNE_BILDER:
                t = re.sub(r'(<meta property="og:image" content=")https://grow-rechner\.com/vorschau/[^"?]+(\?v=\d+)?(")', rf'\1https://grow-rechner.com/vorschau/{bn}?v=2\3', t)
        # 3. Zu lange Titel: Google schneidet nach etwa 60–65 Zeichen ab, den Markennamen zeigt es ohnehin an
        def titel_kuerzen(m):
            tt = m.group(1)
            if len(tt) > 65:
                tt = re.sub(r"\s*[|–-]\s*(Grow-Rechner|Grow Calculator)\s*$", "", tt)
            return f"<title>{tt}</title>"
        t = re.sub(r"<title>(.*?)</title>", titel_kuerzen, t, count=1, flags=re.S)
        # 4. Schriften früh laden (weniger Springen der Überschriften beim Öffnen)
        m = re.search(r'<link rel="stylesheet" href="([^"]*)style\.css', t)
        if m and 'rel="preload"' not in t:
            pre = m.group(1)
            vorlad = "".join(f'<link rel="preload" href="{pre}fonts/{f}" as="font" type="font/woff2" crossorigin>\n  '
                             for f in ("fraunces-latin-wght-normal.woff2", "source-sans-3-latin-400-normal.woff2"))
            t = t.replace(m.group(0), vorlad + m.group(0), 1)
        if t != s["text"]:
            (ROOT / s["datei"]).write_text(t, encoding="utf-8")
            geaendert += 1
    bilder_rendern(auftraege)
    CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=0), encoding="utf-8")
    print(f"{len(alle)} Seiten geprüft, {geaendert} geändert, {len(auftraege)} Vorschaubilder neu")


if __name__ == "__main__":
    main()
