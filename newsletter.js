// GROW-RECHNER – Newsletter "Grow-Plan per Mail"
// Solange NEWSLETTER_URL leer ist, bleiben alle Newsletter-Hinweise ausgeblendet.
// Wert: Teilen-Link des Brevo-Formulars "Grow-Plan Anmeldung".
(function () {
  const NEWSLETTER_URL = "";
  if (!NEWSLETTER_URL) return;
  document.querySelectorAll("[data-newsletter]").forEach(el => (el.hidden = false));
  document.querySelectorAll("[data-newsletter-aus]").forEach(el => (el.hidden = true));
  const f = document.getElementById("nlFormular");
  if (f) {
    const i = document.createElement("iframe");
    i.src = NEWSLETTER_URL; i.title = "Anmeldung Grow-Plan per Mail"; i.loading = "lazy";
    i.style.cssText = "width:100%;min-height:980px;border:0;border-radius:12px;background:#fff";
    f.appendChild(i);
  }
})();
