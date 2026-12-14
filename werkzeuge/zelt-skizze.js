// Zelt-Skizze für Reel, Story und Beitrag: Wo kommen Handy, Ladekabel und Thermometer hin?
// Nutzbar im Browser (window.ZELT_SKIZZE) und in Node (require).
// skizze({ licht, schritte, welle, aussen, schwarz, alarm }) → SVG-Text (viewBox 0 0 600 760)
//   schritte: wie viele Beschriftungen (0–5) sichtbar sind; welle: 0..1 Animationsphase
(function (wurzel) {
  "use strict";
  const BESCHRIFTUNG = [
    { x: 90, y: 250, tx: 24, ty: 150, nr: "1", t: "Altes Handy an die Stange", t2: "Kamera auf die Pflanzen" },
    { x: 80, y: 520, tx: 18, ty: 600, nr: "2", t: "Ladekabel dran", t2: "Strom immer an" },
    { x: 400, y: 452, tx: 330, ty: 520, nr: "3", t: "Thermometer auf", t2: "Höhe der Spitzen" },
    { x: 534, y: 150, tx: 300, ty: 250, nr: "4", t: "WLAN: Werte aufs", t2: "eigene Handy" },
  ];
  function blatt(x, y, g, w, farbe) {
    let s = "";
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 24, l = g * (1 - Math.abs(i - 3) * 0.16); s += `<ellipse cx="0" cy="${-l / 2}" rx="${l * 0.15}" ry="${l / 2}" transform="rotate(${a})"/>`; }
    return `<g transform="translate(${x} ${y}) rotate(${w})" fill="${farbe}">${s}</g>`;
  }
  function pflanze() {
    let s = `<path d="M300 690 C 302 620, 298 540, 300 450" stroke="#4d8a3a" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    const knoten = [[660, 70], [620, 64], [580, 58], [540, 50], [500, 42], [465, 34]];
    knoten.forEach(([y, g], i) => { const seite = i % 2 ? 1 : -1; s += blatt(300 + seite * 4, y, g, seite * 62, "#5fae4a"); });
    s += blatt(300, 452, 30, 0, "#6cbf55");
    s += `<path d="M232 690 h136 l-14 44 h-108z" fill="#5a4030"/><rect x="226" y="684" width="148" height="12" rx="4" fill="#6e4f39"/>`;
    return s;
  }
  function skizze(o) {
    o = Object.assign({ licht: true, schritte: 4, welle: 0, aussen: true, schwarz: true, alarm: false, en: false, schrift: 1 }, o || {});
    const f = o.schrift;
    const t = (de, en) => (o.en ? en : de);
    const w = o.welle;
    let s = `<defs>
      <linearGradient id="zsInnen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2b20"/><stop offset="1" stop-color="#0e1812"/></linearGradient>
      <linearGradient id="zsKegel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4ffe6" stop-opacity=".35"/><stop offset="1" stop-color="#f4ffe6" stop-opacity="0"/></linearGradient>
      <filter id="zsGlow"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
    // Zelt
    s += `<rect x="60" y="40" width="480" height="700" rx="14" fill="url(#zsInnen)" stroke="#3a5a46" stroke-width="5"/>
      <line x1="60" y1="60" x2="540" y2="60" stroke="#8aa595" stroke-width="5" opacity=".7"/>
      <line x1="72" y1="44" x2="72" y2="736" stroke="#8aa595" stroke-width="6" opacity=".6"/><line x1="528" y1="44" x2="528" y2="736" stroke="#8aa595" stroke-width="6" opacity=".6"/>`;
    // Lampe + Lichtkegel
    if (o.licht) s += `<path d="M150 108 L450 108 L520 690 L80 690 Z" fill="url(#zsKegel)"/>`;
    s += `<line x1="200" y1="60" x2="200" y2="96" stroke="#8aa595" stroke-width="2"/><line x1="400" y1="60" x2="400" y2="96" stroke="#8aa595" stroke-width="2"/>
      <rect x="140" y="94" width="320" height="18" rx="6" fill="#2a3a2f"/>`;
    if (o.licht) s += `<rect x="150" y="104" width="300" height="10" rx="5" fill="#d7f5a8" filter="url(#zsGlow)"/>` + Array.from({ length: 10 }, (_, i) => `<circle cx="${165 + i * 30}" cy="109" r="4" fill="#f4ffe6"/>`).join("");
    // Abluft oben rechts
    s += `<circle cx="490" cy="80" r="16" fill="#2a3a2f" stroke="#8aa595" stroke-width="3"/><path d="M490 64 v-30" stroke="#8aa595" stroke-width="10" opacity=".5"/>`;
    s += pflanze();
    // Handy an der linken Stange, schräg zur Pflanze
    s += `<g transform="translate(78 300) rotate(-18)">
        <rect x="-10" y="-8" width="20" height="16" rx="3" fill="#8aa595"/>
        <rect x="6" y="-56" width="62" height="118" rx="12" fill="#0b0f0c" stroke="#9be15d" stroke-width="3"/>
        <rect x="11" y="-48" width="52" height="102" rx="7" fill="${o.schwarz ? "#000" : "#132018"}"/>
        ${o.schwarz ? `<text x="37" y="40" font-size="9" fill="#1d2a20" text-anchor="middle" font-family="sans-serif">läuft</text>` : `<text x="37" y="0" font-size="10" fill="#9be15d" text-anchor="middle" font-family="sans-serif">Zelt-</text><text x="37" y="13" font-size="10" fill="#9be15d" text-anchor="middle" font-family="sans-serif">wächter</text>`}
        <circle cx="54" cy="-44" r="4" fill="#3a5a46"/></g>`;
    // Blickfeld der Kamera
    s += `<path d="M118 268 L300 430 M118 268 L360 660 " stroke="#9be15d" stroke-width="2" stroke-dasharray="6 8" opacity="${0.35 + 0.25 * Math.sin(w * Math.PI * 2)}"/>`;
    // Ladekabel die Stange runter nach draußen
    s += `<path d="M96 355 C 96 420, 76 440, 76 520 L76 735 C 76 750, 60 752, 40 752" stroke="#d9d9d9" stroke-width="4" fill="none"/>
      <rect x="18" y="742" width="26" height="18" rx="4" fill="#d9d9d9"/><text x="31" y="738" font-size="16" text-anchor="middle">⚡</text>`;
    // Xiaomi-Thermometer an einer Schnur, auf Höhe der Spitzen
    s += `<line x1="410" y1="60" x2="410" y2="396" stroke="#bbb" stroke-width="2"/>
      <g transform="translate(410 420)"><rect x="-34" y="-28" width="68" height="62" rx="12" fill="#f4f4f0" stroke="#ccc" stroke-width="2"/>
        <rect x="-26" y="-20" width="52" height="40" rx="4" fill="#c8d0c4"/><text x="0" y="-2" font-size="15" font-weight="700" text-anchor="middle" fill="#222" font-family="sans-serif">24.3°</text>
        <text x="0" y="14" font-size="11" text-anchor="middle" fill="#222" font-family="sans-serif">${o.alarm ? "72%" : "61%"}</text></g>`;
    // Bluetooth-Wellen Sensor → Handy
    for (let i = 0; i < 3; i++) {
      const f = ((w + i / 3) % 1), x = 372 - f * 230, y = 410 - f * 120, a = 1 - f;
      s += `<text x="${x}" y="${y}" font-size="${16 + 6 * (1 - f)}" fill="#6aa8ff" opacity="${a.toFixed(2)}" text-anchor="middle" font-family="sans-serif">ᛒ</text>`;
    }
    // WLAN nach draußen + eigenes Handy
    if (o.aussen) {
      for (let i = 0; i < 3; i++) {
        const r = 14 + ((w * 3 + i) % 3) * 16;
        s += `<path d="M ${150 - r * .7} ${232 - r * .7} A ${r} ${r} 0 0 1 ${150 + r * .7} ${232 - r * .7}" stroke="#9be15d" stroke-width="3" fill="none" opacity="${(1 - ((w * 3 + i) % 3) / 3).toFixed(2)}"/>`;
      }
      s += `<path d="M150 200 C 260 60, 470 30, 560 120" stroke="#9be15d" stroke-width="2.5" stroke-dasharray="4 10" fill="none" opacity=".7"/>
        <g transform="translate(560 170)"><rect x="-26" y="-50" width="52" height="96" rx="10" fill="#0b0f0c" stroke="#d7f5a8" stroke-width="3"/>
          <rect x="-21" y="-43" width="42" height="80" rx="6" fill="#132018"/><circle cx="0" cy="-20" r="9" fill="${o.alarm ? "#e0704f" : "#5fbf5a"}"/>
          <rect x="-14" y="-4" width="28" height="5" rx="2" fill="#9be15d" opacity=".7"/><rect x="-14" y="6" width="20" height="5" rx="2" fill="#9be15d" opacity=".5"/><rect x="-14" y="16" width="24" height="5" rx="2" fill="#9be15d" opacity=".4"/></g>`;
    }
    // Beschriftungen
    BESCHRIFTUNG.slice(0, o.schritte).forEach((b, i) => {
      const texte = o.en ? [["Old phone on the pole", "camera on the plants"], ["Charger plugged in", "power always on"], ["Thermometer at", "canopy height"], ["Wi-Fi: readings to", "your own phone"]][i] : [b.t, b.t2];
      s += `<g font-family="sans-serif"><line x1="${b.x}" y1="${b.y}" x2="${b.tx + 20}" y2="${b.ty + 4}" stroke="#f1c36b" stroke-width="2"/>
        <rect x="${b.tx + 16}" y="${b.ty - 22 * f}" width="${Math.max(texte[0].length, texte[1].length) * 10 * f + 18}" height="${50 * f}" rx="10" fill="#0b120d" opacity=".85"/>
        <circle cx="${b.tx}" cy="${b.ty}" r="${17 * Math.min(f, 1.2)}" fill="#f1c36b"/><text x="${b.tx}" y="${b.ty + 7}" font-size="${20 * Math.min(f, 1.2)}" font-weight="700" text-anchor="middle" fill="#0b120d">${b.nr}</text>
        <text x="${b.tx + 24}" y="${b.ty - 2 * f}" font-size="${19 * f}" font-weight="700" fill="#f4ffe6">${texte[0]}</text><text x="${b.tx + 24}" y="${b.ty + 22 * f}" font-size="${17 * f}" fill="#c9dccd">${texte[1]}</text></g>`;
    });
    return `<svg viewBox="0 0 600 770" xmlns="http://www.w3.org/2000/svg" width="100%">${s}</svg>`;
  }
  const api = { skizze };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else wurzel.ZELT_SKIZZE = api;
})(typeof window !== "undefined" ? window : this);
