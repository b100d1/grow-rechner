// Eigene Strich-Icons (selbst gezeichnet, 64×64) für Reels und Karussells.
// Browser: <script src="../insta-icons.js"> → window.INSTA_ICONS. Node: require("./insta-icons.js").
(function (g) {
  const P = {
    tropfen: '<path d="M32 7C32 7 13 28 13 40a19 19 0 0 0 38 0C51 28 32 7 32 7z"/><path d="M23 42a9 9 0 0 0 9 9"/>',
    lampe: '<path d="M32 5v10"/><path d="M11 15h42l-5 11H16z"/><path d="M21 34l-5 11M32 34v13M43 34l5 11"/>',
    thermometer: '<path d="M26 38V12a6 6 0 0 1 12 0v26a11 11 0 1 1-12 0z"/><path d="M32 20v24"/><path d="M44 14h6M44 22h4M44 30h6"/>',
    blatt: '<path d="M32 57V30"/><path d="M32 35C19 35 11 27 11 14c13 0 21 8 21 21z"/><path d="M32 31c0-13 8-21 21-21 0 13-8 21-21 21z"/>',
    kalender: '<rect x="9" y="13" width="46" height="42" rx="6"/><path d="M9 26h46M21 7v11M43 7v11"/><path d="M19 36h6M30 36h6M41 36h4M19 45h6M30 45h6"/>',
    uhr: '<circle cx="32" cy="33" r="23"/><path d="M32 20v13l9 6"/>',
    schere: '<circle cx="18" cy="47" r="8"/><circle cx="46" cy="47" r="8"/><path d="M23 41L49 7M41 41L15 7"/>',
    flasche: '<path d="M26 5h12v9l6 8v30a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6V22l6-8z"/><path d="M20 32h24M20 44h24"/>',
    messgeraet: '<rect x="22" y="5" width="20" height="38" rx="5"/><path d="M28 43v10a4 4 0 0 0 8 0V43"/><rect x="27" y="11" width="10" height="8" rx="1.5"/><path d="M28 27h8M28 33h8"/>',
    wolke: '<path d="M18 44a10 10 0 0 1 0-20 14 14 0 0 1 27-4 11 11 0 0 1 1 24z"/><path d="M22 52l-2 5M33 52l-2 5M44 52l-2 5"/>',
    luefter: '<circle cx="32" cy="32" r="25"/><circle cx="32" cy="32" r="4"/><path d="M32 28c-2-8 2-14 8-14 2 6-2 12-8 14zM36 32c8-2 14 2 14 8-6 2-12-2-14-8zM32 36c2 8-2 14-8 14-2-6 2-12 8-14zM28 32c-8 2-14-2-14-8 6-2 12 2 14 8z"/>',
    mond: '<path d="M45 41A20 20 0 0 1 27 12a21 21 0 1 0 18 29z"/><path d="M47 14v6M44 17h6"/>',
    sonne: '<circle cx="32" cy="32" r="11"/><path d="M32 7v7M32 50v7M7 32h7M50 32h7M14 14l5 5M45 45l5 5M14 50l5-5M45 19l5-5"/>',
    biegen: '<path d="M16 57c0-22 10-32 34-34"/><path d="M50 23l-7-7M50 23l-7 7"/><path d="M8 57h22"/><circle cx="27" cy="34" r="3"/>',
    keim: '<ellipse cx="32" cy="47" rx="13" ry="9"/><path d="M32 38V22"/><path d="M32 27c-8 0-12-5-12-12 8 0 12 5 12 12zM32 24c0-7 4-12 12-12 0 7-4 12-12 12z"/>',
    glas: '<path d="M18 9h28l-3 45a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4z"/><path d="M20 27h24"/><path d="M30 38c2-3 4-3 6 0"/>',
    topf: '<path d="M12 25h40l-5 30H17z"/><path d="M9 18h46v7H9z"/><path d="M32 18V7"/>',
    lupe: '<circle cx="28" cy="28" r="17"/><path d="M41 41l15 15"/>',
    warn: '<path d="M32 7l27 48H5z"/><path d="M32 25v13M32 46v1"/>',
    haken: '<circle cx="32" cy="32" r="25"/><path d="M20 33l8 8 16-17"/>',
    birne: '<path d="M24 44c0-8-8-11-8-20a16 16 0 0 1 32 0c0 9-8 12-8 20z"/><path d="M25 50h14M27 56h10"/>',
    lesezeichen: '<path d="M18 7h28v50L32 45 18 57z"/>',
    senden: '<path d="M57 7L7 28l19 8 8 19z"/><path d="M26 36L57 7"/>',
    kamera: '<rect x="7" y="18" width="50" height="35" rx="6"/><circle cx="32" cy="35" r="10"/><path d="M22 18l4-8h12l4 8"/>',
    verbot: '<circle cx="32" cy="32" r="25"/><path d="M14 14l36 36"/>',
    erde: '<path d="M6 40c8-4 14-4 20 0s12 4 20 0 10-3 12-2"/><path d="M6 52c8-4 14-4 20 0s12 4 20 0 10-3 12-2"/><path d="M32 34V14"/><path d="M32 20c-7 0-11-4-11-10 7 0 11 4 11 10z"/>',
    wurzel: '<path d="M4 24c7-4 11-4 17 0s11 4 17 0 11-4 22 0" opacity=".6"/><path d="M32 22V12"/><path d="M32 15c-6 0-10-3-10-8 6 0 10 3 10 8zM32 13c0-5 4-8 10-8 0 5-4 8-10 8z"/><path d="M32 22c0 8-3 13-10 18-4 3-6 7-6 12M32 22c0 8 3 13 10 18 4 3 6 7 6 12M32 22v20c0 4-2 8-2 14M22 40c-5 0-8 2-11 5M42 40c5 0 8 2 11 5"/>',
    kaefer: '<ellipse cx="32" cy="36" rx="12" ry="16"/><path d="M32 20v32M24 14l4 6M40 14l-4 6M20 30l-8-4M20 40H10M20 48l-8 5M44 30l8-4M44 40h10M44 48l8 5"/>',
    blume: '<circle cx="32" cy="26" r="6"/><path d="M32 20c0-8 8-10 8-3 0 4-4 5-8 3zM38 26c8 0 10 8 3 8-4 0-5-4-3-8zM32 32c0 8-8 10-8 3 0-4 4-5 8-3zM26 26c-8 0-10-8-3-8 4 0 5 4 3 8z"/><path d="M32 32v25M32 48c-6 0-10-4-10-9 6 0 10 4 10 9z"/>',
    filter: '<rect x="18" y="6" width="28" height="52" rx="6"/><path d="M18 18h28M18 46h28M26 26v12M32 26v12M38 26v12"/>',
    waage: '<path d="M32 8v46M18 54h28M12 18h40"/><path d="M12 18L5 34h14zM52 18l-7 16h14z"/>',
    stern: '<path d="M32 7l7 16 17 2-13 11 4 17-15-9-15 9 4-17L8 25l17-2z"/>',
  };
  // Emojis aus den JSON-Dateien auf eigene Icons abbilden
  const EMOJI = { "🧪": "messgeraet", "💡": "lampe", "📅": "kalender", "🌿": "blatt", "🌡️": "thermometer", "🌡": "thermometer", "🚿": "tropfen", "💧": "tropfen", "📸": "kamera", "✂️": "schere", "🌱": "keim", "🪴": "topf", "⚖️": "waage", "🔍": "lupe", "🌙": "mond", "☀️": "sonne", "🐛": "kaefer", "🌸": "blume" };
  const REGELN = [
    [/\bph\b|kalibri|elektrode|messger/, "messgeraet"], [/schnitt|schneid|topping|fimm|schere|stutz/, "schere"],
    [/keim|samen|küchenpapier|sämling/, "keim"], [/biegen|binden|draht|lst\b|festmach|nachjust/, "biegen"],
    [/wurzel/, "wurzel"], [/milbe|mücke|schädling|käfer|läuse/, "kaefer"],
    [/nacht|dunkel/, "mond"], [/°c|temperatur|kalt|warm|thermometer|heiz|kühl|klima|winter/, "thermometer"],
    [/lampe|licht|led\b|ppfd|dli|watt|dimm/, "lampe"], [/stunde|uhr\b|zeitschalt/, "uhr"],
    [/woche|tage\b|tagen|tag\b|regelmäßig|kalender|datum|plan/, "kalender"],
    [/dünger|düng|calmag|nährstoff|ec\b|mangel/, "flasche"], [/lüfter|abluft|luftzug|umluft/, "luefter"],
    [/filter|aktivkohle|geruch/, "filter"], [/\btau\b|schimmel|luftfeuchte/, "wolke"],
    [/wasser|gieß|nass|lösung|tropf|feucht/, "tropfen"], [/glas|fermentier/, "glas"], [/topf|erde|coco|hydro|medium/, "topf"],
    [/ertrag|gramm|ernte|wiegen/, "waage"], [/blüte|blüh|trichom/, "blume"], [/foto|kamera|bild/, "kamera"],
    [/nicht|nie\b|verbot|falsch|fehler/, "warn"], [/messen|prüf|check|lupe|erkenn/, "lupe"],
  ];
  function iconFuer(text) {
    const t = String(text || "").replace(/<[^>]+>/g, " ").toLowerCase();
    for (const [re, name] of REGELN) if (re.test(t)) return name;
    return "blatt";
  }
  function svgIcon(name, groesse = 64, extra = "", staerke = 3.4) {
    const inhalt = (P[name] || P.blatt).replace(/<(path|circle|rect|ellipse)/g, '<$1 pathLength="1"');
    return `<svg viewBox="0 0 64 64" width="${groesse}" height="${groesse}" fill="none" stroke="currentColor" stroke-width="${staerke}" stroke-linecap="round" stroke-linejoin="round" ${extra}>${inhalt}</svg>`;
  }
  const API = { ICONS: P, EMOJI, iconFuer, svgIcon };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else g.INSTA_ICONS = API;
})(typeof window !== "undefined" ? window : this);
