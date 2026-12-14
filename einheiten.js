// GROW-RECHNER – US-Einheiten auf den englischen Seiten
// usEinheiten(): true, wenn der Besucher US-Einheiten (°F, Gallonen, Fuß …) bekommen soll.
// 1. Eigene Wahl aus der Einheiten-Auswahl (gilt für alle Rechner, wird gespeichert)
// 2. Browsersprache en-US
// 3. Browsersprache nur „en“ und Zeitzone in den USA
(function () {
  const KEY = "grow-rechner:einheiten";
  window.usEinheiten = function () {
    try { const g = localStorage.getItem(KEY); if (g === "imperial") return true; if (g === "metric") return false; } catch (e) {}
    const sprache = (navigator.language || "").toLowerCase();
    if (sprache === "en-us") return true;
    if (sprache !== "en") return false;
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      return /^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana|Kentucky|North_Dakota|Menominee|Juneau|Sitka|Nome|Adak)|^Pacific\/Honolulu/.test(tz);
    } catch (e) { return false; }
  };
  // Wahl merken, sobald jemand die Einheiten selbst umstellt
  document.addEventListener("change", e => {
    if (e.target && e.target.id === "units") {
      try { localStorage.setItem(KEY, e.target.value); } catch (x) {}
    }
  });
})();
