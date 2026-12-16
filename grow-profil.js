// ============================================================
// GROW-RECHNER – Gemeinsames Grow-Profil (DE + EN)
// Ein Profil (grow-rechner:profil) für alle Werkzeuge. uebertragen() trägt die Werte dort ein,
// wo die einzelnen Seiten sie schon heute lesen:
//   Grow-Guide (grow-rechner:guide), Grow-Tagebuch (grow-rechner:tagebuch2 + aktiv),
//   „Werte merken“ der Rechner (grow-rechner:/<pfad> + :an), AutoPot, Stretch, Gießwasser-PLZ.
// ============================================================
(function () {
  "use strict";
  const KEY = "grow-rechner:profil";
  const HOEHE = { "60x60": 160, "80x80": 180, "100x100": 200, "120x120": 200 };
  const WATT = { "60x60": 120, "80x80": 220, "100x100": 350, "120x120": 500 };
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const schreib = (k, v) => { try { localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch (e) {} };
  const heute = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function laden() { const p = lies(KEY); return p && p.v ? p : null; }

  function merkenFuer(pfade, werte) {   // Formularwerte so ablegen, wie ui.js („Werte merken“) sie lädt
    const q = new URLSearchParams();
    Object.entries(werte).forEach(([k, v]) => { if (v != null && v !== "") q.set(k, String(v)); });
    pfade.forEach(p => { schreib("grow-rechner:" + p, q.toString()); schreib("grow-rechner:" + p + ":an", "1"); });
  }

  function uebertragen(p) {
    const indoor = p.ort !== "outdoor", auto = p.typ === "auto";
    const breite = p.breite || (p.zelt && p.zelt !== "eigene" ? +p.zelt.split("x")[0] : null);
    const tiefe = p.tiefe || (p.zelt && p.zelt !== "eigene" ? +p.zelt.split("x")[1] : null);
    const hoehe = p.hoehe || HOEHE[p.zelt] || 180;
    const watt = p.watt || WATT[p.zelt] || null;

    // 1) Grow-Guide
    const alt = lies("grow-rechner:guide") || {};
    schreib("grow-rechner:guide", { ...alt, an: true, start: p.start || heute(), auto, outdoor: !indoor, medium: p.medium || "erde",
      bluete: auto || !indoor ? null : (p.bluete || null), erledigt: alt.start === p.start ? (alt.erledigt || {}) : {},
      giessAlle: +p.giessAlle || 0, giessZuletzt: alt.giessZuletzt || null });

    // 2) Grow-Tagebuch: Grow anlegen oder aktualisieren
    const D = lies("grow-rechner:tagebuch2") || { v: 1, grows: [], eintraege: [], ziele: {}, genetiken: [] };
    D.grows = Array.isArray(D.grows) ? D.grows : []; D.eintraege = D.eintraege || []; D.ziele = D.ziele || {};
    let g = p.growId && D.grows.find(x => x.id === p.growId);
    if (!g) { g = { id: id(), notiz: "" }; D.grows.push(g); p.growId = g.id; }
    Object.assign(g, { name: p.name || g.name || "Mein Grow", genetik: p.genetik || g.genetik || "", medium: p.medium || "erde",
      start: p.start || heute(), bluete: auto || !indoor ? null : (p.bluete || null) });
    schreib("grow-rechner:tagebuch2", D);
    schreib("grow-rechner:tagebuch2-aktiv", g.id);

    // 3) Rechner vorbelegen (DE + EN)
    merkenFuer(["/erntezeit-rechner.html", "/en/harvest-calculator.html"], { typ: auto ? "auto" : "photo", keimdatum: p.start || heute() });
    merkenFuer(["/duenger-rechner.html", "/en/nutrient-calculator.html"], { vorlage: p.duenger || "eigene", medium: p.medium || "erde", wasser: p.wasserWeich ? "weich" : "hart" });
    merkenFuer(["/giess-rechner.html", "/en/watering-calculator.html"], { medium: p.medium || "erde" });
    if (indoor && breite && tiefe) {
      const zelt = [60, 80, 100, 120].includes(breite) && breite === tiefe ? `${breite}x${tiefe}` : "eigene";
      merkenFuer(["/licht-rechner.html", "/en/light-calculator.html"], { zelt, breite, tiefe, watt });
      merkenFuer(["/zelt-rechner.html", "/en/grow-tent-calculator.html"], { zelt, breite, tiefe, hoehe });
      const st = lies("grow-rechner:stretch") || {};
      schreib("grow-rechner:stretch", { ...st, stZelt: String(hoehe), stTyp: st.stTyp || "hybrid" });
    }
    schreib("grow-rechner:bewaesserung", p.bewaesserung === "autopot" ? "autopot" : "kanne");
    schreib(KEY, { ...p, v: 1, geaendert: Date.now() });
    return p;
  }

  // Grow beenden (grund: "ernte" = geerntet, "abbruch" = abgebrochen).
  // Tagebuch-Einträge bleiben erhalten, der Grow bekommt ein Enddatum. Guide und Profil werden geleert,
  // damit Cockpit, Push und Rechner nicht mehr mit dem alten Grow weiterzählen. Der alte Stand wird
  // unter grow-rechner:guide.vorher aufgehoben, damit rueckgaengig() ihn zurückholen kann.
  function beenden(grund) {
    const guide = lies("grow-rechner:guide"), profil = laden();
    const D = lies("grow-rechner:tagebuch2");
    const aktiv = (profil && profil.growId) || localStorage.getItem("grow-rechner:tagebuch2-aktiv");
    let growId = null;
    if (D && Array.isArray(D.grows)) {
      const g = D.grows.find(x => x.id === aktiv);
      if (g) { g.ende = heute(); g.endeGrund = grund === "abbruch" ? "abbruch" : "ernte"; growId = g.id; schreib("grow-rechner:tagebuch2", D); }
    }
    schreib("grow-rechner:guide", { an: false, beendet: heute(), grund: grund === "abbruch" ? "abbruch" : "ernte",
      name: (D && D.grows && (D.grows.find(x => x.id === growId) || {}).name) || (profil && profil.name) || "",
      vorher: { guide: guide && guide.start ? guide : null, profil, growId } });
    try { localStorage.removeItem(KEY); } catch (e) {}
    try { if ("clearAppBadge" in navigator) navigator.clearAppBadge().catch(() => {}); } catch (e) {}
    return true;
  }

  function rueckgaengig() {
    const s = lies("grow-rechner:guide");
    if (!s || !s.beendet || !s.vorher) return false;
    const v = s.vorher;
    if (v.guide) schreib("grow-rechner:guide", v.guide); else { try { localStorage.removeItem("grow-rechner:guide"); } catch (e) {} }
    if (v.profil) schreib(KEY, v.profil);
    const D = lies("grow-rechner:tagebuch2");
    const g = D && Array.isArray(D.grows) && D.grows.find(x => x.id === v.growId);
    if (g) { delete g.ende; delete g.endeGrund; schreib("grow-rechner:tagebuch2", D); schreib("grow-rechner:tagebuch2-aktiv", g.id); }
    return true;
  }

  window.GROW_PROFIL = { laden, uebertragen, beenden, rueckgaengig, HOEHE, WATT };
})();
