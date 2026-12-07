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
  if (!daten || !daten.zelte.length) daten = { name: daten ? daten.name : "", zelte: [VEREIN.neuesZelt(1)], preise: daten ? daten.preise : {} };
  if (ausLink) $("linkHinweis").hidden = false;

  function speichern() {
    try { localStorage.setItem(SPEICHER, JSON.stringify(daten)); } catch (e) {}
    const code = VEREIN.kodieren(daten);
    const basis = location.origin + location.pathname.replace(/[^/]*$/, "");
    const link = `${basis}verein.html#v=${code}`;
    $("mitgliederLink").value = link;
    $("widgetCode").textContent = `<iframe src="https://grow-rechner.com/widget/vereinsplan.html#v=${code}" title="Düngeplan ${daten.name || "Verein"}" width="100%" height="${Math.min(1400, 190 + daten.zelte.length * 230)}" style="border:0;max-width:640px" loading="lazy"></iframe>`;
    if (ausLink) history.replaceState(null, "", "#v=" + code);
    zeitstrahl();
    einkauf();
  }

  // ---------- Zeitstrahl ----------
  const tagMs = 86400000;
  function zeitstrahl() {
    const heute = new Date(); heute.setHours(0, 0, 0, 0);
    const zeilen = daten.zelte.map(z => {
      const { veg, ernte } = VEREIN.eckdaten(z), start = VEREIN.datum(z.start);
      return { z, start, bluete: VEREIN.plusTage(start, veg), ende: VEREIN.plusTage(start, ernte) };
    });
    const von = new Date(Math.min(heute - 14 * tagMs, ...zeilen.map(r => +r.start)));
    const bis = new Date(Math.max(+heute + 60 * tagMs, ...zeilen.map(r => +r.ende)) + 7 * tagMs);
    const spanne = bis - von, pos = d => ((d - von) / spanne * 100).toFixed(2) + "%";
    const breite = (a, b) => (Math.max(0, b - a) / spanne * 100).toFixed(2) + "%";
    // Monatsmarken
    const monate = [];
    for (let d = new Date(von.getFullYear(), von.getMonth() + 1, 1); d < bis; d = new Date(d.getFullYear(), d.getMonth() + 1, 1))
      monate.push(`<span class="zs-monat" style="left:${pos(d)}">${d.toLocaleDateString("de-DE", { month: "short" })}</span>`);
    const balken = zeilen.map(r => `
      <div class="zs-zeile"><div class="zs-name">${sicher(r.z.name)}</div>
        <div class="zs-bahn">
          <span class="zs-veg" style="left:${pos(r.start)};width:${breite(r.start, r.z.typ === "auto" ? r.ende : r.bluete)}"></span>
          ${r.z.typ === "photo" ? `<span class="zs-bluete" style="left:${pos(r.bluete)};width:${breite(r.bluete, r.ende)}"></span>` : ""}
          <span class="zs-ernte" style="left:${pos(r.ende)}" title="Ernte ${r.ende.toLocaleDateString("de-DE")}">✂</span>
        </div></div>`).join("");
    // Ernten und größte Lücke → Vorschlag für den nächsten Start
    const ernten = zeilen.map(r => r.ende).filter(d => d >= heute).sort((a, b) => a - b);
    let vorschlag = "";
    const vorlage = daten.zelte[daten.zelte.length - 1], dauer = VEREIN.eckdaten(vorlage).ernte;
    const fruehesteErnte = VEREIN.plusTage(heute, dauer);
    if (ernten.length) {
      const punkte = [...ernten.filter(d => d > heute)];
      let ziel = null, luecke = 0;
      for (let i = 0; i < punkte.length - 1; i++) {
        const g = punkte[i + 1] - punkte[i];
        const mitte = new Date(+punkte[i] + g / 2);
        if (g > luecke && mitte >= fruehesteErnte) { luecke = g; ziel = mitte; }
      }
      const letzte = punkte[punkte.length - 1];
      const abstand = punkte.length > 1 ? (letzte - punkte[0]) / (punkte.length - 1) : 28 * tagMs;
      if (!ziel) ziel = new Date(Math.max(+fruehesteErnte, +letzte + Math.max(14 * tagMs, abstand)));
      const start = VEREIN.plusTage(ziel, -dauer);
      vorschlag = `<p class="ideal"><strong>Vorschlag für den nächsten Start:</strong> ${start.toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "long" })}. Dann wird um den ${ziel.toLocaleDateString("de-DE", { day: "numeric", month: "long" })} geerntet und die Ernten verteilen sich gleichmäßiger (gerechnet mit der Dauer von „${sicher(vorlage.name)}“).</p>`;
    }
    const liste = ernten.length ? `<p class="ideal" style="margin-bottom:0">Nächste Ernten: ${zeilen.filter(r => r.ende >= heute).sort((a, b) => a.ende - b.ende).map(r => `${sicher(r.z.name)} ${r.ende.toLocaleDateString("de-DE", { day: "numeric", month: "short" })}`).join(" · ")}</p>` : "";
    $("zeitstrahl").innerHTML = `<div class="zs"><div class="zs-skala">${monate.join("")}<span class="zs-heute" style="left:${pos(heute)}"><b>heute</b></span></div>${balken}</div>
      <p class="zs-legende"><span class="zs-veg"></span> Wachstum <span class="zs-bluete"></span> Blüte ✂ Ernte</p>${liste}${vorschlag}`;
  }

  // ---------- Einkaufsliste & Kosten ----------
  // Richtpreise in € pro Liter (bzw. pro kg bei Pulver), gemittelt aus Online-Angeboten deutscher und
  // europäischer Shops, Stand Dezember 2026, meist 5-Liter-Gebinde. Nur grobe Orientierung, ohne Gewähr.
  // Athena Pro als Konzentrat: 226 g Pulver pro Liter, daher €/kg × 0,226.
  const RICHTPREIS_STAND = "Dezember 2026";
  const RICHTPREISE = {
    "CANNA Coco A|ml": 4, "CANNA Coco B|ml": 4,
    "CANNA Terra Vega|ml": 9, "CANNA Terra Flores|ml": 9,
    "CANNA Aqua Vega A|ml": 5.5, "CANNA Aqua Vega B|ml": 5.5, "CANNA Aqua Flores A|ml": 5.2, "CANNA Aqua Flores B|ml": 5.2,
    "CANNA Hydro Vega A|ml": 5.5, "CANNA Hydro Vega B|ml": 5.5, "CANNA Hydro Flores A|ml": 5.2, "CANNA Hydro Flores B|ml": 5.2,
    "CANNA Rhizotonic|ml": 31, "CANNA Cannazym|ml": 8.5, "CANNA PK 13/14|ml": 19,
    "BioBizz Bio-Grow|ml": 7.5, "BioBizz Bio-Bloom|ml": 8, "BioBizz Top-Max|ml": 19, "BioBizz Root-Juice|ml": 35,
    "Athena Pro Grow|g": 17.8, "Athena Pro Bloom|g": 17.8, "Athena Pro Core|g": 21.9,
    "Athena Pro Grow|ml": 4, "Athena Pro Bloom|ml": 4, "Athena Pro Core|ml": 4.95, "Athena Fade|ml": 10.5,
    "Terra Aquatica TriPart Grow|ml": 8, "Terra Aquatica TriPart Micro|ml": 8.2, "Terra Aquatica TriPart Bloom|ml": 6,
    "Hesi Blüh Complex|ml": 6.4, "Hesi TNT Complex|ml": 7,
    "Advanced Nutrients pH Perfect Grow|ml": 10, "Advanced Nutrients pH Perfect Micro|ml": 10, "Advanced Nutrients pH Perfect Bloom|ml": 10,
    "Plagron Terra Grow|ml": 6, "Plagron Terra Bloom|ml": 8, "Plagron Cocos A|ml": 4.5, "Plagron Cocos B|ml": 4.5, "Plagron Alga Bloom|ml": 12
  };
  // Aktuelle Shop-Preise (täglich aus dem grow-shop24-Feed, werkzeuge/preise_feed.py) haben Vorrang vor den Richtpreisen
  let SHOP = null;
  fetch("preise-shop.json?t=" + new Date().toISOString().slice(0, 10)).then(r => r.ok ? r.json() : null)
    .then(d => { if (d && d.preise) { SHOP = d; einkauf(); } }).catch(() => {});
  const zahlDe = (n, s = 0) => n.toLocaleString("de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });
  function einkauf() {
    const liste = VEREIN.bedarf(daten);
    if (!liste.length) { $("einkauf").innerHTML = `<p class="ideal">Kein Dünger nötig.</p>`; return; }
    let summe = 0, alleMitPreis = true, mitRichtpreis = false, mitShop = false;
    const zeilen = liste.map(p => {
      const gross = p.einheit === "g" ? "kg" : "l", basis = p.menge / 1000;
      const key = `${p.marke} ${p.name}`, eigen = daten.preise[key], sp = SHOP && SHOP.preise[`${key}|${p.einheit}`];
      const richt = sp ? sp.pro : RICHTPREISE[`${key}|${p.einheit}`];
      if (sp && !eigen) mitShop = true;
      const preis = eigen || richt, geschaetzt = !eigen && !!richt;
      const kosten = preis ? basis * preis : null;
      if (kosten) { summe += kosten; if (geschaetzt) mitRichtpreis = true; } else alleMitPreis = false;
      const ziel = sp ? sp.link : typeof shop === "function" ? shop(p.marke + " " + p.name) : null;
      const link = ziel ? ` <a class="ek-shop" href="${sicher(ziel)}" target="_blank" rel="sponsored nofollow noopener">${sp ? "kaufen" : "Shop"}*</a>` : "";
      return `<tr><td>${sicher(p.marke)} <b>${sicher(p.name)}</b>${link}</td><td>${zahlDe(Math.ceil(basis * 10) / 10, 1)} ${gross}</td>
        <td><input type="number" class="ek-preis" data-key="${sicher(key)}" value="${eigen ?? ""}" min="0" step="0.5" placeholder="${richt ? "ca. " + zahlDe(richt, richt % 1 ? 2 : 0) : "€"}" aria-label="Preis pro ${gross} für ${sicher(key)}"></td>
        <td>${kosten ? (geschaetzt ? "ca. " : "") + zahlDe(kosten, 2) + " €" : "–"}</td></tr>`;
    }).join("");
    const offen = document.activeElement && document.activeElement.classList.contains("ek-preis") ? document.activeElement.dataset.key : null;
    $("einkauf").innerHTML = `<div class="tabelle-wrapper"><table class="info-tabelle ek">
      <tr><th>Dünger</th><th>Bedarf bis Ernte</th><th>Preis pro l/kg</th><th>Kosten</th></tr>${zeilen}
      <tr><td colspan="3"><b>Summe${alleMitPreis ? "" : " (nur Posten mit Preis)"}</b></td><td><b>${mitRichtpreis ? "ca. " : ""}${zahlDe(summe, 2)} €</b></td></tr></table></div>
      ${mitRichtpreis ? `<p class="ideal" style="font-size:.85rem">„ca.“ = ${mitShop ? `aktueller Preis bei grow-shop24 (Stand ${new Date(SHOP.stand).toLocaleDateString("de-DE")}), umgerechnet vom 5-Liter-Gebinde auf 1 Liter` : `Richtpreis: Durchschnitt aus Online-Angeboten (${RICHTPREIS_STAND}, meist 5-Liter-Flaschen)`}, ohne Gewähr. Tragt eure echten Einkaufspreise ein, dann rechnet der Planer genau.</p>` : ""}
      <p class="werbehinweis">* Anzeige: Partnerlink zu grow-shop24. Wenn du darüber kaufst, erhalten wir eine kleine Provision, für dich ändert sich am Preis nichts.</p>`;
    if (offen) { const el = $("einkauf").querySelector(`.ek-preis[data-key="${CSS.escape(offen)}"]`); if (el) { el.focus(); el.setSelectionRange && el.type === "text" && el.setSelectionRange(99, 99); } }
  }
  document.addEventListener("change", e => {
    if (!e.target.classList || !e.target.classList.contains("ek-preis")) return;
    const n = parseFloat(String(e.target.value).replace(",", "."));
    if (n > 0) daten.preise[e.target.dataset.key] = n; else delete daten.preise[e.target.dataset.key];
    daten = { ...daten, ...VEREIN.pruefen(daten) };
    speichern();
  });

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
        <div><label>Verbrauch pro Woche <small>(Liter, optional)</small></label><input type="number" data-feld="verbrauch" class="vz-verbrauch" value="${z.verbrauch ?? ""}" min="0" max="100000" step="1"></div>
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
    karte.querySelector(".vz-verbrauch").placeholder = `ca. ${Math.round(VEREIN.wochenLiter({ ...z, verbrauch: null }))} (geschätzt)`;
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

  // ---------- QR-Aufkleber ----------
  function qrSvg(text) {
    const q = qrcode(0, "L"); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  }
  function aufkleberHtml() {
    return `<div class="druck-aufkleber">${daten.zelte.map(z => {
      const code = VEREIN.kodieren({ name: daten.name, zelte: [z] });
      const url = `https://grow-rechner.com/widget/vereinsplan.html#v=${code}`;
      return `<div class="aufkleber">${qrSvg(url)}<div class="ak-text">${daten.name ? `<small>${sicher(daten.name)}</small>` : ""}<b>${sicher(z.name)}</b>
        <span>Scannen: Was kommt heute in ${z.bewaesserung === "kanne" ? "die Kanne" : "den Tank"}?</span><em>grow-rechner.com</em></div></div>`;
    }).join("")}</div>`;
  }
  $("aufkleber").addEventListener("click", () => { $("druckbereich").innerHTML = aufkleberHtml(); window.print(); });

  // ---------- Kalender ----------
  $("kalender").addEventListener("click", () => {
    const blob = new Blob([VEREIN.ics(daten)], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (daten.name ? "Duengeplan-" + daten.name.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue").replace(/ß/g, "ss").replace(/[^A-Za-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") : "Duengeplan") + ".ics";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    $("kalenderInfo").textContent = `✓ ${VEREIN.termine(daten).length} Termine heruntergeladen`;
  });

  anzeigen();
})();
