// ============================================================
// GROW-RECHNER – Ausrüstung vergleichen (ausruestung.html, nur deutsche Seite)
// Zeltgröße wählen, dann je Kategorie passende Produkte mit aktuellem Preis aus produkte-shop.json
// (täglich aus dem grow-shop24-Feed, werkzeuge/preise_feed.py). Alle Links sind Partnerlinks und als „Anzeige“ gekennzeichnet.
// Bedarf (Watt, Abluft) mit denselben Formeln wie im Setup-Planer (setup-planer.js), hier nur zum Filtern.
// Keine Samen, keine Stecklinge, kein Konsumzubehör. Liest grow-rechner:profil (Zeltgröße vorwählen), schreibt nichts.
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("arBox");
  if (!box || document.documentElement.lang === "en") return;
  if (window.GR_FUNKTIONEN && !GR_FUNKTIONEN.an("partnerlinks")) { box.innerHTML = "<p>Die Produktübersicht ist gerade ausgeschaltet.</p>"; return; }
  const sicher = s => String(s == null ? "" : s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const euro = n => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  const zahl = n => Math.round(n).toLocaleString("de-DE");
  const runde = (w, auf) => Math.round(w / auf) * auf;
  const GROESSEN = [[60, 60, 160], [80, 80, 180], [100, 100, 200], [120, 120, 200]];
  // Wie setup-planer.js: Blüte-Ziel 600 bis 900 µmol/m²/s, LED-Effizienz 2,5, Nutzanteil 0,85; Abluft Volumen × 60 × 1,3 (Filter) × 1,25 Reserve
  const bedarf = ([b, t, h]) => {
    const fl = b * t / 10000, vol = fl * h / 100, w = z => z * fl / (2.5 * 0.85);
    return { wMin: runde(w(600), 10), wMax: runde(w(900), 10), luft: vol * 60 * 1.3 * 1.25, flaeche: fl };
  };
  let profil = null; try { profil = JSON.parse(localStorage.getItem("grow-rechner:profil")); } catch (e) {}
  let wahl = 1;
  if (profil && profil.zelt) { const i = GROESSEN.findIndex(g => `${g[0]}x${g[1]}` === profil.zelt); if (i >= 0) wahl = i; }
  let sortierung = "passend";

  const KAT = [
    { k: "zelt", t: "⛺ Growzelt", warum: "Passt in Breite und Tiefe zur gewählten Größe.",
      filter: (x, G) => Math.abs(x.b - G[0]) <= 10 && Math.abs(x.t - G[1]) <= 10, info: x => `${x.b} × ${x.t} × ${x.h} cm` },
    { k: "led", t: "💡 LED-Lampe", warum: B => `Für die Blüte etwa ${zahl(B.wMin)} bis ${zahl(B.wMax)} Watt.`,
      filter: (x, G, B) => x.w >= B.wMin * 0.85 && x.w <= B.wMax * 1.15, info: x => `${zahl(x.w)} W` },
    { k: "luefter", t: "🌀 Abluft-Lüfter", warum: B => `Mindestens etwa ${zahl(runde(B.luft, 10))} m³/h mit Filter und Reserve.`,
      filter: (x, G, B) => x.m3h >= B.luft * 0.9 && x.m3h <= B.luft * 3, info: x => `${zahl(x.m3h)} m³/h` },
    { k: "filter", t: "🧪 Aktivkohlefilter", warum: B => `Hält Gerüche zurück. Etwa ${zahl(runde(B.luft, 10))} m³/h oder mehr.`,
      filter: (x, G, B) => x.m3h >= B.luft * 0.9 && x.m3h <= B.luft * 3, info: x => `${zahl(x.m3h)} m³/h${x.mm ? ` · ${x.mm} mm` : ""}` },
    { k: "umluft", t: "🍃 Umluft", warum: "Bewegt die Luft zwischen den Blättern, beugt Schimmel vor.", filter: () => true },
    { k: "topf", t: "🪴 Töpfe", warum: "Stofftöpfe ab 11 Liter für eine große Pflanze.", filter: x => x.liter >= 11, info: x => `${x.liter} l` },
    { k: "hygro", t: "🌡️ Thermo-Hygrometer", warum: "Temperatur und Luftfeuchte im Blick, Grundlage für den VPD.", filter: () => true },
    { k: "ph", t: "💧 pH-Messgerät", warum: "Ein falscher pH-Wert ist der häufigste Grund für Mangel.", filter: () => true },
    { k: "ec", t: "⚡ EC-Messgerät", warum: "Zeigt, wie stark dein Gießwasser gedüngt ist.", filter: () => true },
    { k: "timer", t: "⏱️ Zeitschaltuhr", warum: "Schaltet das Licht zuverlässig.", filter: () => true },
    { k: "calmag", t: "🧴 CalMag", warum: "Bei weichem Wasser und in Coco fast immer nötig.", filter: () => true },
    { k: "gelbtafel", t: "🪤 Gelbtafeln", warum: "Zeigen Trauermücken und andere Flieger früh.", filter: () => true },
    { k: "lupe", t: "🔍 Lupe", warum: "Für Trichome und Schädlinge.", filter: () => true },
    { k: "entfeuchter", t: "💨 Luftentfeuchter", warum: "Wenn die Luftfeuchte in der Blüte zu hoch bleibt.", filter: () => true },
  ];

  let daten = null;
  function karte(kat, G, B) {
    const alle = ((daten && daten.typen[kat.k]) || []).filter(x => x.v);
    let L = alle.filter(x => kat.filter(x, G, B));
    if (sortierung === "preis") L = L.slice().sort((a, b) => a.p - b.p);
    else if (sortierung === "teuer") L = L.slice().sort((a, b) => b.p - a.p);
    const zeigen = L.slice(0, 3);
    const warum = typeof kat.warum === "function" ? kat.warum(B) : kat.warum;
    return `<section class="card ar-kat" id="ar-${kat.k}">
      <div class="ar-kopf"><h2>${kat.t}</h2><span class="anzeige-label">Anzeige</span></div>
      <p class="ar-warum">${sicher(warum)}</p>
      ${zeigen.length ? `<ul class="ar-liste">${zeigen.map(x => `<li><span class="ar-name"><b>${sicher(x.n)}</b>${kat.info ? `<small>${sicher(kat.info(x))}</small>` : ""}</span>
        <span class="ar-preis">${euro(x.p)}<a href="${sicher(x.l)}" target="_blank" rel="sponsored nofollow noopener">Zum Shop*</a></span></li>`).join("")}</ul>
        ${L.length > zeigen.length ? `<p class="ar-mehr">${L.length - zeigen.length} weitere passende Angebote im Shop.</p>` : ""}`
        : `<p class="ar-leer">Gerade kein passendes Angebot im Feed. Der <a href="setup-planer.html">Setup-Planer</a> zeigt dir trotzdem, was du brauchst.</p>`}
    </section>`;
  }

  function malen() {
    const G = GROESSEN[wahl], B = bedarf(G);
    box.innerHTML = `
      <section class="card ar-wahl">
        <h2>Für welches Zelt?</h2>
        <div class="segment ar-groessen" role="group" aria-label="Zeltgröße">${GROESSEN.map((g, i) => `<button type="button" data-ar="${i}" class="${i === wahl ? "aktiv" : ""}" aria-pressed="${i === wahl}">${g[0]} × ${g[1]}</button>`).join("")}</div>
        ${profil && profil.zelt === `${G[0]}x${G[1]}` ? `<p class="ar-hinweis">Passt zu deinem Grow.</p>` : ""}
        <label class="ar-sort">Sortieren <select id="arSort"><option value="passend"${sortierung === "passend" ? " selected" : ""}>Wie im Shop</option><option value="preis"${sortierung === "preis" ? " selected" : ""}>Günstigste zuerst</option><option value="teuer"${sortierung === "teuer" ? " selected" : ""}>Teuerste zuerst</option></select></label>
        <nav class="ar-sprung" aria-label="Kategorien">${KAT.map(k => `<a href="#ar-${k.k}">${k.t}</a>`).join("")}</nav>
      </section>
      ${daten ? KAT.map(k => karte(k, G, B)).join("") : `<p class="ar-leer">Preise werden geladen …</p>`}
      <p class="werbehinweis">* Anzeige: Partnerlinks zu grow-shop24, Preise vom ${daten && daten.stand ? sicher(new Date(daten.stand + "T12:00:00").toLocaleDateString("de-DE")) : "heutigen Tag"} (täglich aktualisiert, ohne Gewähr). Wenn du darüber kaufst, erhalten wir eine kleine Provision. Für dich ändert sich am Preis nichts. Die Auswahl richtet sich nur nach deiner Zeltgröße, nicht nach der Provision.</p>`;
  }

  box.addEventListener("click", e => { const b = e.target.closest("[data-ar]"); if (b) { wahl = +b.dataset.ar; malen(); } });
  box.addEventListener("change", e => { if (e.target.id === "arSort") { sortierung = e.target.value; malen(); } });
  malen();
  fetch("produkte-shop.json?t=" + new Date().toISOString().slice(0, 10)).then(r => r.ok ? r.json() : null)
    .then(d => { if (d && d.typen) { daten = d; malen(); } else box.querySelector(".ar-leer") && (box.querySelector(".ar-leer").textContent = "Die Preise konnten gerade nicht geladen werden. Probier es später noch einmal."); })
    .catch(() => { const l = box.querySelector(".ar-leer"); if (l) l.textContent = "Die Preise konnten gerade nicht geladen werden. Probier es später noch einmal."; });

  const st = document.createElement("style");
  st.textContent = `
    .ar-groessen{margin:.6rem 0}.ar-hinweis{color:var(--muted);font-size:.85rem;margin:.2rem 0 .6rem}
    .ar-sort{display:flex;align-items:center;gap:.6rem;font-size:.9rem;margin:.6rem 0}.ar-sort select{width:auto}
    .ar-sprung{display:flex;gap:.4rem;overflow-x:auto;margin-top:.6rem;scrollbar-width:none}.ar-sprung::-webkit-scrollbar{display:none}
    .ar-sprung a{flex:none;font-size:.82rem;font-weight:600;padding:.35rem .75rem;border-radius:999px;border:1px solid var(--border);color:var(--text);text-decoration:none;white-space:nowrap}
    .ar-kat{scroll-margin-top:5rem}.ar-kopf{display:flex;justify-content:space-between;align-items:center;gap:.6rem}.ar-kopf h2{margin:0}
    .ar-warum{color:var(--muted);font-size:.9rem;margin:.4rem 0 .6rem}
    .ar-liste{list-style:none;margin:0;padding:0}
    .ar-liste li{display:flex;justify-content:space-between;align-items:center;gap:.8rem;padding:.65rem 0;border-bottom:1px solid var(--border)}
    .ar-liste li:last-child{border-bottom:0}
    .ar-name b{display:block;font-size:.93rem;font-weight:600}.ar-name small{color:var(--muted);font-size:.8rem}
    .ar-preis{display:flex;flex-direction:column;align-items:flex-end;gap:.25rem;font-weight:700;white-space:nowrap}
    .ar-preis a{font-size:.8rem;font-weight:700;padding:.3rem .7rem;border-radius:999px;border:1px solid var(--accent);color:var(--accent);text-decoration:none}
    .ar-mehr,.ar-leer{color:var(--muted);font-size:.85rem;margin:.5rem 0 0}`;
  document.head.appendChild(st);
})();
