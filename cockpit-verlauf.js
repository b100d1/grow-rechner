// ============================================================
// GROW-RECHNER – Cockpit: Nächste Termine, Letzte Einträge, Aktuelle Fotos (heute.html / en/today.html), DE + EN
//   • Nächste Termine: kommende Phasen und Ernte (Grow-Guide), nächster Gießtag, eigene Aufgaben der nächsten 7 Tage
//   • Letzte Einträge: die 3 neuesten Tagebuch-Einträge des Grows im Cockpit
//   • Aktuelle Fotos: die 6 neuesten Fotos dieses Grows (IndexedDB grow-rechner-fotos)
// Zeigt nur echte Daten. Fehlt etwas, steht dort ein leerer Zustand mit dem passenden Knopf.
// Liest grow-rechner:guide, :tagebuch2, :tagebuch2-aktiv und die Fotos. Schreibt nichts.
// ============================================================
(function () {
  "use strict";
  const platz = document.getElementById("ggPlatz");
  if (!platz) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const sicher = x => String(x == null ? "" : x).replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const heute = iso(new Date());
  const tz = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const plus = (d, n) => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return iso(x); };
  const kurz = d => new Date(d + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "de-DE", { weekday: "short", day: "numeric", month: "short" });
  const zahl = (w, st) => w.toLocaleString(EN ? "en-GB" : "de-DE", { minimumFractionDigits: st, maximumFractionDigits: st });
  const inTagen = n => n === 0 ? t("heute", "today") : n === 1 ? t("morgen", "tomorrow") : t(`in ${n} Tagen`, `in ${n} days`);
  const vor = d => { const n = tz(d, heute); return n <= 0 ? t("heute", "today") : n === 1 ? t("gestern", "yesterday") : t(`vor ${n} Tagen`, `${n} days ago`); };
  const L = EN ? { tagebuch: "diary.html", plan: "my-grow.html" } : { tagebuch: "tagebuch.html", plan: "mein-grow.html" };

  const D = lies("grow-rechner:tagebuch2");
  const grows = D && Array.isArray(D.grows) ? D.grows : [];
  if (!grows.length) return;   // Ohne Grow zeigt das Cockpit seinen eigenen Einstieg
  let aktiv = null;
  try { aktiv = (window.GROW_PROFIL && GROW_PROFIL.aktiveId && GROW_PROFIL.aktiveId()) || localStorage.getItem("grow-rechner:tagebuch2-aktiv"); } catch (e) {}
  const g = grows.find(x => x.id === aktiv) || grows[grows.length - 1];
  const ein = (Array.isArray(D.eintraege) ? D.eintraege : []).filter(e => e.grow === g.id)
    .sort((a, b) => String(b.datum).localeCompare(String(a.datum)) || String(b.id).localeCompare(String(a.id)));
  const s = lies("grow-rechner:guide") || {};

  // ---------- Nächste Termine ----------
  const termine = [];
  if (s.start && s.an && !s.beendet && window.GROWGUIDE) {
    const tage = tz(s.start, heute);
    if (tage >= 0) {
      const r = GROWGUIDE.tag({ tage, auto: s.auto, outdoor: !!s.outdoor, startDatum: s.start, bluete: s.bluete ? tz(s.start, s.bluete) : null, medium: s.medium, lang: EN ? "en" : "de" });
      r.phasen.filter(p => p.von > tage && p.k !== "trocknen").slice(0, 2)
        .forEach(p => termine.push({ wann: plus(s.start, p.von), sym: "🌿", text: t(`Start ${p.name}`, `${p.name} starts`) }));
      if (r.ernte > tage) termine.push({ wann: plus(s.start, r.ernte), sym: "✂️", text: t("Ernte (geschätzt)", "Harvest (estimated)") });
    }
    if (s.giessAlle) {
      const seit = s.giessZuletzt ? tz(s.giessZuletzt, heute) : null;
      const n = seit === null || seit >= s.giessAlle ? 0 : s.giessAlle - seit;
      termine.push({ wann: plus(heute, n), sym: "💧", text: t("Gießen", "Water") });
    }
  }
  if (window.EIGENE_AUFGABEN && EIGENE_AUFGABEN.stand) {
    try { (EIGENE_AUFGABEN.stand().bald || []).forEach(b => termine.push({ wann: b.wann, sym: "📌", text: b.a.titel })); } catch (e) {}
  }
  termine.sort((a, b) => a.wann.localeCompare(b.wann));

  const termKarte = document.createElement("section");
  termKarte.className = "card cv-karte"; termKarte.id = "cvTermine";
  termKarte.innerHTML = `<div class="cv-kopf"><h2>📅 ${t("Nächste Termine", "Upcoming dates")}</h2>${s.start && s.an && !s.beendet ? `<a href="${L.plan}">${t("Ganzer Plan", "Full plan")} →</a>` : ""}</div>
    ${termine.length ? `<ul class="cv-termine">${termine.slice(0, 5).map(x => `<li><span aria-hidden="true">${x.sym}</span><div><b>${sicher(x.text)}</b><small>${kurz(x.wann)}</small></div><em>${inTagen(Math.max(0, tz(heute, x.wann)))}</em></li>`).join("")}</ul>`
      : `<p class="cv-leer">${t("Keine Termine in den nächsten Tagen.", "No dates in the next few days.")}</p>`}
    ${s.start && s.an && !s.beendet ? `<button type="button" class="cv-knopf" data-cv="termin">＋ ${t("Termin hinzufügen", "Add a date")}</button>` : ""}`;

  // ---------- Letzte Einträge ----------
  const werte = e => [
    typeof e.temp === "number" ? `${zahl(e.temp, 1)} °C` : "", typeof e.rf === "number" ? `${zahl(e.rf, 0)} %` : "",
    typeof e.ph === "number" ? `pH ${zahl(e.ph, 1)}` : "", typeof e.ec === "number" ? `EC ${zahl(e.ec, 1)}` : "",
    typeof e.wasser === "number" ? `${zahl(e.wasser, 1)} l` : "", typeof e.ppfd === "number" ? `PPFD ${zahl(e.ppfd, 0)}` : "",
  ].filter(Boolean);
  const eintragKarte = document.createElement("section");
  eintragKarte.className = "card cv-karte"; eintragKarte.id = "cvEintraege";
  eintragKarte.innerHTML = `<div class="cv-kopf"><h2>📝 ${t("Letzte Einträge", "Latest entries")}</h2>${ein.length ? `<a href="${L.tagebuch}">${t("Alle", "All")} (${ein.length}) →</a>` : ""}</div>
    ${ein.length ? `<ul class="cv-eintraege">${ein.slice(0, 3).map(e => {
      const w = werte(e), notiz = String(e.notiz || "").trim();
      return `<li><small>${sicher(vor(e.datum))}${e.foto ? " · 📷" : ""}</small>${w.length ? `<span class="cv-werte">${w.map(x => `<span>${sicher(x)}</span>`).join("")}</span>` : ""}${notiz ? `<p>${sicher(notiz.length > 120 ? notiz.slice(0, 117) + " …" : notiz)}</p>` : ""}${!w.length && !notiz && !e.foto ? `<p class="cv-leer">${t("Eintrag ohne Werte", "Entry without values")}</p>` : ""}</li>`;
    }).join("")}</ul>` : `<p class="cv-leer">${t("Für diesen Grow gibt es noch keine Einträge.", "No entries for this grow yet.")}</p>`}
    <a class="cv-knopf" href="${L.tagebuch}#eNotiz">＋ ${t("Eintrag erstellen", "Add entry")}</a>`;

  // ---------- Aktuelle Fotos ----------
  const mitFoto = ein.filter(e => e.foto).slice(0, 6);
  const fotoKarte = document.createElement("section");
  fotoKarte.className = "card cv-karte"; fotoKarte.id = "cvFotos";
  fotoKarte.innerHTML = `<div class="cv-kopf"><h2>📷 ${t("Aktuelle Fotos", "Latest photos")}</h2>${mitFoto.length ? `<a href="${L.tagebuch}">${t("Tagebuch", "Diary")} →</a>` : ""}</div>
    ${mitFoto.length ? `<div class="cv-fotos">${mitFoto.map(e => `<a href="${L.tagebuch}" data-foto="${sicher(e.foto)}" aria-label="${t("Foto vom", "Photo from")} ${sicher(kurz(e.datum))}"><small>${sicher(kurz(e.datum))}</small></a>`).join("")}</div>`
      : `<p class="cv-leer">${t("Noch keine Fotos bei diesem Grow.", "No photos for this grow yet.")}</p>`}
    <button type="button" class="cv-knopf" data-cv="foto">＋ ${t("Foto hinzufügen", "Add photo")}</button>`;
  if (mitFoto.length && window.indexedDB) {
    try {
      const q = indexedDB.open("grow-rechner-fotos", 1);
      q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains("fotos")) q.result.createObjectStore("fotos"); };
      q.onsuccess = () => {
        try {
          const st = q.result.transaction("fotos").objectStore("fotos");
          fotoKarte.querySelectorAll("[data-foto]").forEach(a => {
            const x = st.get(a.dataset.foto);
            x.onsuccess = () => { if (x.result) { const img = document.createElement("img"); img.alt = ""; img.loading = "lazy"; img.src = URL.createObjectURL(x.result); a.prepend(img); } else a.classList.add("cv-fehlt"); };
          });
        } catch (e) {}
      };
    } catch (e) {}
  }

  // Knöpfe: Termin → Formular „Eigene Aufgabe“ im Grow-Guide; Foto → Kamera aus dem Schnellzugriff, sonst Tagebuch
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-cv]"); if (!b) return;
    if (b.dataset.cv === "termin") {
      e.preventDefault();
      const neu = document.querySelector('#ggEigene [data-ea="neu"]');
      if (neu) { neu.click(); setTimeout(() => { const f = document.getElementById("eaTitel") || document.querySelector("#ggEigene input"); if (f) { f.scrollIntoView({ block: "center", behavior: "smooth" }); f.focus({ preventScroll: true }); } }, 60); }
      else location.href = L.plan;
    }
    if (b.dataset.cv === "foto") {
      e.preventDefault(); const i = document.querySelector(".ck-foto input"); if (i) i.click(); else location.href = L.tagebuch + "#eFoto"; }
  });

  const ziel = platz.nextSibling;
  [termKarte, eintragKarte, fotoKarte].forEach(k => platz.parentNode.insertBefore(k, ziel));
  window.COCKPIT_VERLAUF = { termine, eintraege: ein.length, fotos: mitFoto.length };

  const st = document.createElement("style");
  st.textContent = `
    .cv-karte{margin-bottom:1rem}
    .cv-kopf{display:flex;justify-content:space-between;align-items:baseline;gap:.6rem}
    .cv-kopf h2{margin:0 0 .6rem;font-size:1.15rem}
    .cv-kopf a{font-size:.85rem;font-weight:700;color:var(--accent);text-decoration:none;white-space:nowrap}
    .cv-termine,.cv-eintraege{list-style:none;margin:0;padding:0}
    .cv-termine li{display:grid;grid-template-columns:1.6rem 1fr auto;gap:.6rem;align-items:center;padding:.55rem 0;border-bottom:1px solid var(--border)}
    .cv-termine li:last-child,.cv-eintraege li:last-child{border-bottom:0}
    .cv-termine span{font-size:1.1rem;text-align:center}
    .cv-termine b{display:block;font-size:.95rem}.cv-termine small{color:var(--muted);font-size:.8rem}
    .cv-termine em{font-style:normal;font-size:.8rem;font-weight:700;color:var(--accent);white-space:nowrap}
    .cv-eintraege li{padding:.6rem 0;border-bottom:1px solid var(--border)}
    .cv-eintraege small{color:var(--muted);font-size:.78rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
    .cv-eintraege p{margin:.25rem 0 0;font-size:.92rem}
    .cv-werte{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.3rem}
    .cv-werte span{font-size:.8rem;font-weight:600;padding:.2rem .55rem;border-radius:999px;background:rgba(155,225,93,.1);border:1px solid var(--border)}
    .cv-fotos{display:grid;grid-template-columns:repeat(3,1fr);gap:.4rem}
    @media (min-width:700px){.cv-fotos{grid-template-columns:repeat(6,1fr)}}
    .cv-fotos a{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:rgba(155,225,93,.08);border:1px solid var(--border);display:block}
    .cv-fotos img{width:100%;height:100%;object-fit:cover;display:block}
    .cv-fotos small{position:absolute;left:0;right:0;bottom:0;padding:.15rem .35rem;font-size:.68rem;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.65))}
    .cv-leer{color:var(--muted);font-size:.9rem;margin:.2rem 0 .4rem}
    .cv-knopf{display:inline-block;margin-top:.7rem;padding:.45rem .95rem;border-radius:999px;border:1px solid var(--border);background:none;color:var(--accent);font:inherit;font-size:.88rem;font-weight:700;text-decoration:none;cursor:pointer}
    .cv-knopf:hover{border-color:var(--accent)}`;
  document.head.appendChild(st);
})();
