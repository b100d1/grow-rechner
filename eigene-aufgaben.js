// ============================================================
// GROW-RECHNER – Eigene Aufgaben im Cockpit (DE + EN)
// ============================================================
// Ergänzt die Tagesaufgaben des Grow-Guides (grow-guide.js) um selbst
// angelegte Aufgaben: anlegen, ändern, löschen, einmalig oder wiederholt
// (täglich, alle 2/3 Tage, wöchentlich, alle 2 Wochen).
//  • Fällige Aufgaben stehen unter den Grow-Guide-Aufgaben, mit Haken.
//  • Erledigte verschwinden aus der Liste und landen im Verlauf
//    („Erledigte Aufgaben“), wo man sie zurückholen oder löschen kann.
//  • Was bald fällig ist, steht klein darunter („Demnächst“).
// grow-guide.js legt <div id="ggEigene"> an und ruft EIGENE_AUFGABEN.zeichnen()
// nach jedem Neuzeichnen auf. Gespeichert wird nur im Browser unter
// grow-rechner:aufgaben (ist damit automatisch in der Datensicherung).
// Datenform: { v: 1, liste: [{ id, titel, notiz, ab: "JJJJ-MM-TT", alle: 0|Tage,
//   fertig: "JJJJ-MM-TT"|null (einmalig), erledigt: ["JJJJ-MM-TT", …] (wiederholt) }] }
// ============================================================
(function () {
  "use strict";
  if (window.EIGENE_AUFGABEN) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const KEY = "grow-rechner:aufgaben";
  const sicher = s => String(s ?? "").replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const heute = () => iso(new Date());
  const plus = (tag, n) => { const d = new Date(tag + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
  const kurz = tag => new Date(tag + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "de-DE", { weekday: "short", day: "numeric", month: "short" });
  const WIEDERHOLEN = [[0, t("nur einmal", "once")], [1, t("jeden Tag", "every day")], [2, t("alle 2 Tage", "every 2 days")], [3, t("alle 3 Tage", "every 3 days")], [7, t("jede Woche", "every week")], [14, t("alle 2 Wochen", "every 2 weeks")]];
  const wiederText = n => (WIEDERHOLEN.find(w => w[0] === n) || [0, t(`alle ${n} Tage`, `every ${n} days`)])[1];

  // ---------- Speicher ----------
  function lesen() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!d || !Array.isArray(d.liste)) d = { v: 1, liste: [] };
    d.liste = d.liste.filter(a => a && a.id && a.titel).map(a => ({ id: String(a.id), titel: String(a.titel).slice(0, 120), notiz: String(a.notiz || "").slice(0, 500),
      ab: /^\d{4}-\d{2}-\d{2}$/.test(a.ab) ? a.ab : heute(), alle: Math.max(0, Math.min(365, parseInt(a.alle, 10) || 0)),
      fertig: a.fertig || null, erledigt: Array.isArray(a.erledigt) ? a.erledigt.filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x)).sort() : [] }));
    return d;
  }
  function schreiben(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); return true; }
    catch (e) { alert(t("Speichern nicht möglich. Ist der Browser-Speicher gesperrt oder voll?", "Could not save. Is browser storage blocked or full?")); return false; }
  }
  const neueId = () => "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

  // ---------- Fälligkeit ----------
  // Wiederholte Aufgabe: nächster Termin = letzter Haken + Abstand, sonst Startdatum.
  // Wer einen Termin verpasst, sieht die Aufgabe weiter, bis sie abgehakt ist.
  function naechster(a, tag) {
    if (!a.alle) return a.fertig ? null : a.ab;
    const vorher = a.erledigt.filter(x => x < tag);
    const letzter = vorher[vorher.length - 1];
    if (!letzter) return a.ab;
    const n = plus(letzter, a.alle);
    return n < a.ab ? a.ab : n;
  }
  function stand(tag) {
    const d = lesen(), offen = [], heuteErledigt = [], bald = [], verlauf = [];
    for (const a of d.liste) {
      if (!a.alle) {
        if (a.fertig) { (a.fertig === tag ? heuteErledigt : verlauf).push(a); continue; }
        if (a.ab <= tag) offen.push(a); else if (a.ab <= plus(tag, 7)) bald.push({ a, wann: a.ab });
        continue;
      }
      if (a.erledigt.includes(tag)) heuteErledigt.push(a);
      const n = naechster(a, tag);
      if (!a.erledigt.includes(tag) && n <= tag) offen.push(a);
      else { const spaeter = a.erledigt.includes(tag) ? plus(tag, a.alle) : n; if (spaeter <= plus(tag, 7)) bald.push({ a, wann: spaeter }); }
    }
    offen.sort((x, y) => naechster(x, tag).localeCompare(naechster(y, tag)));
    bald.sort((x, y) => x.wann.localeCompare(y.wann));
    verlauf.sort((x, y) => String(y.fertig).localeCompare(String(x.fertig)));
    return { offen, heuteErledigt, bald, verlauf };
  }

  // ---------- Stil ----------
  const css = document.createElement("style");
  css.textContent = `
  .ea{padding:.2rem 1.2rem .6rem;border-top:1px solid var(--border,#e0d6c2)}
  .ea-kopf{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin:.7rem 0 .2rem}
  .ea-kopf h3{margin:0;font-size:1rem}
  .ea-neu{font-size:.85rem;padding:.4rem .75rem}
  .ea-liste{list-style:none;margin:0;padding:0}
  .ea-liste li{display:grid;grid-template-columns:auto 1fr auto;gap:.7rem;align-items:start;padding:.7rem 0;border-bottom:1px solid var(--border,#e0d6c2)}
  .ea-liste li:last-child{border-bottom:0}
  .ea-liste input[type=checkbox]{width:1.35rem;height:1.35rem;margin:.15rem 0 0;accent-color:#2f5e3b}
  .ea-liste b{font-size:1.02rem;word-break:break-word}
  .ea-liste p{margin:.2rem 0 0;font-size:.9rem;color:var(--muted,#5d6559);line-height:1.4;word-break:break-word}
  .ea-info{font-size:.72rem;font-weight:700;color:#3b7dd8;margin-left:.4rem;text-transform:uppercase;letter-spacing:.04em}
  .ea-spaet{color:#d9822b}
  .ea-knoepfe{display:flex;gap:.25rem}
  .ea-knoepfe button{background:none;border:1px solid transparent;padding:.25rem .45rem;font-size:1rem;line-height:1;border-radius:8px;cursor:pointer}
  .ea-knoepfe button:hover{border-color:var(--border,#e0d6c2)}
  .ea-leer{margin:.3rem 0 .4rem;font-size:.9rem;color:var(--muted,#5d6559)}
  .ea-form{margin:.6rem 0 .8rem;padding:.8rem .9rem;border:1px solid var(--border,#e0d6c2);border-radius:14px;display:grid;gap:.6rem}
  .ea-form label{font-size:.85rem;font-weight:700;display:block;margin:0 0 .25rem}
  .ea-form .ea-zwei{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}
  .ea-form .ea-fuss{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}
  .ea-fehler{color:#e5533d;font-size:.88rem;margin:0}
  .ea-mehr{margin:.4rem 0 .3rem;font-size:.9rem}
  .ea-mehr summary{cursor:pointer;color:var(--muted,#5d6559);font-weight:600;padding:.3rem 0}
  .ea-mehr ul{list-style:none;margin:.2rem 0 0;padding:0}
  .ea-mehr li{display:flex;justify-content:space-between;align-items:center;gap:.5rem;padding:.4rem 0;border-bottom:1px solid var(--border,#e0d6c2)}
  .ea-mehr li:last-child{border-bottom:0}
  .ea-mehr li span{color:var(--muted,#5d6559)}
  .ea-mehr .ea-durch{text-decoration:line-through;opacity:.6}
  .ea-mehr button{font-size:.8rem;padding:.25rem .55rem}
  @media (max-width:420px){.ea-form .ea-zwei{grid-template-columns:1fr}}`;
  document.head.appendChild(css);

  // ---------- Anzeige ----------
  let bearbeiten = null, formOffen = false, hinweis = "";
  function formHtml(a) {
    const w = a ? a.alle : 0;
    return `<div class="ea-form" id="eaForm" role="group" aria-label="${t("Aufgabe", "Task")}">
      <div><label for="eaTitel">${t("Was ist zu tun?", "What needs doing?")}</label><input id="eaTitel" maxlength="120" value="${sicher(a ? a.titel : "")}" placeholder="${t("z. B. Gelbtafel wechseln", "e.g. change sticky trap")}"></div>
      <div class="ea-zwei">
        <div><label for="eaAb">${a && a.alle ? t("Ab wann?", "Starting") : t("Wann?", "When?")}</label><input id="eaAb" type="date" value="${sicher(a ? a.ab : heute())}"></div>
        <div><label for="eaAlle">${t("Wiederholen", "Repeat")}</label><select id="eaAlle" class="kein-segment">${WIEDERHOLEN.map(([n, txt]) => `<option value="${n}"${n === w ? " selected" : ""}>${txt}</option>`).join("")}${WIEDERHOLEN.some(x => x[0] === w) ? "" : `<option value="${w}" selected>${wiederText(w)}</option>`}</select></div>
      </div>
      <div><label for="eaNotiz">${t("Notiz", "Note")} <small>(${t("freiwillig", "optional")})</small></label><input id="eaNotiz" maxlength="500" value="${sicher(a ? a.notiz : "")}"></div>
      <p class="ea-fehler" id="eaFehler" hidden></p>
      <div class="ea-fuss"><button type="button" class="teilen-knopf" data-ea="speichern">${a ? t("Speichern", "Save") : t("Aufgabe anlegen", "Add task")}</button>
        <button type="button" data-ea="abbrechen">${t("Abbrechen", "Cancel")}</button></div></div>`;
  }
  function zeichnen() {
    const platz = document.getElementById("ggEigene");
    if (!platz) return;
    const tag = heute(), s = stand(tag);
    const zeile = a => {
      const n = naechster(a, tag), spaet = n && n < tag;
      return `<li><input type="checkbox" data-ea-haken="${a.id}" aria-label="${sicher(a.titel)} ${t("erledigt", "done")}">
        <div><b>${sicher(a.titel)}</b>${a.alle ? `<span class="ea-info">🔁 ${sicher(wiederText(a.alle))}</span>` : ""}${spaet ? `<span class="ea-info ea-spaet">${t("seit", "since")} ${sicher(kurz(n))}</span>` : ""}${a.notiz ? `<p>${sicher(a.notiz)}</p>` : ""}</div>
        <div class="ea-knoepfe"><button type="button" data-ea-bearbeiten="${a.id}" aria-label="${t("Ändern", "Edit")}: ${sicher(a.titel)}" title="${t("Ändern", "Edit")}">✎</button><button type="button" data-ea-loeschen="${a.id}" aria-label="${t("Löschen", "Delete")}: ${sicher(a.titel)}" title="${t("Löschen", "Delete")}">🗑</button></div></li>`;
    };
    const erledigtHeute = s.heuteErledigt.map(a => `<li><span class="ea-durch">${sicher(a.titel)}</span><button type="button" data-ea-zurueck="${a.id}">${t("Doch nicht erledigt", "Not done")}</button></li>`).join("");
    const verlauf = s.verlauf.slice(0, 30).map(a => `<li><span><span class="ea-durch">${sicher(a.titel)}</span> · ${sicher(kurz(a.fertig))}</span><span class="ea-knoepfe"><button type="button" data-ea-zurueck="${a.id}">${t("Zurückholen", "Restore")}</button><button type="button" data-ea-loeschen="${a.id}" aria-label="${t("Löschen", "Delete")}">🗑</button></span></li>`).join("");
    platz.innerHTML = `<div class="ea">
      <div class="ea-kopf"><h3>📝 ${t("Meine Aufgaben", "My tasks")}</h3>${formOffen ? "" : `<button type="button" class="ea-neu" data-ea="neu">+ ${t("Aufgabe", "Task")}</button>`}</div>
      ${formOffen ? formHtml(bearbeiten ? lesen().liste.find(a => a.id === bearbeiten) : null) : ""}
      ${hinweis ? `<p class="ea-leer" aria-live="polite">${hinweis}</p>` : ""}
      ${s.offen.length ? `<ul class="ea-liste">${s.offen.map(zeile).join("")}</ul>` : (formOffen ? "" : `<p class="ea-leer">${s.heuteErledigt.length ? "✅ " + t("Deine eigenen Aufgaben für heute sind erledigt.", "Your own tasks for today are done.") : t("Eigene Dinge, an die du denken willst, z. B. Gelbtafel wechseln oder Dünger kaufen.", "Your own reminders, e.g. change the sticky trap or buy nutrients.")}</p>`)}
      ${s.bald.length ? `<details class="ea-mehr"><summary>${t("Demnächst", "Coming up")} (${s.bald.length})</summary><ul>${s.bald.map(x => `<li><span>${sicher(x.a.titel)}</span><span>${sicher(kurz(x.wann))}</span></li>`).join("")}</ul></details>` : ""}
      ${erledigtHeute ? `<details class="ea-mehr"><summary>✓ ${t("Heute erledigt", "Done today")} (${s.heuteErledigt.length})</summary><ul>${erledigtHeute}</ul></details>` : ""}
      ${verlauf ? `<details class="ea-mehr"><summary>${t("Erledigte Aufgaben", "Completed tasks")} (${s.verlauf.length})</summary><ul>${verlauf}</ul></details>` : ""}
    </div>`;
    hinweis = "";
    if (formOffen) { const f = document.getElementById("eaTitel"); if (f && !bearbeiten) f.focus(); }
  }

  // ---------- Bedienung ----------
  function formSpeichern() {
    const titel = document.getElementById("eaTitel").value.trim();
    const fehler = document.getElementById("eaFehler");
    if (!titel) { fehler.textContent = t("Bitte schreib kurz, was zu tun ist.", "Please write what needs doing."); fehler.hidden = false; document.getElementById("eaTitel").focus(); return; }
    const ab = document.getElementById("eaAb").value || heute();
    const alle = parseInt(document.getElementById("eaAlle").value, 10) || 0;
    const notiz = document.getElementById("eaNotiz").value.trim();
    const d = lesen();
    if (bearbeiten) {
      const a = d.liste.find(x => x.id === bearbeiten); if (!a) return;
      if (a.alle !== alle) { a.fertig = null; }
      Object.assign(a, { titel, ab, alle, notiz });
    } else d.liste.push({ id: neueId(), titel, notiz, ab, alle, fertig: null, erledigt: [] });
    if (!schreiben(d)) return;
    hinweis = "✓ " + (bearbeiten ? t("Geändert.", "Updated.") : t("Aufgabe angelegt.", "Task added."));
    bearbeiten = null; formOffen = false; neuZeichnen();
  }
  // Grow-Guide neu zeichnen lassen (Zähler, „alles erledigt“), sonst nur uns
  function neuZeichnen() { if (window.GROW_GUIDE_NEU) window.GROW_GUIDE_NEU(); else zeichnen(); }

  document.addEventListener("click", e => {
    if (!e.target.closest || !e.target.closest("#ggEigene")) return;
    const k = e.target.closest("[data-ea]"), b = e.target.closest("[data-ea-bearbeiten]"), l = e.target.closest("[data-ea-loeschen]"), z = e.target.closest("[data-ea-zurueck]");
    if (k && k.dataset.ea === "neu") { bearbeiten = null; formOffen = true; zeichnen(); }
    else if (k && k.dataset.ea === "abbrechen") { bearbeiten = null; formOffen = false; zeichnen(); }
    else if (k && k.dataset.ea === "speichern") formSpeichern();
    else if (b) { bearbeiten = b.dataset.eaBearbeiten; formOffen = true; zeichnen(); const f = document.getElementById("eaForm"); if (f) f.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    else if (l) {
      const d = lesen(), a = d.liste.find(x => x.id === l.dataset.eaLoeschen); if (!a) return;
      if (!confirm(t(`„${a.titel}“ löschen?`, `Delete “${a.titel}”?`))) return;
      d.liste = d.liste.filter(x => x.id !== a.id); if (bearbeiten === a.id) { bearbeiten = null; formOffen = false; }
      if (schreiben(d)) { hinweis = t("Gelöscht.", "Deleted."); neuZeichnen(); }
    }
    else if (z) {
      const d = lesen(), a = d.liste.find(x => x.id === z.dataset.eaZurueck); if (!a) return;
      if (a.alle) a.erledigt = a.erledigt.filter(x => x !== heute()); else a.fertig = null;
      if (schreiben(d)) neuZeichnen();
    }
  });
  document.addEventListener("change", e => {
    const h = e.target.closest && e.target.closest("[data-ea-haken]"); if (!h || !h.checked) return;
    const d = lesen(), a = d.liste.find(x => x.id === h.dataset.eaHaken); if (!a) return;
    if (a.alle) { if (!a.erledigt.includes(heute())) a.erledigt.push(heute()); a.erledigt = a.erledigt.slice(-60); } else a.fertig = heute();
    if (schreiben(d)) neuZeichnen();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.closest && e.target.closest("#eaForm") && e.target.tagName === "INPUT") { e.preventDefault(); formSpeichern(); }
    if (e.key === "Escape" && formOffen && e.target.closest && e.target.closest("#eaForm")) { bearbeiten = null; formOffen = false; zeichnen(); }
  });

  window.EIGENE_AUFGABEN = { zeichnen, offen: () => stand(heute()).offen.length, stand: () => stand(heute()) };
  if (document.getElementById("ggEigene")) zeichnen();
})();
