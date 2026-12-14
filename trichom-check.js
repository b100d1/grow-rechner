// ============================================================
// GROW-RECHNER – Trichom-Check per Foto (DE + EN)
// ============================================================
// Foto durch Lupe oder Clip-Makro: wird im Browser verkleinert (ohne GPS-Daten),
// nach Zustimmung an den Worker geschickt (/trichome). Zurück kommen die
// geschätzten Anteile klar / milchig / bernstein und die Tage bis zur Ernte.
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("trichomCheck");
  if (!box) return;
  const URL_KI = "https://grow-rechner-ki.grow-rechner-ki.workers.dev/trichome";
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const sicher = s => String(s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const FEHLER = {
    limit: t("Du hast deine 3 Trichom-Checks für heute genutzt. Morgen geht es weiter.", "You've used your 3 trichome checks for today. Try again tomorrow."),
    gesamtlimit: t("Der Trichom-Check ist heute ausgelastet. Bitte versuch es morgen wieder.", "The trichome check is busy today. Please try again tomorrow."),
    bild: t("Das Foto konnte nicht gelesen werden. Bitte versuch ein anderes.", "The photo couldn't be read. Please try another one."),
    abgelehnt: t("Die KI konnte dieses Foto nicht bewerten.", "The AI couldn't assess this photo."),
    sonst: t("Der Check hat gerade nicht geklappt. Bitte später noch einmal versuchen.", "The check didn't work right now. Please try again later.")
  };

  const ok = $("tcOk"), knopf = $("tcKnopf"), datei = $("tcDatei"), status = $("tcStatus"), erg = $("tcErgebnis");
  ok.addEventListener("change", () => { knopf.disabled = !ok.checked; });
  knopf.addEventListener("click", () => { if (ok.checked) datei.click(); });

  // Bildmitte bevorzugen: Makrofotos sind meist nur in der Mitte scharf → auf 1400 px, mittig leicht beschneiden
  async function verkleinern(file) {
    const bmp = await createImageBitmap(file);
    const rand = 0.08;
    const sx = bmp.width * rand, sy = bmp.height * rand, sw = bmp.width * (1 - 2 * rand), sh = bmp.height * (1 - 2 * rand);
    const f = Math.min(1, 1400 / Math.max(sw, sh));
    const c = document.createElement("canvas");
    c.width = Math.round(sw * f); c.height = Math.round(sh * f);
    c.getContext("2d").drawImage(bmp, sx, sy, sw, sh, 0, 0, c.width, c.height);
    $("tcVorschau").src = c.toDataURL("image/jpeg", 0.6); $("tcVorschau").hidden = false;
    return c.toDataURL("image/jpeg", 0.88).split(",")[1];
  }

  function balken(name, wert, farbe) {
    return `<div style="margin:.5rem 0"><div class="balken-kopf"><span>${name}</span><span><b>${wert} %</b></span></div>
      <div class="balken" style="height:12px"><div style="width:${Math.max(0, Math.min(100, wert))}%;background:${farbe}"></div></div></div>`;
  }

  function anzeigen(e, uebrig) {
    erg.hidden = false;
    if (!e.trichome_erkannt) {
      erg.innerHTML = `<p style="margin:0"><b>${t("Die Trichome sind auf dem Foto nicht gut zu erkennen.", "The trichomes aren't clearly visible in this photo.")}</b></p>` +
        (e.foto_tipp ? `<p>${sicher(e.foto_tipp)}</p>` : "") + `<p class="ideal" style="text-align:left">${t("Tipp: Clip-Lupe mit 30- bis 60-facher Vergrößerung, gutes Licht, ruhige Hand oder Serienbild.", "Tip: clip-on loupe with 30x to 60x magnification, good light, steady hand or burst mode.")}</p>`;
      return;
    }
    const tage = e.tage_max <= 0 ? t("Erntefenster erreicht", "Harvest window reached")
      : e.tage_min <= 0 ? t(`jetzt bis in ${e.tage_max} Tagen`, `now to ${e.tage_max} days`)
      : t(`noch etwa ${e.tage_min} bis ${e.tage_max} Tage`, `about ${e.tage_min} to ${e.tage_max} more days`);
    erg.innerHTML =
      `<p style="margin:0;color:var(--muted)">${t("Bis zum Erntefenster", "Until the harvest window")}</p>
       <p style="margin:.1rem 0 .6rem;font-size:2rem;font-weight:700;line-height:1.15">${tage}</p>` +
      balken(t("Klar", "Clear"), e.klar, "#9fc7d8") + balken(t("Milchig", "Milky"), e.milchig, "#e9e4d8") + balken(t("Bernstein", "Amber"), e.bernstein, "#c98b2b") +
      (e.beschreibung ? `<p style="margin:.8rem 0 .3rem">${sicher(e.beschreibung)}</p>` : "") +
      (e.foto_tipp ? `<p class="ideal" style="text-align:left;margin:.3rem 0">${sicher(e.foto_tipp)}</p>` : "") +
      `<p style="margin:.8rem 0 0"><button type="button" class="zuruecksetzen" id="tcTagebuch">📒 ${t("Ins Grow-Tagebuch", "Save to grow diary")}</button> <span class="teilen-info" id="tcTbInfo"></span></p>` +
      `<p class="ideal" style="text-align:left;font-size:.85rem;margin:.6rem 0 0">${t("Eine Schätzung der KI, kein Messwert. Prüf mehrere Blüten an verschiedenen Stellen, oben reifen sie oft früher.", "An AI estimate, not a measurement. Check several buds in different spots, top buds often ripen earlier.")}${typeof uebrig === "number" ? " " + t(`Heute noch ${Math.max(0, uebrig)} Checks möglich.`, `${Math.max(0, uebrig)} checks left today.`) : ""}</p>`;
  }
  window.TRICHOM_TEST = { anzeigen };

  // Ergebnis als Notiz beim aktiven Grow speichern, so sieht man den Reifeverlauf
  let letztes = null;
  erg.addEventListener("click", e => {
    if (!e.target.closest("#tcTagebuch") || !letztes) return;
    let D = null, aktiv = null;
    try { D = JSON.parse(localStorage.getItem("grow-rechner:tagebuch2")); aktiv = localStorage.getItem("grow-rechner:tagebuch2-aktiv"); } catch (x) {}
    const g = D && Array.isArray(D.grows) ? (D.grows.find(x => x.id === aktiv) || D.grows[D.grows.length - 1]) : null;
    if (!g) { $("tcTbInfo").innerHTML = t('Erst einen Grow im <a href="tagebuch.html">Tagebuch</a> anlegen.', 'Create a grow in the <a href="diary.html">diary</a> first.'); return; }
    const d = new Date(), heute = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const e2 = letztes;
    D.eintraege.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), grow: g.id, datum: heute, temp: null, rf: null, vpd: null, ec: null, ph: null, ppfd: null, wasser: null,
      notiz: t(`🔬 Trichom-Check: ${e2.klar} % klar, ${e2.milchig} % milchig, ${e2.bernstein} % bernstein, noch ${e2.tage_min} bis ${e2.tage_max} Tage`, `🔬 Trichome check: ${e2.klar} % clear, ${e2.milchig} % milky, ${e2.bernstein} % amber, ${e2.tage_min} to ${e2.tage_max} days left`) });
    try { localStorage.setItem("grow-rechner:tagebuch2", JSON.stringify(D)); $("tcTbInfo").textContent = t("✅ Gespeichert", "✅ Saved"); } catch (x) { $("tcTbInfo").textContent = t("Speichern nicht möglich.", "Could not save."); }
  });

  datei.addEventListener("change", async () => {
    const file = datei.files[0]; datei.value = "";
    if (!file) return;
    knopf.disabled = true; erg.hidden = true;
    status.textContent = t("Wird ausgewertet … das kann bis zu einer Minute dauern.", "Analysing … this can take up to a minute.");
    try {
      const bild = await verkleinern(file);
      const r = await fetch(URL_KI, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ bild, ziel: $("tcZiel").value, sprache: EN ? "en" : "de" }) });
      const d = await r.json().catch(() => ({}));
      status.textContent = "";
      if (d.fehler) { status.textContent = FEHLER[d.fehler] || FEHLER.sonst; return; }
      letztes = d.ergebnis || {};
      anzeigen(letztes, d.uebrig);
      erg.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      status.textContent = FEHLER.sonst;
    } finally {
      knopf.disabled = !ok.checked;
    }
  });
})();
