// ============================================================
// GROW-RECHNER – Topf-Waage: Gießen nach Gewicht (DE + EN)
// Pro Topf „trocken“ und „frisch gegossen“ wiegen, danach nur noch das aktuelle Gewicht
// eintragen: Die Seite zeigt, wie viel Wasser noch im Topf ist, wann gegossen werden muss
// und wie viel nachgegossen werden sollte. Alles bleibt im Browser (localStorage).
// ============================================================
(function () {
  "use strict";
  const wurzel = document.getElementById("topfWaage");
  if (!wurzel) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const KEY = "grow-rechner:topfwaage";
  const GIESSEN_BEI = 0.3;   // bei 30 % Restwasser gießen
  const f = (v, n = 1) => Number(v).toLocaleString(EN ? "en" : "de", { maximumFractionDigits: n, minimumFractionDigits: n });
  const zahl = s => { const v = parseFloat(String(s).replace(",", ".")); return isFinite(v) && v > 0 ? v : null; };
  let D; try { D = JSON.parse(localStorage.getItem(KEY)) || { toepfe: [] }; } catch (e) { D = { toepfe: [] }; }
  const merken = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
  const esc = s => String(s).replace(/[<>&"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));

  function anteil(p, kg) { return Math.max(0, Math.min(1.2, (kg - p.trocken) / (p.nass - p.trocken))); }
  function prognose(p) {   // Trocknungsrate aus den Wiegungen seit dem letzten Gießen
    const w = p.wiegen.slice(-8);
    let start = 0; for (let i = 1; i < w.length; i++) if (w[i].kg > w[i - 1].kg + 0.15) start = i;   // Gewicht gestiegen = gegossen
    const r = w.slice(start);
    if (r.length < 2) return null;
    const a = r[0], b = r[r.length - 1], tage = (b.t - a.t) / 86400000;
    if (tage < 0.2 || b.kg >= a.kg) return null;
    const proTag = (a.kg - b.kg) / tage, ziel = p.trocken + GIESSEN_BEI * (p.nass - p.trocken);
    return { proTag, inTagen: Math.max(0, (b.kg - ziel) / proTag) };
  }

  function zeichnen() {
    const liste = D.toepfe.map((p, i) => {
      const letzte = p.wiegen[p.wiegen.length - 1];
      let status = `<span class="ideal">${t("Noch nicht gewogen.", "Not weighed yet.")}</span>`;
      if (letzte) {
        const a = anteil(p, letzte.kg), pr = prognose(p);
        const farbe = a <= GIESSEN_BEI ? "#e0704f" : a <= 0.5 ? "#f1c36b" : "#9be15d";
        const nach = Math.max(0, p.nass - letzte.kg);
        status = `<div style="height:14px;border-radius:7px;background:rgba(255,255,255,.08);overflow:hidden;margin:.4rem 0"><div style="height:100%;width:${Math.min(100, a * 100)}%;background:${farbe}"></div></div>
          <b style="color:${farbe}">${Math.round(a * 100)} % ${t("Wasser im Topf", "water left")}</b> · ${f(letzte.kg, 2)} kg
          <div style="margin-top:.3rem">${a <= GIESSEN_BEI ? "💧 " + t(`Jetzt gießen: etwa ${f(nach)} Liter bis voll (plus etwas für Ablaufwasser).`, `Water now: about ${f(nach)} liters to full (plus a little for runoff).`)
            : pr ? "⏳ " + (pr.inTagen < 1 ? t(`Bald gießen, spätestens morgen (verliert ${f(pr.proTag * 1000, 0)} g pro Tag).`, `Water soon, by tomorrow at the latest (loses ${f(pr.proTag * 1000, 0)} g a day).`) : t(`Gießen in etwa ${f(pr.inTagen, 0)} ${Math.round(pr.inTagen) === 1 ? "Tag" : "Tagen"} (verliert ${f(pr.proTag * 1000, 0)} g pro Tag).`, `Water in about ${f(pr.inTagen, 0)} ${Math.round(pr.inTagen) === 1 ? "day" : "days"} (loses ${f(pr.proTag * 1000, 0)} g a day).`))
            : "✅ " + t("Noch genug Wasser. Morgen nochmal wiegen, dann kommt eine Prognose.", "Still enough water. Weigh again tomorrow for a forecast.")}</div>`;
      }
      return `<div class="card" style="margin:.8rem 0;padding:1rem">
        <div style="display:flex;justify-content:space-between;gap:.5rem;align-items:center"><strong>🪴 ${esc(p.name)}</strong>
          <button type="button" data-loeschen="${i}" style="background:none;border:0;color:inherit;opacity:.6;cursor:pointer">${t("Entfernen", "Remove")}</button></div>
        <div class="ideal" style="font-size:.85rem">${t("Trocken", "Dry")} ${f(p.trocken, 2)} kg · ${t("Frisch gegossen", "Just watered")} ${f(p.nass, 2)} kg</div>
        ${status}
        <div style="display:flex;gap:.5rem;margin-top:.7rem;flex-wrap:wrap"><input type="text" inputmode="decimal" placeholder="${t("Gewicht jetzt in kg", "Weight now in kg")}" data-kg="${i}" style="flex:1;min-width:140px">
          <button type="button" class="teilen-knopf" data-wiegen="${i}">⚖️ ${t("Eintragen", "Add")}</button></div></div>`;
    }).join("");
    document.getElementById("twListe").innerHTML = liste || `<p class="ideal">${t("Leg deinen ersten Topf an.", "Add your first pot.")}</p>`;
  }

  wurzel.addEventListener("click", e => {
    const w = e.target.closest("[data-wiegen]"), l = e.target.closest("[data-loeschen]");
    if (w) {
      const i = +w.dataset.wiegen, kg = zahl(wurzel.querySelector(`[data-kg="${i}"]`).value);
      if (!kg) return;
      D.toepfe[i].wiegen.push({ t: Date.now(), kg }); D.toepfe[i].wiegen = D.toepfe[i].wiegen.slice(-30); merken(); zeichnen();
    }
    if (l && confirm(t("Diesen Topf entfernen?", "Remove this pot?"))) { D.toepfe.splice(+l.dataset.loeschen, 1); merken(); zeichnen(); }
  });
  document.getElementById("twNeu").addEventListener("click", () => {
    const name = document.getElementById("twName").value.trim() || t("Topf", "Pot") + " " + (D.toepfe.length + 1);
    const tr = zahl(document.getElementById("twTrocken").value), na = zahl(document.getElementById("twNass").value);
    const info = document.getElementById("twInfo");
    if (!tr || !na || na <= tr + 0.1) { info.textContent = t("Bitte beide Gewichte eintragen. Frisch gegossen muss schwerer sein als trocken.", "Please enter both weights. Just watered must be heavier than dry."); return; }
    D.toepfe.push({ name: name.slice(0, 40), trocken: tr, nass: na, wiegen: [] }); merken(); zeichnen();
    info.textContent = "✅ " + t("Topf angelegt. Ab jetzt nur noch wiegen und eintragen.", "Pot added. From now on just weigh and add.");
    ["twName", "twTrocken", "twNass"].forEach(id => document.getElementById(id).value = "");
  });
  zeichnen();
  window.TOPF_TEST = { anteil, prognose, daten: () => D };
})();
