var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
import { DurableObject } from "cloudflare:workers";
var HERKUNFT = ["https://grow-rechner.com", "https://www.grow-rechner.com", "http://localhost:8765"];
var HALTEN = 3 * 864e5;
var ID_RE = /^[a-z0-9]{16,40}$/;
var zahlOderNull = /* @__PURE__ */ __name((x, min, max) => {
  const n = Number(x);
  return x === null || x === void 0 || x === "" || !isFinite(n) ? null : Math.min(max, Math.max(min, n));
}, "zahlOderNull");
async function hash(text) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(hash, "hash");
var Kanal = class extends DurableObject {
  static {
    __name(this, "Kanal");
  }
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT);
      CREATE TABLE IF NOT EXISTS werte (t INTEGER PRIMARY KEY, temp REAL, rh REAL, licht INTEGER);
      CREATE TABLE IF NOT EXISTS meldungen (t INTEGER PRIMARY KEY, text TEXT);
      CREATE TABLE IF NOT EXISTS foto (n INTEGER PRIMARY KEY, t INTEGER, bild TEXT);`);
  }
  async schreiben(d) {
    const kh = await hash(String(d.key || ""));
    const alt = this.sql.exec("SELECT v FROM meta WHERE k = 'key'").toArray()[0];
    if (alt && alt.v !== kh) return { status: 403, daten: { fehler: "schluessel" } };
    if (!alt) this.sql.exec("INSERT INTO meta (k, v) VALUES ('key', ?)", kh);
    const jetzt = Date.now();
    const letzt = this.sql.exec("SELECT MAX(t) AS t FROM werte").toArray()[0];
    const meldung = typeof d.meldung === "string" ? d.meldung.replace(/[\u0000-\u001f<>]/g, "").slice(0, 200) : "";
    if (meldung) this.sql.exec("INSERT OR REPLACE INTO meldungen (t, text) VALUES (?, ?)", jetzt, meldung);
    if (!letzt || !letzt.t || jetzt - letzt.t >= 5e4) {
      this.sql.exec(
        "INSERT OR REPLACE INTO werte (t, temp, rh, licht) VALUES (?, ?, ?, ?)",
        jetzt,
        zahlOderNull(d.temp, -20, 60),
        zahlOderNull(d.rh, 0, 100),
        d.licht === true ? 1 : d.licht === false ? 0 : null
      );
    } else if (!meldung) return { status: 429, daten: { fehler: "zu_oft" } };
    this.sql.exec("DELETE FROM werte WHERE t < ?", jetzt - HALTEN);
    this.sql.exec("DELETE FROM meldungen WHERE t < ?", jetzt - HALTEN);
    return { status: 200, daten: { ok: true } };
  }
  async fotoSchreiben(d) {
    const kh = await hash(String(d.key || ""));
    const alt = this.sql.exec("SELECT v FROM meta WHERE k = 'key'").toArray()[0];
    if (alt && alt.v !== kh) return { status: 403, daten: { fehler: "schluessel" } };
    if (!alt) this.sql.exec("INSERT INTO meta (k, v) VALUES ('key', ?)", kh);
    const bild = String(d.bild || "");
    if (!/^[A-Za-z0-9+/=]+$/.test(bild) || bild.length < 500 || bild.length > 2e5) return { status: 400, daten: { fehler: "bild" } };
    const letzt = this.sql.exec("SELECT t FROM foto WHERE n = 1").toArray()[0];
    if (letzt && Date.now() - letzt.t < 9 * 6e4) return { status: 429, daten: { fehler: "zu_oft" } };
    this.sql.exec("INSERT OR REPLACE INTO foto (n, t, bild) VALUES (1, ?, ?)", Date.now(), bild);
    return { status: 200, daten: { ok: true } };
  }
  fotoLesen() {
    const f = this.sql.exec("SELECT t, bild FROM foto WHERE n = 1").toArray()[0];
    if (!f || Date.now() - f.t > HALTEN) return null;
    return f;
  }
  lesen() {
    const seit = Date.now() - 864e5;
    const werte = this.sql.exec("SELECT t, temp, rh, licht FROM werte WHERE t >= ? ORDER BY t", seit).toArray();
    const meldungen = this.sql.exec("SELECT t, text FROM meldungen ORDER BY t DESC LIMIT 10").toArray();
    const da = !!this.sql.exec("SELECT v FROM meta WHERE k = 'key'").toArray()[0];
    const f = this.sql.exec("SELECT t FROM foto WHERE n = 1").toArray()[0];
    return { jetzt: Date.now(), da, werte, meldungen, foto: f && Date.now() - f.t <= HALTEN ? f.t : null };
  }
  loeschen(key) {
    return hash(String(key || "")).then((kh) => {
      const alt = this.sql.exec("SELECT v FROM meta WHERE k = 'key'").toArray()[0];
      if (!alt || alt.v !== kh) return false;
      this.sql.exec("DELETE FROM werte; DELETE FROM meldungen; DELETE FROM meta; DELETE FROM foto;");
      return true;
    });
  }
};
function antwort(daten, status, cors) {
  return new Response(JSON.stringify(daten), { status, headers: { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": cors, "vary": "Origin", "cache-control": "no-store" } });
}
__name(antwort, "antwort");
var src_default = {
  async fetch(req, env) {
    const herkunft = req.headers.get("origin") || "";
    const erlaubt = HERKUNFT.includes(herkunft);
    const cors = erlaubt ? herkunft : HERKUNFT[0];
    if (req.method === "OPTIONS") return new Response(null, { status: erlaubt ? 204 : 403, headers: { "access-control-allow-origin": cors, "access-control-allow-methods": "GET, POST", "access-control-allow-headers": "content-type", "access-control-max-age": "86400" } });
    const url = new URL(req.url);
    try {
      if (url.pathname === "/lesen" && req.method === "GET") {
        const id = url.searchParams.get("id") || "";
        if (!ID_RE.test(id)) return antwort({ fehler: "id" }, 400, cors);
        const stub = env.KANAL.get(env.KANAL.idFromName(id));
        return antwort(await stub.lesen(), 200, cors);
      }
      if (url.pathname === "/foto" && req.method === "GET") {
        const id = url.searchParams.get("id") || "";
        if (!ID_RE.test(id)) return antwort({ fehler: "id" }, 400, cors);
        const f = await env.KANAL.get(env.KANAL.idFromName(id)).fotoLesen();
        if (!f) return antwort({ fehler: "kein_foto" }, 404, cors);
        const bytes = Uint8Array.from(atob(f.bild), (c) => c.charCodeAt(0));
        return new Response(bytes, { headers: { "content-type": "image/jpeg", "access-control-allow-origin": cors, "vary": "Origin", "cache-control": "no-store", "x-foto-zeit": String(f.t), "access-control-expose-headers": "x-foto-zeit" } });
      }
      if ((url.pathname === "/schreiben" || url.pathname === "/loeschen" || url.pathname === "/foto") && req.method === "POST") {
        if (!erlaubt) return antwort({ fehler: "nicht_erlaubt" }, 403, cors);
        let d;
        try {
          d = await req.json();
        } catch {
          return antwort({ fehler: "ungueltig" }, 400, cors);
        }
        if (!ID_RE.test(String(d.id || "")) || String(d.key || "").length < 20 || String(d.key || "").length > 80) return antwort({ fehler: "id" }, 400, cors);
        const stub = env.KANAL.get(env.KANAL.idFromName(d.id));
        if (url.pathname === "/loeschen") return antwort({ ok: await stub.loeschen(d.key) }, 200, cors);
        if (url.pathname === "/foto") {
          const r2 = await stub.fotoSchreiben(d);
          return antwort(r2.daten, r2.status, cors);
        }
        const r = await stub.schreiben(d);
        return antwort(r.daten, r.status, cors);
      }
    } catch (e) {
      return antwort({ fehler: "server" }, 500, cors);
    }
    return antwort({ fehler: "nicht_gefunden" }, 404, cors);
  }
};

// ../ki-worker/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../ki-worker/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-4aE8rg/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = src_default;

// ../ki-worker/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-4aE8rg/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  Kanal,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
