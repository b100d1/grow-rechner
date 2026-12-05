// ============================================================
// GROW-RECHNER – Vereins-Planer (Seite)
// ============================================================
// Zelte anlegen, heutige Düngung je Zelt, Gießplan drucken, Link für Mitglieder,
// Widget-Code für die Vereins-Website. Speicher: localStorage + Link (#v=…), kein Server.
// ============================================================
(function () {
  const $ = id => document.getElementById(id);
  const sicher = t => String(t).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const SPEICHER = "grow-rechner:verein";

  // ---------- Laden ----------
  let daten = null, ausLink = false;
  const m = location.hash.match(/v=([A-Za-z0-9_-]+)/);
  if (m) { daten = VEREIN.dekodieren(m[1]); ausLink = !!daten; }
  if (!daten) { try { daten = VEREIN.pruefen(JSON.parse(localStorage.getItem(SPEICHER))); } catch (e) { daten = null; } }
  if (!daten || !daten.zelte.length) daten = { name: daten ? daten.name : "", zelte: [VEREIN.neuesZelt(1)] };
  if (ausLink) $("linkHinweis").hidden = false;

  function speichern() {
    try { localStorage.setItem(SPEICHER, JSON.stringify(daten)); } catch (e) {}
    const code = VEREIN.kodieren(daten);
    const basis = location.origin + location.pathname.replace(/[^/]*$/, "");
    const link = `${basis}verein.html#v=${code}`;
    $("mitgliederLink").value = link;
    $("widgetCode").textContent = `<iframe src="https://grow-rechner.com/widget/vereinsplan.html#v=${code}" title="Düngeplan ${daten.name || "Verein"}" width="100%" height="${Math.min(1400, 190 + daten.zelte.length * 230)}" style="border:0;max-width:640px" loading="lazy"></iframe>`;
    if (ausLink) history.replaceState(null, "", "#v=" + code);
  }

  // ---------- Auswahl der Dünger ----------
  const gruppen = {};
  for (const [k, v] of Object.entries(VORLAGEN)) (gruppen[VEREIN.marke(k)] = gruppen[VEREIN.marke(k)] || []).push([k, v]);
  const optionen = Object.entries(gruppen).map(([mk, l]) =>
    `<optgroup label="${sicher(mk)}">${l.map(([k, v]) => `<option value="${k}">${sicher(v.titel.de)}</option>`).join("")}</optgroup>`).join("");

  // ---------- Zelte bearbeiten ----------
  function zeltFormular(z, i) {
    return `
    <div class="card verein-zelt" data-i="${i}">
      <div class="vz-kopf"><input class="vz-name" data-feld="name" value="${sicher(z.name)}" aria-label="Name des Zelts" maxlength="40">
        <button type="button" class="vz-weg" data-weg="${i}" aria-label="Zelt entfernen" title="Zelt entfernen">✕</button></div>
      <div class="eingaben">
        <div style="grid-column:1 / -1"><label>Dünger</label><select data-feld="vorlage">${optionen}</select></div>
        <div><label>Sorte</label><select data-feld="typ"><option value="photo">Photoperiodisch</option><option value="auto">Autoflower</option></select></div>
        <div><label>Start <small>(Keimung / Steckling)</small></label><input type="date" data-feld="start" value="${z.start}"></div>
        <div class="nur-photo"><label>Wachstum <small>(Wochen)</small></label><input type="number" data-feld="veg" value="${z.veg}" min="1" max="16"></div>
        <div class="nur-photo"><label>Blüte <small>(Wochen)</small></label><input type="number" data-feld="bluete" value="${z.bluete}" min="6" max="14"></div>
        <div class="nur-auto" hidden><label>Gesamt <small>(Wochen)</small></label><input type="number" data-feld="gesamt" value="${z.gesamt}" min="8" max="16"></div>
        <div><label>Bewässerung</label><select data-feld="bewaesserung">${Object.entries(VEREIN.BEWAESSERUNG).map(([k, b]) => `<option value="${k}">${b.name}</option>`).join("")}</select></div>
        <div><label class="vz-liter-label">Wasser pro Kanne / Tank <small>(Liter)</small></label><input type="number" data-feld="liter" value="${z.liter}" min="0.5" max="2000" step="0.5"></div>
        <div class="nur-wasser" hidden><label>Wasser</label><select data-feld="wasser"><option value="hart">Leitungswasser (hart)</option><option value="weich">Weich / Osmose</option></select></div>
      </div>
      <div class="vz-heute"></div>
    </div>`;
  }

  function heuteHtml(z) {
    const s = VEREIN.stand(z);
    if (s.nochNicht) return `<p class="ideal">Startet am ${VEREIN.datum(z.start).toLocaleDateString("de-DE")}.</p>`;
    if (s.vorbei) return `<p class="ideal"><strong>Erntezeit erreicht.</strong> Tag ${s.tage + 1}, geplant waren ${s.ernte} Tage.</p>`;
    const v = VORLAGEN[z.vorlage], liste = VEREIN.mengen(z, s.zeile);
    const phase = s.inBluete ? `Blüte, Woche ${s.woche}` : `Wachstum, Woche ${s.woche}`;
    const zeilen = v.ohneDuenger ? `<p>Kein Dünger nötig, nur Wasser.</p>` :
      liste.length ? liste.map(p => `<div class="vz-menge"><span>${sicher(p.name)}</span><b>${p.menge} ${sicher(p.einheit)}</b></div>`).join("")
                   : `<p>Diese Woche laut Hersteller kein Dünger, nur Wasser.</p>`;
    const b = VEREIN.BEWAESSERUNG[z.bewaesserung];
    const dwc = z.bewaesserung === "dwc" ? ` <a href="dwc-rechner.html?vorlage=${z.vorlage}&tank=${z.liter}">Zum DWC-Rechner →</a>` : "";
    return `<div class="vz-heute-kopf"><span>Heute: Tag ${s.tage + 1} · ${phase}</span><small>${sicher(v.wochen[s.zeile].de)} · ${b.menge} (${z.liter.toLocaleString("de-DE")} l)</small></div>${zeilen}<p class="ideal" style="font-size:.85rem">${b.tipp}${dwc}</p>`;
  }

  function anzeigen() {
    $("zelte").innerHTML = daten.zelte.map(zeltFormular).join("");
    daten.zelte.forEach((z, i) => {
      const karte = $("zelte").children[i];
      karte.querySelectorAll("[data-feld]").forEach(el => { if (el.tagName === "SELECT") el.value = z[el.dataset.feld]; });
      sichtbarkeit(karte, z);
      karte.querySelector(".vz-heute").innerHTML = heuteHtml(z);
    });
    $("zeltDazu").disabled = daten.zelte.length >= VEREIN.MAX_ZELTE;
    speichern();
  }
  function sichtbarkeit(karte, z) {
    karte.querySelectorAll(".nur-photo").forEach(e => e.hidden = z.typ === "auto");
    karte.querySelector(".nur-auto").hidden = z.typ !== "auto";
    karte.querySelector(".nur-wasser").hidden = !VORLAGEN[z.vorlage].wasser;
    karte.querySelector(".vz-liter-label").innerHTML = z.bewaesserung === "kanne" ? "Wasser pro Gießkanne <small>(Liter)</small>" : "Tankgröße / Mischmenge <small>(Liter)</small>";
  }

  $("zelte").addEventListener("input", e => {
    const el = e.target, karte = el.closest(".verein-zelt");
    if (!karte || !el.dataset.feld) return;
    const z = daten.zelte[+karte.dataset.i];
    z[el.dataset.feld] = el.type === "number" ? parseFloat(el.value) : el.value;
    Object.assign(z, VEREIN.pruefen({ zelte: [z] }).zelte[0]);
    sichtbarkeit(karte, z);
    karte.querySelector(".vz-heute").innerHTML = heuteHtml(z);
    speichern();
  });
  $("zelte").addEventListener("click", e => {
    const b = e.target.closest("[data-weg]");
    if (!b || daten.zelte.length <= 1) return;
    if (!confirm(`„${daten.zelte[+b.dataset.weg].name}“ entfernen?`)) return;
    daten.zelte.splice(+b.dataset.weg, 1);
    anzeigen();
  });
  $("zeltDazu").addEventListener("click", () => {
    if (daten.zelte.length >= VEREIN.MAX_ZELTE) return;
    const letztes = daten.zelte[daten.zelte.length - 1];
    daten.zelte.push({ ...letztes, name: `Zelt ${daten.zelte.length + 1}` });
    anzeigen();
    $("zelte").lastElementChild.querySelector(".vz-name").focus();
  });

  $("vereinName").value = daten.name;
  $("vereinName").addEventListener("input", e => { daten.name = VEREIN.pruefen({ name: e.target.value }).name; speichern(); });

  // ---------- Teilen ----------
  async function kopieren(text, info) {
    try { await navigator.clipboard.writeText(text); $(info).textContent = "✓ Kopiert"; }
    catch (e) { prompt("Kopieren:", text); }
  }
  $("linkKopieren").addEventListener("click", () => kopieren($("mitgliederLink").value, "linkInfo"));
  $("widgetKopieren").addEventListener("click", () => kopieren($("widgetCode").textContent, "widgetInfo"));

  // ---------- Gießplan drucken ----------
  function druckHtml() {
    const titel = daten.name ? `Gießplan ${sicher(daten.name)}` : "Gießplan";
    return daten.zelte.map(z => {
      const p = VEREIN.plan(z), v = VORLAGEN[z.vorlage];
      const produkte = [...new Set(p.flatMap(b => b.mengen.map(x => x.name)))];
      const kopf = `<tr><th>Zeitraum</th><th>Phase</th>${produkte.map(n => `<th>${sicher(n)}</th>`).join("")}</tr>`;
      const zeilen = p.map(b => `<tr><td>${VEREIN.kurzDatum(b.von)}–${VEREIN.kurzDatum(b.bis)}</td><td>${sicher(b.titel)}</td>${produkte.map(n => {
        const x = b.mengen.find(m => m.name === n); return `<td>${x ? `${x.menge} ${sicher(x.einheit)}` : "–"}</td>`;
      }).join("")}</tr>`).join("");
      return `<div class="druck-seite"><h1>${titel}</h1><h2>${sicher(z.name)}</h2>
        <p>${sicher(v.titel.de)} · ${VEREIN.BEWAESSERUNG[z.bewaesserung].name} · Mengen <b>${VEREIN.BEWAESSERUNG[z.bewaesserung].menge} (${z.liter.toLocaleString("de-DE")} Liter)</b> · Start ${VEREIN.datum(z.start).toLocaleDateString("de-DE")}</p>
        <p class="druck-fuss" style="margin-top:.3em">${VEREIN.BEWAESSERUNG[z.bewaesserung].tipp}</p>
        <table>${kopf}${zeilen}</table>
        <p class="druck-fuss">Jeden Dünger einzeln einrühren, pH zum Schluss einstellen. Werte laut Hersteller, ohne Gewähr. Erstellt mit grow-rechner.com/verein.html</p></div>`;
    }).join("");
  }
  $("drucken").addEventListener("click", () => { $("druckbereich").innerHTML = druckHtml(); window.print(); });

  anzeigen();
})();
