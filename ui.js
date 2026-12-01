// ============================================================
// GROW-RECHNER – Bedienkomfort für alle Seiten
// ============================================================
// Wird als LETZTES Skript geladen und verbessert automatisch:
//   1. Kurze Auswahllisten  → Tipp-Knöpfe (z. B. Keimling | Wachstum | Blüte)
//   2. Zahlenfelder mit min/max → zusätzlicher Schieberegler
//   3. Ergebnis-Karte färbt sich passend zum Status (zu niedrig / ideal / zu hoch)
//   4. "Werte merken" (nur wenn der Besucher es selbst einschaltet)
//   5. Als App installieren (Startbildschirm) + offline nutzbar, wenn installiert
// Die eigentlichen Rechner-Skripte müssen dafür nicht geändert werden.
// ============================================================

(function () {
  const EN = document.documentElement.lang === "en";
  const T = EN
    ? { merken: "💾 Remember my values on this device", zuruecksetzen: "↺ Reset", installieren: "📲 Install as app" }
    : { merken: "💾 Werte auf diesem Gerät merken", zuruecksetzen: "↺ Zurücksetzen", installieren: "📲 Als App installieren" };
  const main = document.querySelector("main");
  const feuern = el => { el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); };

  // ---------- 1. Tipp-Knöpfe statt kurzer Auswahllisten ----------
  const segmente = [];
  if (main) main.querySelectorAll("select[id]").forEach(sel => {
    if (sel.closest(".einheiten")) return;                       // Einheiten-Auswahl bleibt eine Liste
    const opts = [...sel.options];
    const textLaenge = opts.reduce((s, o) => s + o.text.length, 0);
    if (opts.length < 2 || opts.length > 4 || textLaenge > 60) return;

    const gruppe = document.createElement("div");
    gruppe.className = "segment";
    gruppe.setAttribute("role", "group");
    opts.forEach(o => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = o.text;
      b.dataset.wert = o.value;
      b.addEventListener("click", () => { if (sel.value !== o.value) { sel.value = o.value; feuern(sel); } });
      gruppe.appendChild(b);
    });
    sel.classList.add("versteckt");
    sel.after(gruppe);
    segmente.push({ sel, gruppe });
  });
  function segmenteAbgleichen() {
    segmente.forEach(({ sel, gruppe }) =>
      gruppe.querySelectorAll("button").forEach(b => b.classList.toggle("aktiv", b.dataset.wert === sel.value)));
  }

  // ---------- 2. Schieberegler für Zahlenfelder mit min und max ----------
  const regler = [];
  if (main) main.querySelectorAll('input[type="number"][id][min][max]').forEach(inp => {
    const r = document.createElement("input");
    r.type = "range";
    r.className = "regler";
    r.min = inp.min; r.max = inp.max;
    r.step = inp.step && inp.step !== "any" ? inp.step : "1";
    r.value = inp.value;
    r.setAttribute("aria-hidden", "true");
    r.tabIndex = -1;
    r.addEventListener("input", () => { inp.value = r.value; feuern(inp); });
    inp.after(r);
    regler.push({ inp, r });
  });
  function reglerAbgleichen() { regler.forEach(({ inp, r }) => { if (inp.value !== "") r.value = inp.value; }); }

  // ---------- 3. Ergebnis-Karte nach Status einfärben ----------
  const status = document.querySelector(".ergebnis .status");
  function statusAbgleichen() {
    if (!status) return;
    const karte = status.closest(".card");
    karte.dataset.zustand = ["low", "ok", "high"].find(k => status.classList.contains(k)) || "";
  }

  function allesAbgleichen() { segmenteAbgleichen(); reglerAbgleichen(); statusAbgleichen(); }
  // Werte können sich auch per Skript ändern (Einheiten, Vorlagen …) → nach jeder Eingabe abgleichen
  document.addEventListener("input", () => setTimeout(allesAbgleichen, 0));
  document.addEventListener("change", () => setTimeout(allesAbgleichen, 0));
  document.addEventListener("click", () => setTimeout(allesAbgleichen, 0));

  // ---------- 4. Werte merken (Opt-in) ----------
  const W = window.GrowWerte;
  const leiste = document.querySelector(".teilen-leiste");
  if (W && leiste) {
    const KEY = "grow-rechner:" + location.pathname;
    const speicher = {
      get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
      set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
      del: k => { try { localStorage.removeItem(k); } catch (e) {} }
    };
    const aktiv = speicher.get(KEY + ":an") === "1";

    // Gespeicherte Werte laden – aber nicht, wenn die Seite über einen geteilten Link geöffnet wurde
    if (aktiv && !location.search) { const s = speicher.get(KEY); if (s) W.anwenden(s); }

    const box = document.createElement("div");
    box.className = "merken-leiste";
    box.innerHTML = `<label class="merken"><input type="checkbox"${aktiv ? " checked" : ""}> ${T.merken}</label>` +
                    `<button type="button" class="zuruecksetzen">${T.zuruecksetzen}</button>`;
    leiste.after(box);
    const cb = box.querySelector("input");

    let timer;
    const speichern = () => { clearTimeout(timer); timer = setTimeout(() => { if (cb.checked) speicher.set(KEY, W.lesen()); }, 300); };
    main.addEventListener("input", speichern);
    main.addEventListener("change", speichern);
    main.addEventListener("click", e => { if (e.target.closest("button")) speichern(); });

    cb.addEventListener("change", () => {
      if (cb.checked) { speicher.set(KEY + ":an", "1"); speicher.set(KEY, W.lesen()); }
      else { speicher.del(KEY + ":an"); speicher.del(KEY); }
    });
    box.querySelector(".zuruecksetzen").addEventListener("click", () => {
      speicher.del(KEY);
      location.href = location.pathname;            // Seite ohne Werte neu laden
    });
  }

  // ---------- 5. Als App installieren ----------
  const basis = new URL(".", document.currentScript.src);   // Ordner, in dem ui.js liegt
  let installEvent = null;
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    installEvent = e;
    const leisteOben = document.querySelector(".nav-links") || document.querySelector(".sprache");
    if (!leisteOben || leisteOben.querySelector(".installieren")) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "installieren"; b.textContent = T.installieren;
    b.addEventListener("click", async () => { installEvent.prompt(); await installEvent.userChoice; b.remove(); });
    leisteOben.prepend(b);
  });
  // Offline-Speicher nur, wenn die Seite als installierte App läuft (vom Besucher selbst gewünscht)
  const alsApp = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (alsApp && "serviceWorker" in navigator) navigator.serviceWorker.register(new URL("sw.js", basis)).catch(() => {});

  allesAbgleichen();
})();
