// ============================================================
// GROW-RECHNER – "Ergebnis teilen"
// ============================================================
// 1. Beim Laden: Werte aus dem Link (z. B. ?temp=26&rh=70) in die Felder übernehmen.
// 2. Knopf "Ergebnis teilen": erzeugt einen Link mit allen aktuellen Eingaben.
// 3. Stellt window.GrowWerte bereit (lesen/anwenden), damit ui.js Werte merken kann.
//
// Wird auf jeder Rechner-Seite NACH dem eigenen Rechner-Skript geladen,
// damit die Funktionen berechne(), zeichneGeraete() usw. schon existieren.
// ============================================================

(function () {
  // Sprache der Seite: Englisch oder Deutsch
  const EN = document.documentElement.lang === "en";
  const T = EN
    ? { knopf: "🔗 Share result", kopiert: "✓ Link copied – just paste and share", prompt: "Copy this link:" }
    : { knopf: "🔗 Ergebnis teilen", kopiert: "✓ Link kopiert – einfach einfügen und teilen", prompt: "Diesen Link kopieren:" };
  const felder = () => document.querySelectorAll("main input[id], main select[id]");

  // Listen (Geräte beim Stromkosten-Rechner, eigene Dünger beim Dünger-Rechner)
  // werden als "name~wert~wert|name~wert" gespeichert.
  const LISTEN = [];
  if (typeof geraete !== "undefined" && Array.isArray(geraete)) LISTEN.push({
    key: "geraete", liste: geraete, felder: ["name", "watt", "modus"], zahlen: ["watt"],
    zeichnen: () => zeichneGeraete()
  });
  if (typeof posten !== "undefined" && Array.isArray(posten)) LISTEN.push({
    key: "posten", liste: posten, felder: ["name", "euro", "art"], zahlen: ["euro"],
    zeichnen: () => zeichnePosten()
  });
  if (typeof duenger !== "undefined" && Array.isArray(duenger)) LISTEN.push({
    key: "duenger", liste: duenger, felder: ["name", "mlProLiter"], zahlen: ["mlProLiter"],
    zeichnen: () => zeichneDuenger()
  });

  // Neu rechnen (der VPD-Rechner nennt seine Funktion "aktualisieren", die anderen "berechne")
  function neuRechnen() {
    if (typeof berechne === "function") berechne();
    else if (typeof aktualisieren === "function") aktualisieren();
  }

  // Alle aktuellen Eingaben als Text, z. B. "temp=25&rh=60&phase=bluete"
  function lesen() {
    const p = new URLSearchParams();
    felder().forEach(el => p.set(el.id, el.type === "checkbox" ? (el.checked ? "1" : "0") : el.value));
    for (const l of LISTEN) {
      const sauber = t => String(t).replace(/[~|]/g, " ");   // Trennzeichen aus Namen entfernen
      p.set(l.key, l.liste.map(e => l.felder.map(f => sauber(e[f])).join("~")).join("|"));
    }
    return p.toString();
  }

  // Gespeicherte bzw. geteilte Werte in die Felder übernehmen
  function anwenden(text) {
    const params = new URLSearchParams(text);
    // Dünger-Rechner: erst die Wochen-Auswahl der gewählten Vorlage aufbauen, dann Werte setzen
    if (typeof vorlageVorbereiten === "function" && params.has("vorlage")) vorlageVorbereiten(params.get("vorlage"));
    let geaendert = false;
    felder().forEach(el => {
      if (!params.has(el.id)) return;
      const wert = params.get(el.id);
      if (el.type === "checkbox") el.checked = wert === "1"; else el.value = wert;
      geaendert = true;
    });
    for (const l of LISTEN) {
      if (!params.has(l.key)) continue;
      const eintraege = params.get(l.key).split("|").filter(Boolean).map(teil => {
        const werte = teil.split("~"), obj = {};
        l.felder.forEach((f, i) => { obj[f] = l.zahlen.includes(f) ? (parseFloat(werte[i]) || 0) : (werte[i] || ""); });
        return obj;
      });
      l.liste.splice(0, l.liste.length, ...eintraege);
      l.zeichnen();
      geaendert = true;
    }
    if (geaendert) neuRechnen();
    return geaendert;
  }

  window.GrowWerte = { lesen, anwenden, neuRechnen, EN };

  // ---------- 1. Werte aus dem Link übernehmen ----------
  if (location.search) anwenden(location.search);

  // ---------- 2. Knopf "Ergebnis teilen" ----------
  const ziel = document.querySelector(".card.ergebnis") ||
               (document.getElementById("ergebnis") || {}).closest?.(".card");
  if (!ziel) return;

  const leiste = document.createElement("div");
  leiste.className = "teilen-leiste";
  leiste.innerHTML = '<button type="button" class="teilen-knopf">' + T.knopf + '</button><span class="teilen-info" aria-live="polite"></span>';
  ziel.appendChild(leiste);
  const info = leiste.querySelector(".teilen-info");

  leiste.querySelector(".teilen-knopf").addEventListener("click", async () => {
    const url = location.origin + location.pathname + "?" + lesen();
    // Auf dem Handy: das normale Teilen-Menü öffnen (WhatsApp, Telegram, …)
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    // Am PC: Link in die Zwischenablage kopieren
    try { await navigator.clipboard.writeText(url); info.textContent = T.kopiert; }
    catch (e) { prompt(T.prompt, url); }
    setTimeout(() => info.textContent = "", 4000);
  });
})();
