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

const EMPFEHLUNGEN = {
  vpd: [
    { titel: "Digitales Thermo-Hygrometer", grund: "Misst Temperatur und Luftfeuchte im Zelt, die Grundlage für jeden VPD-Wert.", link: "" },
    { titel: "Infrarot-Thermometer",        grund: "Misst die echte Blatttemperatur, damit dein VPD noch genauer wird.", link: "" },
    { titel: "Luftbefeuchter",              grund: "Hilft, wenn dein VPD zu hoch ist (Luft zu trocken).", link: "" },
    { titel: "Luftentfeuchter",             grund: "Hilft, wenn dein VPD zu niedrig ist (Luft zu feucht), und beugt Schimmel vor.", link: "" }
  ],
  strom: [
    { titel: "Steckdosen-Strommessgerät",   grund: "Zeigt den echten Verbrauch deiner Geräte in Watt, damit die Rechnung exakt wird.", link: "" },
    { titel: "Dimmbare LED-Growlampe",      grund: "Spart gegenüber NDL deutlich Strom und lässt sich an die Phase anpassen.", link: "" },
    { titel: "EC-Rohrlüfter mit Regler",    grund: "Läuft nur so stark wie nötig und verbraucht weniger als ein Lüfter ohne Regelung.", link: "" },
    { titel: "Digitale Zeitschaltuhr",      grund: "Schaltet Lampe und Umluft zuverlässig nach deinem Lichtplan.", link: "" }
  ],
  duenger: [
    { titel: "pH-Messgerät (digital)",      grund: "Unverzichtbar: Der pH-Wert entscheidet, ob die Pflanze den Dünger aufnehmen kann.", link: "" },
    { titel: "pH-Minus / pH-Plus",          grund: "Zum Einstellen des pH-Werts nach dem Mischen.", link: "" },
    { titel: "Dosierspritzen-Set",          grund: "Für genaue Mengen unter 5 ml, eine Spritze pro Dünger.", link: "" },
    { titel: "EC-Messgerät",                grund: "Zeigt, wie stark deine Nährlösung wirklich ist.", link: "" }
  ],
  licht: [
    { titel: "Dimmbare LED-Growlampe",      grund: "Effiziente Vollspektrum-LED mit Dimmer, passend für die Größe deines Zelts.", link: "" },
    { titel: "Growzelt mit Reflexion",      grund: "Reflektierende Innenwände bringen mehr Licht zu den Pflanzen.", link: "" },
    { titel: "Lampenaufhängung (Rollen)",   grund: "Damit stellst du die Höhe der Lampe stufenlos ein.", link: "" },
    { titel: "Digitale Zeitschaltuhr",      grund: "Sorgt für exakte Lichtzeiten, z. B. 18/6 oder 12/12.", link: "" }
  ],
  zelt: [
    { titel: "Growzelt (passende Größe)",   grund: "Lichtdicht, mit reflektierenden Wänden und fertigen Öffnungen für Abluft und Kabel.", link: "" },
    { titel: "EC-Rohrlüfter mit Regler",    grund: "Leise, sparsam und stufenlos regelbar, im passenden Rohrdurchmesser.", link: "" },
    { titel: "Aktivkohlefilter",            grund: "Hält Gerüche im Zelt. Muss zur Leistung und zum Anschluss des Lüfters passen.", link: "" },
    { titel: "Clip-Ventilator",             grund: "Sorgt für Umluft im Zelt und stärkt die Stängel.", link: "" }
  ],
  giessen: [
    { titel: "Hängewaage / Kofferwaage",    grund: "Für die Wiege-Methode: zeigt genau, wann der Topf wieder Wasser braucht.", link: "" },
    { titel: "Bodenfeuchtemesser",          grund: "Misst die Feuchte tiefer im Topf, wo du nicht hinfühlen kannst.", link: "" },
    { titel: "Gießkanne mit Literskala",    grund: "Damit gibst du genau die berechnete Menge.", link: "" },
    { titel: "Untersetzer mit Rand",        grund: "Fängt das Ablaufwasser auf, damit die Töpfe nicht im Wasser stehen.", link: "" }
  ],
  ec: [
    { titel: "EC-Messgerät",                grund: "Zeigt den EC deines Wassers und der fertigen Nährlösung.", link: "" },
    { titel: "Osmoseanlage",                grund: "Erzeugt weiches Wasser mit EC nahe 0 zum Mischen.", link: "" },
    { titel: "CalMag",                      grund: "Ergänzt Kalzium und Magnesium bei Osmose- oder sehr weichem Wasser.", link: "" },
    { titel: "Kalibrierlösung",             grund: "Damit dein EC-Messgerät genau bleibt.", link: "" }
  ],
  kosten: [
    { titel: "Steckdosen-Strommessgerät",   grund: "Zeigt den echten Stromverbrauch deiner Geräte, die Basis für die Kostenrechnung.", link: "" },
    { titel: "Effiziente LED-Growlampe",    grund: "Spart beim größten laufenden Kostenpunkt, dem Strom.", link: "" }
  ],
  trocknung: [
    { titel: "Trocknungsnetz",              grund: "Platzsparendes Trocknen mit guter Luftzirkulation.", link: "" },
    { titel: "Mini-Hygrometer für Gläser",  grund: "Überwacht die Luftfeuchte beim Fermentieren.", link: "" },
    { titel: "Einmachgläser (Bügelglas)",   grund: "Zum luftdichten Lagern und Fermentieren.", link: "" },
    { titel: "Feuchtigkeitsregulierer 62 %", grund: "Hält die Luftfeuchte im Glas konstant.", link: "" }
  ],
  diagnose: [
    { titel: "pH-Messgerät (digital)",      grund: "Der wichtigste Check bei fast allen Mangel-Symptomen.", link: "" },
    { titel: "EC-Messgerät",                grund: "Zeigt, ob du zu viel oder zu wenig düngst.", link: "" },
    { titel: "Lupe / Taschenmikroskop",     grund: "Damit erkennst du Spinnmilben, Eier und Trichome.", link: "" },
    { titel: "Gelbtafeln",                  grund: "Fangen Trauermücken und zeigen früh, ob du ein Problem hast.", link: "" }
  ],
  ernte: [
    { titel: "Taschenmikroskop (60–100x)",  grund: "Damit erkennst du, ob die Trichome klar, milchig oder bernsteinfarben sind.", link: "" },
    { titel: "Trocknungsnetz",              grund: "Platzsparendes Trocknen der Ernte mit guter Luftzirkulation.", link: "" },
    { titel: "Mini-Hygrometer für Gläser",  grund: "Überwacht die Luftfeuchte beim Fermentieren in Einmachgläsern.", link: "" },
    { titel: "Einmachgläser (Bügelglas)",   grund: "Zum luftdichten Lagern und Fermentieren nach dem Trocknen.", link: "" }
  ]
};

// ------------------------------------------------------------
// Ab hier: Anzeige auf der Seite (muss normalerweise nicht geändert werden)
// ------------------------------------------------------------
(function () {
  const ziel = document.getElementById("empfehlungen");
  if (!ziel) return;

  const vorschau = new URLSearchParams(location.search).has("vorschau");
  const produkte = (EMPFEHLUNGEN[ziel.dataset.seite] || [])
    .filter(p => p.link || vorschau);

  if (produkte.length === 0) return; // nichts eingetragen → Kasten bleibt unsichtbar

  const sicher = t => String(t).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));

  ziel.className = "card";
  ziel.innerHTML = `
    <div class="anzeige-kopf">
      <h2>Passende Ausrüstung</h2>
      <span class="anzeige-label">Anzeige</span>
    </div>
    <div class="empfehlungen">
      ${produkte.map(p => `
        <a class="empfehlung" href="${sicher(p.link || "#")}" target="_blank" rel="sponsored nofollow noopener">
          <b>${sicher(p.titel)} *</b>
          <span>${sicher(p.grund)}</span>
          <em>Ansehen →</em>
        </a>`).join("")}
    </div>
    <p class="werbehinweis">* Affiliate-Link: Wenn du über diesen Link kaufst, erhalten wir eine kleine Provision. Für dich ändert sich am Preis nichts.</p>`;
})();
