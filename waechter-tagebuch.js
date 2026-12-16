// ============================================================
// GROW-RECHNER – Tageswerte vom Zeltwächter ins Grow-Tagebuch (DE + EN)
// ============================================================
// Holt über den Fernblick (privater Link, auf diesem Gerät gemerkt) die Werte der
// letzten 24 Stunden und das letzte Foto und legt daraus einen Tagebuch-Eintrag an.
// Auf Wunsch automatisch einmal am Tag beim Öffnen des Tagebuchs.
// ============================================================
(function () {
  "use strict";
  const karte = document.getElementById("waechterKarte");
  if (!karte) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const URL_FERN = window.FERN_URL || "https://grow-rechner-fern.grow-rechner-ki.workers.dev";
  const AUTO = "grow-rechner:waechter-auto", ZULETZT = "grow-rechner:waechter-tagebuch";
  const svp = tc => 0.6108 * Math.exp((17.27 * tc) / (tc + 237.3));
  const heuteISO = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

  // Fernblick-Kennung: gemerkter Link (eigenes Handy) oder eigener Wächter (selbes Gerät)
  function kennung() {
    try {
      const l = JSON.parse(localStorage.getItem("grow-rechner:fernblick-gemerkt") || "[]");
      if (l.length) return l[0];
      const f = JSON.parse(localStorage.getItem("grow-rechner:fernblick") || "null");
      return f && f.id ? f.id : null;
    } catch (e) { return null; }
  }

  // Tageswerte aus den Fernblick-Daten (auch für Tests)
  function tageswerte(d) {
    const k = (d.werte || []).filter(w => w.temp != null && w.rh != null && d.jetzt - w.t <= 864e5);
    if (!k.length) return null;
    const m = f => k.reduce((s, w) => s + f(w), 0) / k.length;
    const temp = Math.round(m(w => w.temp) * 10) / 10, rf = Math.round(m(w => w.rh));
    return { temp, rf, vpd: Math.max(0, svp(temp - 2) - svp(temp) * rf / 100), versatz: 2, min: Math.round(Math.min(...k.map(w => w.temp)) * 10) / 10, max: Math.round(Math.max(...k.map(w => w.temp)) * 10) / 10 };
  }
  window.WAECHTER_TAGEBUCH_TEST = { tageswerte };

  async function uebernehmen(still) {
    const id = kennung(), tb = window.TAGEBUCH;
    if (!id || !tb) return;
    if (!tb.grow()) { if (!still) $("wtInfo").textContent = t("Erst einen Grow anlegen.", "Create a grow first."); return; }
    $("wtInfo").textContent = t("Hole Werte …", "Fetching readings …");
    try {
      const r = await fetch(URL_FERN + "/lesen?id=" + id, { cache: "no-store" });
      const d = await r.json();
      if (!r.ok) throw new Error();
      const w = tageswerte(d);
      let blob = null;
      if (d.foto) { try { const f = await fetch(URL_FERN + "/foto?id=" + id + "&t=" + d.foto); if (f.ok) blob = await f.blob(); } catch (e) {} }
      if (!w && !blob) { $("wtInfo").textContent = t("In den letzten 24 Stunden kamen keine Werte an.", "No readings in the last 24 hours."); return; }
      const notiz = "📡 " + t("Zeltwächter", "Tent guard") + (w ? `: ${t("Tag", "day")} ${String(w.min).replace(".", EN ? "." : ",")} ${t("bis", "to")} ${String(w.max).replace(".", EN ? "." : ",")} °C` : "");
      await tb.eintragHinzufuegen({ ...(w ? { temp: w.temp, rf: w.rf, vpd: w.vpd, versatz: w.versatz } : {}), notiz, quelle: "waechter" }, blob);
      try { localStorage.setItem(ZULETZT, heuteISO()); } catch (e) {}
      $("wtInfo").textContent = t("✅ Heute übernommen", "✅ Added for today") + (blob ? t(", mit Foto.", ", with photo.") : ".");
    } catch (e) { $("wtInfo").textContent = t("Werte konnten gerade nicht geladen werden.", "Couldn't load readings right now."); }
  }

  function zeigen() {
    const id = kennung();
    karte.hidden = !id;
    if (!id) return;
    try { $("wtAuto").checked = localStorage.getItem(AUTO) !== "0"; } catch (e) {}
    let zuletzt = null; try { zuletzt = localStorage.getItem(ZULETZT); } catch (e) {}
    if (zuletzt === heuteISO()) $("wtInfo").textContent = t("✅ Heute schon übernommen.", "✅ Already added today.");
    else if ($("wtAuto").checked) setTimeout(() => uebernehmen(true), 800);
  }
  $("wtJetzt").addEventListener("click", () => uebernehmen(false));
  $("wtAuto").addEventListener("change", () => { try { localStorage.setItem(AUTO, $("wtAuto").checked ? "1" : "0"); } catch (e) {} });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", zeigen); else zeigen();
})();
