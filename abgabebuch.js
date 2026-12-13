// ============================================================
// GROW-RECHNER – Abgabebuch für Anbauvereinigungen (KCanG, nur DE)
// ============================================================
// Mitglieder, Chargen und Abgaben erfassen, Grenzen nach § 19 und § 20 KCanG
// prüfen, Monatskonto je Mitglied, Export für die Jahresmeldung (§ 26).
// Alle Daten bleiben in diesem Browser (localStorage). Keine Rechtsberatung.
// ============================================================
(function () {
  "use strict";
  const wurzel = document.getElementById("abgabebuch");
  if (!wurzel) return;
  const KEY = "grow-rechner:abgabebuch";
  const $ = id => document.getElementById(id);
  const GRENZE = { tag: 25, monat: 50, monatJung: 30, thcJung: 10, samen: 7, stecklinge: 5, gemischt: 5 };
  const sicher = s => String(s == null ? "" : s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const heute = () => new Date().toISOString().slice(0, 10);
  const zahl = v => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
  const fmt = (n, s = 1) => Number(n).toLocaleString("de-DE", { minimumFractionDigits: 0, maximumFractionDigits: s });
  const datumDE = iso => iso ? iso.split("-").reverse().join(".") : "";

  let D;
  try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; }
  if (!D || !Array.isArray(D.mitglieder)) D = { mitglieder: [], chargen: [], abgaben: [], verein: "" };
  const speichern = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); return true; } catch (e) { alert("Speichern im Browser fehlgeschlagen. Bitte sofort ein Backup exportieren."); return false; } };
  const mitglied = mid => D.mitglieder.find(m => m.id === mid);
  const charge = cid => D.chargen.find(c => c.id === cid);
  const name = m => m ? `${m.nachname}, ${m.vorname}` : "?";

  // unter 21 am Tag der Abgabe? Mit Geburtsdatum genau, sonst über das Jahr (im Jahr des 21. Geburtstags unsicher)
  function jung(m, datum) {
    if (!m) return { jung: false, unsicher: false };
    if (m.geburt) {
      const g = new Date(m.geburt + "T12:00:00"), d = new Date(datum + "T12:00:00");
      let alter = d.getFullYear() - g.getFullYear();
      if (d.getMonth() < g.getMonth() || (d.getMonth() === g.getMonth() && d.getDate() < g.getDate())) alter--;
      return { jung: alter < 21, unsicher: false, alter };
    }
    const diff = Number(datum.slice(0, 4)) - Number(m.jahr);
    return { jung: diff <= 21, unsicher: diff === 21 };
  }
  function summe(mid, art, pred) { return D.abgaben.filter(a => a.mitglied === mid && a.art === art && pred(a)).reduce((s, a) => s + a.menge, 0); }

  // Prüft eine geplante Abgabe, gibt Liste von Fehlern und Hinweisen zurück
  function pruefen(a) {
    const fehler = [], hinweise = [], m = mitglied(a.mitglied);
    if (!m) { fehler.push("Bitte ein Mitglied wählen."); return { fehler, hinweise }; }
    const j = jung(m, a.datum), monat = a.datum.slice(0, 7);
    if (Number(a.datum.slice(0, 4)) - Number(m.jahr) < 18) fehler.push("Das Mitglied ist laut Geburtsjahr noch nicht volljährig.");
    if (a.art === "cannabis") {
      const c = charge(a.charge);
      if (!c) fehler.push("Bitte eine Charge wählen.");
      if (!(a.menge > 0)) fehler.push("Bitte die Menge in Gramm eintragen.");
      const tag = summe(m.id, "cannabis", x => x.datum === a.datum) + a.menge;
      const mon = summe(m.id, "cannabis", x => x.datum.slice(0, 7) === monat) + a.menge;
      const grenze = j.jung ? GRENZE.monatJung : GRENZE.monat;
      if (tag > GRENZE.tag) fehler.push(`Tagesgrenze überschritten: ${fmt(tag)} g von höchstens ${GRENZE.tag} g an diesem Tag.`);
      if (mon > grenze) fehler.push(`Monatsgrenze überschritten: ${fmt(mon)} g von höchstens ${grenze} g im ${monat.split("-").reverse().join("/")}${j.jung ? " (unter 21)" : ""}.`);
      if (j.jung && c && c.thc > GRENZE.thcJung) fehler.push(`Unter 21 nur Cannabis mit höchstens ${GRENZE.thcJung} % THC. Diese Charge hat ${fmt(c.thc)} %.`);
      if (j.unsicher) hinweise.push("Das Mitglied wird in diesem Jahr 21. Ohne genaues Geburtsdatum gelten zur Sicherheit die Grenzen für unter 21. Geburtsdatum beim Mitglied eintragen, dann wird genau gerechnet.");
      if (c && c.bestand != null) {
        const rest = c.bestand - D.abgaben.filter(x => x.charge === c.id).reduce((s, x) => s + x.menge, 0) - a.menge;
        if (rest < 0) hinweise.push(`Laut Bestand reicht die Charge nicht (es fehlen ${fmt(-rest)} g). Bestand prüfen.`);
      }
    } else {
      if (!(a.menge >= 1) || a.menge % 1) fehler.push("Bitte die Stückzahl eintragen.");
      const samen = summe(m.id, "samen", x => x.datum.slice(0, 7) === monat) + (a.art === "samen" ? a.menge : 0);
      const steck = summe(m.id, "stecklinge", x => x.datum.slice(0, 7) === monat) + (a.art === "stecklinge" ? a.menge : 0);
      if (samen && steck) { if (samen + steck > GRENZE.gemischt) fehler.push(`Samen und Stecklinge zusammen höchstens ${GRENZE.gemischt} pro Monat (wären ${samen + steck}).`); }
      else if (samen > GRENZE.samen) fehler.push(`Höchstens ${GRENZE.samen} Samen pro Monat (wären ${samen}).`);
      else if (steck > GRENZE.stecklinge) fehler.push(`Höchstens ${GRENZE.stecklinge} Stecklinge pro Monat (wären ${steck}).`);
    }
    if (a.datum > heute()) hinweise.push("Das Datum liegt in der Zukunft.");
    return { fehler, hinweise };
  }

  // ---------- Anzeige ----------
  function auswahlen() {
    const mo = D.mitglieder.slice().sort((a, b) => name(a).localeCompare(name(b), "de"));
    $("abMitglied").innerHTML = `<option value="">Mitglied wählen …</option>` + mo.map(m => `<option value="${m.id}">${sicher(name(m))} (${sicher(m.jahr)})${m.nr ? " · Nr. " + sicher(m.nr) : ""}</option>`).join("");
    $("abCharge").innerHTML = `<option value="">Charge wählen …</option>` + D.chargen.filter(c => !c.aus).map(c => `<option value="${c.id}">${sicher(c.sorte)} · ${fmt(c.thc)} % THC${c.ernte ? " · Ernte " + datumDE(c.ernte) : ""}</option>`).join("");
  }
  function konto() {
    const monat = $("abMonat").value || heute().slice(0, 7), stichtag = monat + "-15";
    const zeilen = D.mitglieder.slice().sort((a, b) => name(a).localeCompare(name(b), "de")).map(m => {
      const j = jung(m, stichtag), g = j.jung ? GRENZE.monatJung : GRENZE.monat;
      const can = summe(m.id, "cannabis", x => x.datum.slice(0, 7) === monat);
      const sa = summe(m.id, "samen", x => x.datum.slice(0, 7) === monat), st = summe(m.id, "stecklinge", x => x.datum.slice(0, 7) === monat);
      const anteil = Math.min(100, can / g * 100);
      return `<tr><td>${sicher(name(m))}${j.jung ? ' <span class="ab-u21">unter 21</span>' : ""}</td><td><div class="ab-balken"><span style="width:${anteil}%;background:${anteil >= 100 ? "#e07a4f" : anteil >= 80 ? "#f1c36b" : "var(--accent)"}"></span></div>${fmt(can)} / ${g} g</td><td>${sa || st ? `${sa ? sa + " Samen" : ""}${sa && st ? ", " : ""}${st ? st + " Stecklinge" : ""}` : "–"}</td><td><button type="button" class="ab-klein" data-mloesch="${m.id}" title="Mitglied entfernen">✕</button></td></tr>`;
    }).join("");
    $("abKonto").innerHTML = zeilen ? `<table class="ab-tab"><thead><tr><th>Mitglied</th><th>Cannabis im Monat</th><th>Vermehrung</th><th></th></tr></thead><tbody>${zeilen}</tbody></table>` : `<p class="ideal" style="text-align:left">Noch keine Mitglieder eingetragen.</p>`;
    const liste = D.abgaben.filter(a => a.datum.slice(0, 7) === monat).sort((a, b) => b.datum.localeCompare(a.datum) || b.id.localeCompare(a.id));
    $("abListe").innerHTML = liste.length ? `<table class="ab-tab"><thead><tr><th>Datum</th><th>Mitglied</th><th>Abgabe</th><th></th></tr></thead><tbody>${liste.map(a => {
      const c = charge(a.charge);
      const was = a.art === "cannabis" ? `${fmt(a.menge)} g · ${sicher(c ? c.sorte : "?")} · ${fmt(a.thc)} % THC` : `${a.menge} ${a.art === "samen" ? "Samen" : "Stecklinge"}`;
      return `<tr><td>${datumDE(a.datum)}</td><td>${sicher(name(mitglied(a.mitglied)))}</td><td>${was}</td><td><button type="button" class="ab-klein" data-aloesch="${a.id}" title="Eintrag löschen">✕</button></td></tr>`;
    }).join("")}</tbody></table>` : `<p class="ideal" style="text-align:left">Keine Abgaben in diesem Monat.</p>`;
    $("abChargenListe").innerHTML = D.chargen.length ? D.chargen.map(c => {
      const ab = D.abgaben.filter(x => x.charge === c.id).reduce((s, x) => s + x.menge, 0);
      return `<li><b>${sicher(c.sorte)}</b> · ${fmt(c.thc)} % THC${c.cbd != null ? " · " + fmt(c.cbd) + " % CBD" : ""}${c.ernte ? " · Ernte " + datumDE(c.ernte) : ""} · abgegeben ${fmt(ab)} g${c.bestand != null ? ` von ${fmt(c.bestand)} g` : ""} <button type="button" class="ab-klein" data-caus="${c.id}">${c.aus ? "wieder aktiv" : "aufgebraucht"}</button></li>`;
    }).join("") : `<li class="ideal">Noch keine Chargen.</li>`;
    $("abZahl").textContent = `${D.mitglieder.length} Mitglieder · ${D.chargen.length} Chargen · ${D.abgaben.length} Abgaben gespeichert`;
  }
  function alles() { auswahlen(); konto(); vorschau(); }

  function formAbgabe() {
    const art = $("abArt").value, c = charge($("abCharge").value);
    return { id: id(), art, mitglied: $("abMitglied").value, charge: art === "cannabis" ? $("abCharge").value : null,
      thc: art === "cannabis" && c ? c.thc : null, menge: zahl($("abMenge").value) || 0, datum: $("abDatum").value || heute() };
  }
  function vorschau() {
    const a = formAbgabe(), box = $("abPruefung");
    if (!a.mitglied || !(a.menge > 0)) { box.innerHTML = ""; return; }
    const { fehler, hinweise } = pruefen(a);
    box.innerHTML = fehler.map(f => `<p class="ab-fehler">⛔ ${sicher(f)}</p>`).join("") + hinweise.map(h => `<p class="ab-hinweis">⚠️ ${sicher(h)}</p>`).join("") +
      (!fehler.length ? `<p class="ab-ok">✅ Innerhalb der Grenzen.</p>` : "");
  }

  // ---------- Ereignisse ----------
  $("abArt").addEventListener("change", () => {
    const can = $("abArt").value === "cannabis";
    $("abChargeFeld").hidden = !can;
    $("abMengeLabel").textContent = can ? "Menge (Gramm)" : "Anzahl (Stück)";
    $("abMenge").step = can ? "0.1" : "1";
    vorschau();
  });
  ["abMitglied", "abCharge", "abMenge", "abDatum"].forEach(i => $(i).addEventListener("input", vorschau));
  $("abSpeichern").addEventListener("click", () => {
    const a = formAbgabe(), { fehler } = pruefen(a);
    if (fehler.length) { vorschau(); $("abPruefung").scrollIntoView({ block: "nearest" }); return; }
    D.abgaben.push(a); if (!speichern()) return;
    $("abMenge").value = ""; $("abInfo").textContent = `Gespeichert: ${name(mitglied(a.mitglied))}, ${a.art === "cannabis" ? fmt(a.menge) + " g" : a.menge + " Stück"}.`;
    alles();
  });
  $("abMitgliedNeu").addEventListener("click", () => {
    const vn = $("mVorname").value.trim(), nn = $("mNachname").value.trim(), geb = $("mGeburt").value, jahr = geb ? geb.slice(0, 4) : $("mJahr").value.trim();
    if (!vn || !nn || !/^\d{4}$/.test(jahr)) { $("mInfo").textContent = "Bitte Vorname, Nachname und Geburtsjahr eintragen."; return; }
    if (new Date().getFullYear() - Number(jahr) < 18) { $("mInfo").textContent = "Mitglieder müssen volljährig sein."; return; }
    D.mitglieder.push({ id: id(), vorname: vn, nachname: nn, jahr, geburt: geb || null, nr: $("mNr").value.trim() || null });
    if (!speichern()) return;
    ["mVorname", "mNachname", "mJahr", "mGeburt", "mNr"].forEach(i => $(i).value = "");
    $("mInfo").textContent = `${vn} ${nn} hinzugefügt.`; alles();
  });
  $("abChargeNeu").addEventListener("click", () => {
    const sorte = $("cSorte").value.trim(), thc = zahl($("cThc").value);
    if (!sorte || thc == null || thc < 0 || thc > 40) { $("cInfo").textContent = "Bitte Sorte und durchschnittlichen THC-Gehalt (in %) eintragen."; return; }
    D.chargen.push({ id: id(), sorte, thc, cbd: zahl($("cCbd").value), ernte: $("cErnte").value || null, bestand: zahl($("cBestand").value), aus: false });
    if (!speichern()) return;
    ["cSorte", "cThc", "cCbd", "cErnte", "cBestand"].forEach(i => $(i).value = "");
    $("cInfo").textContent = `Charge „${sorte}“ angelegt.`; alles();
  });
  wurzel.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.aloesch && confirm("Diesen Eintrag wirklich löschen? Abgaben sollten in der Regel nicht gelöscht, sondern korrekt erfasst werden.")) { D.abgaben = D.abgaben.filter(a => a.id !== b.dataset.aloesch); speichern(); alles(); }
    if (b.dataset.mloesch) {
      if (D.abgaben.some(a => a.mitglied === b.dataset.mloesch)) { alert("Für dieses Mitglied gibt es Abgaben. Die müssen 5 Jahre aufbewahrt werden, deshalb bleibt das Mitglied in der Liste."); return; }
      if (confirm("Mitglied entfernen?")) { D.mitglieder = D.mitglieder.filter(m => m.id !== b.dataset.mloesch); speichern(); alles(); }
    }
    if (b.dataset.caus) { const c = charge(b.dataset.caus); c.aus = !c.aus; speichern(); alles(); }
  });
  $("abMonat").addEventListener("change", konto);

  // ---------- Export / Backup ----------
  function laden(name, inhalt, typ) {
    const url = URL.createObjectURL(new Blob([inhalt], { type: typ }));
    const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  const csvZelle = v => { const s = String(v == null ? "" : v); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  $("abCsv").addEventListener("click", () => {
    const jahr = $("abJahr").value;
    const liste = D.abgaben.filter(a => a.datum.startsWith(jahr)).sort((a, b) => a.datum.localeCompare(b.datum));
    const kopf = ["Datum", "Nachname", "Vorname", "Geburtsjahr", "Art", "Menge", "Einheit", "Sorte", "THC-Gehalt %"];
    const zeilen = liste.map(a => { const m = mitglied(a.mitglied) || {}, c = charge(a.charge) || {};
      return [datumDE(a.datum), m.nachname, m.vorname, m.jahr, a.art === "cannabis" ? "Cannabis" : a.art === "samen" ? "Samen" : "Stecklinge",
        a.art === "cannabis" ? String(a.menge).replace(".", ",") : a.menge, a.art === "cannabis" ? "g" : "Stück", a.art === "cannabis" ? c.sorte : "", a.thc != null ? String(a.thc).replace(".", ",") : ""]; });
    laden(`abgaben-${jahr}.csv`, "﻿" + [kopf, ...zeilen].map(z => z.map(csvZelle).join(";")).join("\r\n"), "text/csv;charset=utf-8");
  });
  $("abBackup").addEventListener("click", () => laden(`abgabebuch-backup-${heute()}.json`, JSON.stringify({ app: "grow-rechner-abgabebuch", version: 1, gesichert: new Date().toISOString(), daten: D }, null, 1), "application/json"));
  $("abImport").addEventListener("change", async () => {
    const f = $("abImport").files[0]; if (!f) return;
    try {
      const j = JSON.parse(await f.text()), d = j.daten || j;
      if (!Array.isArray(d.mitglieder) || !Array.isArray(d.abgaben)) throw new Error("kein Abgabebuch");
      if (D.abgaben.length && !confirm("Die aktuellen Daten in diesem Browser werden durch das Backup ersetzt. Weiter?")) return;
      D = { mitglieder: d.mitglieder, chargen: d.chargen || [], abgaben: d.abgaben, verein: d.verein || "" };
      speichern(); alles(); alert("Backup geladen.");
    } catch (x) { alert("Die Datei ist kein gültiges Backup des Abgabebuchs."); }
    $("abImport").value = "";
  });
  $("abDrucken").addEventListener("click", () => window.print());

  // Startwerte
  $("abDatum").value = heute(); $("abDatum").max = heute();
  $("abMonat").value = heute().slice(0, 7);
  const jahre = [...new Set([new Date().getFullYear(), new Date().getFullYear() - 1, ...D.abgaben.map(a => Number(a.datum.slice(0, 4)))])].sort((a, b) => b - a);
  $("abJahr").innerHTML = jahre.map(j => `<option>${j}</option>`).join("");
  if (new Date().getMonth() === 0) $("abJahr").value = String(new Date().getFullYear() - 1);   // im Januar: Vorjahr für die Meldung
  alles();
})();
