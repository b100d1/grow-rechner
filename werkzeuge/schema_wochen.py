#!/usr/bin/env python3
# Erzeugt für jedes Düngeschema eine Seite pro Woche (nur Wochen mit Dünger):
#   DE: duengeschema-<key>-woche-<n>.html   EN: en/feeding-chart-<key>-week-<n>.html
# Mit Mengen pro Liter und für 5, 10 und 20 Liter, Tipps zur Phase, Vor/Zurück und Link zum Rechner.
# Daten aus duenger-vorlagen.js (über schema_seiten.py). Aufruf: python3 werkzeuge/schema_wochen.py
# Danach: python3 werkzeuge/nachbearbeiten.py (Sitemap trägt dieses Skript selbst ein).
import html, json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from schema_seiten import DATEN, L, zahl, wert
from infoseiten import seite, ROOT

E = html.escape
LITER = (1, 5, 10, 20)
# EN: Liter und US-Gallonen (viele Besucher aus den USA), Faktor = Liter
SPALTEN = {"de": [(n, f"{n} L") for n in LITER], "en": [(1, "1 L"), (10, "10 L"), (3.785, "1 gal"), (18.927, "5 gal")]}


def hat_duenger(v, i):
    return any(p["ml"][i] is not None for p in v["produkte"])


def datei(key, n, en):
    return f"en/feeding-chart-{key}-week-{n}.html" if en else f"duengeschema-{key}-woche-{n}.html"


def menge(x, faktor, lang):
    if x is None: return "–"
    if x == "spray" or (isinstance(x, dict) and "spray" in x):
        return "Blattspray" if lang == "de" else "foliar spray"
    if isinstance(x, list):
        a, b = round(x[0] * faktor, 1), round(x[1] * faktor, 1)
        return f"{zahl(a, lang)}–{zahl(b, lang)}"
    return zahl(round(x * faktor, 1), lang)


def tabelle(v, i, lang, wasser):
    en = lang == "en"
    kopf = "".join(f"<th>{name}</th>" for _, name in SPALTEN[lang])
    zeilen = []
    for p in v["produkte"]:
        x = wert(p["ml"][i], wasser)
        if x is None: continue
        einheit = E(L(p["einheit"], lang))
        opt = f' <small>({"optional"})</small>' if p["optional"] else ""
        zellen = "".join(f"<td>{menge(x, n, lang)}</td>" for n, _ in SPALTEN[lang])
        zeilen.append(f"<tr><td><strong>{E(p['name'])}</strong>{opt}<br><small>{einheit}</small></td>{zellen}</tr>")
    return (f'<div class="tabelle-wrapper"><table class="info-tabelle"><tr><th>{"Product" if en else "Dünger"}</th>{kopf}</tr>'
            + "".join(zeilen) + "</table></div>")


TIPPS = {
    "veg": {"de": ["In der Wachstumsphase braucht die Pflanze vor allem Stickstoff. Fang lieber schwächer an und steigere, wenn die Blätter sattgrün bleiben.",
                   "Gieß erst, wenn der Topf deutlich leichter ist. Ein bisschen Ablauf unten zeigt, dass die ganze Erde nass ist."],
            "en": ["During veg the plant mostly needs nitrogen. Start a bit weaker and increase if leaves stay rich green.",
                   "Water once the pot feels clearly lighter. A little runoff shows the whole medium got wet."]},
    "bluete": {"de": ["In der Blüte steigt der Bedarf an Phosphor und Kalium. Werden die Blattspitzen braun, ist die Dosis zu hoch: dann etwa 25 % weniger geben.",
                      "Luftfeuchte jetzt eher niedriger halten (etwa 45–50 %), damit die Blüten nicht schimmeln."],
               "en": ["In flower the need for phosphorus and potassium rises. If leaf tips turn brown, the dose is too high: give about 25 % less.",
                      "Keep humidity lower now (about 45–50 %) so buds don't mold."]},
    "spuelen": {"de": ["Kurz vor der Ernte setzen viele Schemata den Dünger ab oder reduzieren stark. Gelbe Blätter sind jetzt normal.",
                       "Trichome mit Lupe prüfen: überwiegend milchig mit ersten bernsteinfarbenen heißt Erntezeit."],
                "en": ["Shortly before harvest many charts stop or strongly reduce nutrients. Yellowing leaves are normal now.",
                       "Check trichomes with a loupe: mostly milky with some amber means harvest time."]},
}


def seite_woche(key, v, i, wochen, lang):
    en = lang == "en"
    T = (lambda de, e: e if en else de)
    titel = L(v["titel"], lang); marke = L(v["marke"], lang)
    label = L(v["wochen"][i], lang).replace(" – ", " · ")
    n = wochen.index(i) + 1
    typ = v["wochen"][i].get("typ", "bluete")
    # Seitentitel eindeutig und nicht zu lang: Kommt derselbe Abschnitt (z. B. „Spülen“) mehrmals vor,
    # steht die Seiten-Nummer dabei. Ist der Titel zu lang, fallen Klammer-Zusätze im Schema-Namen weg.
    gleiche = [j for j in wochen if L(v["wochen"][j], lang).replace(" – ", " · ") == label]
    lab = label if len(gleiche) < 2 else T(f"{label} (Schritt {n})", f"{label} (step {n})")
    kurz_titel = re.sub(r"\s*\([^)]*\)", "", titel).strip()
    kandidaten = [T(f"{titel} {lab}: Dünger in ml", f"{titel} {lab}: Feed Chart in ml/L & gal"), f"{titel} {lab}", f"{kurz_titel} {lab}"]
    seite_titel = kandidaten[0] if len(kandidaten[0]) <= 65 else (kandidaten[1] if len(kandidaten[1]) <= 70 else kandidaten[2])
    tab = tabelle(v, i, lang, "hart")
    if v["wasser"]:
        tab = (f'<h3>{T("Leitungswasser (hart)", "Tap water (hard)")}</h3>' + tab +
               f'<h3>{T("Weiches Wasser / Osmose", "Soft / RO water")}</h3>' + tabelle(v, i, lang, "weich"))
    ec = v["ec"]
    if isinstance(ec, dict): ec = ec.get("hart")
    werte = []
    if ec and ec[i]: werte.append(f'EC <strong>{E(ec[i])}</strong> mS/cm')
    if v["ph"]: werte.append(f'pH <strong>{E(v["ph"] if not en else v["ph"].replace(",", "."))}</strong>')
    werte_html = f'<p style="margin-bottom:0">{T("Zielwerte laut Schema", "Targets from the chart")}: {" · ".join(werte)}</p>' if werte else ""
    p_vor = wochen[wochen.index(i) - 1] if wochen.index(i) > 0 else None
    p_nach = wochen[wochen.index(i) + 1] if wochen.index(i) + 1 < len(wochen) else None
    nav = []
    if p_vor is not None: nav.append(f'<a class="zuruecksetzen" href="{datei(key, wochen.index(p_vor) + 1, False).replace("duengeschema-", "duengeschema-") if not en else "feeding-chart-%s-week-%d.html" % (key, wochen.index(p_vor) + 1)}">← {E(L(v["wochen"][p_vor], lang))}</a>')
    if p_nach is not None: nav.append(f'<a class="zuruecksetzen" href="{datei(key, wochen.index(p_nach) + 1, False) if not en else "feeding-chart-%s-week-%d.html" % (key, wochen.index(p_nach) + 1)}">{E(L(v["wochen"][p_nach], lang))} →</a>')
    schema = f"feeding-chart-{key}.html" if en else f"duengeschema-{key}.html"
    rechner = f"{'nutrient-calculator.html' if en else 'duenger-rechner.html'}?vorlage={key}&amp;woche={i}"
    tipps = "".join(f"<li>{E(x)}</li>" for x in TIPPS.get(typ, TIPPS["bluete"])[lang])
    quelle = L(v["quelle"], lang) if v["quelle"] else ""
    hinweise = "".join(f"<li>{E(L(h, lang))}</li>" for h in v["hinweise"][:3])

    # FAQ aus den Daten: Hauptprodukt dieser Woche für 10 Liter
    faq = []
    for p in v["produkte"]:
        x = wert(p["ml"][i], "hart")
        if isinstance(x, (int, float, list)) and not isinstance(x, bool):
            m = (x[0] + x[1]) / 2 if isinstance(x, list) else x
            if not m: continue
            e = L(p["einheit"], lang)
            faq.append((T(f"Wie viel {p['name']} in {label}?", f"How much {p['name']} in {label}?"),
                        T(f"Laut {marke}-Schema {menge(x, 1, lang)} {e} pro Liter, also etwa <strong>{menge(x, 10, lang)} {e} für 10 Liter</strong>.",
                          f"According to the {marke} chart {menge(x, 1, lang)} {e} per liter, so about <strong>{menge(x, 10, lang)} {e} for 10 liters</strong> (about {zahl(round(m * 3.785, 1), lang)} {e} per gallon).")))
            break
    if p_nach is not None:
        teile = [f"{q['name']} {menge(wert(q['ml'][p_nach], 'hart'), 1, lang)} {L(q['einheit'], lang)}/l" for q in v["produkte"] if wert(q["ml"][p_nach], "hart") is not None][:4]
        faq.append((T("Was kommt in der nächsten Woche?", "What comes next week?"),
                    T(f"In „{L(v['wochen'][p_nach], lang)}“: {', '.join(teile)}.", f"In “{L(v['wochen'][p_nach], lang)}”: {', '.join(teile)}.")))
    faq.append((T("Gilt das für jede Pflanze?", "Does this fit every plant?"),
                T("Das sind die Angaben des Herstellers. Viele Grower starten mit 50 bis 75 % davon und steigern nur, wenn die Pflanze gesund aussieht. Im Dünger-Rechner stellst du die Stärke in Prozent ein.",
                  "These are the manufacturer's figures. Many growers start at 50 to 75 % and increase only if the plant looks healthy. In the nutrient calculator you can set the strength in percent.")))

    # Wochen-Leiste oben: alle Wochen des Schemas auf einen Tipp, die aktuelle hervorgehoben.
    # Mit laufendem Grow markiert ein kleines Skript zusätzlich „deine Woche“ (duenger-vorlagen.js: growPlanLesen/growPlanWoche).
    SYM = {"veg": "🌱", "bluete": "🌸", "spuelen": "💧"}
    zaehler, chips = {}, []
    for j in wochen:
        ty = v["wochen"][j].get("typ", "bluete"); zaehler[ty] = zaehler.get(ty, 0) + 1
        nr = wochen.index(j) + 1
        ziel = datei(key, nr, en).replace("en/", "")
        akt = ' aria-current="page"' if j == i else ""
        chips.append(f'<a href="{ziel}" data-index="{j}" title="{E(L(v["wochen"][j], lang))}"{akt}>{SYM.get(ty, "🌸")}{zaehler[ty] if ty != "spuelen" else ""}</a>')
    p = "../" if en else ""
    leiste = f'''<nav class="wo-leiste" aria-label="{T("Wochen", "Weeks")}" data-key="{key}">{"".join(chips)}</nav>
      <p class="wo-legende">🌱 {T("Wachstum", "Veg")} · 🌸 {T("Blüte", "Flower")}{" · 💧 " + T("Spülen", "Flush") if "spuelen" in zaehler else ""}<span class="wo-deine" hidden> · <b>●</b> {T("deine Woche", "your week")}</span></p>
      <style>.wo-leiste{{display:flex;gap:.35rem;overflow-x:auto;padding:.2rem 0 .4rem;margin:0 0 .2rem;scrollbar-width:thin}}
      .wo-leiste a{{flex:none;min-width:2.9rem;padding:.4rem .5rem;border-radius:10px;border:1px solid var(--border);text-align:center;text-decoration:none;color:var(--text);font-weight:700;font-size:.9rem}}
      .wo-leiste a[aria-current="page"]{{background:var(--accent);border-color:var(--accent);color:#0d1a10}}
      .wo-leiste a.wo-meine{{box-shadow:0 0 0 2px var(--accent) inset}}.wo-legende{{margin:0 0 1rem;font-size:.8rem;color:var(--muted)}}.wo-legende b{{color:var(--accent)}}</style>
      <script>(function(){{try{{if(!localStorage.getItem("grow-rechner:guide"))return;}}catch(e){{return;}}
        var s=document.createElement("script");s.src="{p}duenger-vorlagen.js?v=7";s.onload=function(){{
        var n=document.querySelector(".wo-leiste");if(!n||typeof growPlanWoche!=="function")return;
        var w=growPlanWoche(n.dataset.key,growPlanLesen());if(!w||w.vorbei||w.index==null)return;
        var a=n.querySelector('[data-index="'+w.index+'"]');if(!a)return;a.classList.add("wo-meine");a.title+=" ({T("deine Woche", "your week")})";
        document.querySelector(".wo-deine").hidden=false;}};document.head.appendChild(s);}})();</script>'''

    inhalt = f'''
    <section class="card ergebnis">
      {leiste}
      <h2 style="margin-top:0">{T("So viel kommt ins Wasser", "How much goes into the water")}</h2>
      {tab}
      {werte_html}
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin:.9rem 0 0"><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="{rechner}">{T("Für deine Wassermenge im Dünger-Rechner →", "Your water amount in the nutrient calculator →")}</a></p>
    </section>
    <section class="card">
      <h2>{T("Worauf du jetzt achtest", "What to watch now")}</h2>
      <ul>{tipps}</ul>
      {f'<h3>{T("Hinweise des Herstellers", "Manufacturer notes")}</h3><ul>{hinweise}</ul>' if hinweise else ""}
      {f'<p class="ideal" style="text-align:left;font-size:.85rem">{T("Quelle", "Source")}: {E(quelle)}</p>' if quelle else ""}
    </section>
    <section class="card">
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;justify-content:space-between;margin:0">{"".join(nav)}</p>
      <p style="margin:.8rem 0 0"><a href="{schema}">{T(f"Das ganze {titel} Düngeschema als Tabelle →", f"The full {titel} feeding chart →")}</a></p>
    </section>'''
    s = dict(datei=datei(key, n, en), lang=lang, gegenstueck=datei(key, n, not en), bild="en-nutrient-calculator" if en else "duenger-rechner",
             titel=seite_titel,
             beschreibung=T(f"{titel}, {lab}: wie viel ml Dünger pro Liter und für 5, 10 und 20 Liter{', mit EC' if werte else ''}. Mit Tipps für diese Phase und Link zum Dünger-Rechner.",
                            f"{titel} feed chart, {lab}: how many ml of nutrients per liter and per gallon (1 and 5 gal){', with EC' if werte else ''}. With tips for this stage and a link to the nutrient calculator."),
             h1=f"{E(titel)}: {E(label)}",
             intro=T(f"So viel Dünger gibst du laut {E(marke)}-Schema in dieser Woche, pro Liter und fertig umgerechnet für typische Kannen.",
                     f"This is how much {E(marke)} nutrient the feeding schedule gives for this week, per liter and per gallon."),
             inhalt=inhalt, links=None, faq=faq)
    return s


def main():
    seiten = []
    for key, v in DATEN.items():
        if v["ohneDuenger"]: continue
        wochen = [i for i in range(len(v["wochen"])) if hat_duenger(v, i)]
        for i in wochen:
            for lang in ("de", "en"):
                s = seite_woche(key, v, i, wochen, lang)
                (ROOT / s["datei"]).write_text(seite(s).replace("<!-- GROW-RECHNER", "<!-- GROW-RECHNER – Wochen-Seite (werkzeuge/schema_wochen.py) –", 1), encoding="utf-8")
                seiten.append(s["datei"])
    # Sitemap ergänzen
    sm = ROOT / "sitemap.xml"; t = sm.read_text(encoding="utf-8")
    neu = [d for d in seiten if f"/{d}</loc>" not in t]
    if neu:
        t = t.replace("</urlset>", "".join(f"  <url>\n    <loc>https://grow-rechner.com/{d}</loc>\n    <lastmod>2026-12-13</lastmod>\n  </url>\n" for d in neu) + "</urlset>")
        sm.write_text(t, encoding="utf-8")
    (ROOT / "werkzeuge" / "schema_wochen_liste.txt").write_text("\n".join(seiten) + "\n", encoding="utf-8")
    print(len(seiten), "Wochen-Seiten,", len(neu), "neu in der Sitemap")


if __name__ == "__main__":
    main()
