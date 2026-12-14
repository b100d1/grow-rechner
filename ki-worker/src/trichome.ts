// ============================================================
// Trichom-Check: schätzt aus einem Lupen-/Makrofoto den Anteil klarer,
// milchiger und bernsteinfarbener Trichome und die Tage bis zur Ernte.
// Gleiche Schutzregeln wie die Foto-Diagnose: nur grow-rechner.com,
// Tageslimit pro Besucher und gesamt, Foto wird nicht gespeichert.
// ============================================================
import Anthropic from "@anthropic-ai/sdk";

type Antwort = (daten: unknown, status: number, herkunft: string) => Response;
interface Env { ANTHROPIC_API_KEY: string; LIMITS: KVNamespace; SALT: string; }

const MODELL = "claude-opus-5-5";
const PRO_BESUCHER_TAG = 3;
const GESAMT_TAG = 300;
const MAX_BILD_BASE64 = 2_000_000;

const SCHEMA = {
  type: "object",
  properties: {
    trichome_erkannt: { type: "boolean", description: "true if trichome heads are visible sharply enough to judge their colour" },
    klar: { type: "integer", description: "estimated percent of clear/glassy trichome heads, 0-100" },
    milchig: { type: "integer", description: "estimated percent of milky/cloudy trichome heads, 0-100" },
    bernstein: { type: "integer", description: "estimated percent of amber/brown trichome heads, 0-100" },
    tage_min: { type: "integer", description: "estimated minimum days until harvest window for the chosen goal, 0 if ready" },
    tage_max: { type: "integer", description: "estimated maximum days until harvest window for the chosen goal" },
    beschreibung: { type: "string", description: "1-2 short sentences on what is visible, in the requested language" },
    foto_tipp: { type: "string", description: "If the photo is unsharp, too far away or shows only sugar leaves: one short tip, else empty string" },
  },
  required: ["trichome_erkannt", "klar", "milchig", "bernstein", "tage_min", "tage_max", "beschreibung", "foto_tipp"],
  additionalProperties: false,
};

export async function trichome(req: Request, env: Env, cors: string, antwort: Antwort, kuerzel: (t: string) => Promise<string>): Promise<Response> {
  let daten: { bild?: unknown; ziel?: unknown; sprache?: unknown };
  try { daten = await req.json(); } catch { return antwort({ fehler: "ungueltig" }, 400, cors); }
  const bild = typeof daten.bild === "string" ? daten.bild : "";
  const en = daten.sprache === "en";
  const ziel = ["frueh", "mitte", "spaet"].includes(String(daten.ziel)) ? String(daten.ziel) : "mitte";
  if (!/^[A-Za-z0-9+/=]+$/.test(bild) || bild.length < 1000 || bild.length > MAX_BILD_BASE64) return antwort({ fehler: "bild" }, 400, cors);

  // Tageslimits (eigener Zähler, unabhängig von der Diagnose)
  const tag = new Date().toISOString().slice(0, 10);
  const ip = req.headers.get("cf-connecting-ip") || "unbekannt";
  const kBesucher = `t:${tag}:${await kuerzel(env.SALT + ip)}`;
  const kGesamt = `tg:${tag}`;
  const [nBesucher, nGesamt] = await Promise.all([env.LIMITS.get(kBesucher), env.LIMITS.get(kGesamt)]);
  if (Number(nBesucher || 0) >= PRO_BESUCHER_TAG) return antwort({ fehler: "limit" }, 429, cors);
  if (Number(nGesamt || 0) >= GESAMT_TAG) return antwort({ fehler: "gesamtlimit" }, 429, cors);
  await Promise.all([
    env.LIMITS.put(kBesucher, String(Number(nBesucher || 0) + 1), { expirationTtl: 172800 }),
    env.LIMITS.put(kGesamt, String(Number(nGesamt || 0) + 1), { expirationTtl: 172800 }),
  ]);

  const zielText = {
    frueh: "early harvest: most heads milky, almost no amber (about 0-5 % amber)",
    mitte: "classic harvest: almost all heads milky, about 10-20 % amber",
    spaet: "late harvest: about 25-40 % amber",
  }[ziel];

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  try {
    const res = await client.beta.messages.create({
      model: MODELL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
      system:
        "You look at magnified photos (loupe, clip-on macro lens, microscope) of flowering plants grown at home and estimate the colour of the glandular trichome heads. " +
        "Judge only the heads on the flower (calyxes), not on sugar leaves, which ripen earlier. Percentages must add up to 100. " +
        "Estimate days until the grower's harvest goal: trichomes usually shift from clear to milky over 1-3 weeks and amber appears over the following 1-2 weeks. Give a realistic range. " +
        "If heads are not sharp or colours cannot be judged, set trichome_erkannt to false and give a photo tip. Be honest about uncertainty.",
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: bild } },
          { type: "text", text: `Harvest goal: ${zielText}.\nWrite "beschreibung" and "foto_tipp" in ${en ? "English" : "German (informal 'du', simple words)"}.` },
        ],
      }],
    });
    if (res.stop_reason === "refusal") return antwort({ fehler: "abgelehnt" }, 200, cors);
    const text = res.content.find(b => b.type === "text");
    if (!text || text.type !== "text") return antwort({ fehler: "leer" }, 502, cors);
    let ergebnis: Record<string, unknown>;
    try { ergebnis = JSON.parse(text.text); } catch { return antwort({ fehler: "format" }, 502, cors); }
    return antwort({ ergebnis, uebrig: PRO_BESUCHER_TAG - Number(nBesucher || 0) - 1 }, 200, cors);
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return antwort({ fehler: "ausgelastet" }, 503, cors);
    if (e instanceof Anthropic.APIError) return antwort({ fehler: "ki", status: e.status }, 502, cors);
    return antwort({ fehler: "netz" }, 502, cors);
  }
}
