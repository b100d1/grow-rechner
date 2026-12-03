// ============================================================
// GROW-RECHNER – Kleine Zeichnungen zu den Symptomen der Mangel-Diagnose (DE + EN)
// ============================================================
// Setzt neben jedes Symptom ein SVG, das das typische Muster zeigt.
// Eigene Zeichnungen, keine fremden Bilder.
// ============================================================

(function () {
  const G = "#6aa84f", D = "#2f5e3b", Y = "#e6c443", B = "#8a5a2b", P = "#dfe9b8", W = "#f3f3ee", L = "#7d4a92", ST = "#4f7a3a";

  // Blatt (spitz) mit Mittelrippe, gedreht um (cx, cy)
  const blatt = (cx, cy, len, winkel, farbe, extra = "") =>
    `<g transform="translate(${cx} ${cy}) rotate(${winkel})"><path d="M0 0 C${len * .25} ${-len * .34} ${len * .7} ${-len * .3} ${len} 0 C${len * .7} ${len * .3} ${len * .25} ${len * .34} 0 0Z" fill="${farbe}" stroke="rgba(0,0,0,.18)" stroke-width=".6"/><path d="M0 0 L${len * .92} 0" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>${extra}</g>`;

  // Pflanze: Stängel + 3 Blattpaare (oben, mitte, unten)
  const pflanze = ({ oben = G, mitte = G, unten = G, haengen = false, stiel = ST, lang = false, licht = false } = {}) => {
    const h = lang ? [8, 20, 32] : [12, 21, 30], w = haengen ? 35 : 0;
    let s = licht ? `<rect x="7" y="1" width="26" height="3" rx="1.5" fill="#f3d36b"/>` : "";
    s += `<path d="M20 38 L20 ${h[0] - 3}" stroke="${stiel}" stroke-width="${stiel === ST ? 2.2 : 3.4}" stroke-linecap="round"/>`;
    [[h[0], oben, 11], [h[1], mitte, 14], [h[2], unten, 16]].forEach(([y, f, l]) => {
      s += blatt(20, y, l, -160 + w, f) + blatt(20, y, l, -20 - w, f);
    });
    return s + blatt(20, h[0] - 2, 9, -90, oben);
  };

  // Einzelnes großes Blatt mit Adern
  const grossBlatt = (fuell, { adern = "rgba(0,0,0,.18)", aderBreite = 1, rand = null, spitze = null, punkte = "", oben = "" } = {}) => {
    let s = `<path id="b" d="M20 38 C8 28 8 12 20 2 C32 12 32 28 20 38Z" fill="${fuell}"${rand ? ` stroke="${rand}" stroke-width="3.2"` : ""}/>`;
    if (spitze) s += `<path d="M20 2 C24.5 5.5 26.5 8.5 27.6 11 L12.4 11 C13.5 8.5 15.5 5.5 20 2Z" fill="${spitze}"/>`;
    s += `<path d="M20 37 L20 4 M20 30 L13 24 M20 30 L27 24 M20 22 L13.5 16 M20 22 L26.5 16 M20 14 L16 10 M20 14 L24 10" stroke="${adern}" stroke-width="${aderBreite}" fill="none" stroke-linecap="round"/>`;
    return s + punkte + oben;
  };
  const punkteAus = (liste, farbe, r = 1.3) => liste.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${farbe}"/>`).join("");

  const BILDER = {
    s_gelb_unten: pflanze({ unten: Y, mitte: "#b9c95a" }),
    s_gelb_neu: pflanze({ oben: P }),
    s_gelb_adern: grossBlatt(Y, { adern: G, aderBreite: 2.2 }),
    s_dunkelgruen: grossBlatt(D, { oben: `<path d="M15 12 C17 9 19 8 21 7" stroke="rgba(255,255,255,.55)" stroke-width="1.6" fill="none" stroke-linecap="round"/>` }),
    s_gebleicht: pflanze({ oben: W, licht: true }),
    s_spitzen: grossBlatt(G, { spitze: B }),
    s_raender: grossBlatt(G, { rand: "#b98a3a" }),
    s_flecken: grossBlatt(G, { punkte: punkteAus([[16, 14], [23, 18], [18, 24], [24, 28], [15, 30], [22, 10]], B, 1.8) }),
    s_krallen: `<path d="M8 30 C12 10 28 6 33 14 C35 18 33 24 30 27" fill="none" stroke="${D}" stroke-width="6" stroke-linecap="round"/><path d="M8 30 C12 10 28 6 33 14 C35 18 33 24 30 27" fill="none" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>`,
    s_taco: `<path d="M6 14 C12 34 28 34 34 14 C28 22 12 22 6 14Z" fill="${G}"/><path d="M6 14 C12 22 28 22 34 14" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1"/><path d="M6 14 C10 9 12 9 14 12 M34 14 C30 9 28 9 26 12" stroke="${G}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    s_haengen: pflanze({ haengen: true }),
    s_langsam: `<path d="M20 38 L20 28" stroke="${ST}" stroke-width="2" stroke-linecap="round"/>` + blatt(20, 30, 8, -155, G) + blatt(20, 30, 8, -25, G) + blatt(20, 27, 5, -90, G) + `<path d="M4 38 L36 38" stroke="#8a7a5a" stroke-width="2"/>`,
    s_gestreckt: pflanze({ lang: true }),
    s_lila: pflanze({ stiel: L }),
    s_punkte: grossBlatt(G, { punkte: punkteAus([[15, 12], [19, 9], [23, 13], [17, 18], [22, 20], [25, 24], [15, 24], [19, 28], [23, 31], [17, 33], [26, 17], [14, 19]], "#eef5d8", 1) + `<path d="M27 6 L35 2 M29 9 L37 7" stroke="rgba(120,120,120,.7)" stroke-width=".7"/>` }),
    s_mehltau: grossBlatt(G, { punkte: `<ellipse cx="17" cy="16" rx="4" ry="3" fill="${W}" opacity=".9"/><ellipse cx="24" cy="24" rx="4.5" ry="3" fill="${W}" opacity=".9"/><ellipse cx="18" cy="29" rx="3" ry="2.2" fill="${W}" opacity=".85"/>` }),
    s_grau: `<ellipse cx="20" cy="21" rx="10" ry="14" fill="#9cbc6a"/><ellipse cx="22" cy="23" rx="5.5" ry="6.5" fill="#8a8a86"/><ellipse cx="21" cy="25" rx="3" ry="3.5" fill="#6b5a46"/>`,
    s_fliegen: `<path d="M4 38 L36 38 L33 30 L7 30Z" fill="#7a5a3a"/>` + [[12, 18], [22, 12], [28, 21]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="1.2" fill="#222"/><path d="M${x - 1} ${y - 1} l-2.5 -2.5 M${x + 1} ${y - 1} l2.5 -2.5" stroke="#555" stroke-width=".7"/>`).join(""),
    s_nass: `<path d="M8 16 L32 16 L29 38 L11 38Z" fill="#4a3a2a"/><path d="M9 17 L31 17" stroke="#5a7fa8" stroke-width="2.5"/><path d="M20 4 C17 9 16 11 16 12.5 A4 4 0 0 0 24 12.5 C24 11 23 9 20 4Z" fill="#5a9ad8"/>`,
    s_trocken: `<path d="M8 16 L32 16 L29 38 L11 38Z" fill="#c9a77a"/><path d="M13 22 L17 26 L15 31 M24 20 L22 25 L26 29" stroke="#8a6a44" stroke-width="1" fill="none"/>`
  };

  document.querySelectorAll(".symptome input[type=checkbox]").forEach(cb => {
    const svg = BILDER[cb.id];
    if (!svg) return;
    cb.insertAdjacentHTML("afterend", `<svg class="sym-bild" viewBox="0 0 40 40" aria-hidden="true">${svg}</svg>`);
  });
})();
