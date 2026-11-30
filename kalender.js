// ============================================================
// GROW-RECHNER – Zeitplan in den Kalender exportieren (.ics)
// ============================================================
// Der Erntezeit-Rechner legt seinen aktuellen Plan in window.growZeitplan ab:
//   { start: Date (Keimdatum), schritte: [[tagAbKeimung, titel, info], …] }
// Dieser Knopf erzeugt daraus eine Kalenderdatei mit Ganztagsterminen und
// einer Erinnerung um 9 Uhr am jeweiligen Tag. Alles passiert nur im Browser.
// ============================================================

(function () {
  const knopf = document.getElementById("kalenderExport");
  if (!knopf) return;
  const EN = document.documentElement.lang === "en";

  const zweistellig = n => String(n).padStart(2, "0");
  const datum = d => `${d.getFullYear()}${zweistellig(d.getMonth() + 1)}${zweistellig(d.getDate())}`;
  const plusTage = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  // Sonderzeichen nach Kalender-Standard (RFC 5545) maskieren
  const text = t => String(t).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

  knopf.addEventListener("click", () => {
    const plan = window.growZeitplan;
    if (!plan) return;
    const jetzt = new Date();
    const stempel = jetzt.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    const zeilen = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Grow-Rechner//Zeitplan//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"
    ];
    plan.schritte.forEach(([tag, titel, info], i) => {
      const start = plusTage(plan.start, tag);
      zeilen.push(
        "BEGIN:VEVENT",
        `UID:grow-${datum(plan.start)}-${i}-${jetzt.getTime()}@grow-rechner`,
        `DTSTAMP:${stempel}`,
        `DTSTART;VALUE=DATE:${datum(start)}`,
        `DTEND;VALUE=DATE:${datum(plusTage(start, 1))}`,
        `SUMMARY:${text(titel)}`,
        `DESCRIPTION:${text(info + "\n\n" + (EN ? "From your schedule on Grow Calculator" : "Aus deinem Zeitplan vom Grow-Rechner"))}`,
        "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${text(titel)}`, "TRIGGER:PT9H", "END:VALARM",
        "END:VEVENT"
      );
    });
    zeilen.push("END:VCALENDAR");

    const datei = new Blob([zeilen.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(datei);
    a.download = EN ? "grow-schedule.ics" : "grow-zeitplan.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
})();
