// ============================================================
// GROW-RECHNER – "Ergebnis teilen"
// ============================================================
// 1. Beim Laden: Werte aus dem Link (z. B. ?temp=26&rh=70) in die Felder übernehmen.
// 2. Knopf "Ergebnis teilen": erzeugt einen Link mit allen aktuellen Eingaben.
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
  const params = new URLSearchParams(location.search);
  const felder = () => document.querySelectorAll("main input[id], main select[id]");

  // Listen (Geräte beim Stromkosten-Rechner, eigene Dünger beim Dünger-Rechner)
  // werden als "name~wert~wert|name~wert" im Link gespeichert.
  const LISTEN = [];
  if (typeof geraete !== "undefined") LISTEN.push({
    key: "geraete", liste: geraete, felder: ["name", "watt", "modus"], zahlen: ["watt"],
    zeichnen: () => zeichneGeraete()
  });
  if (typeof duenger !== "undefined") LISTEN.push({
    key: "duenger", liste: duenger, felder: ["name", "mlProLiter"], zahlen: ["mlProLiter"],
    zeichnen: () => zeichneDuenger()
  });

  // ---------- 1. Werte aus dem Link übernehmen ----------
  let geaendert = false;
  felder().forEach(el => {
    if (!params.has(el.id)) return;
    const wert = params.get(el.id);
    if (el.type === "checkbox") el.checked = wert === "1";
    else el.value = wert;
    geaendert = true;
  });

  for (const l of LISTEN) {
    if (!params.has(l.key)) continue;
    const eintraege = params.get(l.key).split("|").filter(Boolean).map(teil => {
      const werte = teil.split("~");
      const obj = {};
      l.felder.forEach((f, i) => {
        obj[f] = l.zahlen.includes(f) ? (parseFloat(werte[i]) || 0) : (werte[i] || "");
      });
      return obj;
    });
    l.liste.splice(0, l.liste.length, ...eintraege);
    l.zeichnen();
    geaendert = true;
  }

  // Neu rechnen (der VPD-Rechner nennt seine Funktion "aktualisieren", die anderen "berechne")
  if (geaendert) {
    if (typeof berechne === "function") berechne();
    else if (typeof aktualisieren === "function") aktualisieren();
  }

  // ---------- 2. Knopf "Ergebnis teilen" ----------
  const ziel = document.querySelector(".card.ergebnis") ||
               (document.getElementById("ergebnis") || {}).closest?.(".card");
  if (!ziel) return;

  const leiste = document.createElement("div");
  leiste.className = "teilen-leiste";
  leiste.innerHTML = '<button type="button" class="teilen-knopf">' + T.knopf + '</button><span class="teilen-info" aria-live="polite"></span>';
  ziel.appendChild(leiste);

  const info = leiste.querySelector(".teilen-info");

  function linkErzeugen() {
    const p = new URLSearchParams();
    felder().forEach(el => {
      p.set(el.id, el.type === "checkbox" ? (el.checked ? "1" : "0") : el.value);
    });
    for (const l of LISTEN) {
      const sauber = t => String(t).replace(/[~|]/g, " ");   // Trennzeichen aus Namen entfernen
      p.set(l.key, l.liste.map(e => l.felder.map(f => sauber(e[f])).join("~")).join("|"));
    }
    return location.origin + location.pathname + "?" + p.toString();
  }

  leiste.querySelector("button").addEventListener("click", async () => {
    const url = linkErzeugen();
    // Auf dem Handy: das normale Teilen-Menü öffnen (WhatsApp, Telegram, …)
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    // Am PC: Link in die Zwischenablage kopieren
    try {
      await navigator.clipboard.writeText(url);
      info.textContent = T.kopiert;
    } catch (e) {
      prompt(T.prompt, url);
    }
    setTimeout(() => info.textContent = "", 4000);
  });
})();
