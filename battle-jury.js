// ============================================================
// GROW-RECHNER – Battle-Jury (battle-jury.html, nur Deutsch)
// ============================================================
// Die Jury lädt die Battle-Pakete der Teilnehmer (aus dem Grow-Tagebuch, battle.js), prüft sie
// (Prüfsumme, Foto-Prüfwerte, Siegel, Wochen-Kette), vergleicht alle nebeneinander (gleiche Woche,
// gleiche Ansicht) und vergibt Punkte nach §12:
//   10 Wertungsrunden (einstellbar), je Runde 0 bis 10 Punkte pro Jury-Mitglied, es zählt der Durchschnitt.
//   Standard: Wachstum 4 Runden (40), Gesundheit 3 Runden (30), Bud-Porn 3 Runden (30) = 100 Punkte.
//   Fehlt das Foto für eine Runde: 0 Punkte (§9). Fehlt der Tagebuch-Eintrag einer Woche: 1 Punkt Abzug (§7).
//   Gleichstand: zuerst Bud-Porn, dann Gesundheit.
// Jedes Jury-Mitglied kann auf dem eigenen Handy bewerten und seine Punkte als Datei schicken.
// Alles bleibt im Browser: Pakete in IndexedDB („grow-rechner-jury“), Punkte in localStorage.
// ============================================================
(function () {
  "use strict";
  const B = window.BATTLE, wurzel = document.getElementById("jury");
  if (!B || !wurzel) return;
  const $ = id => document.getElementById(id);
  const sicher = s => String(s ?? "").replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const zahl = (v, s = 1) => v == null || !isFinite(v) ? "–" : Number(v).toLocaleString("de-DE", { minimumFractionDigits: 0, maximumFractionDigits: s });
  // Demo (battle-jury.html?demo): Beispieldaten aus battle-demo/jury.json, eigener Speicher, keine Anmeldung
  const DEMO = /[?&]demo\b/.test(location.search);
  const KEY = DEMO ? "gr-demo:battle-jury" : "grow-rechner:battle-jury";
  const KRIT = { wachstum: { name: "Wachstum", foto: "pflanze" }, gesundheit: { name: "Gesundheit", foto: "blatt" }, budporn: { name: "Bud-Porn", foto: "bluete" } };
  const STANDARD = [["wachstum", 2], ["wachstum", 4], ["wachstum", 6], ["wachstum", 8], ["gesundheit", 6], ["gesundheit", 10], ["gesundheit", 13], ["budporn", 12], ["budporn", 14], ["budporn", 16]].map(([k, w]) => ({ k, w }));
  let S; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.runden = Array.isArray(S.runden) && S.runden.length ? S.runden : STANDARD.map(r => ({ ...r }));
  S.punkte = S.punkte || {}; S.namen = S.namen || {}; S.juror = ""; S.streng = !!S.streng;   // S.juror = Jury-Platz (J1 bis J10) nach der Anmeldung
  const jname = j => S.namen[j] ? `${S.namen[j]} (${j})` : j;
  const merken = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { alert("Speichern nicht möglich. Ist der Browser-Speicher voll?"); } };

  // ---------- Pakete in IndexedDB ----------
  let dbV = null;
  const db = () => dbV || (dbV = new Promise((ok, f) => { const r = indexedDB.open(DEMO ? "grow-rechner-jury-demo" : "grow-rechner-jury", 1); r.onupgradeneeded = () => r.result.createObjectStore("pakete"); r.onsuccess = () => ok(r.result); r.onerror = () => f(r.error); }));
  async function alleLaden() { const d = await db(); return new Promise(ok => { const out = [], r = d.transaction("pakete").objectStore("pakete").openCursor(); r.onsuccess = () => { const c = r.result; if (c) { out.push(c.value); c.continue(); } else ok(out); }; r.onerror = () => ok(out); }); }
  async function ablegen(p) { const d = await db(); return new Promise((ok, f) => { const tx = d.transaction("pakete", "readwrite"); tx.objectStore("pakete").put(p, `${p.teilnehmer.nr}|${p.erstellt}`); tx.oncomplete = ok; tx.onerror = () => f(tx.error); }); }
  async function leeren() { const d = await db(); return new Promise(ok => { const tx = d.transaction("pakete", "readwrite"); tx.objectStore("pakete").clear(); tx.oncomplete = ok; }); }

  // ---------- Teilnehmer aus Paketen zusammenführen ----------
  let TN = [];   // [{ nr, insta, battle, wochen: {w: woche}, fotos: {h: url}, pakete: [...], hinweise: [], stand: {w: wocheStand} }]
  async function zusammenfuehren(pakete) {
    const nachNr = {};
    const gesehen = new Set();
    pakete = pakete.filter(p => { const k = p.teilnehmer && `${p.teilnehmer.nr}|${p.erstellt}`; if (!k || gesehen.has(k)) return false; gesehen.add(k); return true; });
    for (const p of pakete.sort((a, b) => a.erstellt - b.erstellt)) {
      if (!p._pr) { try { p._pr = await B.paketPruefen(p); } catch (e) { continue; } }
      else { for (const w of p.wochen) if (!w.pr) { p._pr = await B.paketPruefen(p); break; } }
      const n = String(p.teilnehmer.nr);
      const t = nachNr[n] = nachNr[n] || { nr: n, pakete: [], wochen: {}, fotos: {}, hinweise: new Set(), siegelH: {} };
      t.pakete.push(p); t.insta = p.teilnehmer.insta || t.insta; t.battle = p.battle; t.log = p.log || []; if (p._server) t.server = true;
      p._pr.fehler.forEach(f => t.hinweise.add(`Paket vom ${B.zeit(p.erstellt)}: ${f}`));
      Object.assign(t.fotos, p.fotos || {});
      for (const w of p.wochen) {
        if (w.siegel) {
          const vor = t.siegelH[w.w];
          if (vor && vor !== w.siegel.h) t.hinweise.add(`Woche ${w.w}: Das Siegel ist in einem späteren Paket ein anderes.`);
          t.siegelH[w.w] = t.siegelH[w.w] || w.siegel.h;
        }
        t.wochen[w.w] = w;
      }
    }
    TN = Object.values(nachNr).map(t => {
      t.stand = {};
      for (const w of Object.values(t.wochen)) {
        t.stand[w.w] = B.wocheStand(t.battle, w, w.inhalt ? w.inhalt.eintraege : []);
        const pr = w.pr || {};
        if (w.siegel && !pr.inhaltOk) t.hinweise.add(`Woche ${w.w}: nach dem Versiegeln verändert.`);
        if (w.siegel && !pr.siegelOk) t.hinweise.add(`Woche ${w.w}: ohne gültiges Server-Siegel (offline oder verändert).`);
        if (pr.siegelSpaet != null && pr.siegelSpaet > 3 * B.TAG) t.hinweise.add(`Woche ${w.w}: erst ${Math.round(pr.siegelSpaet / B.TAG)} Tage nach Wochenende versiegelt (Tagebuch war so lange nicht offen).`);
        if (w.siegel && pr.kette === false) t.hinweise.add(`Woche ${w.w}: Kette zur Vorwoche passt nicht.`);
        if (w.inhalt) for (const e of w.inhalt.eintraege) {
          if (e.erstellt && e.erstellt > B.ab(w.bis).getTime() + 6 * 3600000) t.hinweise.add(`Woche ${w.w}: Eintrag vom ${B.lang(e.datum)} wurde erst am ${B.zeit(e.erstellt)} angelegt (nachgetragen).`);
          else if (e.geaendert && e.geaendert > B.ab(w.bis).getTime() + 6 * 3600000) t.hinweise.add(`Woche ${w.w}: Eintrag vom ${B.lang(e.datum)} wurde nach dem Wochenende geändert (${B.zeit(e.geaendert)}).`);
        }
        for (const f of pr.fotos || []) {
          if (f.spaet != null && f.spaet > 0) t.hinweise.add(`Woche ${w.w}: ${artName(f.art)}-Foto erst nach Wochenende gesiegelt.`);
          if (f.quelle === "kamera" && f.abweichung != null && f.abweichung > 6 * 3600000) t.hinweise.add(`Woche ${w.w}: Bei ${artName(f.art)} weicht die Gerätezeit stark von der Siegel-Zeit ab.`);
          if (f.quelle === "datei" && f.auf && f.auf < B.ab(w.von).getTime()) t.hinweise.add(`Woche ${w.w}: ${artName(f.art)}-Foto aus der Galerie ist laut Datei älter als die Woche.`);
        }
      }
      // dasselbe Foto (gleicher Prüfwert) in mehreren Wochen oder für verschiedene Ansichten
      const schon = {};
      for (const w of Object.values(t.wochen).sort((a, c) => a.w - c.w)) for (const e of (w.inhalt ? w.inhalt.eintraege : [])) if (e.foto && e.foto.h) {
        const v = schon[e.foto.h];
        if (v && (v.w !== w.w || v.art !== e.foto.art)) t.hinweise.add(`Woche ${w.w}: ${artName(e.foto.art)}-Foto ist dasselbe Bild wie ${artName(v.art)} in Woche ${v.w}.`);
        else if (!v) schon[e.foto.h] = { w: w.w, art: e.foto.art };
      }
      t.doppelt = schon;
      (t.log || []).forEach(q => t.hinweise.add(`Protokoll ${B.zeit(q.zeit)}${q.w ? ` (Woche ${q.w})` : ""}: ${q.was}`));
      if (t.battle && t.battle.topf && (t.battle.topf < 25 || t.battle.topf > 50)) t.hinweise.add(`Topf ${t.battle.topf} L: außerhalb von 25 bis 50 L (§3).`);
      t.hinweise = [...t.hinweise];
      return t;
    }).sort((a, b) => a.nr.localeCompare(b.nr, "de", { numeric: true }));
  }
  const artName = k => (B.ARTEN.find(a => a.k === k) || {}).kurz || k;
  const fotoVon = (t, w, art) => { const s = t.stand[w]; const e = s && s.fotos[art]; return e && e.foto ? { e, url: t.fotos[e.foto.h] || null, pr: ((t.wochen[w].pr || {}).fotos || []).find(f => f.h === e.foto.h) } : null; };
  const name = t => `Nr. ${sicher(t.nr)}${t.insta ? ` <small>${sicher(t.insta)}</small>` : ""}`;

  // ---------- Bewertung ----------
  function rundeFehlt(t, r) {
    const s = t.stand[r.w]; if (!s) return "Woche nicht im Paket";
    if (!s.fotos[KRIT[r.k].foto]) return `${artName(KRIT[r.k].foto)}-Foto fehlt`;
    if (S.streng && s.fehlt.length) return `Pflicht-Foto fehlt: ${s.fehlt.map(artName).join(", ")}`;
    return null;
  }
  function rundeWert(t, i) {
    const r = S.runden[i];
    if (rundeFehlt(t, r)) return { wert: 0, fehlt: true, n: 0 };
    const werte = Object.values(S.punkte).map(j => j && j[t.nr] && j[t.nr][i]).filter(v => typeof v === "number");
    return { wert: werte.length ? werte.reduce((a, b) => a + b, 0) / werte.length : null, n: werte.length };
  }
  function abzug(t) {
    const stand = Math.max(...t.pakete.map(p => p.erstellt));
    return Object.values(t.wochen).filter(w => B.ab(w.bis).getTime() <= stand && !t.stand[w.w].tagebuch).map(w => w.w);
  }
  function rangliste() {
    const rows = TN.map(t => {
      const s = { wachstum: 0, gesundheit: 0, budporn: 0 }; let offen = 0;
      S.runden.forEach((r, i) => { const x = rundeWert(t, i); if (x.wert == null) offen++; else s[r.k] += x.wert; });
      const ab = abzug(t), summe = s.wachstum + s.gesundheit + s.budporn;
      return { t, s, offen, ab, gesamt: Math.max(0, summe - ab.length) };
    });
    rows.sort((a, b) => b.gesamt - a.gesamt || b.s.budporn - a.s.budporn || b.s.gesundheit - a.s.gesundheit);
    let platz = 0;
    rows.forEach((r, i) => { const v = rows[i - 1]; platz = v && Math.abs(v.gesamt - r.gesamt) < 1e-9 && Math.abs(v.s.budporn - r.s.budporn) < 1e-9 && Math.abs(v.s.gesundheit - r.s.gesundheit) < 1e-9 ? platz : i + 1; r.platz = platz; });
    return rows;
  }

  // ---------- Zeichnen ----------
  let ansichtW = null, ansichtArt = "pflanze", runde = 0;
  const alleWochen = () => [...new Set(TN.flatMap(t => Object.keys(t.wochen).map(Number)))].sort((a, b) => a - b);
  function zeichnen() {
    $("jyAnzahl").textContent = TN.length ? `${TN.length} Teilnehmer` : "";
    $("jyTeilnehmer").innerHTML = TN.length ? TN.map(t => {
      const p = t.pakete[t.pakete.length - 1], ok = !t.hinweise.length;
      const siegel = Object.values(t.wochen).filter(w => w.siegel && w.pr && w.pr.siegelOk && w.pr.inhaltOk).length, zu = Object.values(t.wochen).filter(w => w.siegel).length;
      return `<div class="jy-tn"><b>${name(t)}</b> · ${t.pakete.length} Paket${t.pakete.length > 1 ? "e" : ""}, zuletzt ${B.zeit(p.erstellt)} · Woche 1 bis ${Math.max(...Object.keys(t.wochen).map(Number))}<br>
        <span class="${ok ? "jy-gut" : "jy-schlecht"}">${ok ? "✅ Alles geprüft, keine Auffälligkeiten" : `⚠️ ${t.hinweise.length} Hinweis${t.hinweise.length > 1 ? "e" : ""}`}</span> · 🔏 ${siegel} von ${zu} Wochen mit gültigem Siegel${t.battle && t.battle.td ? ` · 🌱 Top-Dressing ${B.lang(t.battle.td.datum)}: ${sicher(t.battle.td.inhalt)}, ${sicher(t.battle.td.menge)}` : ""}${t.battle && t.battle.topf ? ` · Topf ${zahl(t.battle.topf)} L` : ""}${t.battle && t.battle.sorte ? ` · ${sicher(t.battle.sorte)}` : ""}
        ${t.hinweise.length ? `<details><summary>Hinweise ansehen</summary><ul>${t.hinweise.map(h => `<li>${sicher(h)}</li>`).join("")}</ul></details>` : ""}</div>`;
    }).join("") : `<p class="ideal">Noch keine Pakete geladen.</p>`;
    document.querySelectorAll(".jy-nur").forEach(el => el.hidden = !TN.length);
    if (!TN.length) return;
    // Vergleich
    const ws = alleWochen();
    if (ansichtW == null || !ws.includes(ansichtW)) ansichtW = ws[ws.length - 1];
    $("jyWoche").innerHTML = ws.map(w => `<option value="${w}"${w === ansichtW ? " selected" : ""}>Woche ${w}</option>`).join("");
    $("jyArt").innerHTML = B.ARTEN.map(a => `<button type="button" data-art="${a.k}" class="${a.k === ansichtArt ? "aktiv" : ""}">${a.sym} ${a.kurz}</button>`).join("");
    $("jyVergleich").innerHTML = TN.map(t => karte(t, ansichtW, ansichtArt, null)).join("");
    // Bewerten
    $("jyJuror").value = S.namen[S.juror] || "";
    $("jyRunde").innerHTML = S.runden.map((r, i) => `<option value="${i}"${i === runde ? " selected" : ""}>Runde ${i + 1}: ${KRIT[r.k].name}, Woche ${r.w}</option>`).join("");
    const r = S.runden[runde];
    $("jyRundeInfo").textContent = `${KRIT[r.k].name} · Woche ${r.w} · Foto: ${artName(KRIT[r.k].foto)} · 0 bis 10 Punkte`;
    $("jyBewerten").innerHTML = S.juror ? TN.map(t => karte(t, r.w, KRIT[r.k].foto, runde)).join("") : `<p class="ideal">Bitte zuerst oben deinen Namen eintragen.</p>`;
    // Runden-Einstellung
    $("jyRunden").innerHTML = S.runden.map((q, i) => `<div class="jy-runde"><b>${i + 1}.</b><select data-rk="${i}" class="kein-segment">${Object.entries(KRIT).map(([k, v]) => `<option value="${k}"${k === q.k ? " selected" : ""}>${v.name}</option>`).join("")}</select><label>Woche <input type="number" min="1" max="40" data-rw="${i}" value="${q.w}" style="width:3.6rem"></label></div>`).join("");
    $("jyStreng").checked = S.streng;
    const sum = Object.keys(KRIT).map(k => `${KRIT[k].name} ${S.runden.filter(q => q.k === k).length * 10}`).join(" · ");
    $("jyRundenSumme").textContent = `Höchstpunkte: ${sum} · gesamt ${S.runden.length * 10}`;
    $("jyJuroren").textContent = Object.keys(S.punkte).length ? "Bewertungen von: " + Object.keys(S.punkte).sort().map(j => `${jname(j)}: ${Object.values(S.punkte[j]).reduce((n, x) => n + Object.keys(x).length, 0)} Wertungen`).join(", ") : "Noch keine Bewertungen.";
    // Rangliste
    tabelle();
    wurzel.querySelectorAll("img[data-h]").forEach(img => { const t = TN.find(x => x.nr === img.dataset.nr); if (t && t.fotos[img.dataset.h]) img.src = t.fotos[img.dataset.h]; });
    wurzel.querySelectorAll("img[data-lade]").forEach(async img => {
      const url = await serverFoto(img.dataset.nr, img.dataset.lade);
      if (url) { img.src = url; const t = TN.find(x => x.nr === img.dataset.nr); if (t) t.fotos[img.dataset.lade] = url; }
      else img.replaceWith(Object.assign(document.createElement("div"), { className: "jy-leer", textContent: "Foto noch nicht auf dem Server" }));
    });
  }
  function karte(t, w, art, ri) {
    const f = fotoVon(t, w, art), s = t.stand[w], wo = t.wochen[w];
    const marken = [];
    if (f && f.pr) {
      marken.push(f.pr.siegel ? (f.pr.spaet > 0 ? `<span class="jy-schlecht">🔏 spät</span>` : `<span class="jy-gut">🔏 ${B.zeit(f.pr.siegel)}</span>`) : `<span class="jy-schlecht">ohne Siegel</span>`);
      marken.push(f.pr.quelle === "kamera" ? "<span>📷 Kamera</span>" : `<span class="jy-schlecht">🖼 Galerie</span>`);
      if (!f.pr.echt) marken.push(`<span class="jy-schlecht">verändert</span>`);
    }
    if (f && t.doppelt && t.doppelt[f.e.foto.h] && (t.doppelt[f.e.foto.h].w !== w || t.doppelt[f.e.foto.h].art !== art)) marken.push(`<span class="jy-schlecht">♻️ Foto aus Woche ${t.doppelt[f.e.foto.h].w}</span>`);
    if (wo && wo.siegel && wo.pr && !wo.pr.inhaltOk) marken.push(`<span class="jy-schlecht">✎ nachträglich geändert</span>`);
    if (s && !s.tagebuch && wo && !wo.laeuft) marken.push(`<span class="jy-schlecht">📒 kein Eintrag</span>`);
    let bild;
    if (!s) bild = `<div class="jy-leer">Woche ${w} nicht im Paket</div>`;
    else if (!f) bild = `<div class="jy-leer">${artName(art)}-Foto fehlt${ri != null ? "<br>0 Punkte (§9)" : ""}</div>`;
    else if (!f.url && t.server) bild = `<img data-nr="${sicher(t.nr)}" data-lade="${f.e.foto.h}" alt="Nr. ${sicher(t.nr)}, Woche ${w}, ${artName(art)}" data-gross>`;
    else if (!f.url) bild = `<div class="jy-leer" style="color:var(--muted);background:#0003">Foto nicht in diesem Paket.<br><small>Paket mit Fotos von Woche ${w} anfordern.</small></div>`;
    else bild = `<img data-nr="${sicher(t.nr)}" data-h="${f.e.foto.h}" alt="Nr. ${sicher(t.nr)}, Woche ${w}, ${artName(art)}" data-gross>`;
    let eingabe = "";
    if (ri != null) {
      const fehlt = rundeFehlt(t, S.runden[ri]);
      const mein = ((S.punkte[S.juror] || {})[t.nr] || {})[ri];
      const x = rundeWert(t, ri);
      eingabe = fehlt ? `<div class="jy-punkte"><b>0</b> <small>${sicher(fehlt)}</small></div>`
        : `<div class="jy-punkte"><input type="number" min="0" max="10" step="0.5" inputmode="decimal" data-punkte="${sicher(t.nr)}" value="${mein ?? ""}" aria-label="Punkte für Nr. ${sicher(t.nr)}"><small>/ 10${x.n ? ` · Ø ${zahl(x.wert)} (${x.n})` : ""}</small></div>`;
    }
    return `<div class="jy-karte"><div class="jy-kopf"><b>${name(t)}</b><small>W${w}</small></div>${bild}<div class="jy-marken">${marken.join("")}</div>${eingabe}</div>`;
  }
  function tabelle() {
    const rows = rangliste();
    $("jyRangliste").innerHTML = `<div class="tabelle-wrapper"><table class="jy-tab"><thead><tr><th>Platz</th><th>Teilnehmer</th><th>Wachstum</th><th>Gesundheit</th><th>Bud-Porn</th><th>Abzug</th><th>Gesamt</th></tr></thead><tbody>${rows.map(r =>
      `<tr class="${r.platz === 1 ? "jy-erster" : ""}"><td>${r.platz}.</td><td>${name(r.t)}</td><td>${zahl(r.s.wachstum)}</td><td>${zahl(r.s.gesundheit)}</td><td>${zahl(r.s.budporn)}</td><td>${r.ab.length ? `−${r.ab.length} <small title="Wochen ohne Tagebuch">(W${r.ab.join(", W")})</small>` : "0"}</td><td><b>${zahl(r.gesamt)}</b>${r.offen ? ` <small>(${r.offen} Runden offen)</small>` : ""}</td></tr>`).join("")}</tbody></table></div>
      <p class="ideal" style="font-size:.85rem">Je Runde zählt der Durchschnitt aller Jury-Mitglieder. Fehlt das Foto einer Runde: 0 Punkte. Je Woche ohne Tagebuch-Eintrag: 1 Punkt Abzug. Bei Gleichstand entscheidet zuerst Bud-Porn, dann Gesundheit.</p>`;
  }

  // ---------- Rangliste als Bild und PDF ----------
  function bild() {
    const rows = rangliste(), W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
    const k = c.getContext("2d");
    const v = k.createLinearGradient(0, 0, W, H); v.addColorStop(0, "#102016"); v.addColorStop(1, "#1f1530"); k.fillStyle = v; k.fillRect(0, 0, W, H);
    const titel = (TN[0] && TN[0].battle && TN[0].battle.name) || "Grow-Battle";
    k.fillStyle = "#9be15d"; k.font = "800 30px system-ui, sans-serif"; k.fillText("🏆 RANGLISTE", 70, 110);
    k.fillStyle = "#fff"; k.font = "800 62px system-ui, sans-serif"; k.fillText(titel.slice(0, 26), 70, 185);
    const fertig = S.runden.filter((r, i) => TN.some(t => rundeWert(t, i).wert != null && !rundeWert(t, i).fehlt)).length;
    k.fillStyle = "#bcd3c0"; k.font = "500 30px system-ui, sans-serif"; k.fillText(`Stand nach ${fertig} von ${S.runden.length} Wertungsrunden`, 70, 235);
    const max = Math.max(1, ...rows.map(r => r.gesamt)), top = rows.slice(0, 15), zh = Math.min(120, 900 / Math.max(1, top.length));
    top.forEach((r, i) => {
      const y = 300 + i * zh;
      if (zh >= 100) {   // wenig Teilnehmer: Punkte je Kriterium darunter
        k.fillStyle = "#9fb8a4"; k.font = "500 24px system-ui, sans-serif";
        k.fillText(`Wachstum ${zahl(r.s.wachstum)} · Gesundheit ${zahl(r.s.gesundheit)} · Bud-Porn ${zahl(r.s.budporn)}${r.ab.length ? ` · −${r.ab.length}` : ""}`, 160, y + zh * 0.62 + 38);
      }
      k.fillStyle = i < 3 ? ["#f5c542", "#d9dde3", "#d08a4e"][r.platz - 1] || "#fff" : "#fff";
      k.font = `800 ${Math.round(zh * 0.5)}px system-ui, sans-serif`; k.fillText(`${r.platz}.`, 70, y + zh * 0.62);
      k.fillStyle = "#fff"; k.fillText(`Nr. ${r.t.nr}`, 160, y + zh * 0.62);
      if (r.t.insta) { k.fillStyle = "#bcd3c0"; k.font = `500 ${Math.round(zh * 0.36)}px system-ui, sans-serif`; k.fillText(r.t.insta.slice(0, 22), 360, y + zh * 0.6); }
      const bx = 700, bw = 230 * r.gesamt / max;
      k.fillStyle = "rgba(155,225,93,.25)"; k.fillRect(bx, y + zh * 0.2, 230, zh * 0.55); k.fillStyle = "#9be15d"; k.fillRect(bx, y + zh * 0.2, bw, zh * 0.55);
      k.fillStyle = "#fff"; k.font = `800 ${Math.round(zh * 0.42)}px system-ui, sans-serif`; k.textAlign = "right"; k.fillText(zahl(r.gesamt), 1010, y + zh * 0.62); k.textAlign = "left";
    });
    k.fillStyle = "#bcd3c0"; k.font = "500 26px system-ui, sans-serif";
    k.fillText("Wachstum 40 · Gesundheit 30 · Bud-Porn 30 · Jury-Durchschnitt", 70, H - 90);
    k.fillStyle = "#9be15d"; k.font = "700 28px system-ui, sans-serif"; k.fillText("grow-rechner.com · Battle-Modus im Grow-Tagebuch", 70, H - 45);
    c.toBlob(async bl => {
      const f = new File([bl], `battle-rangliste-${B.iso(new Date())}.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: "Battle-Rangliste" }); return; } catch (e) { if (e.name === "AbortError") return; } }
      const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
    }, "image/png");
  }
  function pdf() {
    const rows = rangliste(), f = window.open("", "_blank"); if (!f) { alert("Bitte Pop-ups für diese Seite erlauben."); return; }
    const titel = (TN[0] && TN[0].battle && TN[0].battle.name) || "Grow-Battle";
    const kopf = S.runden.map((r, i) => `<th>R${i + 1}<br><small>${KRIT[r.k].name.slice(0, 4)}. W${r.w}</small></th>`).join("");
    f.document.write(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Rangliste ${sicher(titel)}</title><style>
      body{font-family:system-ui,sans-serif;margin:12mm;color:#111}h1{margin:0}p{color:#555}table{border-collapse:collapse;width:100%;font-size:9.5pt;margin-top:6mm}
      th,td{border-bottom:1px solid #ccc;padding:2mm 1.5mm;text-align:right}th:nth-child(-n+2),td:nth-child(-n+2){text-align:left}small{color:#666;font-weight:400}tr:first-child td{font-weight:700}
      @media print{button{display:none}}</style></head><body><h1>🏆 Rangliste: ${sicher(titel)}</h1>
      <p>Stand ${B.zeit(Date.now())} · Jury: ${sicher(Object.keys(S.punkte).sort().map(jname).join(", ") || "–")} · Je Runde Durchschnitt der Jury (0 bis 10). Fehlendes Foto: 0. Abzug 1 Punkt je Woche ohne Tagebuch. Gleichstand: Bud-Porn, dann Gesundheit. <button onclick="print()">Drucken / als PDF speichern</button></p>
      <table><thead><tr><th>Platz</th><th>Teilnehmer</th>${kopf}<th>Abzug</th><th>Gesamt</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.platz}.</td><td>Nr. ${sicher(r.t.nr)} ${r.t.insta ? `<small>${sicher(r.t.insta)}</small>` : ""}</td>${S.runden.map((q, i) => { const x = rundeWert(r.t, i); return `<td>${x.fehlt ? "0*" : zahl(x.wert)}</td>`; }).join("")}<td>${r.ab.length ? "−" + r.ab.length : "0"}</td><td><b>${zahl(r.gesamt)}</b></td></tr>`).join("")}</tbody></table>
      <p>* Foto für diese Runde fehlt (§9). Erstellt mit dem Battle-Modus auf grow-rechner.com.</p></body></html>`);
    f.document.close();
  }

  // ---------- Dateien ----------
  async function dateienLaden(dateien) {
    const info = $("jyInfo"); let neu = 0, fehler = 0, punkte = 0, abgelehnt = 0;
    info.textContent = "Pakete werden geprüft …";
    for (const d of dateien) {
      try {
        const j = JSON.parse(await d.text());
        if (j && j.format === "grow-rechner-battle-jury") { if (await mergePunkte(j)) punkte++; else abgelehnt++; continue; }
        await B.paketPruefen(j);   // wirft bei falschem Format
        await ablegen(j); neu++;
      } catch (e) { fehler++; }
    }
    await neuLaden();
    info.textContent = [neu ? `✓ ${neu} Paket${neu > 1 ? "e" : ""} geladen` : "", punkte ? `✓ ${punkte} Jury-Bewertung${punkte > 1 ? "en" : ""} übernommen` : "", abgelehnt ? `⚠️ ${abgelehnt} Bewertung${abgelehnt > 1 ? "en" : ""} ohne gültige Unterschrift abgelehnt` : "", fehler ? `${fehler} Datei${fehler > 1 ? "en" : ""} kein Battle-Paket` : ""].filter(Boolean).join(" · ");
  }
  // Nur vom Server unterschriebene Bewertungen übernehmen, und nur für den Jury-Platz, der unterschrieben hat
  async function mergePunkte(j) {
    const juror = j && j.juror, tn = j && j.punkte && j.punkte[juror];
    if (!juror || !tn || typeof tn !== "object" || Object.keys(j.punkte).length !== 1) return false;
    const h = await B.sha(B.kanon({ juror, runden: j.runden, punkte: tn }));
    if (h !== j.h || !(await B.juryPruefen(juror, h, j.sig))) return false;
    S.punkte[juror] = {};
    for (const [nr, r] of Object.entries(tn)) { S.punkte[juror][nr] = {}; for (const [i, v] of Object.entries(r || {})) if (typeof v === "number" && v >= 0 && v <= 10) S.punkte[juror][nr][i] = v; }
    if (j.name) S.namen[juror] = String(j.name).slice(0, 40);
    if (Array.isArray(j.runden) && j.runden.length && !Object.keys(S.punkte).some(x => x !== juror && Object.keys(S.punkte[x]).length)) S.runden = j.runden;
    merken();
    return true;
  }
  // Pakete vom Server (Teilnehmer senden direkt) plus lokal geladene Dateien
  let serverPakete = [], serverStand = null;
  let demoDaten = null;
  async function serverHolen() {
    if (DEMO) {
      demoDaten = demoDaten || await (await fetch("battle-demo/jury.json?v=1")).json();
      serverPakete = demoDaten.pakete.map(p => { const q = JSON.parse(JSON.stringify(p)); q._server = true; return q; });
      $("jyServer").textContent = `☁️ ${new Set(serverPakete.map(p => p.teilnehmer.nr)).size} Beispiel-Teilnehmer (Demo)`;
      return;
    }
    if (!code) return;
    const info = $("jyServer");
    if (info) info.textContent = "Hole die Pakete vom Server …";
    const r = await B.juryAnfrage("/battle/liste", { pw: code });
    if (r.ok && Array.isArray(r.pakete)) {
      serverPakete = r.pakete.map(x => { const p = x.paket; p._server = true; p._empfangen = x.empfangen; return p; });
      serverStand = Date.now();
      if (info) info.textContent = `☁️ ${new Set(serverPakete.map(p => p.teilnehmer.nr)).size} Teilnehmer vom Server, Stand ${B.zeit(serverStand)}`;
    } else if (info) info.textContent = r.status === 403 ? "⚠️ Dein Zugangscode gilt nicht mehr." : "⚠️ Server gerade nicht erreichbar. Lokal geladene Pakete werden gezeigt.";
  }
  async function neuLaden(mitServer) { if (mitServer) await serverHolen(); await zusammenfuehren((await alleLaden()).concat(serverPakete)); zeichnen(); }
  // Fotos aus Server-Paketen erst laden, wenn sie gebraucht werden (und Prüfwert nachrechnen)
  const fotoCache = new Map();
  async function serverFoto(nr, h) {
    const k = nr + ":" + h;
    if (!fotoCache.has(k)) fotoCache.set(k, (async () => {
      if (DEMO) { try { const bl = await (await fetch(`battle-demo/f/${h}.jpg`)).blob(); return (await B.sha(bl)) === h ? URL.createObjectURL(bl) : null; } catch (e) { return null; } }
      const r = await B.juryAnfrage("/battle/foto-lesen", { pw: code, nr, h });
      if (!r.ok || !r.daten) return null;
      const url = "data:image/jpeg;base64," + r.daten;
      return (await B.sha(B.dataUrlBytes(url))) === h ? url : null;
    })());
    return fotoCache.get(k);
  }

  // ---------- Ereignisse ----------
  const ablage = $("jyAblage");
  ["dragenter", "dragover"].forEach(ev => ablage.addEventListener(ev, e => { e.preventDefault(); ablage.classList.add("drueber"); }));
  setInterval(() => { if (code && !DEMO && !document.hidden) neuLaden(true); }, 5 * 60 * 1000);   // alle 5 Minuten frisch vom Server
  ["dragleave", "drop"].forEach(ev => ablage.addEventListener(ev, e => { e.preventDefault(); ablage.classList.remove("drueber"); }));
  ablage.addEventListener("drop", e => dateienLaden([...e.dataTransfer.files]));
  $("jyDatei").addEventListener("change", e => { dateienLaden([...e.target.files]); e.target.value = ""; });
  $("jyLeeren").addEventListener("click", async () => { if (!confirm("Alle geladenen Pakete von diesem Gerät löschen? Die Punkte bleiben.")) return; await leeren(); await neuLaden(); });
  $("jyWoche").addEventListener("change", e => { ansichtW = +e.target.value; zeichnen(); });
  $("jyArt").addEventListener("click", e => { const b = e.target.closest("[data-art]"); if (b) { ansichtArt = b.dataset.art; zeichnen(); } });
  $("jyRunde").addEventListener("change", e => { runde = +e.target.value; zeichnen(); });
  $("jyJuror").addEventListener("change", e => { if (!S.juror) return; S.namen[S.juror] = e.target.value.trim().slice(0, 40); merken(); zeichnen(); });   // Punkte hängen am Jury-Platz, der Name ist nur zur Anzeige
  $("jyBewerten").addEventListener("change", e => {
    const inp = e.target.closest("[data-punkte]"); if (!inp || !S.juror) return;
    let v = parseFloat(String(inp.value).replace(",", "."));
    const p = S.punkte[S.juror] = S.punkte[S.juror] || {}, t = p[inp.dataset.punkte] = p[inp.dataset.punkte] || {};
    if (isNaN(v)) delete t[runde]; else { v = Math.max(0, Math.min(10, Math.round(v * 2) / 2)); t[runde] = v; inp.value = v; }
    merken(); tabelle();
  });
  $("jyRunden").addEventListener("change", e => {
    const k = e.target.dataset.rk, w = e.target.dataset.rw;
    if (k != null) S.runden[+k].k = e.target.value;
    if (w != null) S.runden[+w].w = Math.max(1, Math.min(40, Math.round(+e.target.value) || 1));
    merken(); zeichnen();
  });
  $("jyStreng").addEventListener("change", e => { S.streng = e.target.checked; merken(); zeichnen(); });
  $("jyStandard").addEventListener("click", () => { if (!confirm("Wertungsrunden auf den Standard zurücksetzen?")) return; S.runden = STANDARD.map(r => ({ ...r })); merken(); zeichnen(); });
  $("jyExport").addEventListener("click", async () => {
    if (!S.juror) return;
    if (DEMO) { alert("In der Demo wird nichts gespeichert. In echt bekommst du hier deine unterschriebene Bewertungs-Datei."); return; }
    const knopf = $("jyExport"); knopf.disabled = true;
    try {
      const punkte = S.punkte[S.juror] || {}, h = await B.sha(B.kanon({ juror: S.juror, runden: S.runden, punkte }));
      const r = await B.juryAnfrage("/jury/unterschreiben", { pw: code, h });
      if (!r.ok || r.juror !== S.juror) { alert(r.status === 403 ? "Dein Zugangscode gilt nicht mehr. Bitte neu anmelden." : "Der Server ist gerade nicht erreichbar. Bitte gleich noch einmal versuchen."); return; }
      const d = { format: "grow-rechner-battle-jury", v: 2, erstellt: Date.now(), juror: S.juror, name: S.namen[S.juror] || "", runden: S.runden, punkte: { [S.juror]: punkte }, h, sig: { t: r.t, s: r.s } };
      const f = new File([JSON.stringify(d)], `jury-${S.juror}-${B.iso(new Date())}.json`, { type: "application/json" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: "Meine Jury-Bewertung" }); return; } catch (e) { if (e.name === "AbortError") return; } }
      const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
    } finally { knopf.disabled = false; }
  });
  $("jyBild").addEventListener("click", bild);
  $("jyPdf").addEventListener("click", pdf);
  wurzel.addEventListener("click", e => {
    const img = e.target.closest("img[data-gross]"); if (!img || !img.src) return;
    const o = document.createElement("div"); o.className = "jy-groß"; o.innerHTML = `<img src="${img.src}" alt="${sicher(img.alt)}">`;
    o.addEventListener("click", () => o.remove()); document.body.appendChild(o);
  });
  // ---------- Anmeldung (Zugangscode oder persönlicher Link #code=…) ----------
  // Der Code wird vom Siegel-Worker geprüft. Ohne gültigen Code bleibt der Bereich zu,
  // und Bewertungen lassen sich nicht unterschreiben. Der Code steht nicht im Seitencode.
  const CODE_KEY = "gr-jury-code";
  let code = "";
  try { code = sessionStorage.getItem(CODE_KEY) || localStorage.getItem(CODE_KEY) || ""; } catch (e) {}
  const linkCode = (location.hash.match(/[#&]code=([^&]+)/) || [])[1];
  if (linkCode) { code = decodeURIComponent(linkCode); history.replaceState(null, "", location.pathname + location.search); }
  async function anmelden(c, still) {
    const info = $("jyLoginInfo");
    if (!c) { if (!still) info.textContent = "Bitte deinen Zugangscode eintragen."; return; }
    info.textContent = "Wird geprüft …"; info.style.color = ""; $("jyAnmelden").disabled = true;
    const r = await B.juryAnfrage("/jury/anmelden", { pw: c.trim() });
    $("jyAnmelden").disabled = false;
    if (!r.ok || !/^J\d{1,2}$/.test(r.juror || "")) {
      info.textContent = r.status === 403 ? "⚠️ Dieser Zugangscode stimmt nicht." : "⚠️ Der Server ist gerade nicht erreichbar. Bist du online?"; info.style.color = "#f0b070";
      try { localStorage.removeItem(CODE_KEY); sessionStorage.removeItem(CODE_KEY); } catch (e) {}
      return;
    }
    code = c.trim(); S.juror = r.juror;
    const n = $("jyName").value.trim().slice(0, 40); if (n) S.namen[S.juror] = n;
    merken();
    try { ($("jyMerken").checked ? localStorage : sessionStorage).setItem(CODE_KEY, code); } catch (e) {}
    $("jyLogin").hidden = true; $("jyBereich").hidden = false; info.textContent = "";
    $("jyWer").innerHTML = `<span>🔐 Angemeldet als <b>${sicher(jname(S.juror))}</b></span><button type="button" id="jyAbmelden">Abmelden</button>`;
    $("jyNeu").onclick = () => neuLaden(true);
    $("jyAbmelden").onclick = () => { try { localStorage.removeItem(CODE_KEY); sessionStorage.removeItem(CODE_KEY); } catch (e) {} location.reload(); };
    neuLaden(true);
  }
  $("jyAnmelden").addEventListener("click", () => anmelden($("jyCode").value));
  $("jyCode").addEventListener("keydown", e => { if (e.key === "Enter") anmelden($("jyCode").value); });
  if (DEMO) demoStart(); else if (code) anmelden(code, true);
  async function demoStart() {
    try { demoDaten = await (await fetch("battle-demo/jury.json?v=1")).json(); } catch (e) { $("jyLoginInfo").textContent = "Demo-Daten fehlen."; return; }
    window.GR_SIEGEL_SCHLUESSEL = demoDaten.schluessel;   // Beispiel-Siegel sind mit einem Demo-Schlüssel unterschrieben
    if (!S.demoGeladen) { S.runden = demoDaten.runden; S.punkte = {}; for (const j of demoDaten.bewertungen) await mergePunkte(j); S.demoGeladen = true; }
    S.juror = "J9"; S.namen.J9 = S.namen.J9 || "Du (Demo)"; merken();
    $("jyLogin").hidden = true; $("jyBereich").hidden = false;
    $("jyWer").innerHTML = `<span>🎬 <b>Demo:</b> So sieht die Jury-Seite aus. Beispiel-Teilnehmer, Beispiel-Bewertungen von drei Jury-Mitgliedern. Gib selbst Punkte, nichts wird gespeichert. <a href="tagebuch.html?demo">Zur Teilnehmer-Demo</a></span><button type="button" id="jyDemoNeu">↺ Demo neu</button>`;
    $("jyWer").classList.add("bt-demo");
    $("jyDemoNeu").onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
    $("jyNeu").onclick = () => neuLaden(true);
    neuLaden(true);
  }
  // Für den Bud-Porn-Film (battle-film.js): Teilnehmer, Fotos, Rangliste
  async function fotoUrl(t, w, art) {
    const f = fotoVon(t, w, art); if (!f) return null;
    if (f.url) return f.url;
    if (t.server) { const u = await serverFoto(t.nr, f.e.foto.h); if (u) t.fotos[f.e.foto.h] = u; return u; }
    return null;
  }
  const rundenOffen = () => TN.length ? S.runden.reduce((n, r, i) => n + TN.filter(t => rundeWert(t, i).wert == null).length, 0) : 0;
  window.BATTLE_JURY = { rangliste, neuLaden, S, teilnehmer: () => TN, fotoUrl, rundenOffen, battleName: () => (TN[0] && TN[0].battle && TN[0].battle.name) || "Grow-Battle" };
})();
