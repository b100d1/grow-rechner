// ============================================================
// Gelbtafel-Zähler: zählt auf dem Foto einer Gelbtafel (Leimfalle) die gefangenen
// Insekten nach Gruppen (Trauermücken, Thripse, Weiße Fliegen, Blattläuse, Sonstige).
// Gleiche Schutzregeln wie der Trichom-Check: nur grow-rechner.com, Tageslimits,
// Foto wird nicht gespeichert.
// ============================================================
import Anthropic from "@anthropic-ai/sdk";

type Antwort = (daten: unknown, status: number, herkunft: string) => Response;
interface Env { ANTHROPIC_API_KEY: string; LIMITS: KVNamespace; SALT: string; }

const MODELL = "claude-opus-5-5";
const PRO_BESUCHER_TAG = 3;
const GESAMT_TAG = 200;
const MAX_BILD_BASE64 = 2_000_000;

const SCHEMA = {
  type: "object",
  properties: {
    tafel_erkannt: { type: "boolean", description: "true if a yellow (or blue) sticky trap is visible clearly enough to count insects" },
    trauermuecken: { type: "integer", description: "count of fungus gnats (small dark flies with long legs and antennae)" },
    thripse: { type: "integer", description: "count of thrips (tiny slender elongated insects, often pale or dark, about 1 mm)" },
    weisse_fliegen: { type: "integer", description: "count of whiteflies (tiny white moth-like insects)" },
    blattlaeuse: { type: "integer", description: "count of winged aphids" },
    sonstige: { type: "integer", description: "other insects or unclear specks that look like insects" },
    sicherheit: { type: "string", enum: ["hoch", "mittel", "niedrig"], description: "how reliable the counts are" },
    beschreibung: { type: "string", description: "1-2 short sentences on what is on the trap, in the requested language" },
    foto_tipp: { type: "string", description: "If the photo is blurry, too far away or shows only part of the trap: one short tip, else empty string" },
  },
  required: ["tafel_erkannt", "trauermuecken", "thripse", "weisse_fliegen", "blattlaeuse", "sonstige", "sicherheit", "beschreibung", "foto_tipp"],
  additionalProperties: false,
};

export async function gelbtafel(req: Request, env: Env, cors: string, antwort: Antwort, kuerzel: (t: string) => Promise<string>): Promise<Response> {
  let daten: { bild?: unknown; sprache?: unknown };
  try { daten = await req.json(); } catch { return antwort({ fehler: "ungueltig" }, 400, cors); }
  const bild = typeof daten.bild === "string" ? daten.bild : "";
  const en = daten.sprache === "en";
  if (!/^[A-Za-z0-9+/=]+$/.test(bild) || bild.length < 1000 || bild.length > MAX_BILD_BASE64) return antwort({ fehler: "bild" }, 400, cors);

  const tag = new Date().toISOString().slice(0, 10);
  const ip = req.headers.get("cf-connecting-ip") || "unbekannt";
  const kB = `gt:${tag}:${await kuerzel(env.SALT + ip)}`, kG = `gtg:${tag}`;
  const [nB, nG] = await Promise.all([env.LIMITS.get(kB), env.LIMITS.get(kG)]);
  if (Number(nB || 0) >= PRO_BESUCHER_TAG) return antwort({ fehler: "limit" }, 429, cors);
  if (Number(nG || 0) >= GESAMT_TAG) return antwort({ fehler: "gesamtlimit" }, 429, cors);
  await Promise.all([
    env.LIMITS.put(kB, String(Number(nB || 0) + 1), { expirationTtl: 172800 }),
    env.LIMITS.put(kG, String(Number(nG || 0) + 1), { expirationTtl: 172800 }),
  ]);

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  try {
    const res = await client.beta.messages.create({
      model: MODELL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
      system:
        "You count insects caught on sticky traps (yellow or blue glue boards) from home growers' indoor gardens. " +
        "Count each insect once, sorted into the groups given. Dust, hair, debris and glue bubbles are not insects. " +
        "If there are very many, estimate by counting one part of the trap and scaling up, and set sicherheit to niedrig or mittel. " +
        "If the trap is not visible or the photo is too blurry to count, set tafel_erkannt to false, use 0 for counts and give a photo tip. Be honest about uncertainty.",
      messages: [{ role: "user", content: [
        { type: "image", source: { type: "base64", media_type: "image/jpeg", data: bild } },
        { type: "text", text: `Count the insects on this sticky trap. Write "beschreibung" and "foto_tipp" in ${en ? "English" : "German (informal 'du', simple words, no dashes as punctuation)"}.` },
      ] }],
    });
    if (res.stop_reason === "refusal") return antwort({ fehler: "abgelehnt" }, 200, cors);
    const text = res.content.find(b => b.type === "text");
    if (!text || text.type !== "text") return antwort({ fehler: "leer" }, 502, cors);
    let ergebnis: Record<string, unknown>;
    try { ergebnis = JSON.parse(text.text); } catch { return antwort({ fehler: "format" }, 502, cors); }
    return antwort({ ergebnis, uebrig: PRO_BESUCHER_TAG - Number(nB || 0) - 1 }, 200, cors);
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return antwort({ fehler: "ausgelastet" }, 503, cors);
    if (e instanceof Anthropic.APIError) return antwort({ fehler: "ki", status: e.status }, 502, cors);
    return antwort({ fehler: "netz" }, 502, cors);
  }
}
