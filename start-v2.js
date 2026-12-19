// ============================================================
// GROW-RECHNER – Startseite v2 (DE + EN)
//   1. Suche über alle Werkzeuge und Ratgeber (auch in zugeklappten Themen)
//   2. „Dein Bereich“: laufender Grow als EINE Karte mit EINEM Knopf zum Cockpit,
//      darunter deine Favoriten (grow-rechner:startseite-de/en, gleicher Speicher wie der ☆ auf den Rechnern).
//      Favoriten werden aus „Beliebte Rechner“ herausgenommen, damit nichts doppelt steht.
//   3. Themen: nur eins gleichzeitig offen, das zuletzt geöffnete wird gemerkt (nur noch „Über Grow-Rechner“).
// Liest grow-rechner:guide und :profil (wie startseite.js), braucht für den Grow-Status GROWGUIDE.
// ============================================================
(function () {
  "use strict";
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));

  // ---------- 1. Suche ----------
  (function suche() {
    const feld = document.getElementById("s2Suche"), box = document.getElementById("s2Treffer");
    if (!feld || !box) return;
    const daten = new Map();
    document.querySelectorAll(".n-kachel").forEach(a => {
      const h = a.getAttribute("href"); if (daten.has(h)) return;
      daten.set(h, { h, n: (a.querySelector("b") || a).textContent.trim(), x: (a.querySelector(".n-text") || {}).textContent || "" });
    });
    document.querySelectorAll(".n-artikel, .s2-chips a").forEach(a => {
      const h = a.getAttribute("href"); if (daten.has(h)) return;
      daten.set(h, { h, n: (a.querySelector("b") || a).textContent.trim(), x: (a.querySelector("small") || {}).textContent || t("Ratgeber", "Guide") });
    });
    // Alle Rechner und Bereiche aus werkzeuge/bereiche.py (stehen nicht mehr alle als Kacheln auf der Startseite)
    try { JSON.parse(document.getElementById("s2Werkzeuge").textContent).forEach(d => { if (!daten.has(d.h)) daten.set(d.h, d); }); } catch (e) {}
    const alle = [...daten.values()];
    const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    let wahl = -1, treffer = [];
    function zeigen() {
      const q = norm(feld.value.trim());
      if (q.length < 2) { box.hidden = true; return; }
      const w = q.split(/\s+/);
      treffer = alle.filter(d => w.every(x => norm(d.n + " " + d.x).includes(x))).slice(0, 8);
      wahl = -1;
      box.innerHTML = treffer.length
        ? treffer.map(d => `<a href="${esc(d.h)}"><b>${esc(d.n)}</b><small>${esc(d.x)}</small></a>`).join("")
        : `<a href="${EN ? "ask.html" : "frage.html"}?q=${encodeURIComponent(feld.value.trim())}"><b>${t("Frag die KI", "Ask the AI")}: „${esc(feld.value.trim())}“</b><small>${t("Nichts gefunden, die KI hilft weiter", "Nothing found, the AI can help")}</small></a>`;
      box.hidden = false;
    }
    feld.addEventListener("input", zeigen);
    feld.addEventListener("keydown", e => {
      const a = [...box.querySelectorAll("a")];
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); wahl = (wahl + (e.key === "ArrowDown" ? 1 : a.length - 1)) % a.length; a.forEach((x, i) => x.classList.toggle("aktiv", i === wahl)); }
      if (e.key === "Enter" && a.length) { e.preventDefault(); location.href = (a[wahl] || a[0]).href; }
      if (e.key === "Escape") box.hidden = true;
    });
    document.addEventListener("click", e => { if (!e.target.closest(".s2-suche")) box.hidden = true; });
  })();

  // ---------- 2. Dein Bereich ----------
  const du = document.getElementById("s2Du");
  const FAV_KEY = "grow-rechner:startseite-" + (EN ? "en" : "de");

  function growKarte() {
    const g = lies("grow-rechner:guide"), p = lies("grow-rechner:profil") || {};
    if (!g || !g.an || !g.start || g.beendet || g.geloescht || !window.GROWGUIDE) return null;
    const heute = new Date(); heute.setHours(12, 0, 0, 0);
    const seit = s => Math.round((heute - new Date(s + "T12:00:00")) / 864e5);
    const tag = seit(g.start);
    if (tag < 0) return null;
    const r = GROWGUIDE.tag({ tage: tag, auto: g.auto, outdoor: !!g.outdoor, startDatum: g.start, bluete: g.bluete ? tag - seit(g.bluete) : null, medium: g.medium, lang: EN ? "en" : "de" });
    const ernte = r.phasen[r.phasen.length - 1].von;
    if (tag > ernte + 30) return null;
    const hISO = [heute.getFullYear(), String(heute.getMonth() + 1).padStart(2, "0"), String(heute.getDate()).padStart(2, "0")].join("-");
    const erl = g.erledigt || {};
    const offen = (r.aufgaben || []).filter(a => !(a.einmal && erl[a.id]) && erl[a.id] !== hISO).length;
    const giessen = !!g.giessAlle && (!g.giessZuletzt || seit(g.giessZuletzt) >= g.giessAlle);
    const name = p.name || t("Dein Grow", "Your grow");
    const rest = Math.max(0, ernte - tag);
    const chips = [giessen ? `<span class="s2-wichtig">💧 ${t("Heute gießen", "Water today")}</span>` : "",
      offen ? `<span>✅ ${offen} ${offen === 1 ? t("Aufgabe", "task") : t("Aufgaben", "tasks")}</span>` : `<span>✅ ${t("Heute alles erledigt", "All done today")}</span>`].join("");
    const el = document.createElement("div");
    el.className = "s2-grow";
    el.innerHTML = `<div class="s2-grow-kopf"><span>🌱 ${esc(name)}${p.genetik ? " · " + esc(p.genetik) : ""}</span><span>${esc(r.phase.name)}</span></div>
      <div class="s2-grow-tag">${t("Tag", "Day")} <span>${tag}</span></div>
      <div class="s2-grow-ernte">${tag >= ernte ? t("Erntezeit 🎉", "Harvest time 🎉") : t(`noch ca. ${rest} Tage bis zur Ernte`, `about ${rest} days to harvest`)}</div>
      <div class="s2-balken" role="img" aria-label="${Math.round(Math.min(1, tag / ernte) * 100)} %"><i style="width:${Math.min(100, tag / ernte * 100)}%"></i></div>
      <div class="s2-heute">${chips}</div>
      <a class="s2-knopf s2-voll" href="${EN ? "today.html" : "heute.html"}">${t("Zum Cockpit", "Open cockpit")} →</a>`;
    return el;
  }

  function favoriten() {
    const d = lies(FAV_KEY);
    const liste = d && Array.isArray(d.kacheln) ? d.kacheln.filter(k => k && k.h) : [];
    if (!liste.length) return null;
    const el = document.createElement("div");
    el.className = "s2-fav";
    el.innerHTML = `<div class="s2-fav-kopf"><b>⭐ ${t("Deine Favoriten", "Your favourites")}</b><button type="button">${t("Bearbeiten", "Edit")}</button></div>
      <div class="s2-fav-liste">${liste.map(k => `<a href="${esc(k.h)}" data-h="${esc(k.h)}">${esc(k.n)}<span class="s2-weg" aria-label="${t("Entfernen", "Remove")}">✕</span></a>`).join("")}</div>`;
    const knopf = el.querySelector("button");
    knopf.addEventListener("click", () => { const an = el.classList.toggle("s2-bearbeiten"); knopf.textContent = an ? t("Fertig", "Done") : t("Bearbeiten", "Edit"); });
    el.addEventListener("click", e => {
      const a = e.target.closest(".s2-fav-liste a");
      if (!a || !el.classList.contains("s2-bearbeiten")) return;
      e.preventDefault();
      const neu = lies(FAV_KEY) || { kacheln: [], aus: [] };
      neu.kacheln = (neu.kacheln || []).filter(k => k.h !== a.dataset.h);
      schreib(FAV_KEY, neu); a.remove();
      if (!el.querySelector(".s2-fav-liste a")) el.remove();
      beliebtOhneFavoriten();
    });
    return el;
  }

  function beliebtOhneFavoriten() {   // nichts doppelt: Favoriten nicht nochmal unter „Beliebte Rechner“
    const d = lies(FAV_KEY), fav = new Set((d && d.kacheln || []).map(k => k.h));
    const karten = [...document.querySelectorAll("#s2Beliebt .s2-karte")];
    karten.forEach(a => { a.hidden = fav.has(a.getAttribute("href")); });
    const sichtbar = karten.filter(a => !a.hidden);
    if (sichtbar.length % 2 && sichtbar.length > 1) sichtbar[sichtbar.length - 1].hidden = true;   // gerade Anzahl, keine einzelne Karte in der letzten Reihe
    karten.forEach(a => { a.style.display = a.hidden ? "none" : ""; });
  }

  if (du) {
    const grow = growKarte(), fav = favoriten();
    if (grow) { du.innerHTML = ""; du.appendChild(grow); }
    if (fav) du.appendChild(fav);
    beliebtOhneFavoriten();
  }

  // ---------- 3. Themen: eins offen, gemerkt ----------
  const THEMA = "grow-rechner:start-thema";
  const themen = [...document.querySelectorAll("#g-alle .s2-thema")];
  themen.forEach(d => d.addEventListener("toggle", () => {
    if (!d.open) return;
    themen.forEach(x => { if (x !== d) x.open = false; });
    schreib(THEMA, d.id);
  }));
  const ziel = /^#g-/.test(location.hash) ? location.hash.slice(1) : null;
  if (ziel) { const d = document.getElementById(ziel); if (d && d.tagName === "DETAILS") { d.open = true; setTimeout(() => d.scrollIntoView({ block: "start" }), 50); } }
})();
