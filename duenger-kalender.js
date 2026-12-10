// ============================================================
// GROW-RECHNER – Dünge-Kalender (Erinnerungen fürs Handy als .ics)
// ============================================================
// Läuft im Dünger-Rechner (DE und EN). Nimmt das gewählte Hersteller-Schema,
// die aktuelle Woche, die Kannengröße und die eigene Stärke in Prozent und
// erzeugt für jeden Gießtag bis zum Ende des Schemas einen Kalendertermin mit
// den ml-Mengen und einer Erinnerung. Alles passiert nur im Browser.
// ============================================================
(function () {
  "use strict";
  if (typeof VORLAGEN === "undefined") return;
  const EN = document.documentElement.lang === "en";
  const $ = id => document.getElementById(id);
  const ergebnis = $("ergebnis");
  if (!ergebnis) return;
  const karte = ergebnis.closest("section");

  const T = EN ? {
    titel: "📅 Feeding calendar for your phone",
    text: "Get a reminder on every feeding day with the exact amounts for your can, from the selected week to the end of the chart. Works with Google Calendar, Apple Calendar and Outlook.",
    start: "First feeding day", staerke: "Strength <small>(% of chart)</small>", rhythmus: "Feed every", tage: n => n === 1 ? "day" : `${n} days`,
    uhrzeit: "Reminder at", knopf: "📅 Add to calendar", nurVorlage: "The feeding calendar works with the manufacturer charts above.",
    phasen: "This chart works with phases instead of weeks, so the calendar is not available for it.", ohne: "No nutrients needed with this soil, so there is nothing to remind you of.",
    fertig: n => `✅ Calendar file with ${n} feeding days created. Open it and choose “Add” or “Import”.`,
    terminDuengen: "Feeding", terminSpuelen: "Flush with plain water", wasserNur: "Plain water only.", fuer: (l, u) => `For ${l} ${u} of water`,
    hinweisStaerke: p => p === 100 ? "" : ` (${p} % of the chart)`, quelle: "Source", ohneGewaehr: "Guide values from the manufacturer, no guarantee.",
    datei: "feeding-calendar",
    link: "Change strength or see current amounts:",
    aendern: "💡 Strength is set above in the calculator. Want it stronger later, e.g. from flower week 3? Change the % above: the link in each calendar entry opens the calculator with your current strength. Or add the calendar again: Apple Calendar and Outlook replace the old entries."
  } : {
    titel: "📅 Dünge-Kalender fürs Handy",
    text: "Lass dich an jedem Düngetag erinnern, mit den genauen Mengen für deine Kanne, von der gewählten Woche bis zum Ende des Schemas. Klappt mit Google Kalender, Apple Kalender und Outlook.",
    start: "Erster Düngetag", staerke: "Stärke <small>(% vom Schema)</small>", rhythmus: "Düngen alle", tage: n => n === 1 ? "Tag (täglich)" : `${n} Tage`,
    uhrzeit: "Erinnerung um", knopf: "📅 In den Kalender eintragen", nurVorlage: "Der Dünge-Kalender funktioniert mit den Hersteller-Schemata oben.",
    phasen: "Dieses Schema arbeitet mit Phasen statt Wochen, deshalb gibt es dafür keinen Kalender.", ohne: "Mit dieser Erde brauchst du keinen Dünger, es gibt also nichts zu erinnern.",
    fertig: n => `✅ Kalenderdatei mit ${n} Düngetagen erstellt. Öffnen und „Hinzufügen“ oder „Importieren“ wählen.`,
    terminDuengen: "Düngen", terminSpuelen: "Spülen mit klarem Wasser", wasserNur: "Nur klares Wasser.", fuer: (l, u) => `Für ${l} ${u} Wasser`,
    hinweisStaerke: p => p === 100 ? "" : ` (${p} % vom Schema)`, quelle: "Quelle", ohneGewaehr: "Richtwerte des Herstellers, ohne Gewähr.",
    datei: "duenge-kalender",
    link: "Stärke ändern oder aktuelle Mengen ansehen:",
    aendern: "💡 Die Stärke stellst du oben im Rechner ein. Später schärfer düngen, zum Beispiel ab Blüte Woche 3? Einfach oben die % ändern: Der Link in jedem Kalendertermin öffnet den Rechner mit deiner aktuellen Stärke. Oder den Kalender neu eintragen: Apple Kalender und Outlook ersetzen dann die alten Termine."
  };

  const heute = new Date(), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const box = document.createElement("section");
  box.className = "card nur-vorlage";
  box.id = "duengeKalender";
  box.hidden = true;
  box.innerHTML = `<h2>${T.titel}</h2><p class="ideal" style="margin-top:0">${T.text}</p>
    <div class="eingaben">
      <div><label for="dkStart">${T.start}</label><input id="dkStart" type="date" value="${iso(heute)}"></div>
      <div><label for="dkRhythmus">${T.rhythmus}</label><select id="dkRhythmus">${[1, 2, 3, 4, 5, 7].map(n => `<option value="${n}"${n === 3 ? " selected" : ""}>${T.tage(n)}</option>`).join("")}</select></div>
      <div><label for="dkUhr">${T.uhrzeit}</label><input id="dkUhr" type="time" value="18:00"></div>
    </div>
    <p class="ideal" style="margin:.8rem 0 0;font-size:.88rem">${T.aendern}</p>
    <p id="dkInfo" class="ideal" style="margin:.8rem 0 0"></p>
    <p style="margin-bottom:0"><button type="button" id="dkKnopf">${T.knopf}</button></p>`;
  karte.after(box);

  const zahl = (n, s = 1) => EN ? n.toFixed(s) : n.toLocaleString("de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });
  const ics = t => String(t).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const linkFuer = (key, w) => {
    const q = new URLSearchParams({ vorlage: key, woche: String(w), liter: $("liter").value });
    if ($("wasser") && VORLAGEN[key].wasser) q.set("wasser", $("wasser").value);
    if ($("units")) q.set("units", $("units").value);
    return "https://grow-rechner.com/" + (EN ? "en/nutrient-calculator.html" : "duenger-rechner.html") + "?" + q.toString();
  };
  const imperial = () => $("units") && $("units").value === "imperial";
  const literEcht = () => (parseFloat($("liter").value) || 0) * (imperial() ? 3.785 : 1);

  function zustand() {
    const key = $("vorlage").value, v = VORLAGEN[key];
    box.hidden = !v;
    if (!v) return null;
    const knopf = $("dkKnopf"), info = $("dkInfo");
    let fehler = "";
    if (v.ohneDuenger) fehler = T.ohne;
    else if (v.phasen) fehler = T.phasen;
    knopf.disabled = !!fehler;
    info.textContent = fehler;
    return fehler ? null : { key, v };
  }

  // Mengen einer Woche als Textzeilen (skaliert auf Kanne und Stärke)
  function mengen(v, w, liter, faktor, wasser, optional) {
    const zeilen = [];
    for (const p of v.produkte) {
      let x = p.ml[w];
      if (x && typeof x === "object" && !Array.isArray(x) && "hart" in x) x = x[wasser];
      if (x === null || x === undefined) continue;
      if (p.optional && !optional) continue;
      const einheit = typeof p.einheit === "object" ? p.einheit[EN ? "en" : "de"] : (p.einheit || "ml");
      let m;
      if (x === "spray") m = EN ? "foliar spray" : "Blattspray";
      else if (typeof x === "object" && !Array.isArray(x) && "spray" in x) m = (EN ? "foliar spray " : "Blattspray ") + zahl(x.spray) + " ml/l";
      else if (Array.isArray(x)) m = `${zahl(x[0] * liter * faktor)}–${zahl(x[1] * liter * faktor)} ${einheit}`;
      else m = `${zahl(x * liter * faktor)} ${einheit}`;
      zeilen.push(`${p.name}: ${m}`);
    }
    return zeilen;
  }

  function erstellen() {
    const z = zustand();
    if (!z) return;
    const { key, v } = z;
    const w0 = parseInt($("woche").value) || 0;
    const liter = literEcht();
    const prozent = $("vstaerke") ? Math.min(150, Math.max(25, parseInt($("vstaerke").value) || 100)) : 100;
    const faktor = prozent / 100;
    const rhythmus = parseInt($("dkRhythmus").value) || 3;
    const [hh, mm] = ($("dkUhr").value || "18:00").split(":").map(Number);
    const start = new Date(($("dkStart").value || iso(heute)) + "T00:00:00");
    const wasser = $("wasser") ? $("wasser").value : "hart";
    const optional = $("optional") ? $("optional").checked : false;
    const literText = imperial() ? zahl(liter / 3.785, 1) : zahl(liter, liter % 1 ? 1 : 0), einheitText = imperial() ? "gal" : (EN ? "liters" : "Liter");
    const titelSchema = v.titel[EN ? "en" : "de"];
    const stempel = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    const zwei = n => String(n).padStart(2, "0");
    const lokal = d => `${d.getFullYear()}${zwei(d.getMonth() + 1)}${zwei(d.getDate())}T${zwei(d.getHours())}${zwei(d.getMinutes())}00`;
    const zeilen = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Grow-Rechner//Duenge-Kalender//" + (EN ? "EN" : "DE"), "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "X-WR-CALNAME:" + ics((EN ? "Feeding: " : "Düngen: ") + titelSchema)];
    let anzahl = 0;
    const tageGesamt = (v.wochen.length - w0) * 7;
    for (let tag = 0; tag < tageGesamt; tag += rhythmus) {
      const w = w0 + Math.floor(tag / 7);
      const woche = v.wochen[w];
      if (!woche) break;
      const name = woche[EN ? "en" : "de"];
      const spuelen = woche.typ === "spuelen";
      const liste = mengen(v, w, liter, spuelen ? 1 : faktor, wasser, optional);
      const titel = `${spuelen ? T.terminSpuelen : T.terminDuengen}: ${name}`;
      const beschreibung = [
        `${titelSchema} · ${T.fuer(literText, einheitText)}${spuelen ? "" : T.hinweisStaerke(prozent)}`,
        "", ...(liste.length ? liste : [T.wasserNur]), "", T.link, linkFuer(key, w), "", T.ohneGewaehr
      ].join("\n");
      const d = new Date(start); d.setDate(d.getDate() + tag); d.setHours(hh, mm, 0, 0);
      const ende = new Date(d.getTime() + 15 * 60000);
      // feste UID pro Schema und Tag + steigende SEQUENCE: beim erneuten Eintragen ersetzen Apple Kalender und Outlook die alten Termine
      zeilen.push("BEGIN:VEVENT", `UID:${key}-${iso(d)}@grow-rechner.com`, "SEQUENCE:" + Math.floor(Date.now() / 60000) % 2000000000, "DTSTAMP:" + stempel,
        "URL:" + linkFuer(key, w),
        "DTSTART:" + lokal(d), "DTEND:" + lokal(ende), "SUMMARY:" + ics("🌱 " + titel), "DESCRIPTION:" + ics(beschreibung),
        "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + ics(titel), "TRIGGER:PT0M", "END:VALARM", "END:VEVENT");
      anzahl++;
    }
    zeilen.push("END:VCALENDAR");
    // Zeilen nach RFC 5545 auf 75 Zeichen falten
    // (gezählt in Bytes, ohne Umlaute oder Emojis zu zerschneiden)
    const enc = new TextEncoder();
    const falten = s => {
      const out = []; let zeile = "", bytes = 0;
      for (const z of s) {
        const n = enc.encode(z).length;
        if (bytes + n > 74) { out.push(zeile); zeile = " "; bytes = 1; }
        zeile += z; bytes += n;
      }
      out.push(zeile);
      return out.join("\r\n");
    };
    const blob = new Blob([zeilen.map(falten).join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${T.datei}-${key}.ics`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    $("dkInfo").textContent = T.fertig(anzahl);
    window.dispatchEvent(new CustomEvent("duengekalender", { detail: { anzahl, inhalt: zeilen } }));
  }

  $("dkKnopf").addEventListener("click", erstellen);
  ["vorlage", "woche"].forEach(id => $(id) && $(id).addEventListener("input", () => { zustand(); $("dkInfo").textContent && !$("dkKnopf").disabled && ($("dkInfo").textContent = ""); }));
  $("vorlage").addEventListener("change", zustand);
  window.addEventListener("load", zustand);
  zustand();
})();
