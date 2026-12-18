// ============================================================
// GROW-RECHNER – Funktions-Schalter (Etappe 4: Einnahmen vorbereiten), DE + EN
// Eine Stelle für alle Funktionen, die später einmal anders behandelt werden könnten
// (z. B. Zusatzfunktionen, Werbung). HEUTE IST ALLES FREI: kein Konto, keine Bezahlschranke.
//
// Benutzung in anderen Skripten:
//   if (!window.GR_FUNKTIONEN || GR_FUNKTIONEN.an("partnerlinks")) { … }
// Neue Funktion: unten in LISTE eintragen. „frei: true“ heißt kostenlos für alle.
// Eine Funktion abschalten (z. B. zum Testen): an: false. Bezahlte Stufen gibt es bewusst noch nicht.
// Speichert nichts und liest nichts aus localStorage.
// ============================================================
(function () {
  "use strict";
  if (window.GR_FUNKTIONEN) return;
  const LISTE = {
    // name:            [an, frei, Deutsch, Englisch]
    cockpit:            [true, true, "Grow-Cockpit mit Aufgaben, Terminen und Fotos", "Grow cockpit with tasks, dates and photos"],
    projekte:           [true, true, "Mehrere Grows verwalten und archivieren", "Manage and archive several grows"],
    tagebuch:           [true, true, "Grow-Tagebuch mit Fotos, Kurven und Suche", "Grow diary with photos, charts and search"],
    rechner:            [true, true, "Alle Rechner", "All calculators"],
    diagnose:           [true, true, "Mangel-Diagnose", "Deficiency diagnosis"],
    ki_foto:            [true, true, "Foto-Analyse mit KI", "AI photo analysis"],
    push:               [true, true, "Erinnerung am Morgen (Push)", "Morning reminder (push)"],
    datensicherung:     [true, true, "Datensicherung und Umzug aufs neue Handy", "Backup and moving to a new phone"],
    zeltwaechter:       [true, true, "Zeltwächter und Fernblick", "Tent guard and remote view"],
    kalender:           [true, true, "Kalender für deinen Grow", "Calendar for your grow"],
    partnerlinks:       [true, true, "Produkt-Tipps mit Partnerlinks (nur Deutschland, als Anzeige gekennzeichnet)", "Product tips with partner links (Germany only, marked as ads)"],
  };
  window.GR_FUNKTIONEN = {
    an: name => !LISTE[name] || LISTE[name][0] === true,
    frei: name => !LISTE[name] || LISTE[name][1] === true,
    alleFrei: () => Object.values(LISTE).every(x => x[1]),
    liste: en => Object.entries(LISTE).filter(([, x]) => x[0]).map(([k, x]) => ({ name: k, frei: x[1], text: en ? x[3] : x[2] })),
  };
})();
