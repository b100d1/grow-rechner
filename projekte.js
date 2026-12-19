// ============================================================
// GROW-RECHNER – Projekte im Cockpit (heute.html / en/today.html), DE + EN
// Leiste ganz oben: welcher Grow gerade im Cockpit ist. Aufgeklappt: alle Grows aus dem Tagebuch,
//   • Laufend: wechseln (der bisherige Plan wird geparkt, nichts geht verloren)
//   • Abgeschlossen: wieder öffnen (ansehen), archivieren
//   • Archiv: zurückholen
// Vor dem ersten Wechsel eines Tages legt datensicherung.js einen Sicherungsstand an („vor-wechsel“).
// Braucht grow-profil.js (GROW_PROFIL.liste / wechseln / archivieren). Speichert selbst nichts außer über diese Funktionen.
// ============================================================
(function () {
  "use strict";
  const main = document.querySelector("main");
  if (!main || !window.GROW_PROFIL || !GROW_PROFIL.liste) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const sicher = x => String(x == null ? "" : x).replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const heute = iso(new Date());
  const tz = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const datum = d => d ? new Date(d + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "de-DE", { day: "numeric", month: "short", year: "numeric" }) : "";
  const L = EN ? { neu: "start-grow.html?neu", tagebuch: "diary.html" } : { neu: "grow-starten.html?neu", tagebuch: "tagebuch.html" };

  let alle = GROW_PROFIL.liste();
  if (!alle.length) return;

  const box = document.createElement("section");
  box.className = "pj"; box.id = "projekte";
  let offen = location.hash === "#projekte";

  function zeile(g) {
    const laeuft = !g.ende;
    const info = [];
    if (laeuft && g.start && tz(g.start, heute) >= 0) info.push(t(`Tag ${tz(g.start, heute) + 1}`, `Day ${tz(g.start, heute) + 1}`));
    if (!laeuft) info.push(g.start ? t(`${datum(g.start)} bis ${datum(g.ende)}`, `${datum(g.start)} to ${datum(g.ende)}`) : datum(g.ende));
    if (!laeuft) info.push(g.grund === "abbruch" ? t("abgebrochen", "cancelled") : t("geerntet", "harvested"));
    info.push(t(`${g.eintraege} ${g.eintraege === 1 ? "Eintrag" : "Einträge"}`, `${g.eintraege} ${g.eintraege === 1 ? "entry" : "entries"}`));
    if (g.fotos) info.push(t(`${g.fotos} Fotos`, `${g.fotos} photos`).replace(/^1 (Fotos|photos)$/, t("1 Foto", "1 photo")));
    if (g.ernte != null) info.push(`${Math.round(g.ernte)} g`);
    if (laeuft && !g.plan) info.push(t("noch ohne Plan", "no plan yet"));
    const knopf = g.aktiv
      ? `<span class="pj-hier">${t("Im Cockpit", "In cockpit")}</span>`
      : g.archiv
        ? `<button type="button" data-pj="zurueck" data-id="${sicher(g.id)}">${t("Zurückholen", "Restore")}</button>`
        : `<button type="button" data-pj="wechseln" data-id="${sicher(g.id)}">${laeuft ? t("Wechseln", "Switch") : t("Öffnen", "Open")}</button>`;
    const archivKnopf = !laeuft && !g.archiv && !g.aktiv ? `<button type="button" class="pj-leise" data-pj="archiv" data-id="${sicher(g.id)}">${t("Archivieren", "Archive")}</button>` : "";
    return `<li class="${g.aktiv ? "pj-aktiv" : ""}"><div><b>${sicher(g.name || t("Ohne Namen", "Unnamed"))}</b>${g.genetik ? ` <small>${sicher(g.genetik)}</small>` : ""}
      <i>${info.map(sicher).join(" · ")}</i></div><div class="pj-knoepfe">${knopf}${archivKnopf}</div></li>`;
  }

  function malen() {
    alle = GROW_PROFIL.liste();
    const akt = alle.find(g => g.aktiv) || null;
    const laufend = alle.filter(g => !g.ende), fertig = alle.filter(g => g.ende && !g.archiv), archiv = alle.filter(g => g.archiv);
    const titel = akt ? akt.name || t("Mein Grow", "My grow") : t("Kein Grow ausgewählt", "No grow selected");
    box.innerHTML = `
      <button type="button" class="pj-kopf" aria-expanded="${offen}" aria-controls="pjListe">
        <span class="pj-sym" aria-hidden="true">🌱</span>
        <span class="pj-titel"><small>${t("Projekt", "Project")}</small><b>${sicher(titel)}</b></span>
        <span class="pj-zahl">${t(`${alle.length} ${alle.length === 1 ? "Grow" : "Grows"}`, `${alle.length} ${alle.length === 1 ? "grow" : "grows"}`)} <span aria-hidden="true">${offen ? "▴" : "▾"}</span></span>
      </button>
      <div class="pj-liste" id="pjListe"${offen ? "" : " hidden"}>
        <h3>${t("Laufend", "Running")} <small>(${laufend.length})</small></h3>
        ${laufend.length ? `<ul>${laufend.map(zeile).join("")}</ul>` : `<p class="pj-leer">${t("Gerade läuft kein Grow.", "No grow is running right now.")}</p>`}
        <a class="pj-neu" href="${L.neu}">＋ ${t("Neuen Grow anlegen", "Start a new grow")}</a>
        ${fertig.length ? `<h3>${t("Abgeschlossen", "Finished")} <small>(${fertig.length})</small></h3><ul>${fertig.map(zeile).join("")}</ul>` : ""}
        ${archiv.length ? `<details class="pj-archiv"><summary>🗄️ ${t("Archiv", "Archive")} (${archiv.length})</summary><ul>${archiv.map(zeile).join("")}</ul></details>` : ""}
        <p class="pj-hinweis">${t("Beim Wechseln bleibt alles gespeichert: Plan, Tagebuch und Fotos jedes Grows. Eigene Aufgaben gelten für alle Grows.",
          "Switching keeps everything: plan, diary and photos of every grow. Your own tasks apply to all grows.")}</p>
        <p class="pj-info" role="status" hidden></p>
      </div>`;
  }

  box.addEventListener("click", async e => {
    if (e.target.closest(".pj-kopf")) { offen = !offen; malen(); return; }
    const b = e.target.closest("[data-pj]"); if (!b) return;
    const id = b.dataset.id, k = b.dataset.pj;
    if (k === "archiv") { GROW_PROFIL.archivieren(id, true); malen(); return; }
    if (k === "zurueck") { GROW_PROFIL.archivieren(id, false); malen(); return; }
    if (k === "wechseln") {
      b.disabled = true;
      const info = box.querySelector(".pj-info");
      info.hidden = false; info.textContent = t("Wird gesichert und gewechselt …", "Saving and switching …");
      // Sicherheitsnetz: Stand vor dem Wechsel aufheben (Datensicherung → „Stand wiederherstellen“)
      try { if (window.GR_SICHERUNG && GR_SICHERUNG.schnappschuss) await GR_SICHERUNG.schnappschuss("vor-wechsel"); } catch (x) {}
      if (GROW_PROFIL.wechseln(id)) { location.hash = ""; location.reload(); }
      else { info.textContent = t("Dieser Grow wurde nicht gefunden.", "This grow was not found."); b.disabled = false; }
    }
  });

  malen();
  window.addEventListener("hashchange", () => { if (location.hash === "#projekte" && !offen) { offen = true; malen(); box.scrollIntoView({ block: "start" }); } });
  const ziel = main.querySelector(".cockpit-reiter");
  if (ziel) ziel.after(box); else main.prepend(box);

  const st = document.createElement("style");
  st.textContent = `
    .pj{margin:0 0 1rem}
    .pj-kopf{display:grid;grid-template-columns:auto 1fr auto;gap:.7rem;align-items:center;width:100%;padding:.65rem .9rem;border-radius:16px;border:1px solid var(--border);background:var(--card,#131d16);color:var(--text);font:inherit;text-align:left;cursor:pointer}
    .pj-kopf:hover{border-color:var(--accent)}
    .pj-sym{font-size:1.3rem}
    .pj-titel small{display:block;font-size:.7rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
    .pj-titel b{display:block;font-size:1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .pj-zahl{font-size:.85rem;color:var(--muted);white-space:nowrap}
    .pj-liste{margin-top:.5rem;padding:.4rem 1rem 1rem;border-radius:16px;border:1px solid var(--border);background:var(--card,#131d16)}
    .pj-liste h3{font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:1rem 0 .4rem}
    .pj-liste h3 small{font-weight:400}
    .pj-liste ul{list-style:none;margin:0;padding:0}
    .pj-liste li{display:flex;justify-content:space-between;align-items:center;gap:.7rem;padding:.6rem 0;border-bottom:1px solid var(--border)}
    .pj-liste li:last-child{border-bottom:0}
    .pj-liste li small{color:var(--muted);font-size:.82rem}
    .pj-liste li i{display:block;font-style:normal;font-size:.8rem;color:var(--muted);margin-top:.15rem}
    .pj-aktiv b{color:var(--accent)}
    .pj-knoepfe{display:flex;flex-direction:column;align-items:flex-end;gap:.3rem;flex-shrink:0}
    .pj-knoepfe button{font:inherit;font-size:.85rem;font-weight:700;padding:.4rem .85rem;border-radius:999px;border:1px solid var(--accent);background:rgba(155,225,93,.1);color:var(--accent);cursor:pointer}
    .pj-knoepfe .pj-leise{border-color:var(--border);background:none;color:var(--muted);font-weight:600;font-size:.78rem;padding:.25rem .7rem}
    .pj-hier{font-size:.78rem;font-weight:700;color:var(--muted);white-space:nowrap}
    .pj-neu{display:inline-block;margin:.7rem 0 .2rem;font-weight:700;color:var(--accent);text-decoration:none}
    .pj-archiv{margin-top:1rem}.pj-archiv summary{cursor:pointer;color:var(--muted);font-weight:600}
    .pj-leer,.pj-hinweis{color:var(--muted);font-size:.85rem;margin:.4rem 0}
    .pj-hinweis{margin-top:1rem}
    .pj-info{font-size:.9rem;margin:.5rem 0 0}`;
  document.head.appendChild(st);
})();
