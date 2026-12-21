// ============================================================
// GROW-RECHNER – „Meine Startseite“ (DE + EN)
// ============================================================
// Jeder legt sich seine Lieblingsrechner oben auf die Startseite und blendet
// Bereiche aus, die er nicht braucht. Gespeichert wird nur auf dem Gerät.
//  • Startseite: Bereich „Meine Startseite“ mit Kacheln + Knopf „Anpassen“
//  • Rechner-Seiten: Stern „Auf meine Startseite“ (setzt menue.js über
//    window.MEINE_STARTSEITE.stern(), siehe unten)
// ============================================================
(function () {
  "use strict";
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const KEY = "grow-rechner:startseite-" + (EN ? "en" : "de");
  const sicher = s => String(s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));

  // Einstellungen: { kacheln: [{ h: "datei.html", n: "Name" }], aus: ["g-planen", …] }
  function lesen() {
    try { const d = JSON.parse(localStorage.getItem(KEY) || "null"); if (d && Array.isArray(d.kacheln)) return { kacheln: d.kacheln, aus: Array.isArray(d.aus) ? d.aus : [] }; } catch (e) {}
    return { kacheln: [], aus: [] };
  }
  function schreiben(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } }
  const datei = () => (location.pathname.split("/").pop() || "index.html");

  // ---------- Stern auf Rechner-Seiten ----------
  function stern(name) {
    const h1 = document.querySelector("header h1");
    if (!h1 || document.querySelector(".ms-stern") || document.body.classList.contains("neu-start")) return;
    const knopf = document.createElement("button");
    knopf.type = "button"; knopf.className = "ms-stern";
    const drin = () => lesen().kacheln.some(k => k.h === datei());
    const anzeigen = () => {
      const ja = drin();
      knopf.textContent = ja ? "★ " + t("Gemerkt", "Saved") : "☆ " + t("Merken", "Save");
      knopf.title = ja ? t("Auf deiner Startseite. Nochmal tippen zum Entfernen.", "On your home page. Tap again to remove.") : t("Auf meine Startseite", "Add to my home page");
      knopf.setAttribute("aria-label", knopf.title);
      knopf.setAttribute("aria-pressed", String(ja));
    };
    knopf.addEventListener("click", () => {
      const d = lesen();
      if (drin()) d.kacheln = d.kacheln.filter(k => k.h !== datei());
      else d.kacheln.push({ h: datei(), n: (name || h1.textContent).trim().slice(0, 60) });
      schreiben(d); anzeigen();
    });
    anzeigen();
    h1.parentNode.insertBefore(knopf, h1.parentNode.firstChild); // oben rechts, schiebt nichts nach unten (kein Layout-Sprung)
    stil();
  }

  // ---------- Startseite ----------
  function startseite() {
    const main = document.querySelector("main.n-main");
    if (!main) return;
    stil();
    // Alle Kacheln der Startseite einsammeln (Name, Symbol, Text)
    const alle = new Map();
    main.querySelectorAll(".n-gruppe .n-kachel").forEach(a => {
      const h = a.getAttribute("href");
      if (!alle.has(h)) alle.set(h, { h, n: (a.querySelector("b") || a).textContent.trim(), html: a.innerHTML, gruppe: a.closest(".n-gruppe") });
    });
    // Bereiche, die man ausblenden kann
    const bereiche = [];
    const neu = main.querySelector(".n-neu"); if (neu) { neu.id = neu.id || "ms-neu"; bereiche.push([neu.id, t("Neuigkeiten-Leiste", "What's new bar")]); }
    if (document.getElementById("ggPlatz")) bereiche.push(["ggPlatz", t("Grow-Guide für heute", "Grow Guide for today")]);
    main.querySelectorAll(".n-gruppe").forEach(g => { const h = g.querySelector("h2"); if (h) bereiche.push([g.id, h.textContent.trim()]); });
    const sprung = main.querySelector(".n-sprung"); if (sprung) { sprung.id = sprung.id || "ms-sprung"; bereiche.push([sprung.id, t("Sprungleiste zu den Bereichen", "Section shortcuts")]); }

    const box = document.createElement("section");
    box.className = "ms-box"; box.id = "meineStartseite";
    // Noch keine eigenen Kacheln: Bereich unten statt oben, damit neue Besucher zuerst die Rechner sehen
    const leerStart = !lesen().kacheln.length;
    const ziel = leerStart ? (main.querySelector(".n-klappe") || null) : (document.getElementById("willkommen") || main.firstChild);
    main.insertBefore(box, ziel);

    function zeichnen() {
      const d = lesen();
      bereiche.forEach(([id]) => { const el = document.getElementById(id); if (el) { el.hidden = d.aus.includes(id); el.style.display = el.hidden ? "none" : ""; } });
      const kacheln = d.kacheln.map(k => {
        const a = alle.get(k.h);
        return `<a class="n-kachel" href="${sicher(k.h)}">${a ? a.html : `<span class="n-symbol">⭐</span><b>${sicher(k.n)}</b>`}</a>`;
      }).join("");
      box.innerHTML = `
        <div class="n-gruppe-kopf"><h2><span aria-hidden="true">⭐</span> ${t("Meine Startseite", "My home page")}</h2>
          <button type="button" class="ms-anpassen" id="msAnpassen">✏️ ${t("Anpassen", "Customize")}</button></div>
        ${d.kacheln.length ? `<div class="n-reihe ms-reihe">${kacheln}</div>`
          : `<p class="ms-leer">${t("Leg dir deine Lieblingsrechner hierher. Tipp auf „Anpassen“ oder auf einer Rechner-Seite auf ☆.", "Put your favourite calculators here. Tap “Customize” or the ☆ on any calculator page.")}</p>`}
        <div class="ms-editor" id="msEditor" hidden></div>`;
      box.querySelector("#msAnpassen").addEventListener("click", editor);
    }

    function editor() {
      const ed = box.querySelector("#msEditor");
      if (!ed.hidden) { ed.hidden = true; return; }
      const d = lesen();
      const gruppen = new Map();
      for (const k of alle.values()) { const g = k.gruppe.querySelector("h2").textContent.trim(); if (!gruppen.has(g)) gruppen.set(g, []); gruppen.get(g).push(k); }
      ed.innerHTML = `
        <h3>${t("Deine Kacheln", "Your tiles")}</h3>
        <ol class="ms-liste" id="msListe">${d.kacheln.map((k, i) => `<li><span>${sicher((alle.get(k.h) || k).n)}</span>
          <button type="button" data-hoch="${i}" aria-label="${t("nach oben", "move up")}" ${i ? "" : "disabled"}>↑</button>
          <button type="button" data-runter="${i}" aria-label="${t("nach unten", "move down")}" ${i < d.kacheln.length - 1 ? "" : "disabled"}>↓</button>
          <button type="button" data-weg="${i}" aria-label="${t("entfernen", "remove")}">✕</button></li>`).join("") || `<li class="ms-leer">${t("Noch keine.", "None yet.")}</li>`}</ol>
        <h3>${t("Rechner hinzufügen", "Add calculators")}</h3>
        ${[...gruppen].map(([g, liste]) => `<details><summary>${sicher(g)}</summary><div class="ms-wahl">${liste.map(k =>
          `<label><input type="checkbox" data-h="${sicher(k.h)}" ${d.kacheln.some(x => x.h === k.h) ? "checked" : ""}> ${sicher(k.n)}</label>`).join("")}</div></details>`).join("")}
        <h3>${t("Was soll die Startseite zeigen?", "What should the home page show?")}</h3>
        <div class="ms-wahl">${bereiche.map(([id, n]) => `<label><input type="checkbox" data-bereich="${id}" ${d.aus.includes(id) ? "" : "checked"}> ${sicher(n)}</label>`).join("")}</div>
        <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin:1rem 0 0"><button type="button" class="teilen-knopf" id="msFertig">${t("Fertig", "Done")}</button><button type="button" class="zuruecksetzen" id="msReset">${t("Zurücksetzen", "Reset")}</button></p>
        <p class="ideal" style="text-align:left;font-size:.82rem;margin:.6rem 0 0">${t("Wird nur auf diesem Gerät gespeichert.", "Saved on this device only.")}</p>`;
      ed.hidden = false;
      ed.addEventListener("change", e => {
        const d2 = lesen(), el = e.target;
        if (el.dataset.h) {
          if (el.checked) { if (!d2.kacheln.some(k => k.h === el.dataset.h)) d2.kacheln.push({ h: el.dataset.h, n: alle.get(el.dataset.h).n }); }
          else d2.kacheln = d2.kacheln.filter(k => k.h !== el.dataset.h);
        }
        if (el.dataset.bereich) {
          d2.aus = d2.aus.filter(x => x !== el.dataset.bereich);
          if (!el.checked) d2.aus.push(el.dataset.bereich);
        }
        schreiben(d2); neuZeichnenOffen();
      });
      ed.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        const d2 = lesen();
        if (b.id === "msFertig") { zeichnen(); box.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
        if (b.id === "msReset") { if (confirm(t("Startseite wieder auf Standard setzen?", "Reset the home page to default?"))) { schreiben({ kacheln: [], aus: [] }); zeichnen(); } return; }
        const tausch = (i, j) => { [d2.kacheln[i], d2.kacheln[j]] = [d2.kacheln[j], d2.kacheln[i]]; };
        if (b.dataset.hoch) tausch(+b.dataset.hoch, +b.dataset.hoch - 1);
        else if (b.dataset.runter) tausch(+b.dataset.runter, +b.dataset.runter + 1);
        else if (b.dataset.weg) d2.kacheln.splice(+b.dataset.weg, 1);
        else return;
        schreiben(d2); neuZeichnenOffen();
      });
    }
    function neuZeichnenOffen() {
      // Kacheln und Bereiche sofort aktualisieren, Editor offen lassen
      const offen = box.querySelector("details[open] summary");
      const offenText = offen ? offen.textContent : null;
      zeichnen(); editor();
      if (offenText) box.querySelectorAll("details summary").forEach(s => { if (s.textContent === offenText) s.parentElement.open = true; });
    }
    zeichnen();
  }

  let stilDa = false;
  function stil() {
    if (stilDa) return; stilDa = true;
    const s = document.createElement("style");
    s.textContent = `
      header:has(> .ms-stern){position:relative}
      .ms-stern{position:absolute;top:.4rem;right:0;z-index:2;margin:0;padding:.25rem .7rem;border-radius:999px;border:1px solid var(--accent);background:var(--bg,#0b120d);color:var(--accent);font:inherit;font-size:.82rem;font-weight:600;cursor:pointer}
      .ms-stern[aria-pressed="true"]{background:var(--accent);color:#0b120d}
      .ms-box{margin:0 0 1.6rem}
      .ms-anpassen{background:none;border:1px solid var(--border);color:var(--text);border-radius:999px;padding:.35rem .8rem;font:inherit;font-size:.88rem;cursor:pointer}
      .ms-leer{color:var(--muted);margin:.2rem 0}
      .ms-editor{margin-top:1rem;padding:1rem;border:1px solid var(--border);border-radius:16px;background:var(--card)}
      .ms-editor h3{margin:.8rem 0 .5rem;font-size:1rem}.ms-editor h3:first-child{margin-top:0}
      .ms-liste{list-style:none;padding:0;margin:0;display:grid;gap:.35rem}
      .ms-liste li{display:flex;align-items:center;gap:.4rem}.ms-liste li span{flex:1}
      .ms-liste button{width:2.2rem;height:2.2rem;border-radius:10px;border:1px solid var(--border);background:var(--card2,#18261c);color:var(--text);cursor:pointer}
      .ms-liste button:disabled{opacity:.3;cursor:default}
      .ms-editor details{border-top:1px solid var(--border);padding:.5rem 0}.ms-editor summary{cursor:pointer;font-weight:600}
      .ms-wahl{display:grid;gap:.35rem;margin-top:.4rem}.ms-wahl label{display:flex;gap:.5rem;align-items:center;font-weight:500;margin:0}
      .ms-wahl input{width:1.15rem;height:1.15rem;accent-color:var(--accent)}`;
    document.head.appendChild(s);
  }

  window.MEINE_STARTSEITE = { stern, lesen };
  if (document.body.classList.contains("neu-start")) startseite();
})();
