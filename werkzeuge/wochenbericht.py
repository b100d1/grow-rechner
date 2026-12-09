# Wochenbericht aus Cloudflare Web Analytics (RUM) für grow-rechner.com
# Aufruf: python3 werkzeuge/wochenbericht.py   (Zugang über die Netzwerk-Secrets der Umgebung, kein Schlüssel im Code)
# Gibt Besuche, Seitenaufrufe, Top-Seiten, Herkunft und Länder der letzten 7 Tage aus, mit Vergleich zur Vorwoche.
import json, urllib.request, datetime

API = "https://api.cloudflare.com/client/v4"


def holen(url, daten=None):
    req = urllib.request.Request(url, data=json.dumps(daten).encode() if daten else None,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.load(r)


def abfrage(konto, von, bis):
    q = """query($a:String!,$von:Date!,$bis:Date!){viewer{accounts(filter:{accountTag:$a}){
      gesamt: rumPageloadEventsAdaptiveGroups(limit:1, filter:{date_geq:$von, date_leq:$bis}){count sum{visits}}
      pfade: rumPageloadEventsAdaptiveGroups(limit:15, filter:{date_geq:$von, date_leq:$bis}, orderBy:[count_DESC]){count dimensions{requestPath}}
      herkunft: rumPageloadEventsAdaptiveGroups(limit:12, filter:{date_geq:$von, date_leq:$bis}, orderBy:[sum_visits_DESC]){count sum{visits} dimensions{refererHost}}
      laender: rumPageloadEventsAdaptiveGroups(limit:6, filter:{date_geq:$von, date_leq:$bis}, orderBy:[sum_visits_DESC]){sum{visits} dimensions{countryName}}
      geraete: rumPageloadEventsAdaptiveGroups(limit:4, filter:{date_geq:$von, date_leq:$bis}, orderBy:[sum_visits_DESC]){sum{visits} dimensions{deviceType}}
    }}}"""
    d = holen(API + "/graphql", {"query": q, "variables": {"a": konto, "von": von, "bis": bis}})
    if d.get("errors"):
        raise SystemExit("Cloudflare-Fehler: " + json.dumps(d["errors"])[:500])
    return d["data"]["viewer"]["accounts"][0]


def main():
    konto = holen(API + "/accounts")["result"][0]["id"]
    heute = datetime.date.today()
    bis, von = heute - datetime.timedelta(days=1), heute - datetime.timedelta(days=7)
    vbis, vvon = von - datetime.timedelta(days=1), von - datetime.timedelta(days=7)
    jetzt, vorher = abfrage(konto, str(von), str(bis)), abfrage(konto, str(vvon), str(vbis))

    def summe(x):
        g = x["gesamt"]
        return (g[0]["sum"]["visits"], g[0]["count"]) if g else (0, 0)

    (b, a), (vb, va) = summe(jetzt), summe(vorher)
    pct = lambda n, alt: f"{(n - alt) / alt * 100:+.0f} %" if alt else "neu"
    print(f"Zeitraum {von.strftime('%d.%m.')}–{bis.strftime('%d.%m.%Y')} (Vorwoche {vvon.strftime('%d.%m.')}–{vbis.strftime('%d.%m.')})")
    print(f"Besuche: {b} ({pct(b, vb)}, Vorwoche {vb})")
    print(f"Seitenaufrufe: {a} ({pct(a, va)}, Vorwoche {va})")
    print("\nTop-Seiten (Aufrufe):")
    for x in jetzt["pfade"]:
        print(f"  {x['count']:>5}  {x['dimensions']['requestPath']}")
    print("\nHerkunft (Besuche):")
    for x in jetzt["herkunft"]:
        print(f"  {x['sum']['visits']:>5}  {x['dimensions']['refererHost'] or '(direkt / unbekannt)'}")
    print("\nLänder (Besuche):")
    for x in jetzt["laender"]:
        print(f"  {x['sum']['visits']:>5}  {x['dimensions']['countryName']}")
    print("\nGeräte (Besuche):")
    for x in jetzt["geraete"]:
        print(f"  {x['sum']['visits']:>5}  {x['dimensions']['deviceType']}")


if __name__ == "__main__":
    main()
