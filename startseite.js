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
    klima:   { de: "Klima",            en: "Climate",          links: ["vpd-rechner", "zelt-rechner", "klima-rechner", "heating-cooling-calculator", "trocknungs-rechner", "vpd-calculator", "grow-tent-calculator", "drying-calculator"] },
    licht:   { de: "Licht & Strom",     en: "Light & power",     links: ["licht-rechner", "stromkosten-rechner", "kosten-rechner", "setup-planer", "light-calculator", "electricity-cost-calculator", "grow-cost-calculator", "setup-planner"] },
    duengen: { de: "Düngen & Gießen",   en: "Feeding & watering", links: ["duenger-rechner", "dwc-rechner", "dwc-calculator", "giess-rechner", "ec-rechner", "diagnose", "diagnosis", "nutrient-calculator", "watering-calculator", "ec-calculator"] },
    ernte:   { de: "Planung & Ernte",   en: "Planning & harvest", links: ["erntezeit-rechner", "ertrags-rechner", "yield-calculator", "trocknungs-rechner", "kosten-rechner", "mein-grow", "my-grow", "tagebuch", "diary", "verein", "setup-planer", "setup-planner", "harvest-calculator", "drying-calculator", "grow-cost-calculator"] }
  };

  const kacheln = [...raster.querySelectorAll("a.kachel")];
  kacheln.forEach(k => {
    const name = (k.getAttribute("href") || "").replace(/\.html$/, "");
    k.dataset.kat = Object.keys(KATEGORIEN).filter(kat => KATEGORIEN[kat].links.includes(name)).join(" ");
    k.dataset.text = k.textContent.toLowerCase() + (name.startsWith("dwc") ? " hydro wasserkultur deep water culture tank" : "") + (name === "verein" ? " verein anbauverein club csc mitglieder gießplan drucken tropfbewässerung" : "") + (/klima|heating/.test(name) ? " heizung heizen kalt winter keller kühlung klimagerät sommer heiß temperatur heater cooling ac btu" : "") + (/ertrag|yield/.test(name) ? " gramm g/w gramm pro watt ertrag harvest grams per watt" : "");
  });

  const leiste = document.createElement("div");
  leiste.className = "filter-leiste";
  leiste.innerHTML =
    `<input type="search" class="filter-suche" placeholder="${EN ? "Search calculators … (e.g. humidity, fan, ml)" : "Rechner suchen … (z. B. Luftfeuchte, Lüfter, ml)"}" aria-label="${EN ? "Search calculators" : "Rechner suchen"}">` +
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

// ---------- Willkommen zurück: aktueller Grow-Tag (nur wenn der Besucher seinen Plan gespeichert hat) ----------
(function () {
  const ziel = document.getElementById("willkommen");
  if (!ziel) return;
  const EN = document.documentElement.lang === "en";
  let roh = null;
  try {
    const basis = location.pathname.replace(/(en\/)?[^/]*$/, "");
    for (const pfad of [basis + "erntezeit-rechner.html", basis + "en/harvest-calculator.html"]) {
      if (localStorage.getItem("grow-rechner:" + pfad + ":an") === "1" && (roh = localStorage.getItem("grow-rechner:" + pfad))) break;
    }
  } catch (e) { return; }
  if (!roh) return;
  const q = new URLSearchParams(roh), k = q.get("keimdatum");
  if (!k) return;
  const [j, m, t] = k.split("-").map(Number);
  const h = new Date();
  const tag = Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - new Date(j, m - 1, t)) / 86400000);
  const auto = q.get("typ") === "auto";
  const veg = auto ? 28 : (parseInt(q.get("wachstum")) || 5) * 7;
  const ernte = auto ? (parseInt(q.get("gesamt")) || 11) * 7 : veg + (parseInt(q.get("bluete")) || 9) * 7;
  if (tag > ernte + 30) return;                                   // alter Grow: nicht mehr anzeigen

  let text;
  if (tag < 0) text = EN ? `Your grow starts in <b>${-tag} days</b>.` : `Dein Grow startet in <b>${-tag} Tagen</b>.`;
  else if (tag >= ernte) text = EN ? `Day <b>${tag}</b> · harvest time is here! 🎉` : `Tag <b>${tag}</b> · Erntezeit ist da! 🎉`;
  else {
    const phase = tag < veg ? (EN ? "veg" : "Wachstum") : (EN ? "flower" : "Blüte");
    const woche = tag < veg ? Math.floor(tag / 7) + 1 : Math.floor((tag - veg) / 7) + 1;
    text = EN ? `Day <b>${tag}</b> · ${phase}, week ${woche} · about <b>${ernte - tag} days</b> to harvest`
              : `Tag <b>${tag}</b> · ${phase}, Woche ${woche} · noch ca. <b>${ernte - tag} Tage</b> bis zur Ernte`;
  }
  ziel.className = "card willkommen";
  ziel.innerHTML = `<div><span>${EN ? "Welcome back! Your grow:" : "Willkommen zurück! Dein Grow:"}</span><p>${text}</p></div>` +
    `<a class="teilen-knopf" href="${EN ? "my-grow.html" : "mein-grow.html"}">${EN ? "Today's plan →" : "Heute im Grow →"}</a>`;
})();

