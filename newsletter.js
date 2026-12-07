// GROW-RECHNER – Newsletter "Grow-Plan per Mail"
// Solange NEWSLETTER_URL leer ist, bleiben alle Newsletter-Hinweise ausgeblendet.
// Wert: Teilen-Link des Brevo-Formulars "Grow-Plan Anmeldung".
(function () {
  const NEWSLETTER_URL = "https://8827cf1d.sibforms.com/serve/MUIFALbjwsPm6E6jo8GLK0BpUtgTKRRFFd9niF8UoD446Kf0VrWeTFFWEqmhzc9T2Loy9yXgdMyVdtVuCSwisP13VfHkctx-QqVE21D-Q83nN9Uv_-DG1HFmqVeXh89Glrbz2ZsTKFKqfu0shX3JXnWcFso3T5XvrljOdIKDVz3iA-ljdU1aeWxfsMdaOfG_hhisuFc7L-2_kb2MQA==";
  if (!NEWSLETTER_URL) return;
  document.querySelectorAll("[data-newsletter]").forEach(el => (el.hidden = false));
  document.querySelectorAll("[data-newsletter-aus]").forEach(el => (el.hidden = true));
  const f = document.getElementById("nlFormular");
  if (f) {
    const i = document.createElement("iframe");
    i.src = NEWSLETTER_URL; i.title = "Anmeldung Grow-Plan per Mail"; i.loading = "lazy";
    i.style.cssText = "width:100%;min-height:1150px;border:0;border-radius:12px;background:#fff";
    f.appendChild(i);
  }
})();
