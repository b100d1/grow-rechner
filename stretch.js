// ============================================================
// GROW-RECHNER – Stretch-Rechner (DE + EN)
// Wie hoch wird die Pflanze nach der Umstellung auf Blüte, und passt das unter die Lampe?
// Faustregeln: Indica-lastig ca. +50–100 %, Hybrid +100–150 %, Sativa-lastig +150–200 %.
// ============================================================
(function () {
  "use strict";
  const w = document.getElementById("stretchRechner");
  if (!w) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const FAKTOR = { indica: [1.5, 2.0], hybrid: [2.0, 2.5], sativa: [2.5, 3.0] };
  const KEY = "grow-rechner:stretch";
  const IDS = ["stHoehe", "stTyp", "stZelt", "stTopf", "stLampe", "stAbstand"];
  try { const g = JSON.parse(localStorage.getItem(KEY)); if (g) IDS.forEach(id => { if (g[id] != null && $(id)) $(id).value = g[id]; }); } catch (e) {}
  const n = id => { const v = parseFloat(String($(id).value).replace(",", ".")); return isFinite(v) ? v : 0; };

  function rechnen() {
    const h = n("stHoehe"), [fmin, fmax] = FAKTOR[$("stTyp").value] || FAKTOR.hybrid;
    const platz = n("stZelt") - n("stTopf") - n("stLampe") - n("stAbstand");
    const min = Math.round(h * fmin), max = Math.round(h * fmax);
    const spaetestens = Math.floor(platz / fmax);
    let html = "";
    if (h > 0) {
      const ok = max <= platz, knapp = !ok && min <= platz;
      const farbe = ok ? "155,225,93" : knapp ? "241,195,107" : "224,112,79";
      html += `<div style="padding:.9rem 1rem;border-radius:14px;background:rgba(${farbe},.1);border:1px solid rgba(${farbe},.5)">
        <p style="margin:0;font-size:1.15rem">${t("Endhöhe der Pflanze nach dem Stretch", "Plant height after the stretch")}: <b>${min}–${max} cm</b></p>
        ${platz > 0 ? `<p style="margin:.4rem 0 0">${t("Platz bis zum Mindestabstand unter der Lampe", "Room up to the minimum distance below the light")}: <b>${Math.round(platz)} cm</b></p>
        <p style="margin:.5rem 0 0">${ok ? "✅ " + t("Passt. Die Pflanze bleibt auch im schlimmsten Fall unter dem Mindestabstand.", "Fits. Even in the worst case the plant stays below the minimum distance.")
          : knapp ? "🟡 " + t(`Wird knapp. Wenn sie stark streckt, fehlen bis zu ${max - Math.round(platz)} cm. Jetzt schon flach binden (LST) oder sofort umstellen.`, `Tight. If it stretches a lot, you'll be up to ${max - Math.round(platz)} cm short. Start training it low (LST) now or flip right away.`)
          : "🔴 " + t(`Passt nicht. Es fehlen ${min - Math.round(platz)} bis ${max - Math.round(platz)} cm. Sofort umstellen, flach binden oder Supercropping, und Lampe so hoch wie möglich.`, `Won't fit. You're ${min - Math.round(platz)}–${max - Math.round(platz)} cm short. Flip now, train it low or supercrop, and raise the light as high as possible.`)}</p>` : ""}
      </div>`;
    }
    if (platz > 0) html += `<p style="margin:.8rem 0 0">📏 ${t(`Bei deinem Zelt solltest du spätestens umstellen, wenn die Pflanze <b>${spaetestens} cm</b> hoch ist (gemessen ab Erde).`, `In your tent, flip to flower at the latest when the plant is <b>${spaetestens} cm</b> tall (measured from the soil).`)}</p>`;
    $("stErgebnis").innerHTML = html; $("stErgebnis").hidden = !html;
    const g = {}; IDS.forEach(id => g[id] = $(id).value); try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) {}
  }
  IDS.forEach(id => { $(id).addEventListener("input", rechnen); $(id).addEventListener("change", rechnen); });
  rechnen();
  window.STRETCH_TEST = { rechnen };
})();
