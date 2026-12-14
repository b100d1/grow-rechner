// ============================================================
// „Frag dein Zelt“: Die KI bekommt die Fernblick-Werte der letzten 24 Stunden
// (zusammengefasst vom Browser), optional das letzte Foto aus dem Zelt und eine
// Frage, und antwortet kurz und konkret. Gleiche Schutzregeln wie die anderen
// KI-Funktionen: nur grow-rechner.com, Tageslimits, nichts wird gespeichert.
// ============================================================
import Anthropic from "@anthropic-ai/sdk";

type Antwort = (daten: unknown, status: number, herkunft: string) => Response;
interface Env { ANTHROPIC_API_KEY: string; LIMITS: KVNamespace; SALT: string; }

const MODELL = "claude-opus-5-5";
const PRO_BESUCHER_TAG = 5;
const GESAMT_TAG = 300;
const MAX_BILD_BASE64 = 400_000;

const SCHEMA = {
  type: "object",
  properties: {
    antwort: { type: "string", description: "Short answer in the requested language, max ~120 words, plain text, may use 2-4 short lines starting with an emoji" },
    ampel: { type: "string", enum: ["gruen", "gelb", "rot"], description: "Overall state of the tent" },
  },
  required: ["antwort", "ampel"],
  additionalProperties: false,
};

export async function zelt(req: Request, env: Env, cors: string, antwort: Antwort, kuerzel: (t: string) => Promise<string>): Promise<Response> {
  let d: { daten?: unknown; frage?: unknown; bild?: unknown; sprache?: unknown };
  try { d = await req.json(); } catch { return antwort({ fehler: "ungueltig" }, 400, cors); }
  const en = d.sprache === "en";
  const frage = typeof d.frage === "string" ? d.frage.replace(/[\u0000-\u001f]/g, " ").slice(0, 300).trim() : "";
  const datenText = JSON.stringify(d.daten || {}).slice(0, 3000);
  const bild = typeof d.bild === "string" && /^[A-Za-z0-9+/=]+$/.test(d.bild) && d.bild.length > 500 && d.bild.length <= MAX_BILD_BASE64 ? d.bild : "";

  const tag = new Date().toISOString().slice(0, 10);
  const ip = req.headers.get("cf-connecting-ip") || "unbekannt";
  const kB = `z:${tag}:${await kuerzel(env.SALT + ip)}`, kG = `zg:${tag}`;
  const [nB, nG] = await Promise.all([env.LIMITS.get(kB), env.LIMITS.get(kG)]);
  if (Number(nB || 0) >= PRO_BESUCHER_TAG) return antwort({ fehler: "limit" }, 429, cors);
  if (Number(nG || 0) >= GESAMT_TAG) return antwort({ fehler: "gesamtlimit" }, 429, cors);
  await Promise.all([
    env.LIMITS.put(kB, String(Number(nB || 0) + 1), { expirationTtl: 172800 }),
    env.LIMITS.put(kG, String(Number(nG || 0) + 1), { expirationTtl: 172800 }),
  ]);

  const inhalt: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (bild) inhalt.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: bild } });
  inhalt.push({ type: "text", text:
    `Sensor summary of the grow tent for the last 24 hours (JSON, temperatures in °C, humidity in %, VPD in kPa, light hours):\n${datenText}\n\n` +
    (bild ? "The image is the latest photo from a phone camera inside the tent (may be taken under grow light colours).\n\n" : "") +
    `Grower's question: ${frage || (en ? "How is my tent doing?" : "Wie geht es meinem Zelt?")}\n\n` +
    `Answer in ${en ? "English" : "German (informal 'du', simple words, no dashes as punctuation)"}.` });

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  try {
    const res = await client.beta.messages.create({
      model: MODELL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system:
        "You are the assistant of grow-rechner.com and look after a home grower's legal indoor grow tent. " +
        "You get a summary of sensor data (light on/off, temperature, humidity, VPD, alerts) and maybe a photo. " +
        "Give a short, friendly status: what's good, what needs attention, and one or two concrete actions. " +
        "Typical targets: temperature 20-28 °C with lights on, not below 18 °C at night; humidity 55-70 % in veg, 40-55 % in flower; VPD 0.8-1.2 veg, 1.2-1.6 flower. " +
        "Only judge what the data or photo really shows, say so when data is missing. No medical or legal advice, nothing about consumption.",
      messages: [{ role: "user", content: inhalt }],
    });
    if (res.stop_reason === "refusal") return antwort({ fehler: "abgelehnt" }, 200, cors);
    const text = res.content.find(b => b.type === "text");
    if (!text || text.type !== "text") return antwort({ fehler: "leer" }, 502, cors);
    let e: unknown; try { e = JSON.parse(text.text); } catch { return antwort({ fehler: "format" }, 502, cors); }
    return antwort({ ergebnis: e, uebrig: PRO_BESUCHER_TAG - Number(nB || 0) - 1 }, 200, cors);
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return antwort({ fehler: "ausgelastet" }, 503, cors);
    if (err instanceof Anthropic.APIError) return antwort({ fehler: "ki", status: err.status }, 502, cors);
    return antwort({ fehler: "netz" }, 502, cors);
  }
}
