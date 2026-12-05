// Vereins-Anpassung für alle Widgets: ?verein=Name&farbe=2f5e3b
// Zeigt den Vereinsnamen über dem Rechner und färbt Überschrift und Akzente in der Vereinsfarbe.
(function () {
  const q = new URLSearchParams(location.search);
  const name = (q.get("verein") || "").replace(/[\u0000-\u001f<>]/g, "").slice(0, 50).trim();
  const farbe = (q.get("farbe") || "").replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(farbe)) document.documentElement.style.setProperty("--accent", "#" + farbe);
  if (name) {
    const el = document.createElement("div");
    el.textContent = name;
    el.style.cssText = "font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--accent);margin:-2px 0 4px";
    const h1 = document.querySelector("h1");
    if (h1) h1.before(el);
  }
})();
