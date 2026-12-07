// ============================================================
// GROW-RECHNER – Passende Hilfsmittel zu Mängeln und Problemen (nur deutsche Seite)
// ============================================================
// Füllt Kästen mit konkreten Produkten und aktuellem Preis aus produkte-shop.json
// (täglich aus dem grow-shop24-Feed, werkzeuge/preise_feed.py).
//   <section data-hilfsmittel-thema="magnesium" hidden></section>  oder  data-hilfsmittel="calmag,ph"  → Mangel-Seiten
//   <div data-hilfsmittel-ursache="Magnesiummangel"></div>               → Ergebnisse der Mangel-Diagnose
// ============================================================
(function () {
  "use strict";
  if (document.documentElement.lang === "en") return;
  const TEXT = {
    ph: "pH-Wert messen", ec: "EC-Wert messen", calmag: "Calcium und Magnesium fürs Gießwasser", bittersalz: "Magnesium als Blattspray",
    phminus: "pH-Wert senken", kalibrier_ph: "pH-Messgerät kalibrieren", kalibrier_ec: "EC-Messgerät kalibrieren", gelbtafel: "fängt die erwachsenen Mücken",
    lupe: "Schädlinge und Trichome erkennen", entfeuchter: "Luftfeuchte senken", perlite: "lockert die Erde, Wurzeln bekommen Luft",
    leafcoat: "vorbeugendes Blattspray, nur im Wachstum", umluft: "Luftbewegung zwischen den Pflanzen", hygro: "Temperatur und Luftfeuchte im Blick", topf: "Stofftopf, überschüssiges Wasser verdunstet"
  };
  const THEMA = {
    stickstoff: ["ph", "kalibrier_ph"], stickstoff_zuviel: ["ec", "kalibrier_ec"], ueberduengung: ["ec", "kalibrier_ec"],
    magnesium: ["calmag", "bittersalz", "ph"], calcium: ["calmag", "ph"], kalium: ["ph", "ec"], eisen: ["phminus", "ph", "kalibrier_ph"],
    phosphor: ["hygro", "ph"], ph: ["ph", "phminus", "kalibrier_ph"], staunaesse: ["topf", "perlite"], hitze: ["umluft", "hygro"],
    spinnmilben: ["lupe", "hygro"], trauermuecken: ["gelbtafel", "perlite"], mehltau: ["umluft", "hygro", "leafcoat"], grauschimmel: ["entfeuchter", "hygro", "umluft"]
  };
  // Ursachen der Mangel-Diagnose → Thema (und Detailseite)
  const URSACHE = [
    [/^pH-Wert falsch/, "ph", "ph-wert-falsch"], [/^Stickstoffmangel|Vergilben in der späten Blüte/, "stickstoff", "stickstoffmangel"], [/^Zu viel Stickstoff/, "stickstoff_zuviel", "stickstoff-ueberschuss"],
    [/^Überdüngung/, "ueberduengung", "ueberduengung"], [/^Magnesiummangel/, "magnesium", "magnesiummangel"], [/^Calciummangel/, "calcium", "calciummangel"],
    [/^Eisenmangel/, "eisen", "eisenmangel"], [/^Kaliummangel/, "kalium", "kaliummangel"], [/^Zu viel gegossen/, "staunaesse", "staunaesse"],
    [/^Zu viel Licht/, null, "lichtstress"], [/^Hitzestress/, "hitze", "hitzestress"], [/^Spinnmilben/, "spinnmilben", "spinnmilben"],
    [/^Trauermücken/, "trauermuecken", "trauermuecken"], [/^Echter Mehltau/, "mehltau", "echter-mehltau"], [/^Grauschimmel/, "grauschimmel", "grauschimmel"],
    [/^Lila Stängel/, null, "phosphormangel"]
  ];
  const euro = n => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  const sicher = s => String(s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  let daten = null, laden = null;
  const holen = () => laden || (laden = fetch("produkte-shop.json?t=" + new Date().toISOString().slice(0, 10)).then(r => r.ok ? r.json() : null).then(d => (daten = d)).catch(() => null));

  function produkt(typ) {
    const L = ((daten && daten.typen[typ]) || []).filter(x => x.v);
    if (typ === "topf") return L.find(x => x.liter >= 11) || L[0];
    return L[0];
  }
  function liste(typen) {
    const p = typen.map(t => [t, produkt(t)]).filter(([, x]) => x);
    if (!p.length) return "";
    return `<ul class="hm-liste">${p.map(([t, x]) => `<li><span><b>${sicher(x.n)}</b><small>${TEXT[t] || ""}</small></span>
      <span class="hm-preis">${euro(x.p)} <a href="${sicher(x.l)}" target="_blank" rel="sponsored nofollow noopener">kaufen*</a></span></li>`).join("")}</ul>`;
  }
  const HINWEIS = `<p class="werbehinweis" style="margin:.6rem 0 0">* Anzeige: Partnerlink zu grow-shop24, aktueller Preis (täglich aktualisiert, ohne Gewähr). Wenn du darüber kaufst, erhalten wir eine kleine Provision, für dich ändert sich am Preis nichts.</p>`;

  async function fuellen(wurzel) {
    const root = wurzel || document;
    const kaesten = root.querySelectorAll("[data-hilfsmittel], [data-hilfsmittel-thema]"), ursachen = root.querySelectorAll("[data-hilfsmittel-ursache]");
    if (!kaesten.length && !ursachen.length) return;
    await holen();
    kaesten.forEach(el => {
      const typen = el.dataset.hilfsmittel ? el.dataset.hilfsmittel.split(",") : THEMA[el.dataset.hilfsmittelThema] || [];
      const html = liste(typen);
      if (!html) return;
      el.innerHTML = `<div class="anzeige-kopf"><h2>Passende Hilfsmittel</h2><span class="anzeige-label">Anzeige</span></div>${html}${HINWEIS}`;
      el.hidden = false;
    });
    let mitProdukten = false;
    ursachen.forEach(el => {
      const name = el.dataset.hilfsmittelUrsache;
      const u = URSACHE.find(([re]) => re.test(name));
      if (!u) return;
      const html = u[1] ? liste(THEMA[u[1]]) : "";
      if (html) mitProdukten = true;
      el.innerHTML = `<p style="margin:.3rem 0"><a href="diagnose-${u[2]}.html">Ausführlich: erkennen, Ursachen, Lösung →</a></p>` + (html ? `<details class="hm-details"><summary>Passende Hilfsmittel <span class="anzeige-label">Anzeige</span></summary>${html}</details>` : "");
    });
    const ergebnis = root.querySelector ? root : document;
    const alt = ergebnis.querySelector(".hm-hinweis"); if (alt) alt.remove();
    if (mitProdukten && ursachen.length) ursachen[ursachen.length - 1].insertAdjacentHTML("afterend", `<div class="hm-hinweis">${HINWEIS}</div>`);
  }
  window.Hilfsmittel = { fuellen };
  fuellen();
})();
