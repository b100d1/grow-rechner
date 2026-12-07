#!/usr/bin/env python3
# Düngerpreise aus dem Produkt-Feed von grow-shop24 (azzeo GmbH, Freigabe per Mail vom 07.12.2026)
# → preise-shop.json (wird vom Vereins-Planer geladen).
# Aufruf: python3 werkzeuge/preise_feed.py [feed.csv]     (ohne Datei: Feed direkt laden)
# Läuft täglich per GitHub Action (.github/workflows/preise.yml), der Feed wird alle 24 Stunden aktualisiert.
import csv, io, json, re, sys, datetime, pathlib, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
FEED = "https://www.grow-shop24.de/export/grwlmp.csv"
REF = "growrechner"          # unser Partner-Kürzel bei grow-shop24
ATHENA_KONZENTRAT = 0.226    # 226 g Pulver pro Liter Konzentrat

# Schlüssel wie im Vereins-Planer ("Marke Produkt|Einheit") → Muster für den Produktnamen im Feed
MUSTER = {
    "CANNA Coco A|ml": r"^canna coco a und b, je", "CANNA Coco B|ml": r"^canna coco a und b, je",
    "CANNA Terra Vega|ml": r"^canna terra vega, [\d,]+ ?l$", "CANNA Terra Flores|ml": r"^canna terra flores, [\d,]+ ?l$",
    "CANNA Aqua Vega A|ml": r"^canna aqua vega a und b", "CANNA Aqua Vega B|ml": r"^canna aqua vega a und b",
    "CANNA Aqua Flores A|ml": r"^canna aqua flores a und b", "CANNA Aqua Flores B|ml": r"^canna aqua flores a und b",
    "CANNA Hydro Vega A|ml": r"^canna hydro vega a und b", "CANNA Hydro Vega B|ml": r"^canna hydro vega a und b",
    "CANNA Hydro Flores A|ml": r"^canna hydro flores a und b", "CANNA Hydro Flores B|ml": r"^canna hydro flores a und b",
    "CANNA Rhizotonic|ml": r"^canna rhizotonic", "CANNA Cannazym|ml": r"^cannazym", "CANNA PK 13/14|ml": r"^canna pk 13/14",
    "BioBizz Bio-Grow|ml": r"^biobizz bio grow", "BioBizz Bio-Bloom|ml": r"^biobizz bio bloom",
    "BioBizz Top-Max|ml": r"^biobizz top max", "BioBizz Root-Juice|ml": r"^biobizz root juice",
    "Athena Pro Grow|g": r"^athena pro grow, [\d,]+ ?kg$", "Athena Pro Bloom|g": r"^athena pro bloom, [\d,]+ ?kg$", "Athena Pro Core|g": r"^athena pro core, [\d,]+ ?kg$",
    "Athena Fade|ml": r"^athena pro fade, ",
    "Terra Aquatica TriPart Grow|ml": r"tripart grow, [\d,]+ ?(l|ml)$", "Terra Aquatica TriPart Bloom|ml": r"tripart bloom, [\d,]+ ?(l|ml)$",
    "Terra Aquatica TriPart Micro|ml": r"tripart micro, hartes wasser, [\d,]+ ?(l|ml)$",
    "Hesi Blüh Complex|ml": r"^hesi blüh complex [\d,]+ ?l$", "Hesi TNT Complex|ml": r"^hesi tnt complex [\d,]+ ?l$",
    "Advanced Nutrients pH Perfect Grow|ml": r"^advanced nutrients ph perfect grow [\d,]+ ?l$",
    "Advanced Nutrients pH Perfect Micro|ml": r"^advanced nutrients ph perfect micro [\d,]+ ?l$",
    "Advanced Nutrients pH Perfect Bloom|ml": r"^advanced nutrients ph perfect bloom [\d,]+ ?l$",
    "Plagron Terra Grow|ml": r"^plagron terra grow [\d,]+ ?l$", "Plagron Terra Bloom|ml": r"^plagron terra bloom [\d,]+ ?l$",
    "Plagron Cocos A|ml": r"^plagron cocos a&b je [\d,]+ ?l$", "Plagron Cocos B|ml": r"^plagron cocos a&b je [\d,]+ ?l$",
    "Plagron Alga Bloom|ml": r"^plagron alga bloom [\d,]+ ?l$",
}
ABGELEITET = {   # Athena Pro als Konzentrat: Preis pro Liter Konzentrat aus dem kg-Preis
    "Athena Pro Grow|ml": "Athena Pro Grow|g", "Athena Pro Bloom|ml": "Athena Pro Bloom|g", "Athena Pro Core|ml": "Athena Pro Core|g",
}

def groesse(name):
    """Letzte Mengenangabe im Namen → (Menge in l bzw. kg, 'l'|'kg') oder None."""
    t = re.findall(r"(\d+(?:[.,]\d+)?)\s*(ml|l|kg|g|gramm)\b", name.lower())
    if not t: return None
    zahl, e = t[-1]; zahl = float(zahl.replace(",", "."))
    return {"ml": (zahl / 1000, "l"), "l": (zahl, "l"), "kg": (zahl, "kg"), "g": (zahl / 1000, "kg"), "gramm": (zahl / 1000, "kg")}[e]

def laden(quelle):
    if quelle: return open(quelle, encoding="utf-8").read()
    req = urllib.request.Request(FEED, headers={"User-Agent": "grow-rechner-preise/1.0"})
    return urllib.request.urlopen(req, timeout=60).read().decode("utf-8")

def link(url):
    url = re.sub(r"([?&])ref=[^&]*", r"\1ref=" + REF, url)
    return url if "ref=" in url else url + ("&" if "?" in url else "?") + "ref=" + REF


# ---------- Produkte für die Einkaufsliste im Setup-Planer → produkte-shop.json ----------
def zahlen(muster, text):
    return [float(x.replace(",", ".")) for x in re.findall(muster, text)]

def produkte(zeilen):
    """Kandidaten je Posten mit den Werten, nach denen der Setup-Planer auswählt."""
    typen = {k: [] for k in ["zelt", "led", "luefter", "filter", "schlauch", "umluft", "topf", "erde", "ph", "ec", "hygro", "timer", "haenger",
                             "gelbtafel", "calmag", "bittersalz", "phminus", "lupe", "entfeuchter", "perlite", "leafcoat", "kalibrier_ph", "kalibrier_ec"]}
    # Hilfsmittel für die Mangel-Seiten: Typ → Muster im Produktnamen
    HILFE = {"gelbtafel": r"gelbtafel|gelbsticker", "calmag": r"^(biobizz|hesi) calmag, ", "bittersalz": r"bittersalz",
             "phminus": r"ph.?minus|ph min,", "lupe": r"lupe|mini mikroskop|micromini mikroskop", "entfeuchter": r"luftentfeuchter",
             "perlite": r"^plagron perlite", "leafcoat": r"leaf coat", "kalibrier_ph": r"bluelab ph reinigungs- und kalibrierset", "kalibrier_ec": r"bluelab ec reinigungs- und kalibrierset"}
    for z in zeilen:
        n, kat = z["Name"].strip(), z["Kategorie"]
        if " oder " in n or re.search(r"(?i)verschiedene|ersatz", n): continue
        try: preis = float(z["Preis"])
        except ValueError: continue
        if preis <= 0: continue
        e = {"n": n, "p": preis, "l": link(z["Link"]), "v": z["Verfuegbarkeit"].strip() == "verfügbar"}
        nl = n.lower()
        for typ, muster in HILFE.items():
            if re.search(muster, nl): typen[typ].append(e)
        if kat.startswith("Growboxen") and "komplettset" not in nl and " bis " not in nl:
            m = re.search(r"(\d{2,3})\s?x\s?(\d{2,3})\s?x\s?(\d{2,3})\s?cm", nl)
            if m: typen["zelt"].append({**e, "b": int(m[1]), "t": int(m[2]), "h": int(m[3])})
        elif kat.startswith("Beleuchtung") and "led" in nl and not re.search(r"stripe|brille|kabel|dimmer|verteiler|endkappe|halterung|controller|reflektor|wachstumsspektrum", nl) and not re.search(r"(?<!inkl\. )netzteil", nl) and preis >= 80:
            w = zahlen(r"(\d{2,4})\s?w\b", nl)
            if w: typen["led"].append({**e, "w": w[-1]})
        elif re.search(r"rohrventilator|abluftventilator|ventilator, mit integrierter", nl) and "set" not in nl and not re.search(r"\d+\s?-\s?\d+\s?m³/h", nl):
            m3 = [float(x) for g in re.findall(r"([\d/]+)\s?m³/h", nl) for x in g.split("/") if x]
            if m3: typen["luefter"].append({**e, "m3h": max(m3)})
        elif "aktivkohlefilter" in nl or "carbonactive homeline standard" in nl:
            if re.search(r"vorfilter|reduzier|\d+-\d+\s?mm", nl): continue
            m3 = zahlen(r"(\d+)\s?m³/h", nl.replace("-", " ")); mm = zahlen(r"(\d{3})\s?mm", nl)
            if m3 and mm: typen["filter"].append({**e, "m3h": max(m3), "mm": mm[0]})
        elif re.search(r"flexrohr", nl):
            m = re.search(r"(\d{3})\s?mm,?\s+(\d+)\s?m\b", nl)
            if m: typen["schlauch"].append({**e, "mm": int(m[1]), "m": int(m[2])})
        elif re.search(r"clip-?ventilator|clipventilator|monkey fan", nl) and "mikroskop" not in nl:
            typen["umluft"].append(e)
        elif re.search(r"stofftopf, (\d+)l", nl) and not re.search(r"\d+l\s?-\s?\d+l", nl):
            typen["topf"].append({**e, "liter": int(re.search(r"stofftopf, (\d+)l", nl)[1])})
        elif re.search(r"^biobizz (light|all|coco) mix", nl) and "50l" in nl:
            typen["erde"].append({**e, "art": re.search(r"^biobizz (light|all|coco)", nl)[1]})
        elif re.search(r"ph.?(messgerät|pen)", nl) and "feuchtigkeit" not in nl:
            typen["ph"].append(e)
        elif re.search(r"ec.?(messgerät|-meter|pen)", nl) and "ph" not in nl:
            typen["ec"].append(e)
        elif re.search(r"hygrothermo|thermo-hygrometer", nl):
            typen["hygro"].append(e)
        elif nl.startswith("zeitschaltuhr"):
            typen["timer"].append(e)
        elif re.search(r"ratchet hanger|easy rolls", nl) and "hook" not in nl:
            typen["haenger"].append(e)
    for k in typen: typen[k].sort(key=lambda x: x["p"])
    return typen

def main():
    zeilen = list(csv.DictReader(io.StringIO(laden(sys.argv[1] if len(sys.argv) > 1 else None)), delimiter=";"))
    if len(zeilen) < 100: sys.exit(f"Feed zu klein ({len(zeilen)} Zeilen), nichts geändert")
    ergebnis = {}
    for key, muster in MUSTER.items():
        kandidaten = []
        for z in zeilen:
            name = z["Name"].strip()
            if " oder " in name or re.search(r"(?i)set\b|starter|kit\b", name): continue   # Auswahl-Zeilen und Sets überspringen
            if not re.search(muster, name.lower()): continue
            g = groesse(name)
            try: preis = float(z["Preis"])
            except ValueError: continue
            if not g or g[0] <= 0 or preis <= 0: continue
            paar = bool(re.search(r"(?i)\b(a und b|a\+b|a&b)\b", name))   # Preis gilt für A und B zusammen
            pro = preis / (2 if paar else 1) / g[0]
            ziel = 4.54 if g[1] == "kg" else 5
            kandidaten.append({"name": name, "preis": preis, "menge": g[0], "einheit": g[1], "pro": round(pro, 2), "paar": paar,
                               "verfuegbar": z["Verfuegbarkeit"].strip() == "verfügbar", "link": link(z["Link"]), "abstand": abs(g[0] - ziel)})
        if not kandidaten: print("nicht gefunden:", key); continue
        # bevorzugt: verfügbar, Gebinde nahe 5 l (bzw. 4,54 kg)
        k = sorted(kandidaten, key=lambda x: (not x["verfuegbar"], x["abstand"], x["pro"]))[0]
        ergebnis[key] = {"pro": k["pro"], "preis": k["preis"], "gebinde": k["name"], "verfuegbar": k["verfuegbar"], "link": k["link"]}
    for key, basis in ABGELEITET.items():
        if basis in ergebnis:
            b = ergebnis[basis]
            ergebnis[key] = {**b, "pro": round(b["pro"] * ATHENA_KONZENTRAT, 2)}
    daten = {"quelle": "grow-shop24", "stand": datetime.date.today().isoformat(), "preise": dict(sorted(ergebnis.items()))}
    ziel = ROOT / "preise-shop.json"
    ziel.write_text(json.dumps(daten, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(ergebnis)} von {len(MUSTER) + len(ABGELEITET)} Preisen aus {len(zeilen)} Feed-Zeilen")
    pr = produkte(zeilen)
    (ROOT / "produkte-shop.json").write_text(json.dumps({"quelle": "grow-shop24", "stand": daten["stand"], "typen": pr}, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print("Produkte:", ", ".join(f"{k} {len(v)}" for k, v in pr.items()))

main()
