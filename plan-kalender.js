// ============================================================
// GROW-RECHNER – Kalenderansicht (mein-grow.html / en/my-grow.html), DE + EN
// Ein Monat auf einen Blick: Phasen des Grows (Farbe), Phasenwechsel 🌿, Ernte ✂️, Gießtage 💧
// und eigene Aufgaben 📌 (grow-rechner:aufgaben). Antippen eines Tages zeigt, was an dem Tag ansteht.
// Liest grow-rechner:guide und :aufgaben, braucht grow-guide-kern.js (wird bei Bedarf nachgeladen). Schreibt nichts.
// Termine sind Schätzungen aus dem Plan, keine Messwerte.
// ============================================================
(function () {
  "use strict";
  const main = document.querySelector("main");
  if (!main || document.getElementById("planKalender")) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const sicher = x => String(x == null ? "" : x).replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const ab = s => new Date(s + "T12:00:00");
  const plus = (s, n) => { const d = ab(s); d.setDate(d.getDate() + n); return iso(d); };
  const tz = (a, b) => Math.round((ab(b) - ab(a)) / 864e5);
  const heute = iso(new Date());
  const FARBEN = { keimen: "#cde3c9", keimling: "#9fc7a8", wachstum: "#5f9e6e", stretch: "#c9a227", bluete: "#b4542d", reife: "#5a3a5e", trocknen: "#8a8f80" };
  const LOCALE = EN ? "en-GB" : "de-DE";

  function los() {
    const s = lies("grow-rechner:guide") || {};
    const plan = s.start && s.an !== false && !s.beendet && window.GROWGUIDE
      ? GROWGUIDE.tag({ tage: Math.max(0, tz(s.start, heute)), auto: s.auto, outdoor: !!s.outdoor, startDatum: s.start, bluete: s.bluete ? tz(s.start, s.bluete) : null, medium: s.medium, lang: EN ? "en" : "de" })
      : null;

    // ---------- Termine je Tag sammeln ----------
    const tage = {};   // "JJJJ-MM-TT" -> [{ sym, text }]
    const dazu = (d, sym, text) => { (tage[d] = tage[d] || []).push({ sym, text }); };
    if (plan) {
      plan.phasen.forEach((p, i) => { if (i > 0 && p.k !== "trocknen") dazu(plus(s.start, p.von), "🌿", t(`Start ${p.name}`, `${p.name} starts`)); });
      dazu(s.start, "🌱", t("Keimung", "Germination"));
      dazu(plus(s.start, plan.ernte), "✂️", t("Ernte (geschätzt)", "Harvest (estimated)"));
      if (s.giessAlle > 0) {
        let d = s.giessZuletzt && s.giessZuletzt <= heute ? plus(s.giessZuletzt, +s.giessAlle) : heute;
        if (d < heute) d = heute;
        const ende = plus(s.start, plan.ernte);
        for (let n = 0; n < 120 && d <= ende; n++, d = plus(d, +s.giessAlle)) dazu(d, "💧", t("Gießen", "Water"));
      }
    }
    const A = lies("grow-rechner:aufgaben");
    (A && Array.isArray(A.liste) ? A.liste : []).forEach(a => {
      if (!a || !/^\d{4}-\d{2}-\d{2}$/.test(a.ab || "")) return;
      const titel = String(a.titel || "").slice(0, 80);
      if (!a.alle) { if (!a.fertig) dazu(a.ab, "📌", titel); return; }
      const erl = Array.isArray(a.erledigt) ? a.erledigt : [];
      for (let d = a.ab, n = 0; n < 400 && d <= plus(heute, 400); n++, d = plus(d, +a.alle)) dazu(d, erl.includes(d) ? "✓" : "📌", titel);
    });
    const phaseAm = d => {
      if (!plan) return null;
      const n = tz(s.start, d);
      if (n < 0) return null;
      return plan.phasen.find(p => n >= p.von && n < p.bis) || null;
    };

    // ---------- Darstellung ----------
    const karte = document.createElement("section");
    karte.className = "card pk"; karte.id = "planKalender";
    let monat = (() => { const d = ab(heute); d.setDate(1); return d; })();
    let gewaehlt = heute;

    function malen() {
      const jahr = monat.getFullYear(), m = monat.getMonth();
      const erster = new Date(jahr, m, 1, 12), tageImMonat = new Date(jahr, m + 1, 0).getDate();
      const versatz = (erster.getDay() + 6) % 7;   // Montag zuerst
      const wochentage = [...Array(7)].map((_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(LOCALE, { weekday: "narrow" }));
      let zellen = "";
      for (let i = 0; i < versatz; i++) zellen += `<span class="pk-leer"></span>`;
      for (let d = 1; d <= tageImMonat; d++) {
        const k = iso(new Date(jahr, m, d, 12)), ph = phaseAm(k), ev = tage[k] || [];
        const symbole = [...new Set(ev.map(e => e.sym))].slice(0, 3).join("");
        zellen += `<button type="button" class="pk-tag${k === heute ? " pk-heute" : ""}${k === gewaehlt ? " pk-wahl" : ""}${k < heute ? " pk-vorbei" : ""}" data-tag="${k}"
          aria-label="${sicher(new Date(jahr, m, d, 12).toLocaleDateString(LOCALE, { weekday: "long", day: "numeric", month: "long" }))}${ev.length ? ": " + sicher(ev.map(e => e.text).join(", ")) : ""}"
          ${ph ? `style="--pk-f:${FARBEN[ph.k] || "transparent"}"` : ""}><b>${d}</b><i aria-hidden="true">${symbole}</i></button>`;
      }
      const ev = tage[gewaehlt] || [], ph = phaseAm(gewaehlt);
      const gewDatum = ab(gewaehlt).toLocaleDateString(LOCALE, { weekday: "long", day: "numeric", month: "long" });
      const legende = plan ? plan.phasen.filter(p => p.k !== "trocknen").map(p => `<span><i style="background:${FARBEN[p.k]}"></i>${sicher(p.name)}</span>`).join("") : "";
      karte.innerHTML = `
        <div class="pk-kopf"><h2>🗓️ ${t("Kalender", "Calendar")}</h2>
          <div class="pk-nav"><button type="button" data-pk="-1" aria-label="${t("Voriger Monat", "Previous month")}">‹</button>
          <b>${sicher(monat.toLocaleDateString(LOCALE, { month: "long", year: "numeric" }))}</b>
          <button type="button" data-pk="1" aria-label="${t("Nächster Monat", "Next month")}">›</button></div></div>
        ${plan ? "" : `<p class="pk-hinweis">${t("Noch kein laufender Plan. Sobald du einen Grow startest, stehen hier Phasen, Gießtage und die Ernte.", "No running plan yet. Once you start a grow, phases, watering days and harvest show up here.")}
          <a href="${EN ? "start-grow.html" : "grow-starten.html"}">${t("Grow starten", "Start a grow")} →</a></p>`}
        <div class="pk-woche" aria-hidden="true">${wochentage.map(w => `<span>${sicher(w)}</span>`).join("")}</div>
        <div class="pk-raster">${zellen}</div>
        <div class="pk-detail" aria-live="polite"><b>${sicher(gewDatum)}</b>${ph ? ` <small>${sicher(ph.name)}${plan ? " · " + t(`Tag ${tz(s.start, gewaehlt) + 1}`, `Day ${tz(s.start, gewaehlt) + 1}`) : ""}</small>` : ""}
          ${ev.length ? `<ul>${ev.map(e => `<li><span aria-hidden="true">${e.sym}</span>${sicher(e.text)}${e.sym === "✓" ? ` <small>(${t("erledigt", "done")})</small>` : ""}</li>`).join("")}</ul>` : `<p>${t("Nichts geplant.", "Nothing planned.")}</p>`}</div>
        ${legende ? `<div class="pk-legende">${legende}</div>` : ""}
        <p class="pk-fuss">${t("🌿 Phase · 💧 Gießen · 📌 eigene Aufgabe · ✂️ Ernte. Termine aus dem Plan sind Schätzungen.", "🌿 phase · 💧 water · 📌 own task · ✂️ harvest. Dates from the plan are estimates.")}
          ${EN ? '<a href="today.html#ggEigene">Add task →</a>' : '<a href="heute.html#ggEigene">Aufgabe anlegen →</a>'}</p>`;
    }
    karte.addEventListener("click", e => {
      const n = e.target.closest("[data-pk]"), d = e.target.closest("[data-tag]");
      if (n) { monat = new Date(monat.getFullYear(), monat.getMonth() + +n.dataset.pk, 1, 12); malen(); }
      if (d) { gewaehlt = d.dataset.tag; malen(); }
    });
    malen();
    const nach = document.getElementById("termineKarte") || document.getElementById("statusKarte");
    if (nach) nach.after(karte); else main.prepend(karte);

    const st = document.createElement("style");
    st.textContent = `
      .pk-kopf{display:flex;justify-content:space-between;align-items:center;gap:.6rem;flex-wrap:wrap}
      .pk-kopf h2{margin:0}
      .pk-nav{display:flex;align-items:center;gap:.4rem}.pk-nav b{min-width:8.5rem;text-align:center;font-size:.95rem}
      .pk-nav button{width:2.2rem;height:2.2rem;border-radius:50%;border:1px solid var(--border);background:none;color:var(--text);font-size:1.2rem;cursor:pointer}
      .pk-woche,.pk-raster{display:grid;grid-template-columns:repeat(7,1fr);gap:.25rem}
      .pk-woche{margin:1rem 0 .3rem}.pk-woche span{text-align:center;font-size:.72rem;font-weight:700;color:var(--muted)}
      .pk-tag{position:relative;aspect-ratio:1/1.05;border-radius:10px;border:1px solid var(--border);background:none;color:var(--text);font:inherit;padding:.2rem 0 .35rem;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:.05rem;overflow:hidden}
      .pk-tag::after{content:"";position:absolute;left:0;right:0;bottom:0;height:4px;background:var(--pk-f,transparent)}
      .pk-tag b{font-size:.85rem}.pk-tag i{font-style:normal;font-size:.68rem;line-height:1.1;letter-spacing:-.05em}
      .pk-vorbei{opacity:.55}.pk-heute{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}.pk-heute b{color:var(--accent)}
      .pk-wahl{background:rgba(155,225,93,.14)}
      .pk-detail{margin-top:.9rem;padding:.8rem .9rem;border-radius:14px;border:1px solid var(--border)}
      .pk-detail small{color:var(--muted)}.pk-detail ul{list-style:none;margin:.5rem 0 0;padding:0}.pk-detail li{display:flex;gap:.5rem;padding:.2rem 0}.pk-detail p{margin:.4rem 0 0;color:var(--muted);font-size:.9rem}
      .pk-legende{display:flex;flex-wrap:wrap;gap:.3rem .8rem;margin-top:.8rem;font-size:.8rem;color:var(--muted)}
      .pk-legende i{display:inline-block;width:.8rem;height:.35rem;border-radius:2px;margin-right:.3rem;vertical-align:middle}
      .pk-hinweis{color:var(--muted);font-size:.9rem;margin:.6rem 0 0}.pk-fuss{margin:.8rem 0 0;font-size:.8rem;color:var(--muted)}`;
    document.head.appendChild(st);
  }

  if (window.GROWGUIDE) los();
  else {
    const ich = [...document.scripts].find(x => /plan-kalender\.js/.test(x.src));
    const sc = document.createElement("script");
    sc.src = ich ? ich.src.replace(/plan-kalender\.js(\?.*)?$/, "grow-guide-kern.js?v=4") : "grow-guide-kern.js?v=4";
    sc.onload = sc.onerror = los;
    document.head.appendChild(sc);
  }
})();
