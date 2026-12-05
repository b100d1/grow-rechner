// ============================================================
// GROW-RECHNER – Produktempfehlungen (Affiliate-Links)
// ============================================================
// HIER trägst du deine Affiliate-Links ein. Sonst musst du nichts ändern.
//
// So funktioniert's:
//   - Jede Seite hat eine Liste passender Produkte.
//   - Solange "link" leer ist (""), wird das Produkt NICHT angezeigt.
//   - Sobald du einen Link einträgst, erscheint es automatisch auf der Seite.
//   - Vorschau aller Kästen (auch ohne Links): Seite mit ?vorschau aufrufen,
//     z. B. stromkosten-rechner.html?vorschau
// ============================================================

// Partnerlink zu grow-shop24 (10 % Provision, Code "ref=growrechner").
// Der Suchbegriff öffnet direkt die passende Produktsuche im Shop.
function shop(suchbegriff) {
  return "https://www.grow-shop24.de/?ref=growrechner#fcee/mobile/m=and&q=" + encodeURIComponent(suchbegriff).replace(/%20/g, "+");
}

// DryFerm-Partnerprogramm (5 % Provision, 30 Tage Cookie). Gutscheincode GROWRECHNER = 5 % Rabatt für Besucher.
const DRYFERM = "https://dryferm.de?bg_ref=y77Lnpzd9h";

const EMPFEHLUNGEN = {
  vpd: [
    { titel: "Digitales Thermo-Hygrometer", grund: "Misst Temperatur und Luftfeuchte im Zelt, die Grundlage für jeden VPD-Wert.", link: shop("hygrometer") },
    { titel: "Infrarot-Thermometer",        grund: "Misst die echte Blatttemperatur, damit dein VPD noch genauer wird.", link: shop("infrarot thermometer") },
    { titel: "Luftbefeuchter",              grund: "Hilft, wenn dein VPD zu hoch ist (Luft zu trocken).", link: shop("luftbefeuchter") },
    { titel: "Luftentfeuchter",             grund: "Hilft, wenn dein VPD zu niedrig ist (Luft zu feucht), und beugt Schimmel vor.", link: shop("luftentfeuchter") }
  ],
  strom: [
    { titel: "Steckdosen-Strommessgerät",   grund: "Zeigt den echten Verbrauch deiner Geräte in Watt, damit die Rechnung exakt wird.", link: shop("strommessgerät") },
    { titel: "Dimmbare LED-Growlampe",      grund: "Spart gegenüber NDL deutlich Strom und lässt sich an die Phase anpassen.", link: shop("led") },
    { titel: "EC-Rohrlüfter mit Regler",    grund: "Läuft nur so stark wie nötig und verbraucht weniger als ein Lüfter ohne Regelung.", link: shop("ec rohrlüfter") },
    { titel: "Digitale Zeitschaltuhr",      grund: "Schaltet Lampe und Umluft zuverlässig nach deinem Lichtplan.", link: shop("zeitschaltuhr") }
  ],
  duenger: [
    { titel: "pH-Messgerät (digital)",      grund: "Unverzichtbar: Der pH-Wert entscheidet, ob die Pflanze den Dünger aufnehmen kann.", link: shop("ph messgerät") },
    { titel: "pH-Minus / pH-Plus",          grund: "Zum Einstellen des pH-Werts nach dem Mischen.", link: shop("ph minus") },
    { titel: "Dosierspritzen-Set",          grund: "Für genaue Mengen unter 5 ml, eine Spritze pro Dünger.", link: shop("spritze") },
    { titel: "EC-Messgerät",                grund: "Zeigt, wie stark deine Nährlösung wirklich ist.", link: shop("ec messgerät") }
  ],
  licht: [
    { titel: "Dimmbare LED-Growlampe",      grund: "Effiziente Vollspektrum-LED mit Dimmer, passend für die Größe deines Zelts.", link: shop("led") },
    { titel: "Growzelt mit Reflexion",      grund: "Reflektierende Innenwände bringen mehr Licht zu den Pflanzen.", link: shop("growbox") },
    { titel: "Lampenaufhängung (Rollen)",   grund: "Damit stellst du die Höhe der Lampe stufenlos ein.", link: shop("aufhängung") },
    { titel: "Digitale Zeitschaltuhr",      grund: "Sorgt für exakte Lichtzeiten, z. B. 18/6 oder 12/12.", link: shop("zeitschaltuhr") }
  ],
  ertrag: [
    { titel: "Dimmbare LED-Growlampe",      grund: "Mehr nutzbares Licht ist meist der größte Hebel für mehr Ertrag.", link: shop("led") },
    { titel: "Pflanzenbinder / LST-Clips",  grund: "Zum Herunterbinden: So füllt die Pflanze die Fläche gleichmäßig aus.", link: shop("pflanzenbinder") },
    { titel: "SCROG-Netz",                  grund: "Verteilt die Triebe gleichmäßig unter dem Licht.", link: shop("scrog") },
    { titel: "Digitales Thermo-Hygrometer", grund: "Stabiles Klima mit passendem VPD bringt verlässlich mehr Ertrag.", link: shop("hygrometer") }
  ],
  klima: [
    { titel: "Thermo-Hygrometer mit Min/Max", grund: "Zeigt, wie kalt es nachts im Zelt wirklich wird.", link: shop("hygrometer") },
    { titel: "Heizung fürs Growzelt",       grund: "Kleiner Heizer oder Heizlüfter, am besten mit Thermostat.", link: shop("heizung") },
    { titel: "EC-Rohrlüfter mit Controller", grund: "Regelt die Abluft nach Temperatur: tagsüber mehr, nachts weniger.", link: shop("ec rohrlüfter") },
    { titel: "Mobiles Klimagerät",          grund: "Wenn der Raum im Sommer selbst zu warm ist.", link: shop("klimagerät") }
  ],
  zelt: [
    { titel: "Growzelt (passende Größe)",   grund: "Lichtdicht, mit reflektierenden Wänden und fertigen Öffnungen für Abluft und Kabel.", link: shop("growbox") },
    { titel: "EC-Rohrlüfter mit Regler",    grund: "Leise, sparsam und stufenlos regelbar, im passenden Rohrdurchmesser.", link: shop("ec rohrlüfter") },
    { titel: "Aktivkohlefilter",            grund: "Hält Gerüche im Zelt. Muss zur Leistung und zum Anschluss des Lüfters passen.", link: shop("aktivkohlefilter") },
    { titel: "Clip-Ventilator",             grund: "Sorgt für Umluft im Zelt und stärkt die Stängel.", link: shop("clip ventilator") }
  ],
  giessen: [
    { titel: "Hängewaage / Kofferwaage",    grund: "Für die Wiege-Methode: zeigt genau, wann der Topf wieder Wasser braucht.", link: shop("waage") },
    { titel: "Bodenfeuchtemesser",          grund: "Misst die Feuchte tiefer im Topf, wo du nicht hinfühlen kannst.", link: shop("feuchtigkeitsmesser") },
    { titel: "Gießkanne mit Literskala",    grund: "Damit gibst du genau die berechnete Menge.", link: shop("gießkanne") },
    { titel: "Dünger",                      grund: "Passender Dünger für Erde, Coco oder Hydro, für jede Phase.", link: shop("dünger") },
    { titel: "Untersetzer mit Rand",        grund: "Fängt das Ablaufwasser auf, damit die Töpfe nicht im Wasser stehen.", link: shop("untersetzer") }
  ],
  ec: [
    { titel: "EC-Messgerät",                grund: "Zeigt den EC deines Wassers und der fertigen Nährlösung.", link: shop("ec messgerät") },
    { titel: "Osmoseanlage",                grund: "Erzeugt weiches Wasser mit EC nahe 0 zum Mischen.", link: shop("osmose") },
    { titel: "CalMag",                      grund: "Ergänzt Kalzium und Magnesium bei Osmose- oder sehr weichem Wasser.", link: shop("calmag") },
    { titel: "Kalibrierlösung",             grund: "Damit dein EC-Messgerät genau bleibt.", link: shop("kalibrierlösung") }
  ],
  kosten: [
    { titel: "Steckdosen-Strommessgerät",   grund: "Zeigt den echten Stromverbrauch deiner Geräte, die Basis für die Kostenrechnung.", link: shop("strommessgerät") },
    { titel: "Effiziente LED-Growlampe",    grund: "Spart beim größten laufenden Kostenpunkt, dem Strom.", link: shop("led") },
    { titel: "Dünger",                      grund: "Ein Dünger-Set reicht meist für mehrere Grows, das senkt die Kosten pro Gramm.", link: shop("dünger") }
  ],
  trocknung: [
    { titel: "DryFerm Bag: Trocknen & Fermentieren im Beutel", grund: "Trocknet und fermentiert in einem Schritt, ohne Gläser lüften. Mit Code GROWRECHNER sparst du 5 %.", link: DRYFERM },
    { titel: "Trocknungsnetz",              grund: "Platzsparendes Trocknen mit guter Luftzirkulation.", link: shop("trockennetz") },
    { titel: "Mini-Hygrometer für Gläser",  grund: "Überwacht die Luftfeuchte beim Fermentieren.", link: shop("mini hygrometer") },
    { titel: "Einmachgläser (Bügelglas)",   grund: "Zum luftdichten Lagern und Fermentieren.", link: shop("einmachglas") },
    { titel: "Feuchtigkeitsregulierer 62 %", grund: "Hält die Luftfeuchte im Glas konstant.", link: shop("boveda") }
  ],
  diagnose: [
    { titel: "pH-Messgerät (digital)",      grund: "Der wichtigste Check bei fast allen Mangel-Symptomen.", link: shop("ph messgerät") },
    { titel: "EC-Messgerät",                grund: "Zeigt, ob du zu viel oder zu wenig düngst.", link: shop("ec messgerät") },
    { titel: "Lupe / Taschenmikroskop",     grund: "Damit erkennst du Spinnmilben, Eier und Trichome.", link: shop("lupe") },
    { titel: "Gelbtafeln",                  grund: "Fangen Trauermücken und zeigen früh, ob du ein Problem hast.", link: shop("gelbtafel") },
    { titel: "CalMag",                      grund: "Hilft bei Kalzium- und Magnesiummangel, dem häufigsten Mangel bei weichem Wasser und Coco.", link: shop("calmag") }
  ],
  dwc: [
    { titel: "Luftpumpe + Sprudelsteine",   grund: "Das Herz jedes DWC: versorgt die Wurzeln rund um die Uhr mit Sauerstoff.", link: shop("luftpumpe") },
    { titel: "pH-Messgerät (digital)",      grund: "Im DWC täglich nötig, der pH wandert schneller als in Erde.", link: shop("ph messgerät") },
    { titel: "pH-Plus / pH-Minus",          grund: "Zum Einstellen nach dem Ansetzen und Nachfüllen.", link: shop("ph plus") },
    { titel: "EC-Messgerät",                grund: "Zeigt, ob du mit Wasser oder Dünger nachfüllen musst.", link: shop("ec messgerät") },
    { titel: "Hydro-Dünger",                grund: "Mineralischer A+B- oder Hydro-Dünger, der das Wasser nicht kippen lässt.", link: shop("hydro dünger") }
  ],
  ernte: [
    { titel: "DryFerm Harvest-Kit", grund: "Beutel, Clips und Trimmschere für Trocknen und Fermentieren. Mit Code GROWRECHNER sparst du 5 %.", link: DRYFERM },
    { titel: "Taschenmikroskop (60–100x)",  grund: "Damit erkennst du, ob die Trichome klar, milchig oder bernsteinfarben sind.", link: shop("mikroskop") },
    { titel: "Trocknungsnetz",              grund: "Platzsparendes Trocknen der Ernte mit guter Luftzirkulation.", link: shop("trockennetz") },
    { titel: "Mini-Hygrometer für Gläser",  grund: "Überwacht die Luftfeuchte beim Fermentieren in Einmachgläsern.", link: shop("mini hygrometer") },
    { titel: "Einmachgläser (Bügelglas)",   grund: "Zum luftdichten Lagern und Fermentieren nach dem Trocknen.", link: shop("einmachglas") }
  ]
};

// ------------------------------------------------------------
// Ab hier: Anzeige auf der Seite (muss normalerweise nicht geändert werden)
// ------------------------------------------------------------
(function () {
  const ziel = document.getElementById("empfehlungen");
  if (!ziel) return;

  const vorschau = new URLSearchParams(location.search).has("vorschau");
  const sicher = t => String(t).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));

  // Dünger-Rechner: zuerst der Dünger der gewählten Marke (oder allgemein „Dünger“)
  function duengerDerMarke() {
    const auswahl = document.getElementById("vorlage");
    const v = auswahl && typeof VORLAGEN !== "undefined" && VORLAGEN[auswahl.value];
    if (v && v.ohneDuenger) return { titel: "The Dope Mix (All-in-One-Erde)", grund: "Vorgedüngte Erde für den ganzen Grow: nur gießen, kein Dünger und kein pH-Messen nötig.", link: "https://dopemix.de/", partner: false };
    if (v) return { titel: `${v.marke}-Dünger`, grund: `Alle Dünger von ${v.marke} für dein Düngeschema, als Einzelflaschen oder im Set.`, link: shop(v.marke) };
    return { titel: "Dünger", grund: "Bio- oder Mineraldünger für Erde, Coco und Hydro, von BioBizz bis CANNA.", link: shop("dünger") };
  }

  function anzeigen() {
    let produkte = (EMPFEHLUNGEN[ziel.dataset.seite] || []).filter(p => p.link || vorschau);
    if ((ziel.dataset.seite === "duenger" || ziel.dataset.seite === "dwc")) produkte = [duengerDerMarke(), ...produkte];
    if (produkte.length === 0) return; // nichts eingetragen → Kasten bleibt unsichtbar

    ziel.className = "card";
    ziel.innerHTML = `
    <div class="anzeige-kopf">
      <h2>Passende Ausrüstung</h2>
      <span class="anzeige-label">Anzeige</span>
    </div>
    <div class="empfehlungen">
      ${produkte.map(p => `
        <a class="empfehlung" href="${sicher(p.link || "#")}" target="_blank" rel="${p.partner === false ? "noopener" : "sponsored nofollow noopener"}">
          <b>${sicher(p.titel)}${p.partner === false ? "" : " *"}</b>
          <span>${sicher(p.grund)}</span>
          <em>Ansehen →</em>
        </a>`).join("")}
    </div>
    <p class="werbehinweis">* Affiliate-Link: Wenn du über diesen Link kaufst, erhalten wir eine kleine Provision. Für dich ändert sich am Preis nichts.</p>`;
  }

  anzeigen();
  const auswahl = document.getElementById("vorlage");
  if (auswahl && (ziel.dataset.seite === "duenger" || ziel.dataset.seite === "dwc")) {
    auswahl.addEventListener("change", anzeigen);
    auswahl.addEventListener("input", anzeigen);
    window.addEventListener("load", anzeigen); // nach gemerkten Werten / geteilten Links
  }
})();

// ------------------------------------------------------------
// Empfehlung passend zum Ergebnis (erscheint direkt in der Ergebnis-Karte)
// Nur, wenn das Ergebnis ein konkretes Problem zeigt, das ein Produkt löst.
// ------------------------------------------------------------
(function () {
  const seite = (document.getElementById("empfehlungen") || {}).dataset?.seite;
  if (!seite || document.documentElement.lang === "en") return;
  const statusKlasse = () => { const s = document.getElementById("status"); return s ? ["low", "ok", "high"].find(k => s.classList.contains(k)) : null; };
  const text = id => (document.getElementById(id) || {}).textContent || "";

  const REGELN = {
    vpd: () => statusKlasse() === "high"
        ? { titel: "Luftbefeuchter", grund: "Deine Luft ist zu trocken. Ein Luftbefeuchter bringt den VPD in den Idealbereich.", link: shop("luftbefeuchter") }
      : statusKlasse() === "low"
        ? { titel: "Luftentfeuchter", grund: "Deine Luft ist zu feucht. Ein Entfeuchter senkt die Luftfeuchte und beugt Schimmel vor.", link: shop("luftentfeuchter") }
      : null,
    licht: () => {
      if (statusKlasse() !== "low") return null;
      const m = text("tipp").match(/ca\. ([\d.]+)–([\d.]+) echte Watt/);
      return { titel: m ? `LED mit ${m[1]}–${m[2]} W` : "Stärkere LED-Growlampe",
               grund: m ? "So viel echte Leistung braucht dein Zelt laut Rechner. Achte auf die echte Wattzahl, nicht auf die Werbeangabe." : "Deine Lampe ist für das Zelt zu schwach.", link: shop("led") };
    },
    zelt: () => {
      const mm = (text("luefter").match(/\d+/) || [])[0];
      if (!mm) return null;
      return { titel: `Rohrlüfter ${mm} mm + Aktivkohlefilter`, grund: `Genau diese Größe empfiehlt der Rechner für dein Zelt. Lüfter und Filter brauchen denselben Anschluss (${mm} mm).`, link: shop(`rohrlüfter ${mm}`) };
    },
    diagnose: () => {
      const top = (document.querySelector("#ergebnis b") || {}).textContent || "";
      const KARTE = [
        [/Spinnmilben/, "Raubmilben & Neemöl", "Gegen Spinnmilben helfen Raubmilben als Nützlinge oder Neemöl im Wachstum.", "raubmilben"],
        [/Trauermücken/, "Gelbtafeln & Nematoden", "Gelbtafeln fangen die Mücken, Nematoden bekämpfen die Larven in der Erde.", "gelbtafel"],
        [/pH-Wert/, "pH-Messgerät", "Ohne Messen ist der pH-Wert reine Glückssache. Ein digitales pH-Messgerät klärt das in Sekunden.", "ph messgerät"],
        [/Überdüngung|Zu viel Stickstoff/, "EC-Messgerät", "Zeigt, wie stark deine Nährlösung wirklich ist, damit du nicht überdüngst.", "ec messgerät"],
        [/Magnesium|Calcium/, "CalMag", "Ergänzt Calcium und Magnesium, besonders bei weichem Wasser oder Coco.", "calmag"],
        [/Stickstoffmangel|Eisen|Kalium/, "Dünger", "Passender Dünger für deine Phase, mit dem Dünger-Rechner richtig dosiert.", "dünger"],
        [/Grauschimmel|Mehltau/, "Luftentfeuchter", "Schimmel mag feuchte, stehende Luft. Ein Entfeuchter senkt die Luftfeuchte.", "luftentfeuchter"],
        [/Zu viel gegossen/, "Feuchtigkeitsmesser", "Zeigt, ob der Topf wirklich Wasser braucht.", "feuchtigkeitsmesser"],
        [/Hitzestress/, "Thermo-Hygrometer", "Behalte Temperatur und Luftfeuchte im Zelt immer im Blick.", "hygrometer"]
      ];
      const t = KARTE.find(([re]) => re.test(top));
      return t ? { titel: t[1], grund: t[2], link: shop(t[3]) } : null;
    }
  };
  REGELN.klima = () => {
    const k = (document.querySelector(".card.ergebnis") || {}).dataset || {};
    if (k.bedarf === "heizen") return { titel: `Heizung mit ca. ${k.heizung} W`, grund: "So viel Heizleistung braucht dein Zelt laut Rechner. Am besten mit Thermostat, damit sie nur bei Kälte läuft.", link: shop("heizung") };
    if (k.bedarf === "abluft") return { titel: "Stärkerer Rohrlüfter + Aktivkohlefilter", grund: `Dein Zelt braucht ca. ${k.abluft} m³/h echte Abluft. Ein EC-Lüfter mit Controller regelt sie nach Temperatur.`, link: shop("ec rohrlüfter") };
    if (k.bedarf === "klima") return { titel: "Mobiles Klimagerät", grund: "Dein Raum ist selbst zu warm, Abluft allein kühlt hier nicht mehr.", link: shop("klimagerät") };
    return null;
  };
  REGELN.dwc = () => {
    const wt = (document.getElementById("wtBox") || {}).dataset?.stufe;
    if (wt === "heiss" || wt === "warm") return { titel: "Wasserkühler / Chiller", grund: "Dein Tankwasser ist zu warm. Warmes Wasser hält wenig Sauerstoff, ein Kühler schützt vor Wurzelfäule.", link: shop("wasserkühler") };
    const st = statusKlasse();
    if (st === "low") return { titel: "pH-Plus", grund: "Dein pH ist zu sauer. Mit pH-Plus hebst du ihn in kleinen Schritten auf 5,5–6,0.", link: shop("ph plus") };
    if (st === "high") return { titel: "pH-Minus", grund: "Dein pH ist zu hoch. Mit pH-Minus senkst du ihn in kleinen Schritten auf 5,5–6,0.", link: shop("ph minus") };
    return null;
  };
  const regel = REGELN[seite];
  if (!regel) return;
  const sicher = t => String(t).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));

  function zeigen() {
    const karte = document.querySelector(".card.ergebnis");
    if (!karte) return;
    let box = karte.querySelector(".kontext-tipp");
    const e = regel();
    if (!e) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement("div"); box.className = "kontext-tipp";
      const leiste = karte.querySelector(".teilen-leiste");
      leiste ? leiste.before(box) : karte.appendChild(box);
    }
    box.innerHTML = `<div class="kontext-kopf"><span>Passt zu deinem Ergebnis</span><span class="anzeige-label">Anzeige</span></div>
      <a href="${sicher(e.link)}" target="_blank" rel="sponsored nofollow noopener"><b>${sicher(e.titel)} *</b><span>${sicher(e.grund)}</span><em>Im Shop ansehen →</em></a>`;
  }
  const spaeter = () => setTimeout(zeigen, 60);
  document.addEventListener("input", spaeter);
  document.addEventListener("change", spaeter);
  document.addEventListener("click", spaeter);
  window.addEventListener("load", spaeter);
  spaeter();
})();

