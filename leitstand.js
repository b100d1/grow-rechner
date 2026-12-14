// ============================================================
// GROW-RECHNER – Vereins-Leitstand (nur DE, Anbauvereinigungen)
// ============================================================
// Alle Zelte eines Vereins auf einem Bildschirm: Jedes Zelt hat einen Zeltwächter
// mit Fernblick. Hier werden die Fernblick-Links gesammelt und jede Minute
// abgefragt. Ampel je Zelt: grün, gelb, rot. Vollbild für einen Bildschirm im Vereinsraum.
// Liste im Browser gespeichert und als Link teilbar (#z=…). Daten: fern-worker.
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("leitstand");
  if (!box) return;
  const $ = id => document.getElementById(id);
  const URL_FERN = window.FERN_URL || "https://grow-rechner-fern.grow-rechner-ki.workers.dev";
  const KEY = "grow-rechner:leitstand";
  const sicher = s => String(s == null ? "" : s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const zahl = (n, s = 1) => Number(n).toLocaleString("de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });
  const svp = tc => 0.6108 * Math.exp((17.27 * tc) / (tc + 237.3));

  // ---------- Liste laden: aus Link (#z=…) oder Browser ----------
  const pruefen = l => (Array.isArray(l) ? l : []).filter(z => z && /^[a-z0-9]{16,40}$/.test(z.id)).slice(0, 24).map(z => ({ id: z.id, name: String(z.name || "Zelt").replace(/[\u0000-\u001f<>]/g, "").slice(0, 30) }));
  let zelte = [];
  const m = location.hash.match(/z=([A-Za-z0-9_-]+)/);
  if (m) { try { zelte = pruefen(JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")))))); } catch (e) {} }
  if (!zelte.length) { try { zelte = pruefen(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (e) {} }
  function speichern() {
    try { localStorage.setItem(KEY, JSON.stringify(zelte)); } catch (e) {}
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(zelte)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    $("lsLink").value = location.origin + location.pathname + "#z=" + code;
  }

  // ---------- Ampel (auch für Tests) ----------
  function bewerten(d, jetzt) {
    const w = (d && d.werte) || [], letzt = w[w.length - 1];
    if (!letzt) return { stufe: "grau", grund: "Noch keine Werte" };
    const min = (jetzt - letzt.t) / 60e3;
    const k = [...w].reverse().find(x => x.temp != null && x.rh != null);
    const meld = (d.meldungen || []).find(x => jetzt - x.t < 60 * 60e3);
    if (min > 15) return { stufe: "rot", grund: `Sendet seit ${Math.round(min)} Min. nicht`, letzt, k, min };
    if (meld) return { stufe: "rot", grund: meld.text, letzt, k, min };
    if (k && (k.rh > 70 || k.temp > 30 || k.temp < 16)) return { stufe: "rot", grund: k.rh > 70 ? "Luftfeuchte zu hoch" : k.temp > 30 ? "Zu warm" : "Zu kalt", letzt, k, min };
    if (min > 7) return { stufe: "gelb", grund: `Letzter Wert vor ${Math.round(min)} Min.`, letzt, k, min };
    if (k && (k.rh > 65 || k.temp > 28 || k.temp < 18)) return { stufe: "gelb", grund: k.rh > 65 ? "Luftfeuchte erhöht" : k.temp > 28 ? "Warm" : "Kühl", letzt, k, min };
    return { stufe: "gruen", grund: "Alles im Rahmen", letzt, k, min };
  }
  window.LEITSTAND_TEST = { bewerten };

  const FARBE = { gruen: "#5fbf5a", gelb: "#e0c04f", rot: "#e0704f", grau: "#6b756d" };
  const daten = {};
  function zeichnen() {
    const jetzt = Date.now();
    $("lsLeer").hidden = zelte.length > 0;
    const liste = zelte.map(z => ({ z, b: bewerten(daten[z.id], jetzt) }));
    const zaehl = s => liste.filter(x => x.b.stufe === s).length;
    $("lsUebersicht").innerHTML = zelte.length ? `<span style="color:${FARBE.gruen}">● ${zaehl("gruen")} ok</span> <span style="color:${FARBE.gelb}">● ${zaehl("gelb")} prüfen</span> <span style="color:${FARBE.rot}">● ${zaehl("rot")} Alarm</span> · Stand ${new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}` : "";
    $("lsRaster").innerHTML = liste.map(({ z, b }) => {
      const k = b.k, vpd = k ? Math.max(0, svp(k.temp - 2) - svp(k.temp) * k.rh / 100) : null;
      return `<div class="ls-k" style="border-color:${FARBE[b.stufe]};box-shadow:0 0 0 1px ${FARBE[b.stufe]}55 inset">
        <div class="ls-kopf"><b>${sicher(z.name)}</b><span class="ls-punkt" style="background:${FARBE[b.stufe]}"></span></div>
        <div class="ls-werte"><span>${b.letzt && b.letzt.licht != null ? (b.letzt.licht ? "💡 an" : "🌙 aus") : "–"}</span><span>${k ? zahl(k.temp) + " °C" : "– °C"}</span><span>${k ? zahl(k.rh, 0) + " %" : "– %"}</span><span>${vpd != null ? zahl(vpd, 2) + " kPa" : "– kPa"}</span></div>
        <div class="ls-grund">${sicher(b.grund)}</div>
        <div class="ls-fuss"><a href="fernblick.html#${z.id}" target="_blank" rel="noopener">Fernblick →</a><button type="button" data-weg="${z.id}" aria-label="${sicher(z.name)} entfernen">✕</button></div></div>`;
    }).join("");
  }
  async function laden() {
    await Promise.all(zelte.map(async z => {
      try { const r = await fetch(URL_FERN + "/lesen?id=" + z.id, { cache: "no-store" }); if (r.ok) daten[z.id] = await r.json(); } catch (e) {}
    }));
    zeichnen();
  }

  $("lsHinzu").addEventListener("click", () => {
    const link = $("lsNeuLink").value.trim(), id = (link.match(/#?([a-z0-9]{16,40})\s*$/) || [])[1];
    if (!id) { $("lsInfo").textContent = "Bitte den kompletten Fernblick-Link einfügen (aus dem Zeltwächter)."; return; }
    if (zelte.some(z => z.id === id)) { $("lsInfo").textContent = "Dieses Zelt ist schon in der Liste."; return; }
    if (zelte.length >= 24) { $("lsInfo").textContent = "Höchstens 24 Zelte."; return; }
    zelte.push({ id, name: $("lsNeuName").value.trim().slice(0, 30) || `Zelt ${zelte.length + 1}` });
    $("lsNeuLink").value = ""; $("lsNeuName").value = ""; $("lsInfo").textContent = "";
    speichern(); laden();
  });
  $("lsRaster").addEventListener("click", e => {
    const b = e.target.closest("[data-weg]"); if (!b) return;
    if (!confirm("Dieses Zelt aus dem Leitstand entfernen?")) return;
    zelte = zelte.filter(z => z.id !== b.dataset.weg); speichern(); zeichnen();
  });
  $("lsKopieren").addEventListener("click", async () => { try { await navigator.clipboard.writeText($("lsLink").value); $("lsLinkInfo").textContent = "Kopiert."; } catch (e) { $("lsLink").select(); } });
  $("lsVoll").addEventListener("click", () => {
    const el = $("lsBildschirm");
    if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  });

  speichern(); zeichnen(); laden();
  setInterval(laden, 60e3);
  setInterval(zeichnen, 15e3);
})();
