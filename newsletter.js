// GROW-RECHNER – Newsletter "Grow-Plan per Mail"
// Solange NEWSLETTER_URL leer ist, bleiben alle Newsletter-Hinweise ausgeblendet.
// Wert: Teilen-Link des Brevo-Formulars "Grow-Plan Anmeldung".
(function () {
  const NEWSLETTER_URL = "https://8827cf1d.sibforms.com/serve/MUIFALbjwsPm6E6jo8GLK0BpUtgTKRRFFd9niF8UoD446Kf0VrWeTFFWEqmhzc9T2Loy9yXgdMyVdtVuCSwisP13VfHkctx-QqVE21D-Q83nN9Uv_-DG1HFmqVeXh89Glrbz2ZsTKFKqfu0shX3JXnWcFso3T5XvrljOdIKDVz3iA-ljdU1aeWxfsMdaOfG_hhisuFc7L-2_kb2MQA==";
  if (!NEWSLETTER_URL) return;
  document.querySelectorAll("[data-newsletter]").forEach(el => (el.hidden = false));
  document.querySelectorAll("[data-newsletter-aus]").forEach(el => (el.hidden = true));
  // Hinweis in Rechnern direkt unter das Ergebnis holen (vorher stand er weit unten am Seitenende)
  const nl = document.querySelector(".nl-hinweis[data-newsletter]");
  const erg = document.querySelector(".card.ergebnis, #ergebnis");
  const ziel = erg && (erg.closest(".card") || erg);
  if (nl && ziel && ziel.parentNode && !ziel.contains(nl)) ziel.after(nl);
  const f = document.getElementById("nlFormular");
  if (f) {
    const i = document.createElement("iframe");
    i.src = NEWSLETTER_URL; i.title = "Anmeldung Grow-Plan per Mail"; i.loading = "lazy";
    i.style.cssText = "width:100%;min-height:1150px;border:0;border-radius:12px;background:#fff";
    f.appendChild(i);
  }
  // Hinweis-Karten in den Rechnern: Formular direkt hier aufklappen statt die Seite zu wechseln
  document.querySelectorAll(".nl-hinweis a[href$='newsletter.html']").forEach(a => {
    const karte = a.closest(".nl-hinweis");
    const text = a.textContent;
    let box = null;
    a.setAttribute("role", "button");
    a.setAttribute("aria-expanded", "false");
    a.addEventListener("click", e => {
      e.preventDefault();
      if (!box) {
        box = document.createElement("div");
        box.style.marginTop = "1rem";
        const i = document.createElement("iframe");
        i.src = NEWSLETTER_URL; i.title = "Anmeldung Grow-Plan per Mail";
        i.style.cssText = "width:100%;min-height:1150px;border:0;border-radius:12px;background:#fff";
        const mehr = document.createElement("p");
        mehr.className = "ideal"; mehr.style.cssText = "margin:.6rem 0 0;font-size:.85rem";
        mehr.innerHTML = 'Was drinsteht und wie du dich abmeldest: <a href="newsletter.html">mehr zum Grow-Plan</a>';
        box.append(i, mehr);
        karte.appendChild(box);
      } else box.hidden = !box.hidden;
      const offen = !box.hidden;
      a.textContent = offen ? "Formular schließen ✕" : text;
      a.setAttribute("aria-expanded", String(offen));
      if (offen) box.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
})();
