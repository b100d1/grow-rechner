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

// DryFerm-Partnerprogramm (5 % Provision, 30 Tage Cookie). Gutscheincode DANIEL = 5 % Rabatt für Besucher.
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
    { titel: "DryFerm Bag: Trocknen & Fermentieren im Beutel", grund: "Trocknet und fermentiert in einem Schritt, ohne Gläser lüften. Mit Code DANIEL sparst du 5 %.", link: DRYFERM },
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
  ernte: [
    { titel: "DryFerm Harvest-Kit", grund: "Beutel, Clips und Trimmschere für Trocknen und Fermentieren. Mit Code DANIEL sparst du 5 %.", link: DRYFERM },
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
    if (ziel.dataset.seite === "duenger") produkte = [duengerDerMarke(), ...produkte];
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
  if (auswahl && ziel.dataset.seite === "duenger") {
    auswahl.addEventListener("change", anzeigen);
    auswahl.addEventListener("input", anzeigen);
    window.addEventListener("load", anzeigen); // nach gemerkten Werten / geteilten Links
  }
})();
