// ============================================================
// GROW-RECHNER – Tagebuch-Eintrag per Sprache (DE + EN)
// Einsprechen (oder eintippen), die Seite erkennt die Werte (pH, EC, Temperatur,
// Luftfeuchte, Wasser, PPFD) und füllt das Formular aus. Erkennung läuft komplett
// im Browser; die Spracherkennung selbst macht der Browser (Chrome: Google, Safari: Apple).
// ============================================================
(function () {
  "use strict";
  const notiz = document.getElementById("eNotiz");
  if (!notiz) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  // ---------- Werte aus Text lesen ----------
  const ZAHLWORT = { null: 0, eins: 1, ein: 1, eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12,
    zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
  function normal(text) {
    let s = " " + text.toLowerCase().replace(/\s+/g, " ") + " ";
    s = s.replace(/\b(null|eins|ein|eine|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g, w => String(ZAHLWORT[w]));
    s = s.replace(/(\d+)\s*(komma|point|punkt)\s*(\d+)/g, "$1.$3").replace(/(\d+),(\d+)/g, "$1.$2");
    s = s.replace(/\b(einen |einem )?halben liter/g, "0.5 liter").replace(/\bhalf a (liter|litre)/g, "0.5 liter");
    s = s.replace(/p\.?\s?h\b|\bpeh\b|\bpe ha\b/g, "ph").replace(/\be\.?\s?c\b|\bee zee\b|\be zeh\b/g, "ec");
    return s;
  }
  const Z = "(\\d+(?:\\.\\d+)?)";
  function lesen(text) {
    const s = normal(text), w = {};
    let m;
    if ((m = s.match(new RegExp("ph(?:[- ]?wert)?\\s*(?:von|ist|bei|liegt bei|of|is|at|:)?\\s*" + Z)))) { const v = +m[1]; if (v >= 3 && v <= 9) w.ph = v; }
    if ((m = s.match(new RegExp("ec(?:[- ]?wert)?\\s*(?:von|ist|bei|liegt bei|of|is|at|:)?\\s*" + Z)))) { let v = +m[1]; if (v > 20) v = v / 1000; if (v > 0 && v <= 6) w.ec = Math.round(v * 100) / 100; }
    if ((m = s.match(new RegExp(Z + "\\s*(?:°\\s*c?|grad|degrees?|celsius)")))) { const v = +m[1]; if (v >= 0 && v <= 45) w.temp = v; }
    if ((m = s.match(new RegExp("(?:luftfeuchte|luftfeuchtigkeit|feuchte|feuchtigkeit|rf|humidity|rh)\\s*(?:von|ist|bei|liegt bei|of|is|at|:)?\\s*" + Z))) ||
        (m = s.match(new RegExp(Z + "\\s*(?:%|prozent|percent)")))) { const v = +m[1]; if (v >= 10 && v <= 100) w.rf = v; }
    if ((m = s.match(new RegExp(Z + "\\s*(?:ml|milliliter)\\s*(?:wasser|water|gegossen|watered)")))) w.wasser = +m[1] / 1000;
    else if ((m = s.match(new RegExp(Z + "\\s*(?:l|liter|litre|liters|litres)\\b")))) { const v = +m[1]; if (v > 0 && v <= 100) w.wasser = v; }
    if ((m = s.match(new RegExp("(?:ppfd)\\s*(?:von|ist|bei|of|is|at|:)?\\s*" + Z))) || (m = s.match(new RegExp(Z + "\\s*(?:µmol|mikromol|micromol|umol)")))) { const v = +m[1]; if (v > 0 && v <= 2500) w.ppfd = v; }
    return w;
  }

  // ---------- Oberfläche ----------
  const h2 = $("ePhase") ? $("ePhase").closest("h2") : null;
  const box = document.createElement("div");
  box.className = "tb-sprache";
  box.style.cssText = "margin:.2rem 0 1rem;padding:.8rem 1rem;border-radius:14px;background:rgba(155,225,93,.07);border:1px dashed rgba(155,225,93,.4)";
  box.innerHTML = `
    <button type="button" class="teilen-knopf" id="spKnopf">🎤 ${t("Eintrag einsprechen", "Speak your entry")}</button>
    <span class="ideal" id="spInfo" aria-live="polite" style="margin-left:.6rem"></span>
    <p class="ideal" style="margin:.5rem 0 0;font-size:.85rem">${t("Sag zum Beispiel: „2 Liter gegossen, pH 6,2, EC 1,4, 24 Grad, 55 Prozent, unten ein paar gelbe Blätter.“ Die Werte landen automatisch in den Feldern.", "Say for example: “Watered 2 liters, pH 6.2, EC 1.4, 24 degrees, 55 percent, a few yellow leaves at the bottom.” The values go straight into the fields.")}</p>
    <div id="spTippen" hidden style="margin-top:.6rem">
      <textarea id="spText" rows="2" style="width:100%" placeholder="${t("Hier eintippen oder mit dem Mikrofon der Tastatur diktieren", "Type here or dictate with your keyboard's microphone")}"></textarea>
      <button type="button" id="spErkennen" style="margin-top:.4rem">${t("Werte erkennen", "Read values")}</button>
    </div>`;
  if (h2) h2.after(box); else notiz.closest("div").before(box);

  const FELDER = { temp: "eTemp", rf: "eRf", ec: "eEc", ph: "ePh", ppfd: "ePpfd", wasser: "eWasser" };
  const NAMEN = { temp: ["Temp.", "Temp"], rf: [t("Luftf.", "RH"), ""], ec: ["EC", "EC"], ph: ["pH", "pH"], ppfd: ["PPFD", "PPFD"], wasser: [t("Wasser", "Water"), ""] };
  const fmt = v => String(v).replace(".", EN ? "." : ",");
  function uebernehmen(text) {
    text = String(text || "").trim();
    if (!text) return;
    const w = lesen(text);
    for (const [k, id] of Object.entries(FELDER)) {
      if (w[k] == null || !$(id)) continue;
      $(id).value = w[k];
      $(id).dispatchEvent(new Event("input", { bubbles: true }));
      $(id).style.outline = "2px solid rgba(155,225,93,.8)";
      setTimeout(() => { $(id).style.outline = ""; }, 4000);
    }
    notiz.value = (notiz.value ? notiz.value.trim() + "\n" : "") + "🎤 " + text;
    notiz.dispatchEvent(new Event("input", { bubbles: true }));
    const erkannt = Object.keys(w).map(k => `${NAMEN[k][0]} ${fmt(w[k])}${k === "temp" ? " °C" : k === "rf" ? " %" : k === "wasser" ? " l" : ""}`);
    $("spInfo").textContent = erkannt.length
      ? "✅ " + t("Erkannt: ", "Found: ") + erkannt.join(" · ") + t(". Kurz prüfen, dann Speichern.", ". Check, then save.")
      : t("Keine Werte erkannt, der Text steht in der Notiz.", "No values found, the text is in the note.");
    return w;
  }

  let laeuft = null;
  $("spKnopf").addEventListener("click", () => {
    if (!SR) { $("spTippen").hidden = false; $("spText").focus(); $("spInfo").textContent = t("Dein Browser kann hier nicht zuhören. Tipp den Text ein oder diktiere über die Tastatur.", "Your browser can't listen here. Type the text or dictate with your keyboard."); return; }
    if (laeuft) { laeuft.stop(); return; }
    const r = new SR();
    r.lang = EN ? "en-US" : "de-DE"; r.interimResults = true; r.continuous = false;
    let fertig = "";
    r.onresult = e => {
      let zw = "";
      for (let i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) fertig += e.results[i][0].transcript; else zw += e.results[i][0].transcript; }
      $("spInfo").textContent = "🎙️ " + (fertig + zw);
    };
    r.onerror = e => { $("spInfo").textContent = e.error === "not-allowed" ? t("Mikrofon nicht erlaubt. Du kannst den Text auch eintippen.", "Microphone not allowed. You can also type the text.") : t("Nicht verstanden, bitte nochmal.", "Didn't catch that, please try again."); $("spTippen").hidden = false; };
    r.onend = () => { laeuft = null; $("spKnopf").textContent = "🎤 " + t("Eintrag einsprechen", "Speak your entry"); if (fertig) uebernehmen(fertig); };
    laeuft = r; r.start();
    $("spKnopf").textContent = "⏹️ " + t("Fertig", "Done");
    $("spInfo").textContent = t("Ich höre zu …", "Listening …");
  });
  $("spErkennen").addEventListener("click", () => { uebernehmen($("spText").value); $("spText").value = ""; });

  window.SPRACH_EINTRAG_TEST = { lesen, uebernehmen };
})();
