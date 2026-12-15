// ============================================================
// GROW-RECHNER – AutoPot im Dünger-Rechner (DE + EN)
// Auswahl „Gießkanne / AutoPot“ neben der Wassermenge. Bei AutoPot wird die
// Menge zur Tankgröße, und es gibt den Hinweis: nur mineralisch düngen.
// Bei einer biologischen Dünger-Vorlage erscheint eine Warnung.
// ============================================================
(function () {
  "use strict";
  const liter = document.getElementById("liter");
  if (!liter) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const KEY = "grow-rechner:bewaesserung";
  // Vorlagen mit biologischem Dünger (oder vorgedüngter Bio-Erde)
  const BIO = /^(biobizz-|biocanna|mills-organisch|atami-vgn-bio|plagron-natural-|dopemix|aio-erde)/;

  const feld = liter.closest("div");
  const label = feld.querySelector("label");
  const labelAlt = label.innerHTML;
  const neu = document.createElement("div");
  neu.innerHTML = `<label for="bewaesserung">${t("Bewässerung", "Watering")}</label>
    <select id="bewaesserung">
      <option value="kanne">${t("Gießkanne (von Hand)", "Watering can (by hand)")}</option>
      <option value="autopot">${t("AutoPot (Tank mit Ventil)", "AutoPot (tank with valve)")}</option>
    </select>`;
  feld.after(neu);

  const box = document.createElement("div");
  box.id = "autopotBox";
  box.hidden = true;
  box.style.cssText = "margin-top:1rem;padding:.9rem 1rem;border-radius:14px;background:rgba(241,195,107,.1);border:1px solid rgba(241,195,107,.45)";
  box.innerHTML = `
    <p style="margin:0 0 .5rem"><strong>⚠️ ${t("Bei AutoPot nur mineralisch düngen.", "With AutoPot, use mineral nutrients only.")}</strong>
      ${t("Bitte keinen biologischen Dünger verwenden: Er verstopft das Ventil (AQUAvalve) und fängt im Tank an zu faulen.", "Please don't use organic nutrients: they clog the valve (AQUAvalve) and start to rot in the tank.")}</p>
    <p id="autopotBio" hidden style="margin:.5rem 0;padding:.6rem .8rem;border-radius:10px;background:rgba(224,112,79,.15);border:1px solid rgba(224,112,79,.6)">
      🚫 <strong>${t("Dein gewählter Dünger ist biologisch.", "The nutrient you picked is organic.")}</strong>
      ${t("Für AutoPot bitte einen mineralischen Dünger wählen, zum Beispiel ein Coco- oder Hydro-Schema.", "For AutoPot please pick a mineral nutrient, for example a coco or hydro schedule.")}</p>
    <ul style="margin:.3rem 0 0;padding-left:1.2rem;font-size:.92rem">
      <li>${t("Als Wassermenge die Tankgröße eintragen. Der Rechner zeigt dann die Menge für den ganzen Tank.", "Enter your tank size as the amount of water. The calculator then shows the amount for the whole tank.")}</li>
      <li>${t("Tank lichtdicht abdecken, sonst wachsen Algen.", "Keep the tank covered and light-tight, or algae will grow.")}</li>
      <li>${t("Tank etwa einmal pro Woche leer laufen lassen und frisch ansetzen. Dabei EC und pH messen.", "Let the tank run empty about once a week and mix a fresh batch. Measure EC and pH each time.")}</li>
      <li>${t("Gut passt ein luftiges Substrat wie Coco mit Perlite.", "An airy substrate like coco with perlite works well.")}</li>
    </ul>`;
  const eingaben = feld.closest(".eingaben");
  eingaben.after(box);

  const sel = document.getElementById("bewaesserung");
  const vorlage = document.getElementById("vorlage");
  function zeigen() {
    const auto = sel.value === "autopot";
    box.hidden = !auto;
    label.innerHTML = auto ? t("Tankgröße <small>(Liter)</small>", "Tank size <small>(liters)</small>") : labelAlt;
    document.getElementById("autopotBio").hidden = !(auto && vorlage && BIO.test(vorlage.value));
    try { localStorage.setItem(KEY, sel.value); } catch (e) {}
  }
  sel.addEventListener("change", zeigen);
  if (vorlage) vorlage.addEventListener("change", zeigen);
  try { if (localStorage.getItem(KEY) === "autopot") sel.value = "autopot"; } catch (e) {}
  zeigen();
  window.addEventListener("load", zeigen);
})();
