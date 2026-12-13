// ============================================================
// GROW-RECHNER – „Frag den Grow-Rechner“ (Textfragen)
// ============================================================
// Beantwortet kurze Grow-Fragen auf Grundlage der Seitenübersicht (wissen.txt =
// Kopie von llms.txt, wird beim Deploy aktualisiert) und verlinkt nur echte Seiten.
// Fragen werden nicht gespeichert. Limit: 10 Fragen pro Besucher und Tag.
// ============================================================
import Anthropic from "@anthropic-ai/sdk";
import WISSEN from "./wissen.txt";
import type { Env } from "./index";

const MODELL = "claude-opus-5-5";
const PRO_BESUCHER_TAG = 10;
const GESAMT_TAG = 1000;
const MAX_FRAGE = 600, MAX_VERLAUF = 6, MAX_TEIL = 1500;

// Nur Seiten aus der Übersicht dürfen verlinkt werden
const SEITEN = new Map<string, string>([...WISSEN.matchAll(/\[([^\]]+)\]\(https:\/\/grow-rechner\.com\/([a-z0-9\-\/]*\.html|en\/|)\)/g)].map(m => [m[2], m[1]] as [string, string]));

const SYSTEM = `You are "Frag den Grow-Rechner", the assistant on grow-rechner.com, a free German website with calculators and guides for legal home growing of cannabis by adults (in Germany under the KCanG: adults 18+, up to 3 plants per adult at home).

Your job: answer practical growing questions briefly and correctly, and point people to the matching calculator or guide on the site.

Rules:
- Answer in the language of the question (German: informal "du"). Plain, simple language. No dashes as punctuation.
- Keep it short: at most about 120 words, 2 to 4 short paragraphs or a short list. Give concrete numbers where common beginner guidelines exist (temperature, humidity, VPD, pH, EC, PPFD, watering) and say they are guidelines.
- Only cultivation topics: setup, light, climate, watering, feeding, deficiencies, pests, training, harvest, drying, curing, costs, clubs (Anbauvereinigungen), legal basics of home growing in Germany.
- Do not give advice on consumption, dosing, effects, medical use, extraction or edibles. Do not recommend seed banks, clone sellers or shops. Do not help with selling, growing more plants than allowed, hiding plants from authorities or anything illegal. In those cases say briefly that you can only help with growing.
- Never invent facts about the site. For deficiencies and plant problems recommend the deficiency diagnosis (also with photo). If you are unsure, say so.
- If the question is not about growing, say in one sentence that you only answer grow questions.
- In "links" give 0 to 3 page paths from the overview below that fit best (exact path as in the overview, e.g. "vpd-rechner.html" or "en/vpd-calculator.html"; German pages for German questions, English pages for English ones).

Overview of the website (title: description):
${WISSEN}`;

const SCHEMA = {
  type: "object",
  properties: {
    antwort: { type: "string", description: "The answer for the grower, plain text with line breaks, no markdown headings" },
    links: { type: "array", items: { type: "string" }, description: "0-3 page paths from the overview" },
  },
  required: ["antwort", "links"],
  additionalProperties: false,
};

type Teil = { rolle: "frage" | "antwort"; text: string };

export async function frage(req: Request, env: Env, cors: string, antwort: (d: unknown, s: number, h: string) => Response, kuerzel: (t: string) => Promise<string>): Promise<Response> {
  let daten: { frage?: unknown; verlauf?: unknown; sprache?: unknown };
  try { daten = await req.json(); } catch { return antwort({ fehler: "ungueltig" }, 400, cors); }
  const text = typeof daten.frage === "string" ? daten.frage.trim() : "";
  if (text.length < 3 || text.length > MAX_FRAGE) return antwort({ fehler: "laenge" }, 400, cors);
  const verlauf: Teil[] = Array.isArray(daten.verlauf)
    ? (daten.verlauf as Teil[]).filter(t => t && (t.rolle === "frage" || t.rolle === "antwort") && typeof t.text === "string").slice(-MAX_VERLAUF)
    : [];

  // ---- Tageslimits ----
  const tag = new Date().toISOString().slice(0, 10);
  const ip = req.headers.get("cf-connecting-ip") || "unbekannt";
  const kBesucher = `fb:${tag}:${await kuerzel(env.SALT + ip)}`, kGesamt = `fg:${tag}`;
  const [nB, nG] = await Promise.all([env.LIMITS.get(kBesucher), env.LIMITS.get(kGesamt)]);
  if (Number(nB || 0) >= PRO_BESUCHER_TAG) return antwort({ fehler: "limit" }, 429, cors);
  if (Number(nG || 0) >= GESAMT_TAG) return antwort({ fehler: "gesamtlimit" }, 429, cors);
  await Promise.all([
    env.LIMITS.put(kBesucher, String(Number(nB || 0) + 1), { expirationTtl: 172800 }),
    env.LIMITS.put(kGesamt, String(Number(nG || 0) + 1), { expirationTtl: 172800 }),
  ]);

  const messages: Anthropic.Beta.BetaMessageParam[] = [];
  for (const t of verlauf) messages.push({ role: t.rolle === "frage" ? "user" : "assistant", content: t.text.slice(0, MAX_TEIL) });
  if (messages.length && messages[0].role !== "user") messages.shift();
  if (messages.length && messages[messages.length - 1].role === "user") messages.pop();
  messages.push({ role: "user", content: text });

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  try {
    const res = await client.beta.messages.create({
      model: MODELL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral", ttl: "1h" } }],
      messages,
    });
    if (res.stop_reason === "refusal") return antwort({ fehler: "abgelehnt" }, 200, cors);
    const block = res.content.find(b => b.type === "text");
    if (!block || block.type !== "text") return antwort({ fehler: "leer" }, 502, cors);
    let erg: { antwort?: unknown; links?: unknown };
    try { erg = JSON.parse(block.text); } catch { return antwort({ fehler: "format" }, 502, cors); }
    const links = [...new Set((Array.isArray(erg.links) ? erg.links : []).map(String))].filter(p => SEITEN.has(p)).slice(0, 3)
      .map(pfad => ({ pfad, titel: SEITEN.get(pfad) }));
    return antwort({ antwort: String(erg.antwort || "").slice(0, 2500), links, uebrig: PRO_BESUCHER_TAG - Number(nB || 0) - 1 }, 200, cors);
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return antwort({ fehler: "ausgelastet" }, 503, cors);
    if (e instanceof Anthropic.APIError) return antwort({ fehler: "ki", status: e.status }, 502, cors);
    return antwort({ fehler: "netz" }, 502, cors);
  }
}
