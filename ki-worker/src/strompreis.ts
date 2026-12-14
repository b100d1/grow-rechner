// ============================================================
// Börsenstrompreise (Day-Ahead) für den Strompreis-Lichtplan
// Quelle: Energy-Charts (Fraunhofer ISE), api.energy-charts.info, frei nutzbar (CC BY 4.0)
// Liefert Stundenmittel in ct/kWh (netto, ohne Steuern und Netzentgelte) für heute und morgen,
// mit ?tage=28 zusätzlich die letzten Wochen (für eine feste Empfehlung).
// Antworten werden 30 Minuten zwischengespeichert, damit die Quelle geschont wird.
// ============================================================

const ZONEN = ["DE-LU", "AT", "NL", "BE", "FR", "CH", "DK1", "DK2", "PL", "CZ", "SE3", "SE4", "NO1", "IT-North", "ES"];

type Antwort = (daten: unknown, status: number, herkunft: string) => Response;

export async function strompreis(req: Request, cors: string, antwort: Antwort, ctx?: ExecutionContext, env?: { LIMITS: KVNamespace }): Promise<Response> {
  const url = new URL(req.url);
  const zone = ZONEN.includes(url.searchParams.get("zone") || "") ? url.searchParams.get("zone")! : "DE-LU";

  // Zeitraum: heute 0 Uhr (UTC-1 Tag Puffer) bis übermorgen
  const jetzt = Date.now();
  const tage = Math.min(35, Math.max(1, parseInt(url.searchParams.get("tage") || "1") || 1));   // Rückblick für den Durchschnitt
  const start = new Date(jetzt - (tage * 24 + 2) * 3600e3).toISOString().slice(0, 10);
  const ende = new Date(jetzt + 48 * 3600e3).toISOString().slice(0, 10);

  const cache = (caches as unknown as { default: Cache }).default;
  const schluessel = new Request(`https://cache.grow-rechner.com/strompreis/${zone}/${start}/${tage}`);
  const alt = await cache.match(schluessel);
  if (alt) return mitCors(alt, cors);

  // 1. Energy-Charts, 2. Ersatz für DE/AT: aWATTar. Fehler werden in KV gemerkt (strompreis:fehler).
  let stunden: { t: number; ct: number }[] = [];
  let quelle = "Energy-Charts (Fraunhofer ISE), CC BY 4.0";
  const fehler: string[] = [];
  try {
    const r = await fetch(`https://api.energy-charts.info/price?bzn=${encodeURIComponent(zone)}&start=${start}&end=${ende}`, {
      headers: { "accept": "application/json", "user-agent": "Mozilla/5.0 (compatible; grow-rechner.com)" },
    });
    if (r.ok) {
      const daten = await r.json() as { unix_seconds?: number[]; price?: (number | null)[] };
      stunden = stundenMittel(daten.unix_seconds || [], daten.price || []);
      if (!stunden.length) fehler.push("ec:leer");
    } else fehler.push(`ec:${r.status}:${(await r.text()).slice(0, 120)}`);
  } catch (e) { fehler.push("ec:netz:" + String(e).slice(0, 120)); }

  if (!stunden.length && (zone === "DE-LU" || zone === "AT")) {
    try {
      const host = zone === "AT" ? "api.awattar.at" : "api.awattar.de";
      const r = await fetch(`https://${host}/v1/marketdata?start=${Date.parse(start + "T00:00:00Z")}&end=${Date.parse(ende + "T00:00:00Z")}`, { headers: { "accept": "application/json" } });
      if (r.ok) {
        const d = await r.json() as { data?: { start_timestamp: number; marketprice: number }[] };
        const liste = d.data || [];
        stunden = stundenMittel(liste.map(x => Math.floor(x.start_timestamp / 1000)), liste.map(x => x.marketprice));
        quelle = "aWATTar";
        if (!stunden.length) fehler.push("aw:leer");
      } else fehler.push(`aw:${r.status}`);
    } catch (e) { fehler.push("aw:netz:" + String(e).slice(0, 120)); }
  }
  if (fehler.length && env) await env.LIMITS.put("strompreis:fehler", new Date().toISOString() + " " + zone + " " + fehler.join(" | "), { expirationTtl: 604800 }).catch(() => {});
  if (!stunden.length) return antwort({ fehler: "quelle", info: fehler.join(" | ").slice(0, 200) }, 502, cors);

  const res = antwort({ zone, quelle, einheit: "ct/kWh netto", stunden }, 200, cors);
  const speicher = new Response(res.clone().body, res);
  speicher.headers.set("cache-control", "public, max-age=1800");
  const p = cache.put(schluessel, speicher);
  if (ctx) ctx.waitUntil(p); else await p;
  return res;
}

// 15-Minuten- oder Stundenwerte (€/MWh) → Stundenmittel in ct/kWh
export function stundenMittel(zeiten: number[], preise: (number | null)[]): { t: number; ct: number }[] {
  const summe = new Map<number, { s: number; n: number }>();
  zeiten.forEach((z, i) => {
    const p = preise[i];
    if (typeof p !== "number" || !isFinite(p)) return;
    const h = Math.floor(z / 3600) * 3600;
    const e = summe.get(h) || { s: 0, n: 0 };
    e.s += p; e.n++;
    summe.set(h, e);
  });
  return [...summe.entries()].sort((a, b) => a[0] - b[0]).map(([t, e]) => ({ t, ct: Math.round(e.s / e.n) / 10 }));
}

function mitCors(r: Response, cors: string): Response {
  const neu = new Response(r.body, r);
  neu.headers.set("access-control-allow-origin", cors);
  neu.headers.set("vary", "Origin");
  return neu;
}
