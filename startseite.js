// ============================================================
// GROW-RECHNER – Suche und Kategorien auf der Startseite (DE + EN)
// ============================================================
// Fügt über den Rechner-Kacheln ein Suchfeld und Kategorie-Knöpfe ein.
// Die Kategorie einer Kachel ergibt sich aus ihrem Link (siehe KATEGORIEN).
// ============================================================

(function () {
  const raster = document.querySelector("main .kacheln");
  if (!raster) return;
  const EN = document.documentElement.lang === "en";

  const KATEGORIEN = {
    klima:   { de: "🌡️ Klima",            en: "🌡️ Climate",          links: ["vpd-rechner", "zelt-rechner", "trocknungs-rechner", "vpd-calculator", "grow-tent-calculator", "drying-calculator"] },
    licht:   { de: "💡 Licht & Strom",     en: "💡 Light & power",     links: ["licht-rechner", "stromkosten-rechner", "kosten-rechner", "light-calculator", "electricity-cost-calculator", "grow-cost-calculator"] },
    duengen: { de: "🧪 Düngen & Gießen",   en: "🧪 Feeding & watering", links: ["duenger-rechner", "giess-rechner", "ec-rechner", "diagnose", "diagnosis", "nutrient-calculator", "watering-calculator", "ec-calculator"] },
    ernte:   { de: "📅 Planung & Ernte",   en: "📅 Planning & harvest", links: ["erntezeit-rechner", "trocknungs-rechner", "kosten-rechner", "mein-grow", "my-grow", "harvest-calculator", "drying-calculator", "grow-cost-calculator"] }
  };

  const kacheln = [...raster.querySelectorAll("a.kachel")];
  kacheln.forEach(k => {
    const name = (k.getAttribute("href") || "").replace(/\.html$/, "");
    k.dataset.kat = Object.keys(KATEGORIEN).filter(kat => KATEGORIEN[kat].links.includes(name)).join(" ");
    k.dataset.text = k.textContent.toLowerCase();
  });

  const leiste = document.createElement("div");
  leiste.className = "filter-leiste";
  leiste.innerHTML =
    `<input type="search" class="filter-suche" placeholder="${EN ? "🔍 Search calculators … (e.g. humidity, fan, ml)" : "🔍 Rechner suchen … (z. B. Luftfeuchte, Lüfter, ml)"}" aria-label="${EN ? "Search calculators" : "Rechner suchen"}">` +
    `<div class="filter-chips"><button type="button" class="aktiv" data-kat="">${EN ? "All" : "Alle"}</button>` +
    Object.entries(KATEGORIEN).map(([k, v]) => `<button type="button" data-kat="${k}">${EN ? v.en : v.de}</button>`).join("") +
    `</div><p class="filter-leer" hidden>${EN ? "No calculator found." : "Kein Rechner gefunden."}</p>`;
  raster.before(leiste);

  const suche = leiste.querySelector(".filter-suche"), leer = leiste.querySelector(".filter-leer");
  let kategorie = "";
  function filtern() {
    const begriff = suche.value.trim().toLowerCase();
    let sichtbar = 0;
    kacheln.forEach(k => {
      const passt = (!kategorie || k.dataset.kat.split(" ").includes(kategorie)) && (!begriff || k.dataset.text.includes(begriff));
      k.hidden = !passt;
      if (passt) sichtbar++;
    });
    leer.hidden = sichtbar > 0;
  }
  suche.addEventListener("input", filtern);
  leiste.querySelector(".filter-chips").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    kategorie = b.dataset.kat;
    leiste.querySelectorAll(".filter-chips button").forEach(x => x.classList.toggle("aktiv", x === b));
    filtern();
  });
})();
