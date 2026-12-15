// ============================================================
// Wasserwerte nach Postleitzahl: Die KI sucht im Netz die veröffentlichten
// Trinkwasser-Analysen des zuständigen Wasserversorgers (Gesamthärte, Calcium,
// Magnesium) und gibt sie mit Quelle zurück. Ergebnisse werden pro PLZ im KV
// gespeichert (180 Tage), damit dieselbe PLZ nicht erneut gesucht werden muss.
// Gespeichert wird nur die PLZ mit den Wasserwerten, nichts über Besucher.
// ============================================================
import Anthropic from "@anthropic-ai/sdk";

type Antwort = (daten: unknown, status: number, herkunft: string) => Response;
interface Env { ANTHROPIC_API_KEY: string; LIMITS: KVNamespace; SALT: string; }

const MODELL = "claude-opus-5-5";
const PRO_BESUCHER_TAG = 5;     // neue Suchen pro Besucher und Tag (Treffer aus dem Speicher zählen nicht)
const GESAMT_TAG = 150;
const HALTEN = 180 * 86400;     // Ergebnis 180 Tage merken
const HALTEN_LEER = 7 * 86400;  // „nichts gefunden“ nur 7 Tage merken

const MELDEN: Anthropic.Beta.BetaTool = {
  name: "wasserwerte_melden",
  description: "Report the drinking water values you found for this postal code. Call this exactly once at the end.",
  strict: true,
  input_schema: {
    type: "object",
    properties: {
      gefunden: { type: "boolean", description: "true only if you found published values from the water supplier (or an official source) for this area" },
      ort: { type: "string", description: "Town or district the values apply to" },
      versorger: { type: "string", description: "Name of the water supplier, empty if unknown" },
      haerte_dh: { type: ["number", "null"], description: "Total hardness in °dH (German degrees). Convert from mmol/l by multiplying by 5.6 if needed" },
      calcium_mg_l: { type: ["number", "null"], description: "Calcium in mg/l" },
      magnesium_mg_l: { type: ["number", "null"], description: "Magnesium in mg/l" },
      stand: { type: "string", description: "Date or year of the analysis as stated by the source, empty if not stated" },
      quelle_url: { type: "string", description: "URL of the page where the values are published" },
      hinweis: { type: "string", description: "Short note in German if the area has several supply zones or the values are uncertain, else empty" },
    },
    required: ["gefunden", "ort", "versorger", "haerte_dh", "calcium_mg_l", "magnesium_mg_l", "stand", "quelle_url", "hinweis"],
    additionalProperties: false,
  },
};

const zahl = (x: unknown, max: number) => (typeof x === "number" && isFinite(x) && x >= 0 && x <= max ? Math.round(x * 10) / 10 : null);
const text = (x: unknown, n: number) => (typeof x === "string" ? x.replace(/[\u0000-\u001f<>]/g, " ").slice(0, n).trim() : "");

export async function wasser(req: Request, env: Env, cors: string, antwort: Antwort, kuerzel: (t: string) => Promise<string>): Promise<Response> {
  let d: { plz?: unknown };
  try { d = await req.json(); } catch { return antwort({ fehler: "ungueltig" }, 400, cors); }
  const plz = typeof d.plz === "string" ? d.plz.trim() : "";
  if (!/^[0-9]{5}$/.test(plz)) return antwort({ fehler: "plz" }, 400, cors);

  const kSpeicher = `wasser:${plz}`;
  const gemerkt = await env.LIMITS.get(kSpeicher);
  if (gemerkt) return antwort({ ergebnis: JSON.parse(gemerkt), gespeichert: true }, 200, cors);

  const tag = new Date().toISOString().slice(0, 10);
  const ip = req.headers.get("cf-connecting-ip") || "unbekannt";
  const kB = `w:${tag}:${await kuerzel(env.SALT + ip)}`, kG = `wg:${tag}`;
  const [nB, nG] = await Promise.all([env.LIMITS.get(kB), env.LIMITS.get(kG)]);
  if (Number(nB || 0) >= PRO_BESUCHER_TAG) return antwort({ fehler: "limit" }, 429, cors);
  if (Number(nG || 0) >= GESAMT_TAG) return antwort({ fehler: "gesamtlimit" }, 429, cors);
  await Promise.all([
    env.LIMITS.put(kB, String(Number(nB || 0) + 1), { expirationTtl: 172800 }),
    env.LIMITS.put(kG, String(Number(nG || 0) + 1), { expirationTtl: 172800 }),
  ]);

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const tools: Anthropic.Beta.BetaToolUnion[] = [
    { type: "web_search_20260318", name: "web_search", max_uses: 5, user_location: { type: "approximate", country: "DE" } },
    { type: "web_fetch_20260318", name: "web_fetch", max_uses: 4 },
    MELDEN,
  ];
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content:
    `German postal code (PLZ): ${plz}\n\nFind which town this PLZ belongs to and which water supplier delivers drinking water there. ` +
    `Then find the supplier's published drinking water analysis (Trinkwasseranalyse / Wasserhärte) and read the total hardness (°dH), calcium (mg/l) and magnesium (mg/l). ` +
    `Prefer the supplier's own website or the municipality. If a town has several supply zones, take the one that fits this PLZ best and say so in the note. ` +
    `Never guess numbers: report only values you actually read in a source, otherwise use null. Finish by calling wasserwerte_melden.` }];

  try {
    let container: string | undefined;
    for (let runde = 0; runde < 6; runde++) {
      const res = await client.beta.messages.create({
        model: MODELL,
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "medium" },
        system: "You look up public drinking water data for home growers on grow-rechner.com. Be precise and only use published sources.",
        tools, messages,
        ...(container ? { container } : {}),
      });
      if (res.container?.id) container = res.container.id;
      if (res.stop_reason === "refusal") return antwort({ fehler: "abgelehnt" }, 200, cors);
      const melde = res.content.find(b => b.type === "tool_use" && b.name === "wasserwerte_melden");
      if (melde && melde.type === "tool_use") {
        const e = melde.input as Record<string, unknown>;
        const ergebnis = {
          plz,
          gefunden: e.gefunden === true,
          ort: text(e.ort, 80), versorger: text(e.versorger, 120),
          haerte_dh: zahl(e.haerte_dh, 60), calcium_mg_l: zahl(e.calcium_mg_l, 500), magnesium_mg_l: zahl(e.magnesium_mg_l, 200),
          stand: text(e.stand, 40),
          quelle_url: /^https?:\/\//.test(String(e.quelle_url)) ? text(e.quelle_url, 300) : "",
          hinweis: text(e.hinweis, 300),
          geholt: tag,
        };
        if (ergebnis.haerte_dh === null && ergebnis.calcium_mg_l === null) ergebnis.gefunden = false;
        await env.LIMITS.put(kSpeicher, JSON.stringify(ergebnis), { expirationTtl: ergebnis.gefunden ? HALTEN : HALTEN_LEER });
        return antwort({ ergebnis, uebrig: PRO_BESUCHER_TAG - Number(nB || 0) - 1 }, 200, cors);
      }
      if (res.stop_reason === "pause_turn") { messages.push({ role: "assistant", content: res.content }); continue; }
      // Antwort ohne Meldung: einmal ausdrücklich um die Meldung bitten
      messages.push({ role: "assistant", content: res.content });
      messages.push({ role: "user", content: "Please call wasserwerte_melden now with what you found (null where you have no value)." });
    }
    return antwort({ fehler: "leer" }, 502, cors);
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return antwort({ fehler: "ausgelastet" }, 503, cors);
    if (err instanceof Anthropic.APIError) return antwort({ fehler: "ki", status: err.status }, 502, cors);
    return antwort({ fehler: "netz" }, 502, cors);
  }
}
