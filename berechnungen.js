// ============================================================
// GROW-RECHNER – Berechnungen speichern und wieder öffnen (DE + EN)
// ============================================================
// Auf Rechner-Seiten (geladen von rechner-layout.js, das window.__RL setzt):
//  • Leiste unter dem Ergebnis: „💾 Speichern“, „📂 Gespeichert (n)“ und,
//    wenn es einen Grow im Tagebuch gibt, „📓 Ins Tagebuch“.
//  • Speichern merkt alle Eingaben der Eingabe-Karten (nach id) und eine
//    Kurzfassung des Ergebnisses. Öffnen setzt die Eingaben wieder und löst
//    input/change aus, damit der Rechner neu rechnet.
//  • Link „seite.html?berechnung=<id>“ öffnet eine Berechnung direkt.
// Im Cockpit (heute.html / en/today.html): Karte „Gespeicherte Berechnungen“
// mit den letzten Einträgen aller Rechner.
// Speicher: grow-rechner:berechnungen = { v: 1, liste: [{ id, seite, rechner,
//   name, zeit, werte: { id: Wert | true/false }, ergebnis }] } (max. 100,
// automatisch in der Datensicherung).
// ============================================================
(function () {
  "use strict";
  if (window.GR_BERECHNUNGEN) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const KEY = "grow-rechner:berechnungen", MAX = 100;
  const sicher = s => String(s ?? "").replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const imEn = /\/en\//.test(location.pathname);
  const datei = location.pathname.split("/").pop() || "index.html";
  const seite = (imEn ? "en/" : "") + datei;
  const link = s => (imEn ? (s.indexOf("en/") === 0 ? s.slice(3) : "../" + s) : s);
  const wann = iso => new Date(iso).toLocaleString(EN ? "en-GB" : "de-DE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  function lesen() {
    let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!d || !Array.isArray(d.liste)) d = { v: 1, liste: [] };
    d.liste = d.liste.filter(b => b && b.id && b.seite && b.werte && typeof b.werte === "object");
    return d;
  }
  function schreiben(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); return true; }
    catch (e) { alert(t("Speichern nicht möglich. Ist der Browser-Speicher gesperrt oder voll?", "Could not save. Is browser storage blocked or full?")); return false; }
  }

  // ---------- Cockpit: Übersicht ----------
  function uebersicht() {
    const platz = document.getElementById("ggPlatz");
    if (!platz) return;
    const liste = lesen().liste.filter(b => (b.seite.indexOf("en/") === 0) === imEn).sort((a, b) => String(b.zeit).localeCompare(String(a.zeit)));
    if (!liste.length) return;
    const karte = document.createElement("section");
    karte.className = "card br-uebersicht"; karte.id = "brUebersicht";
    karte.innerHTML = `<h2 style="margin-top:0">💾 ${t("Gespeicherte Berechnungen", "Saved calculations")}</h2>
      <ul class="br-liste">${liste.slice(0, 6).map(b => `<li><a href="${sicher(link(b.seite))}?berechnung=${encodeURIComponent(b.id)}"><b>${sicher(b.name)}</b></a><br><small>${sicher(b.rechner || "")}${b.ergebnis ? " · " + sicher(b.ergebnis) : ""} · ${sicher(wann(b.zeit))}</small></li>`).join("")}</ul>
      ${liste.length > 6 ? `<p class="ideal" style="text-align:left;margin:.4rem 0 0">${t(`Und ${liste.length - 6} weitere. Du findest sie im jeweiligen Rechner unter „Gespeichert“.`, `And ${liste.length - 6} more. You'll find them in each calculator under “Saved”.`)}</p>` : ""}`;
    const ziel = document.querySelector("main .passende") || null;
    const main = document.querySelector("main");
    if (ziel) main.insertBefore(karte, ziel); else main.appendChild(karte);
  }
  stil();
  if (!window.__RL) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", uebersicht); else uebersicht(); window.GR_BERECHNUNGEN = { lesen }; return; }

  // ---------- Rechner-Seite ----------
  const { ergebnis, eingaben, kurz } = window.__RL;
  const rechner = window.__msName || (document.querySelector("header h1") || {}).textContent || datei;
  const felder = () => eingaben.flatMap(k => [...k.querySelectorAll("input[id], select[id], textarea[id]")])
    .filter(el => el.type !== "file" && el.type !== "button" && el.type !== "submit" && !el.closest(".br-leiste, .br-panel"));

  function werteLesen() {
    const w = {};
    for (const el of felder()) w[el.id] = el.type === "checkbox" || el.type === "radio" ? el.checked : el.value;
    return w;
  }
  function werteSetzen(w) {
    // Zweimal setzen: abhängige Auswahllisten (z. B. Hersteller → Schema) füllen sich erst nach dem ersten „change“
    for (let runde = 0; runde < 2; runde++) {
      for (const el of felder()) {
        if (!(el.id in w)) continue;
        const v = w[el.id];
        if (el.type === "checkbox" || el.type === "radio") { if (el.checked === !!v) continue; el.checked = !!v; }
        else { if (el.value === String(v)) continue; if (el.tagName === "SELECT" && ![...el.options].some(o => o.value === String(v))) continue; el.value = String(v); }
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    // Tipp-Knöpfe und Schieberegler gleicht ui.js nach input/change selbst ab
  }
  const ergebnisText = () => { try { return (kurz() || "").slice(0, 120); } catch (e) { return ""; } };

  // Tagebuch: aktiver Grow
  function tagebuchGrow() {
    try {
      const D = JSON.parse(localStorage.getItem("grow-rechner:tagebuch2"));
      if (!D || !Array.isArray(D.grows) || !D.grows.length) return null;
      const aktiv = localStorage.getItem("grow-rechner:tagebuch2-aktiv");
      return { D, g: D.grows.find(x => x.id === aktiv) || D.grows[D.grows.length - 1] };
    } catch (e) { return null; }
  }

  const leiste = document.createElement("div");
  leiste.className = "br-leiste";
  const panel = document.createElement("div");
  panel.className = "br-panel"; panel.hidden = true;
  ergebnis.append(leiste, panel);
  let info = "";

  function zeichnen() {
    const eigene = lesen().liste.filter(b => b.seite === seite);
    const tb = tagebuchGrow();
    leiste.innerHTML = `<button type="button" data-br="speichern">💾 ${t("Speichern", "Save")}</button>
      ${eigene.length ? `<button type="button" data-br="liste" aria-expanded="${!panel.hidden}">📂 ${t("Gespeichert", "Saved")} (${eigene.length})</button>` : ""}
      ${tb ? `<button type="button" data-br="tagebuch" title="${sicher(t(`Als Notiz in „${tb.g.name}“`, `As a note in “${tb.g.name}”`))}">📓 ${t("Ins Tagebuch", "To diary")}</button>` : ""}
      <span class="br-info" aria-live="polite">${sicher(info)}</span>`;
    info = "";
  }
  function panelZeichnen(modus) {
    const eigene = lesen().liste.filter(b => b.seite === seite).sort((a, b) => String(b.zeit).localeCompare(String(a.zeit)));
    if (modus === "speichern") {
      const vorschlag = `${rechner} ${new Date().toLocaleDateString(EN ? "en-GB" : "de-DE", { day: "numeric", month: "short" })}`;
      panel.innerHTML = `<label for="brName">${t("Name für diese Berechnung", "Name for this calculation")}</label>
        <div class="br-zeile"><input id="brName" maxlength="60" value="${sicher(vorschlag)}"><button type="button" class="teilen-knopf" data-br="ok">${t("Speichern", "Save")}</button><button type="button" data-br="zu">${t("Abbrechen", "Cancel")}</button></div>
        ${ergebnisText() ? `<p class="br-klein">${t("Ergebnis", "Result")}: ${sicher(ergebnisText())}</p>` : ""}`;
      panel.hidden = false; const n = document.getElementById("brName"); n.focus(); n.select(); return;
    }
    panel.innerHTML = eigene.length ? `<ul class="br-liste">${eigene.map(b => `<li><div><b>${sicher(b.name)}</b><br><small>${b.ergebnis ? sicher(b.ergebnis) + " · " : ""}${sicher(wann(b.zeit))}</small></div>
        <div class="br-knoepfe"><button type="button" data-br-oeffnen="${sicher(b.id)}">${t("Öffnen", "Open")}</button><button type="button" data-br-umbenennen="${sicher(b.id)}" aria-label="${t("Umbenennen", "Rename")}" title="${t("Umbenennen", "Rename")}">✎</button><button type="button" data-br-loeschen="${sicher(b.id)}" aria-label="${t("Löschen", "Delete")}" title="${t("Löschen", "Delete")}">🗑</button></div></li>`).join("")}</ul>`
      : `<p class="br-klein">${t("Noch nichts gespeichert.", "Nothing saved yet.")}</p>`;
    panel.hidden = false;
  }
  function oeffnen(id, still) {
    const b = lesen().liste.find(x => x.id === id && x.seite === seite);
    if (!b) { if (!still) { info = t("Diese Berechnung gibt es nicht mehr.", "This calculation no longer exists."); zeichnen(); } return; }
    werteSetzen(b.werte);
    info = "✓ " + t(`„${b.name}“ geöffnet.`, `Opened “${b.name}”.`);
    panel.hidden = true; zeichnen();
    ergebnis.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  leiste.addEventListener("click", e => {
    const k = e.target.closest("[data-br]"); if (!k) return;
    if (k.dataset.br === "speichern") panelZeichnen("speichern");
    else if (k.dataset.br === "liste") { if (panel.hidden) panelZeichnen("liste"); else panel.hidden = true; zeichnen(); }
    else if (k.dataset.br === "tagebuch") {
      const tb = tagebuchGrow(); if (!tb) return;
      const text = ergebnisText();
      if (!text) { info = t("Noch kein Ergebnis zum Übernehmen.", "No result to take over yet."); zeichnen(); return; }
      const d = new Date(), heute = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      tb.D.eintraege = Array.isArray(tb.D.eintraege) ? tb.D.eintraege : [];
      tb.D.eintraege.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), grow: tb.g.id, datum: heute, notiz: `${rechner}: ${text}`.slice(0, 2000) });
      try { localStorage.setItem("grow-rechner:tagebuch2", JSON.stringify(tb.D)); info = "✓ " + t(`Als Notiz in „${tb.g.name}“ eingetragen.`, `Added as a note to “${tb.g.name}”.`); }
      catch (x) { info = t("Speichern nicht möglich.", "Could not save."); }
      zeichnen();
    }
  });
  panel.addEventListener("click", e => {
    const k = e.target.closest("[data-br]"), o = e.target.closest("[data-br-oeffnen]"), u = e.target.closest("[data-br-umbenennen]"), l = e.target.closest("[data-br-loeschen]");
    if (k && k.dataset.br === "zu") { panel.hidden = true; zeichnen(); }
    else if (k && k.dataset.br === "ok") speichern();
    else if (o) oeffnen(o.dataset.brOeffnen);
    else if (u) {
      const d = lesen(), b = d.liste.find(x => x.id === u.dataset.brUmbenennen); if (!b) return;
      const neu = prompt(t("Neuer Name", "New name"), b.name);
      if (neu && neu.trim()) { b.name = neu.trim().slice(0, 60); if (schreiben(d)) panelZeichnen("liste"); }
    }
    else if (l) {
      const d = lesen(), b = d.liste.find(x => x.id === l.dataset.brLoeschen); if (!b) return;
      if (!confirm(t(`„${b.name}“ löschen?`, `Delete “${b.name}”?`))) return;
      d.liste = d.liste.filter(x => x.id !== b.id);
      if (schreiben(d)) { info = t("Gelöscht.", "Deleted."); zeichnen(); if (d.liste.some(x => x.seite === seite)) panelZeichnen("liste"); else panel.hidden = true; }
    }
  });
  panel.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "brName") { e.preventDefault(); speichern(); } if (e.key === "Escape") { panel.hidden = true; zeichnen(); } });
  function speichern() {
    const name = (document.getElementById("brName").value || "").trim() || rechner;
    const d = lesen();
    d.liste.push({ id: "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), seite, rechner, name: name.slice(0, 60), zeit: new Date().toISOString(), werte: werteLesen(), ergebnis: ergebnisText() });
    // Älteste fliegen raus, wenn es zu viele werden
    if (d.liste.length > MAX) d.liste = d.liste.sort((a, b) => String(a.zeit).localeCompare(String(b.zeit))).slice(-MAX);
    if (schreiben(d)) { info = "✓ " + t("Gespeichert. Du findest sie hier und im Cockpit.", "Saved. You'll find it here and in the cockpit."); panel.hidden = true; zeichnen(); }
  }

  zeichnen();
  const gewuenscht = new URLSearchParams(location.search).get("berechnung");
  if (gewuenscht) setTimeout(() => oeffnen(gewuenscht), 400);
  window.GR_BERECHNUNGEN = { lesen, werteLesen, werteSetzen, oeffnen };

  function stil() {
    if (document.getElementById("brStil")) return;
    const css = document.createElement("style"); css.id = "brStil";
    css.textContent = `.br-leiste{display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;justify-content:center;margin:1rem 0 0;padding-top:.8rem;border-top:1px solid var(--border)}
    .br-leiste button{font-size:.88rem;padding:.4rem .75rem}.br-info{flex-basis:100%;font-size:.88rem;color:var(--muted);min-height:0}.br-info:empty{display:none}
    .br-panel{margin:.7rem 0 0;padding:.8rem .9rem;border:1px solid var(--border);border-radius:12px;text-align:left}
    .br-panel label{display:block;font-weight:600;font-size:.9rem;margin:0 0 .3rem}.br-zeile{display:flex;gap:.45rem;flex-wrap:wrap}.br-zeile input{flex:1 1 12rem;width:auto}
    .br-klein{font-size:.85rem;color:var(--muted);margin:.5rem 0 0}
    .br-liste{list-style:none;margin:0;padding:0;text-align:left}.br-liste li{display:flex;justify-content:space-between;align-items:center;gap:.6rem;padding:.55rem 0;border-bottom:1px solid var(--border)}.br-liste li:last-child{border-bottom:0}
    .br-liste small{color:var(--muted)}.br-knoepfe{display:flex;gap:.3rem;flex:none}.br-knoepfe button{font-size:.82rem;padding:.3rem .55rem}
    .br-uebersicht .br-liste li{display:block}`;
    document.head.appendChild(css);
  }
})();
