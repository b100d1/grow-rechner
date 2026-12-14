// ============================================================
// GROW-RECHNER – Grow-Zwilling (DE + EN)
// ============================================================
// Eine gezeichnete Pflanze, die mit deinem echten Grow wächst: Größe nach Tagen,
// Knoten nach Wochen, Blüten in der Blüte, bernsteinfarben in der Reife.
// Stimmung aus dem Grow-Tagebuch (letzter Eintrag) und der Gieß-Erinnerung:
// passt das Klima nicht oder ist Gießtag, hängen die Blätter ein wenig.
// Daten: grow-rechner:guide (Grow-Guide), grow-rechner:tagebuch2. Braucht GROWGUIDE.
// ============================================================
(function () {
  "use strict";
  const platz = document.getElementById("ggPlatz");
  if (!platz || typeof GROWGUIDE === "undefined") return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const tageZwischen = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);
  const lesen = k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };

  function zustand() {
    const s = lesen("grow-rechner:guide");
    if (!s || !s.start || s.an === false) return null;
    const heute = iso(new Date());
    const r = GROWGUIDE.tag({ tage: tageZwischen(s.start, heute), auto: s.auto, outdoor: !!s.outdoor, startDatum: s.start, bluete: s.bluete ? tageZwischen(s.start, s.bluete) : null, medium: s.medium, lang: EN ? "en" : "de" });
    // Stimmung: letzter Tagebuch-Eintrag der letzten 3 Tage und Gieß-Erinnerung
    let stimmung = "gut", grund = "";
    const D = lesen("grow-rechner:tagebuch2"), aktiv = (() => { try { return localStorage.getItem("grow-rechner:tagebuch2-aktiv"); } catch (e) { return null; } })();
    const e = D && Array.isArray(D.eintraege) ? D.eintraege.filter(x => (!aktiv || x.grow === aktiv) && x.vpd != null && tageZwischen(x.datum, heute) <= 3).sort((a, b) => a.datum.localeCompare(b.datum)).pop() : null;
    if (e && (e.vpd < 0.5 || e.vpd > 1.8)) { stimmung = "schlapp"; grund = e.vpd < 0.5 ? t("Mir ist es zu feucht.", "It's too humid for me.") : t("Mir ist es zu trocken.", "It's too dry for me."); }
    if (s.giessAlle && (!s.giessZuletzt || tageZwischen(s.giessZuletzt, heute) >= s.giessAlle)) { stimmung = "durst"; grund = t("Ich hab Durst. Heute ist Gießtag!", "I'm thirsty. It's watering day!"); }
    return { tage: Math.max(0, r.tage), ernte: r.ernte, phase: r.phase.k, phaseName: r.phase.name, stimmung, grund, sorte: (() => { const g = D && D.grows && D.grows.find(x => x.id === aktiv); return g ? g.genetik || g.name : ""; })() };
  }

  // ---------- Zeichnen (SVG, 200 × 230) ----------
  function blatt(x, y, groesse, winkel, farbe, haengen) {
    // Fächerblatt mit 5–7 Fingern
    const finger = groesse > 14 ? 7 : 5, teile = [];
    for (let i = 0; i < finger; i++) {
      const w = (i - (finger - 1) / 2) * (finger === 7 ? 24 : 30) + haengen * 0.6;
      const len = groesse * (1 - Math.abs(i - (finger - 1) / 2) * 0.16);
      teile.push(`<ellipse cx="0" cy="${-len / 2}" rx="${(len * 0.16).toFixed(1)}" ry="${(len / 2).toFixed(1)}" transform="rotate(${w.toFixed(1)})"/>`);
    }
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(winkel + haengen).toFixed(1)})" fill="${farbe}">${teile.join("")}</g>`;
  }
  function pflanze(z) {
    const p = Math.max(0.04, Math.min(1, z.tage / Math.max(1, z.ernte)));
    const hoehe = 26 + p * 150, boden = 212, oben = boden - hoehe;
    const knoten = Math.max(1, Math.min(9, Math.round(1 + z.tage / 7)));
    const haengen = z.stimmung === "gut" ? 0 : z.stimmung === "durst" ? 22 : 16;
    const gruen = z.stimmung === "schlapp" ? "#9fbf58" : z.phase === "reife" ? "#6f9a3e" : "#5fae4a";
    const bluete = ["bluete", "reife", "trocknen"].includes(z.phase), reif = z.phase === "reife" || z.phase === "trocknen";
    let s = `<ellipse cx="100" cy="${boden + 4}" rx="46" ry="8" fill="#000" opacity=".25"/>
      <path d="M62 ${boden - 2} h76 l-8 22 h-60z" fill="#6b4a32"/><rect x="58" y="${boden - 6}" width="84" height="8" rx="3" fill="#7d5a3e"/>
      <path d="M100 ${boden - 4} C ${100 + haengen * 0.08} ${boden - hoehe * 0.5}, ${100 - haengen * 0.05} ${oben + 20}, 100 ${oben}" stroke="#4d8a3a" stroke-width="${2 + p * 3}" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < knoten; i++) {
      const f = (i + 1) / (knoten + 0.6), y = boden - 8 - f * (hoehe - 12);
      const groesse = 10 + (1 - f * 0.5) * (14 + p * 34);
      const seite = i % 2 ? 1 : -1;
      s += blatt(100 + seite * 2, y, groesse, seite * 66, gruen, seite * haengen);
      if (bluete && i >= knoten - 4) s += knospe(100 + seite * (6 + groesse * 0.35), y - 4, 4 + p * 5, reif);
    }
    s += blatt(100, oben + 2, 10 + p * 10, 0, gruen, 0);
    if (bluete) s += knospe(100, oben - 2, 7 + p * 8, reif);
    return `<svg viewBox="0 0 200 236" width="100%" role="img" aria-label="${t("Gezeichnete Pflanze", "Drawn plant")}"><g class="zw-wiege">${s}</g></svg>`;
  }
  function knospe(x, y, r, reif) {
    const h = reif ? "#e0a84f" : "#f4f1e6", kern = reif ? "#c98b2b" : "#cfe6c4";
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><ellipse rx="${(r * 0.8).toFixed(1)}" ry="${r.toFixed(1)}" fill="#7fb85e"/><ellipse rx="${(r * 0.55).toFixed(1)}" ry="${(r * 0.75).toFixed(1)}" fill="${kern}" opacity=".9"/>
      ${[0, 1, 2, 3, 4].map(k => `<line x1="0" y1="0" x2="${(Math.cos(k * 1.26) * r * 1.1).toFixed(1)}" y2="${(Math.sin(k * 1.26) * r * 1.1 - r * 0.3).toFixed(1)}" stroke="${h}" stroke-width="1.2" stroke-linecap="round"/>`).join("")}</g>`;
  }
  window.GROW_ZWILLING_TEST = { pflanze, zustand };

  const box = document.createElement("section");
  box.className = "zw-box";
  const vor = document.getElementById("countdown") || platz;
  vor.parentNode.insertBefore(box, vor);
  const st = document.createElement("style");
  st.textContent = `.zw-box{display:flex;align-items:center;gap:1rem;margin:0 0 1rem;padding:.8rem 1rem;border-radius:20px;border:1px solid rgba(155,225,93,.35);background:radial-gradient(120px 120px at 20% 60%,rgba(155,225,93,.14),transparent 70%),var(--card)}
    .zw-box[hidden]{display:none}.zw-bild{flex:none;width:110px}.zw-text b{display:block;font-size:1.02rem}.zw-text span{display:block;color:var(--muted);font-size:.86rem;margin-top:.15rem}.zw-sagt{margin-top:.45rem;font-size:.9rem;font-style:italic}
    .zw-wiege{transform-origin:100px 212px;animation:zwWiegen 6s ease-in-out infinite}@keyframes zwWiegen{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}
    @media (prefers-reduced-motion:reduce){.zw-wiege{animation:none}}`;
  document.head.appendChild(st);

  function zeigen() {
    const z = zustand();
    box.hidden = !z;
    if (!z) return;
    const sagt = z.grund || (z.phase === "reife" ? t("Bald ist es so weit. Schau dir meine Trichome an!", "Almost there. Check my trichomes!")
      : z.phase === "bluete" ? t("Ich blühe! Mir geht's gut. 🌸", "I'm flowering! Feeling good. 🌸") : z.phase === "trocknen" ? t("Geschafft. Jetzt langsam trocknen.", "Done. Now dry me slowly.")
      : t("Mir geht's gut. Ich wachse! 🌿", "Feeling good. I'm growing! 🌿"));
    box.innerHTML = `<div class="zw-bild">${pflanze(z)}</div><div class="zw-text"><b>🌱 ${t("Dein Grow-Zwilling", "Your grow twin")}${z.sorte ? " · " + String(z.sorte).replace(/[<>&]/g, "") : ""}</b>
      <span>${t("Tag", "Day")} ${z.tage + 1} · ${z.phaseName}</span><div class="zw-sagt">„${sagt}“</div></div>`;
  }
  zeigen();
  platz.addEventListener("click", () => setTimeout(zeigen, 80));
  window.addEventListener("storage", zeigen);
})();
