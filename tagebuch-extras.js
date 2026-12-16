// ============================================================
// GROW-RECHNER – Tagebuch-Extras (tagebuch.html / en/diary.html), DE + EN
//   • 🪴 Einzelne Pflanzen: Pflanzen pro Grow anlegen (grow.pflanzen = [{ id, name }]),
//     jeden Eintrag einer Pflanze zuordnen (#ePflanze) und die Liste nach Pflanze filtern.
//   • ⚖️ Ernte-Waage: Nass- und Trockengewicht eintragen (grow.ernte), daraus Trocknungsverlust,
//     Gramm pro Watt und pro m², dazu der Vergleich mit deinen anderen Grows.
// Nutzt window.TAGEBUCH aus tagebuch.js (daten, grow, speichern, alles, pflanzeFilter).
// ============================================================
(function () {
  "use strict";
  const TB = window.TAGEBUCH;
  const pKarte = document.getElementById("pflanzenKarte"), eKarte = document.getElementById("ernteKarte");
  if (!TB || !TB.speichern || (!pKarte && !eKarte)) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const sicher = x => String(x).replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));
  const zahl = (w, st) => w.toLocaleString(EN ? "en-GB" : "de-DE", { minimumFractionDigits: st, maximumFractionDigits: st });
  const num = v => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) && n > 0 ? n : null; };
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  let profil = {}; try { profil = JSON.parse(localStorage.getItem("grow-rechner:profil")) || {}; } catch (e) {}
  const WATT = { "60x60": 100, "80x80": 200, "100x100": 300, "120x120": 480 };
  const pBreite = profil.breite || (profil.zelt && profil.zelt !== "eigene" ? +profil.zelt.split("x")[0] : null);
  const pTiefe = profil.tiefe || (profil.zelt && profil.zelt !== "eigene" ? +profil.zelt.split("x")[1] : null);
  const pWatt = profil.watt || WATT[profil.zelt] || null;

  // ---------- 🪴 Einzelne Pflanzen ----------
  function pflanzen() {
    const g = TB.grow(); if (!g) return;
    const pf = Array.isArray(g.pflanzen) ? g.pflanzen : [];
    if (pKarte) {
      pKarte.innerHTML = `<h2>🪴 ${t("Einzelne Pflanzen", "Single plants")}</h2>
        <p class="ideal" style="margin-top:0">${t("Wachsen deine Pflanzen unterschiedlich? Leg sie hier an. Dann ordnest du jeden Eintrag einer Pflanze zu und kannst im Verlauf nach Pflanze filtern.", "Are your plants growing differently? Add them here. Then you can assign each entry to a plant and filter the history by plant.")}</p>
        ${pf.map(p => `<div class="pf-zeile" data-id="${p.id}"><input class="pf-name" value="${sicher(p.name)}" maxlength="40" aria-label="${t("Name der Pflanze", "Plant name")}"><button type="button" class="pf-x" aria-label="${t("Pflanze entfernen", "Remove plant")}">✕</button></div>`).join("")}
        <p style="margin:.6rem 0 0"><button type="button" class="pf-neu">+ ${t("Pflanze", "Plant")}</button></p>`;
    }
    const sel = $("ePflanze"), box = $("ePflanzeBox");
    if (sel && box) {
      const vorher = sel.value;
      sel.innerHTML = `<option value="">${t("Alle Pflanzen", "All plants")}</option>` + pf.map(p => `<option value="${p.id}">${sicher(p.name)}</option>`).join("");
      if (pf.some(p => p.id === vorher)) sel.value = vorher;
      box.hidden = !pf.length;
    }
    const fl = $("pflanzenFilter");
    if (fl) {
      fl.hidden = !pf.length;
      fl.innerHTML = pf.length ? `<span>${t("Zeigen:", "Show:")}</span>` + [["", t("Alle", "All")], ...pf.map(p => [p.id, p.name])].map(([v, n]) => `<button type="button" class="tb-chip${(fl.dataset.wahl || "") === v ? " aktiv" : ""}" data-pf="${v}">${sicher(n)}</button>`).join("") : "";
    }
  }
  if (pKarte) {
    pKarte.addEventListener("click", e => {
      const g = TB.grow(); if (!g) return;
      g.pflanzen = Array.isArray(g.pflanzen) ? g.pflanzen : [];
      if (e.target.closest(".pf-neu")) {
        g.pflanzen.push({ id: id(), name: t("Pflanze ", "Plant ") + (g.pflanzen.length + 1) }); TB.speichern(); pflanzen();
        const n = pKarte.querySelectorAll(".pf-name"); n[n.length - 1].select(); return;
      }
      const x = e.target.closest(".pf-x");
      if (x) { const pid = x.closest(".pf-zeile").dataset.id; g.pflanzen = g.pflanzen.filter(p => p.id !== pid); TB.speichern(); TB.alles(); }
    });
    pKarte.addEventListener("change", e => {
      const z = e.target.closest(".pf-zeile"), g = TB.grow(); if (!z || !g) return;
      const p = (g.pflanzen || []).find(x => x.id === z.dataset.id); if (!p) return;
      p.name = e.target.value.trim().slice(0, 40) || p.name; TB.speichern(); TB.alles();
    });
  }
  const fl = $("pflanzenFilter");
  if (fl) fl.addEventListener("click", e => {
    const b = e.target.closest("[data-pf]"); if (!b) return;
    fl.dataset.wahl = b.dataset.pf; TB.pflanzeFilter(b.dataset.pf); pflanzen();
  });

  // ---------- ⚖️ Ernte-Waage ----------
  function kennzahlen(e) {
    if (!e || !e.trocken) return null;
    const qm = e.breite && e.tiefe ? e.breite * e.tiefe / 10000 : null;
    return { verlust: e.nass ? (1 - e.trocken / e.nass) * 100 : null, proWatt: e.watt ? e.trocken / e.watt : null, proQm: qm ? e.trocken / qm : null };
  }
  function ernte() {
    if (!eKarte) return;
    const D = TB.daten(), g = TB.grow(); if (!g) return;
    const e = g.ernte || {};
    const k = kennzahlen(e);
    const andere = D.grows.filter(x => x.ernte && x.ernte.trocken);
    const zeilen = andere.map(x => ({ x, k: kennzahlen(x.ernte) }));
    const best = zeilen.reduce((b, z) => (z.k.proWatt != null && (!b || z.k.proWatt > b.k.proWatt) ? z : b), null);
    eKarte.innerHTML = `<h2>⚖️ ${t("Ernte-Waage", "Harvest scale")}</h2>
      <p class="ideal" style="margin-top:0">${t("Direkt nach der Ernte nass wiegen, nach dem Trocknen noch mal. Dann siehst du, wie gut dieser Grow war, und kannst ihn mit deinen anderen vergleichen.", "Weigh wet right after harvest and again after drying. Then you see how well this grow did and can compare it with your others.")}</p>
      <div class="ew-felder">
        <label>${t("Nass (g)", "Wet (g)")}<input id="ewNass" type="number" min="0" step="1" inputmode="decimal" value="${e.nass || ""}"></label>
        <label>${t("Trocken (g)", "Dry (g)")}<input id="ewTrocken" type="number" min="0" step="0.1" inputmode="decimal" value="${e.trocken || ""}"></label>
        <label>${t("Lampe (echte Watt)", "Light (real watts)")}<input id="ewWatt" type="number" min="0" step="5" inputmode="decimal" value="${e.watt || pWatt || ""}"></label>
        <label>${t("Fläche (cm × cm)", "Area (cm × cm)")}<span class="ew-flaeche"><input id="ewBreite" type="number" min="0" step="5" inputmode="decimal" value="${e.breite || pBreite || ""}" aria-label="${t("Breite", "Width")}"> × <input id="ewTiefe" type="number" min="0" step="5" inputmode="decimal" value="${e.tiefe || pTiefe || ""}" aria-label="${t("Tiefe", "Depth")}"></span></label>
      </div>
      <p style="margin:.7rem 0 0"><button type="button" class="teilen-knopf" id="ewSpeichern">${t("Ernte speichern", "Save harvest")}</button> <span class="teilen-info" id="ewInfo" aria-live="polite"></span></p>
      ${k ? `<div class="ew-zahlen">
        <div><b>${zahl(e.trocken, e.trocken < 100 ? 1 : 0)} g</b><small>${t("trocken", "dry")}</small></div>
        ${k.verlust != null ? `<div><b>${zahl(k.verlust, 0)} %</b><small>${t("Trocknungsverlust", "drying loss")}</small></div>` : ""}
        ${k.proWatt != null ? `<div><b>${zahl(k.proWatt, 2)}</b><small>${t("Gramm pro Watt", "grams per watt")}</small></div>` : ""}
        ${k.proQm != null ? `<div><b>${zahl(k.proQm, 0)} g</b><small>${t("pro m²", "per m²")}</small></div>` : ""}
      </div>
      ${k.proWatt != null ? `<p class="ideal" style="margin:.2rem 0 0">${k.proWatt >= 1 ? t("Stark! Über 1 g pro Watt schaffen nur geübte Grower.", "Great! Over 1 g per watt is what experienced growers reach.") : k.proWatt >= 0.5 ? t("Solide. 0,5 bis 1 g pro Watt ist ein guter Wert.", "Solid. 0.5 to 1 g per watt is a good result.") : t("Für den Anfang okay. Mit mehr Licht und Training ist beim nächsten Mal mehr drin.", "Fine for a start. More light and training will get you more next time.")}</p>` : ""}
      ${k.verlust != null && (k.verlust < 65 || k.verlust > 85) ? `<p class="ideal" style="margin:.2rem 0 0">${k.verlust < 65 ? t("Wenig Gewichtsverlust: Sind die Blüten wirklich trocken? Die Stiele sollten knacken.", "Little weight loss: are the buds really dry? Stems should snap.") : t("Viel Gewichtsverlust: eventuell etwas zu trocken geworden. Im Glas mit Feuchtigkeitspack nachfermentieren.", "A lot of weight loss: maybe a bit too dry. Cure in jars with a humidity pack.")}</p>` : ""}` : ""}
      ${zeilen.length > 1 ? `<table class="tb-vergleich"><thead><tr><th>${t("Grow", "Grow")}</th><th>${t("trocken", "dry")}</th><th>g/W</th><th>g/m²</th></tr></thead><tbody>${zeilen.map(z => `<tr><td>${z.x === g ? "▶ " : ""}${sicher(z.x.name)}${z === best ? " ⭐" : ""}</td><td>${zahl(z.x.ernte.trocken, 0)} g</td><td>${z.k.proWatt != null ? zahl(z.k.proWatt, 2) : "–"}</td><td>${z.k.proQm != null ? zahl(z.k.proQm, 0) : "–"}</td></tr>`).join("")}</tbody></table>` : ""}`;
    $("ewSpeichern").addEventListener("click", () => {
      const tr = num($("ewTrocken").value), na = num($("ewNass").value);
      if (!tr && !na) { $("ewInfo").textContent = t("Bitte mindestens ein Gewicht eintragen.", "Please enter at least one weight."); return; }
      if (tr && na && tr > na) { $("ewInfo").textContent = t("Trocken kann nicht schwerer als nass sein.", "Dry can't weigh more than wet."); return; }
      g.ernte = { nass: na, trocken: tr, watt: num($("ewWatt").value), breite: num($("ewBreite").value), tiefe: num($("ewTiefe").value), datum: iso(new Date()) };
      TB.speichern(); ernte();
      $("ewInfo").textContent = t("✓ Gespeichert", "✓ Saved"); setTimeout(() => { const i = $("ewInfo"); if (i) i.textContent = ""; }, 2500);
    });
  }

  function alles() { pflanzen(); ernte(); }
  document.addEventListener("tagebuch:neu", alles);
  alles();
  if (location.hash === "#ernteKarte" && eKarte) setTimeout(() => eKarte.scrollIntoView({ block: "start" }), 300);

  const st = document.createElement("style");
  st.textContent = `.pf-zeile{display:flex;gap:.5rem;align-items:center;margin:.4rem 0}.pf-zeile input{flex:1}
    .pf-x{background:transparent;border:1px solid var(--border);color:var(--text);border-radius:50%;width:2.2rem;height:2.2rem;padding:0;flex:none}
    .tb-pfilter{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin:0 0 .8rem}.tb-pfilter span{color:var(--muted);font-size:.85rem;margin-right:.2rem}
    .ew-felder{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}.ew-felder label{font-size:.85rem;color:var(--muted)}.ew-felder input{width:100%;box-sizing:border-box;margin-top:.2rem}
    .ew-flaeche{display:flex;gap:.3rem;align-items:center;color:var(--text)}
    .ew-zahlen{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:.5rem;margin:.9rem 0 .4rem}
    .ew-zahlen div{border:1px solid var(--border);border-radius:12px;padding:.55rem;text-align:center}.ew-zahlen b{display:block;font-size:1.2rem}.ew-zahlen small{color:var(--muted);font-size:.8rem}`;
  document.head.appendChild(st);
})();
