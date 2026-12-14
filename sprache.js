// ============================================================
// GROW-RECHNER – Sprachsteuerung fürs Zelt (DE + EN)
// ============================================================
// Mikrofon-Knopf → Spracherkennung des Browsers → Frage auswerten:
//  • Dünger: „Wie viel Dünger für 10 Liter in Woche 5?“ → rechnet mit der gewählten Vorlage
//  • VPD: „VPD bei 25 Grad und 60 Prozent“ → rechnet direkt
//  • alles andere → „Frag den Grow-Rechner“ (KI, Worker /frage)
// Die Antwort wird angezeigt und vorgelesen.
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("sprachBox");
  if (!box) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const URL_KI = "https://grow-rechner-ki.grow-rechner-ki.workers.dev/frage";
  const KEY = "grow-rechner:sprache";
  const fmt = (n, s = 1) => Number(n).toLocaleString(EN ? "en-US" : "de-DE", { minimumFractionDigits: 0, maximumFractionDigits: s });
  const sicher = s => String(s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));

  // ---------- Zahlen aus gesprochenem Text ----------
  const WORTE = EN
    ? { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30 }
    : { ein: 1, eins: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, fünfzehn: 15, zwanzig: 20, dreißig: 30 };
  function normal(text) {
    let s = " " + text.toLowerCase().replace(/(\d),(\d)/g, "$1.$2") + " ";
    for (const [w, z] of Object.entries(WORTE)) s = s.replace(new RegExp("(?<=\\s)" + w + "(?=\\s)", "g"), String(z));
    if (!EN) s = s.replace(/(\d+) ?komma ?(\d+)/g, "$1.$2");
    else s = s.replace(/(\d+) ?point ?(\d+)/g, "$1.$2");
    return s;
  }
  const zahlVor = (s, re) => { const m = s.match(new RegExp("(\\d+(?:\\.\\d+)?)\\s*(?:" + re + ")")); return m ? parseFloat(m[1]) : null; };
  const zahlNach = (s, re) => { const m = s.match(new RegExp("(?:" + re + ")\\s*(\\d+)")); return m ? parseInt(m[1]) : null; };

  // ---------- Absicht erkennen (auch für Tests) ----------
  function verstehen(text) {
    const notiz = text.trim().match(EN ? /^(?:note|diary|journal)\s*[:,]?\s+(.+)/i : /^(?:notiz|notier|tagebuch)\w*\s*[:,]?\s+(.+)/i);
    if (notiz) return { art: "notiz", text: notiz[1].trim() };
    const s = normal(text);
    const vpdWort = /\bvpd\b|v p d|vapou?r pressure|dampfdruck/.test(s);
    const temp = zahlVor(s, "grad|°|degrees?|celsius|fahrenheit");
    const rh = zahlVor(s, "prozent|%|percent");
    if (vpdWort && temp != null && rh != null) return { art: "vpd", temp, rh, fahrenheit: /fahrenheit/.test(s) || (EN && temp > 45) };
    const duengerWort = EN ? /nutrient|feed|fertili[sz]er|how much .*(ml|in)/.test(s) : /dünger|düng|nährstoff|wie viel .*(rein|in die kanne)/.test(s);
    const liter = zahlVor(s, EN ? "liters?|litres?|l\\b" : "liter|l\\b");
    const gal = EN ? zahlVor(s, "gallons?|gal\\b") : null;
    const woche = zahlNach(s, EN ? "week|wk" : "woche");
    if (duengerWort && (liter != null || gal != null)) {
      const phase = EN ? (/flower|bloom/.test(s) ? "bluete" : /veg|grow/.test(s) ? "veg" : null) : (/blüte/.test(s) ? "bluete" : /wachstum|wuchs/.test(s) ? "veg" : null);
      return { art: "duenger", liter: liter != null ? liter : gal * 3.785, gal, woche, phase };
    }
    return { art: "ki" };
  }

  // ---------- Rechnen ----------
  function svp(tc) { return 0.6108 * Math.exp((17.27 * tc) / (tc + 237.3)); }
  function vpdAntwort(a) {
    const tc = a.fahrenheit ? (a.temp - 32) * 5 / 9 : a.temp;
    const v = svp(tc - 2) - svp(tc) * (a.rh / 100);
    const urteil = v < 0.4 ? t("sehr niedrig, Schimmelgefahr", "very low, mould risk") : v < 0.8 ? t("gut für Stecklinge und Keimlinge", "good for clones and seedlings")
      : v < 1.2 ? t("gut für das Wachstum", "good for veg") : v < 1.6 ? t("gut für die Blüte", "good for flower") : t("zu hoch, die Pflanze verdunstet zu viel", "too high, the plant transpires too much");
    return t(`Der VPD liegt bei ${fmt(v, 2)} Kilopascal. Das ist ${urteil}.`, `The VPD is ${fmt(v, 2)} kilopascals. That's ${urteil}.`);
  }
  function wocheFinden(v, woche, phase) {
    const lab = i => (EN ? v.wochen[i].en : v.wochen[i].de).toLowerCase();
    if (woche != null) {
      const re = new RegExp((EN ? "week " : "woche ") + woche + "\\b");
      const kandidaten = v.wochen.map((_, i) => i).filter(i => re.test(lab(i)));
      const passend = kandidaten.find(i => !phase || (phase === "bluete" ? /blüte|flower|bloom/.test(lab(i)) : /wachstum|veg|grow/.test(lab(i))));
      if (passend != null) return passend;
      if (kandidaten.length) return kandidaten[0];
      if (woche - 1 < v.wochen.length && !v.phasen) return woche - 1;
    }
    return v.start || 0;
  }
  function duengerAntwort(a) {
    const key = $("spVorlage").value, v = typeof VORLAGEN !== "undefined" && VORLAGEN[key];
    if (!v) return t("Bitte wähl oben zuerst deinen Dünger aus.", "Please choose your nutrients above first.");
    const w = wocheFinden(v, a.woche, a.phase), L = x => (x ? (EN ? x.en : x.de) : "");
    const menge = a.gal != null ? `${fmt(a.gal)} ${t("Gallonen", "gallons")}` : `${fmt(a.liter)} ${t("Liter", "liters")}`;
    if (v.ohneDuenger) return t(`${L(v.titel)}: kein Dünger nötig, nur Wasser.`, `${L(v.titel)}: no nutrients needed, just water.`);
    const teile = [];
    for (const p of v.produkte) {
      let x = p.ml[w];
      if (x && typeof x === "object" && !Array.isArray(x) && "hart" in x) x = x.hart;
      if (x == null || p.optional || x === "spray" || (typeof x === "object" && !Array.isArray(x))) continue;
      const einheit = typeof p.einheit === "object" ? L(p.einheit) : (p.einheit || "ml");
      const sprech = einheit === "ml" ? t("Milliliter", "milliliters") : einheit;
      teile.push(Array.isArray(x) ? `${fmt(x[0] * a.liter)} ${t("bis", "to")} ${fmt(x[1] * a.liter)} ${sprech} ${p.name}` : `${fmt(x * a.liter)} ${sprech} ${p.name}`);
    }
    const kopf = `${L(v.wochen[w])}, ${menge}: `;
    if (!teile.length) return kopf + t("diese Woche kein Dünger, nur Wasser.", "no nutrients this week, just water.");
    return kopf + teile.join(", ") + ".";
  }
  // Sprachnotiz als Eintrag im aktiven Grow des Grow-Tagebuchs speichern
  function notizSpeichern(text) {
    let D = null, aktiv = null;
    try { D = JSON.parse(localStorage.getItem("grow-rechner:tagebuch2")); aktiv = localStorage.getItem("grow-rechner:tagebuch2-aktiv"); } catch (e) {}
    const g = D && Array.isArray(D.grows) ? (D.grows.find(x => x.id === aktiv) || D.grows[D.grows.length - 1]) : null;
    if (!g) return t("Du hast noch keinen Grow im Grow-Tagebuch. Leg zuerst einen an, dann kann ich Notizen speichern.", "You have no grow in the grow diary yet. Create one first, then I can save notes.");
    const d = new Date(), heute = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const satz = text.charAt(0).toUpperCase() + text.slice(1);
    D.eintraege.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), grow: g.id, datum: heute, temp: null, rf: null, vpd: null, ec: null, ph: null, ppfd: null, wasser: null, notiz: "🎙️ " + satz });
    try { localStorage.setItem("grow-rechner:tagebuch2", JSON.stringify(D)); } catch (e) { return t("Speichern hat nicht geklappt.", "Saving didn't work."); }
    return t(`Notiz für ${g.name} gespeichert.`, `Note saved for ${g.name}.`);
  }
  window.SPRACHE_TEST = { verstehen, vpdAntwort, duengerAntwort, normal, notizSpeichern };

  // ---------- Anzeige und Vorlesen ----------
  const verlauf = $("spVerlauf");
  function blase(art, html) {
    const d = document.createElement("div"); d.className = "fr-blase fr-" + art; d.innerHTML = html;
    verlauf.appendChild(d); d.scrollIntoView({ block: "nearest", behavior: "smooth" }); return d;
  }
  function vorlesen(text) {
    if (!("speechSynthesis" in window) || !$("spVorlesen").checked) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[*_#]/g, ""));
    u.lang = EN ? "en-US" : "de-DE"; u.rate = 1.02;
    const stimme = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith(EN ? "en" : "de"));
    if (stimme) u.voice = stimme;
    speechSynthesis.speak(u);
  }
  async function beantworten(text) {
    text = text.trim(); if (!text) return;
    blase("frage", sicher(text));
    const a = verstehen(text);
    if (a.art === "vpd" || a.art === "duenger" || a.art === "notiz") {
      const antw = a.art === "vpd" ? vpdAntwort(a) : a.art === "notiz" ? notizSpeichern(a.text) : duengerAntwort(a);
      blase("antwort", sicher(antw)); vorlesen(antw); return;
    }
    const warte = blase("antwort fr-warte", `<span class="fr-punkte"><i></i><i></i><i></i></span> ${t("Denkt nach …", "Thinking …")}`);
    try {
      const r = await fetch(URL_KI, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ frage: text, verlauf: [], sprache: EN ? "en" : "de" }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.fehler) throw new Error(d.fehler || r.status);
      warte.className = "fr-blase fr-antwort";
      warte.innerHTML = sicher(d.antwort).replace(/\n+/g, "<br>");
      vorlesen(d.antwort);
    } catch (e) {
      warte.className = "fr-blase fr-antwort fr-fehler";
      const msg = String(e.message) === "limit" ? t("Für heute sind deine KI-Fragen aufgebraucht. Dünger- und VPD-Fragen gehen weiterhin.", "You've used today's AI questions. Nutrient and VPD questions still work.")
        : t("Das hat gerade nicht geklappt. Bitte gleich noch einmal versuchen.", "That didn't work. Please try again in a moment.");
      warte.textContent = msg; vorlesen(msg);
    }
  }

  // ---------- Dünger-Auswahl ----------
  if (typeof vorlageOptionen === "function") {
    $("spVorlage").innerHTML = vorlageOptionen(EN ? "en" : "de");
    try { const g = localStorage.getItem(KEY); if (g && VORLAGEN[g]) $("spVorlage").value = g; } catch (e) {}
    $("spVorlage").addEventListener("change", () => { try { localStorage.setItem(KEY, $("spVorlage").value); } catch (e) {} });
  }

  // ---------- Spracherkennung ----------
  const Erkennung = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = $("spMic");
  let erk = null, hoert = false;
  if (!Erkennung) {
    mic.disabled = true;
    $("spInfo").textContent = t("Dieser Browser kann keine Sprache erkennen. Nimm Chrome oder Safari, oder tipp deine Frage unten ein.", "This browser can't recognise speech. Use Chrome or Safari, or type your question below.");
  } else {
    mic.addEventListener("click", () => {
      if (hoert && erk) { erk.stop(); return; }
      erk = new Erkennung();
      erk.lang = EN ? "en-US" : "de-DE"; erk.interimResults = true; erk.maxAlternatives = 1;
      let fertig = "";
      erk.onstart = () => { hoert = true; mic.classList.add("sp-hoert"); $("spInfo").textContent = t("Ich höre zu …", "Listening …"); };
      erk.onresult = e => {
        let zwischen = ""; fertig = "";
        for (const r of e.results) (r.isFinal ? (fertig += r[0].transcript) : (zwischen += r[0].transcript));
        $("spInfo").textContent = fertig || zwischen;
      };
      erk.onerror = e => { $("spInfo").textContent = e.error === "not-allowed" ? t("Bitte Mikrofon erlauben.", "Please allow the microphone.") : t("Nicht verstanden. Noch einmal?", "Didn't catch that. Try again?"); };
      erk.onend = () => { hoert = false; mic.classList.remove("sp-hoert"); if (fertig) { $("spInfo").textContent = ""; beantworten(fertig); } };
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      erk.start();
    });
  }
  $("spForm").addEventListener("submit", e => { e.preventDefault(); const f = $("spText"); beantworten(f.value); f.value = ""; });
  document.querySelectorAll("[data-sp-beispiel]").forEach(b => b.addEventListener("click", () => beantworten(b.textContent)));
  if ("speechSynthesis" in window) speechSynthesis.getVoices();
})();
