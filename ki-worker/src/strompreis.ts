// ============================================================
// Börsenstrompreise (Day-Ahead) für den Strompreis-Lichtplan
// Quelle: Energy-Charts (Fraunhofer ISE), api.energy-charts.info, frei nutzbar (CC BY 4.0)
// Liefert Stundenmittel in ct/kWh (netto, ohne Steuern und Netzentgelte) für heute und morgen,
// mit ?tage=28 zusätzlich die letzten Wochen (für eine feste Empfehlung).
// Antworten werden 30 Minuten zwischengespeichert, damit die Quelle geschont wird.
// ============================================================

const ZONEN = ["DE-LU", "AT", "NL", "BE", "FR", "CH", "DK1", "DK2", "PL", "CZ", "SE3", "SE4", "NO1", "IT-North", "ES"];

type Antwort = (daten: unknown, status: number, herkunft: string) => Response;

export async function strompreis(req: Request, cors: string, antwort: Antwort, ctx?: ExecutionContext): Promise<Response> {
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

  let daten: { unix_seconds?: number[]; price?: (number | null)[] };
  try {
    const r = await fetch(`https://api.energy-charts.info/price?bzn=${encodeURIComponent(zone)}&start=${start}&end=${ende}`, {
      headers: { "accept": "application/json", "user-agent": "grow-rechner.com Strompreis-Lichtplan" },
    });
    if (!r.ok) return antwort({ fehler: "quelle", status: r.status }, 502, cors);
    daten = await r.json();
  } catch {
    return antwort({ fehler: "quelle" }, 502, cors);
  }

  const stunden = stundenMittel(daten.unix_seconds || [], daten.price || []);
  if (!stunden.length) return antwort({ fehler: "leer" }, 502, cors);

  const res = antwort({ zone, quelle: "Energy-Charts (Fraunhofer ISE), CC BY 4.0", einheit: "ct/kWh netto", stunden }, 200, cors);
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
