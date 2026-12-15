// ============================================================
// GROW-RECHNER – KI-Foto-Analyse (Cloudflare Worker)
// ============================================================
// Nimmt ein Pflanzenfoto von grow-rechner.com entgegen, fragt Claude,
// welche der bekannten Symptome zu sehen sind, und gibt nur deren IDs zurück.
// Die Diagnose (Ursachen + Lösungen) rechnet weiterhin die Webseite selbst.
//
// Schutz: API-Schlüssel nur hier als Secret, nur Anfragen von grow-rechner.com,
// 3 Analysen pro Besucher und Tag, Gesamtlimit pro Tag, Bildgröße begrenzt.
// Fotos werden nicht gespeichert.
// ============================================================

import Anthropic from "@anthropic-ai/sdk";
import { frage } from "./frage";
import { strompreis } from "./strompreis";
import { trichome } from "./trichome";
import { zelt } from "./zelt";
import { wasser } from "./wasser";
import { gelbtafel } from "./gelbtafel";

export interface Env {
  ANTHROPIC_API_KEY: string;   // Secret, im Cloudflare-Dashboard eingetragen
  LIMITS: KVNamespace;         // Zähler für das Tageslimit
  SALT: string;                // Secret, macht gespeicherte IP-Kürzel unumkehrbar
}

const MODELL = "claude-opus-5-5";
const PRO_BESUCHER_TAG = 3;
const GESAMT_TAG = 300;                       // Notbremse für das Guthaben
const MAX_BILD_BASE64 = 2_000_000;            // ca. 1,5 MB Bild
const ERLAUBTE_HERKUNFT = ["https://grow-rechner.com", "https://www.grow-rechner.com", "http://localhost:8765"];

// Dieselben Symptome wie auf diagnose.html / en/diagnosis.html
const SYMPTOME: Record<string, string> = {
  s_gelb_unten: "Lower, older leaves turn yellow (from the bottom up)",
  s_gelb_neu: "New leaves at the top are yellow or very pale",
  s_gelb_adern: "Yellowing between the leaf veins while the veins stay green (interveinal chlorosis)",
  s_dunkelgruen: "Leaves very dark green and glossy",
  s_gebleicht: "Top leaves right under the lamp bleached white/pale (light bleaching)",
  s_spitzen: "Brown, burnt leaf tips",
  s_raender: "Yellow-brown burnt leaf edges",
  s_flecken: "Brown or rusty spots on leaves",
  s_krallen: "Leaf tips claw downward",
  s_taco: "Leaves curl upward along the length (taco shape)",
  s_haengen: "Leaves droop limply",
  s_langsam: "Plant barely grows / very small for its age",
  s_gestreckt: "Long, thin stems with large gaps between nodes (stretching)",
  s_lila: "Red or purple stems or leaf stalks",
  s_punkte: "Many fine light speckles on leaves, possibly fine webbing (spider mites)",
  s_fliegen: "Small black flies above the soil (fungus gnats)",
  s_mehltau: "White, powdery coating on leaves (powdery mildew)",
  s_grau: "Grey, brown or mushy spots inside buds (bud rot)",
  s_nass: "Soil looks constantly wet",
  s_trocken: "Soil looks bone dry, pulling away from the pot",
};

const SCHEMA = {
  type: "object",
  properties: {
    pflanze_erkannt: { type: "boolean", description: "true if the photo shows a plant clearly enough to assess" },
    symptome: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string", enum: Object.keys(SYMPTOME) },
          sicherheit: { type: "string", enum: ["hoch", "mittel"] },
        },
        required: ["id", "sicherheit"],
        additionalProperties: false,
      },
    },
    beschreibung: { type: "string", description: "1-2 short sentences describing what is visible, in the requested language" },
    foto_tipp: { type: "string", description: "If the photo is unclear: one short tip for a better photo, else empty string" },
  },
  required: ["pflanze_erkannt", "symptome", "beschreibung", "foto_tipp"],
  additionalProperties: false,
};

function antwort(daten: unknown, status: number, herkunft: string): Response {
  return new Response(JSON.stringify(daten), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": herkunft,
      "vary": "Origin",
    },
  });
}

async function kuerzel(text: string): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(h)].slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const herkunft = req.headers.get("origin") || "";
    const erlaubt = ERLAUBTE_HERKUNFT.includes(herkunft);
    const cors = erlaubt ? herkunft : ERLAUBTE_HERKUNFT[0];

    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: erlaubt ? 204 : 403,
        headers: {
          "access-control-allow-origin": cors,
          "access-control-allow-methods": "GET, POST",
          "access-control-allow-headers": "content-type",
          "access-control-max-age": "86400",
        },
      });
    }
    const pfad = new URL(req.url).pathname;
    if (pfad === "/strompreis" && req.method === "GET") return strompreis(req, cors, antwort, ctx, env);
    if (req.method !== "POST" || !erlaubt) return antwort({ fehler: "nicht_erlaubt" }, 403, cors);
    if (new URL(req.url).pathname === "/frage") return frage(req, env, cors, antwort, kuerzel);
    if (pfad === "/trichome") return trichome(req, env, cors, antwort, kuerzel);
    if (pfad === "/zelt") return zelt(req, env, cors, antwort, kuerzel);
    if (pfad === "/wasser") return wasser(req, env, cors, antwort, kuerzel);
    if (pfad === "/gelbtafel") return gelbtafel(req, env, cors, antwort, kuerzel);

    let daten: { bild?: unknown; phase?: unknown; sprache?: unknown };
    try { daten = await req.json(); } catch { return antwort({ fehler: "ungueltig" }, 400, cors); }
    const bild = typeof daten.bild === "string" ? daten.bild : "";
    const en = daten.sprache === "en";
    const phase = ["keimling", "wachstum", "bluete_frueh", "bluete_spaet"].includes(String(daten.phase)) ? String(daten.phase) : "wachstum";
    if (!/^[A-Za-z0-9+/=]+$/.test(bild) || bild.length < 1000 || bild.length > MAX_BILD_BASE64) {
      return antwort({ fehler: "bild" }, 400, cors);
    }

    // ---- Tageslimits ----
    const tag = new Date().toISOString().slice(0, 10);
    const ip = req.headers.get("cf-connecting-ip") || "unbekannt";
    const kBesucher = `b:${tag}:${await kuerzel(env.SALT + ip)}`;
    const kGesamt = `g:${tag}`;
    const [nBesucher, nGesamt] = await Promise.all([env.LIMITS.get(kBesucher), env.LIMITS.get(kGesamt)]);
    if (Number(nBesucher || 0) >= PRO_BESUCHER_TAG) return antwort({ fehler: "limit" }, 429, cors);
    if (Number(nGesamt || 0) >= GESAMT_TAG) return antwort({ fehler: "gesamtlimit" }, 429, cors);
    await Promise.all([
      env.LIMITS.put(kBesucher, String(Number(nBesucher || 0) + 1), { expirationTtl: 172800 }),
      env.LIMITS.put(kGesamt, String(Number(nGesamt || 0) + 1), { expirationTtl: 172800 }),
    ]);

    // ---- Claude fragen ----
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    const liste = Object.entries(SYMPTOME).map(([id, t]) => `- ${id}: ${t}`).join("\n");
    const phaseText = { keimling: "seedling", wachstum: "vegetative", bluete_frueh: "early flowering", bluete_spaet: "late flowering" }[phase];
    try {
      const res = await client.beta.messages.create({
        model: MODELL,
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
        system:
          "You assess photos of plants grown at home for visible health problems. " +
          "Only report symptoms from the given list that are actually visible in the photo. " +
          "Use 'hoch' when clearly visible, 'mittel' when likely but not certain; leave out anything you cannot see. " +
          "Do not guess causes - only visible symptoms. If the image does not show a plant, set pflanze_erkannt to false.",
        messages: [{
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: "image/jpeg", data: bild } },
            {
              type: "text",
              text: `Growth stage stated by the grower: ${phaseText}.\n\nSymptom list:\n${liste}\n\n` +
                    `Write "beschreibung" and "foto_tipp" in ${en ? "English" : "German (informal 'du')"}.`,
            },
          ],
        }],
      });

      if (res.stop_reason === "refusal") return antwort({ fehler: "abgelehnt" }, 200, cors);
      const text = res.content.find(b => b.type === "text");
      if (!text || text.type !== "text") return antwort({ fehler: "leer" }, 502, cors);
      let ergebnis: unknown;
      try { ergebnis = JSON.parse(text.text); } catch { return antwort({ fehler: "format" }, 502, cors); }
      const rest = PRO_BESUCHER_TAG - Number(nBesucher || 0) - 1;
      return antwort({ ergebnis, uebrig: rest }, 200, cors);
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return antwort({ fehler: "ausgelastet" }, 503, cors);
      if (e instanceof Anthropic.APIError) return antwort({ fehler: "ki", status: e.status }, 502, cors);
      return antwort({ fehler: "netz" }, 502, cors);
    }
  },
};
