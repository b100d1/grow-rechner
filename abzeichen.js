// ============================================================
// GROW-RECHNER – Grow-Abzeichen im Tagebuch (DE + EN)
// ============================================================
// Wertet die Tagebuch-Daten aus (window.TAGEBUCH aus tagebuch.js) und vergibt
// Abzeichen für gute Gewohnheiten. Jedes erreichte Abzeichen wird auf Tipp zum
// Story-Bild (1080 × 1920) zum Teilen. Alles passiert im Browser.
// ============================================================
(function () {
  "use strict";
  const karte = document.getElementById("abzeichenKarte");
  if (!karte) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const GESEHEN = "grow-rechner:abzeichen-gesehen";

  // ---------- Hilfen ----------
  const tagNr = iso => Math.round(Date.parse(iso + "T12:00:00Z") / 864e5);
  function laengsteSerie(tage) {                       // längste Folge aufeinanderfolgender Tage
    const s = [...new Set(tage.map(tagNr))].sort((a, b) => a - b);
    let best = 0, lauf = 0;
    s.forEach((d, i) => { lauf = i && d === s[i - 1] + 1 ? lauf + 1 : 1; best = Math.max(best, lauf); });
    return best;
  }
  function inFolge(werte, ok) {                         // längste Folge von Werten, die ok() erfüllen
    let best = 0, lauf = 0;
    for (const v of werte) { lauf = ok(v) ? lauf + 1 : 0; best = Math.max(best, lauf); }
    return best;
  }

  // ---------- Abzeichen ----------
  // jedes: id, symbol, name, wie (wie man es bekommt), pruefen(D) → { ok, stand (0..1) }
  const ABZEICHEN = [
    { id: "start", s: "🌱", n: t("Erster Eintrag", "First entry"), w: t("Mach deinen ersten Tagebuch-Eintrag.", "Make your first diary entry."),
      p: D => ({ ok: D.eintraege.length >= 1, stand: Math.min(1, D.eintraege.length) }) },
    { id: "serie7", s: "🔥", n: t("7 Tage am Stück", "7-day streak"), w: t("Trag an 7 Tagen hintereinander etwas ein.", "Log something 7 days in a row."),
      p: D => { const n = laengsteSerie(D.eintraege.map(e => e.datum)); return { ok: n >= 7, stand: n / 7 }; } },
    { id: "serie30", s: "🏃", n: t("30 Tage am Stück", "30-day streak"), w: t("Trag an 30 Tagen hintereinander etwas ein.", "Log something 30 days in a row."),
      p: D => { const n = laengsteSerie(D.eintraege.map(e => e.datum)); return { ok: n >= 30, stand: n / 30 }; } },
    { id: "foto10", s: "📸", n: t("Fotograf", "Photographer"), w: t("Speichere 10 Fotos im Tagebuch.", "Save 10 photos in the diary."),
      p: D => { const n = D.eintraege.filter(e => e.foto).length; return { ok: n >= 10, stand: n / 10 }; } },
    { id: "vpd7", s: "🎯", n: t("VPD-Profi", "VPD pro"), w: t("7 Klima-Messungen hintereinander im grünen Bereich (0,8 bis 1,6 kPa).", "7 climate readings in a row in the green zone (0.8 to 1.6 kPa)."),
      p: D => { const n = inFolge(sortiert(D).map(e => e.vpd).filter(v => v != null), v => v >= 0.8 && v <= 1.6); return { ok: n >= 7, stand: n / 7 }; } },
    { id: "ph5", s: "🧪", n: t("pH im Griff", "pH on point"), w: t("5 pH-Messungen hintereinander zwischen 5,8 und 6,8.", "5 pH readings in a row between 5.8 and 6.8."),
      p: D => { const n = inFolge(sortiert(D).map(e => e.ph).filter(v => v != null), v => v >= 5.8 && v <= 6.8); return { ok: n >= 5, stand: n / 5 }; } },
    { id: "bluete", s: "🌸", n: t("Ab in die Blüte", "Into flower"), w: t("Trag bei einem Grow den Blütestart ein und erreiche ihn.", "Set the flower start for a grow and reach it."),
      p: D => ({ ok: D.grows.some(g => g.bluete != null && Date.now() / 864e5 - tagNr(g.start) >= g.bluete), stand: D.grows.some(g => g.bluete != null) ? 0.5 : 0 }) },
    { id: "tag100", s: "💯", n: t("100 Tage Grow", "100-day grow"), w: t("Begleite einen Grow 100 Tage lang mit Einträgen.", "Follow one grow for 100 days with entries."),
      p: D => { const n = Math.max(0, ...D.grows.map(g => { const e = D.eintraege.filter(x => x.grow === g.id).map(x => tagNr(x.datum)); return e.length ? Math.max(...e) - tagNr(g.start) + 1 : 0; })); return { ok: n >= 100, stand: n / 100 }; } },
    { id: "zwei", s: "🔁", n: t("Wiederholungstäter", "Back for more"), w: t("Starte deinen zweiten Grow.", "Start your second grow."),
      p: D => ({ ok: D.grows.length >= 2, stand: D.grows.length / 2 }) },
    { id: "steckling", s: "✂️", n: t("Steckling geschnitten", "First clone"), w: t("Trag bei einer Mutterpflanze einen Steckling ein.", "Log a clone from a mother plant."),
      p: D => { const n = (D.genetiken || []).reduce((s, x) => s + (x.stecklinge || []).length, 0); return { ok: n >= 1, stand: Math.min(1, n) }; } },
    { id: "kreuzung", s: "🧬", n: t("Züchter", "Breeder"), w: t("Leg eine eigene Kreuzung im Stammbaum an.", "Add your own cross to the family tree."),
      p: D => { const ok = (D.genetiken || []).some(x => x.art === "kreuzung"); return { ok, stand: ok ? 1 : 0 }; } },
    { id: "daten", s: "📈", n: t("Daten-Nerd", "Data nerd"), w: t("Importiere Messwerte von deinem Controller (CSV).", "Import readings from your controller (CSV)."),
      p: D => { const ok = D.eintraege.some(e => e.quelle === "controller"); return { ok, stand: ok ? 1 : 0 }; } },
    { id: "funk", s: "📡", n: t("Funk-Messung", "Wireless reading"), w: t("Übernimm Werte vom Bluetooth-Sensor (Live-Klima) ins Tagebuch.", "Save readings from a Bluetooth sensor (live climate) to the diary."),
      p: D => { const ok = D.eintraege.some(e => e.quelle === "bluetooth"); return { ok, stand: ok ? 1 : 0 }; } },
    { id: "reife", s: "🔬", n: t("Reife-Check", "Ripeness check"), w: t("Speichere 3 Trichom-Checks im Tagebuch.", "Save 3 trichome checks to the diary."),
      p: D => { const n = D.eintraege.filter(e => String(e.notiz || "").startsWith("🔬")).length; return { ok: n >= 3, stand: n / 3 }; } },
  ];
  function sortiert(D) { return D.eintraege.slice().sort((a, b) => a.datum.localeCompare(b.datum) || String(a.id).localeCompare(String(b.id))); }
  function auswerten(D) { return ABZEICHEN.map(a => { let r = { ok: false, stand: 0 }; try { r = a.p(D); } catch (e) {} return { ...a, ok: !!r.ok, stand: Math.max(0, Math.min(1, r.stand || 0)) }; }); }
  window.ABZEICHEN_TEST = { auswerten, laengsteSerie, inFolge };

  // ---------- Anzeige ----------
  function zeigen() {
    const tb = window.TAGEBUCH, D = tb && tb.daten();
    if (!D) return;
    const liste = auswerten(D), erreicht = liste.filter(a => a.ok).length;
    $("azZahl").textContent = `${erreicht} / ${liste.length}`;
    $("azListe").innerHTML = liste.map(a => `
      <button type="button" class="az-k${a.ok ? " az-ok" : ""}" data-az="${a.id}" ${a.ok ? "" : 'aria-disabled="true"'} title="${a.w}">
        <span class="az-s">${a.ok ? a.s : "🔒"}</span><b>${a.n}</b>
        <small>${a.ok ? t("Tippen zum Teilen", "Tap to share") : a.w}</small>
        ${a.ok ? "" : `<span class="az-b"><i style="width:${Math.round(a.stand * 100)}%"></i></span>`}
      </button>`).join("");
    // neue Abzeichen kurz feiern (beim allerersten Aufruf nur still merken)
    let roh = null;
    try { roh = localStorage.getItem(GESEHEN); } catch (e) {}
    const gesehen = roh ? JSON.parse(roh) : null;
    const jetztOk = liste.filter(a => a.ok).map(a => a.id);
    const neu = gesehen ? liste.filter(a => a.ok && !gesehen.includes(a.id)) : [];
    if (!gesehen || neu.length) try { localStorage.setItem(GESEHEN, JSON.stringify(jetztOk)); } catch (e) {}
    if (neu.length) {
      $("azNeu").innerHTML = `🎉 ${t("Neues Abzeichen", "New badge")}: <b>${neu.map(a => a.s + " " + a.n).join(", ")}</b>`;
      $("azNeu").hidden = false;
      setTimeout(() => { $("azNeu").hidden = true; }, 8000);
    }
  }

  // ---------- Story-Bild ----------
  const W = 1080, H = 1920;
  function bild(a) {
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    g.fillStyle = "#0b120d"; g.fillRect(0, 0, W, H);
    let r = g.createRadialGradient(W / 2, 760, 0, W / 2, 760, 760); r.addColorStop(0, "rgba(155,225,93,.35)"); r.addColorStop(1, "rgba(155,225,93,0)"); g.fillStyle = r; g.fillRect(0, 0, W, H);
    r = g.createRadialGradient(900, 1700, 0, 900, 1700, 800); r.addColorStop(0, "rgba(177,151,252,.25)"); r.addColorStop(1, "rgba(177,151,252,0)"); g.fillStyle = r; g.fillRect(0, 0, W, H);
    g.textAlign = "center";
    g.fillStyle = "#9be15d"; g.font = "700 46px 'Source Sans 3', system-ui, sans-serif";
    g.fillText(t("ABZEICHEN FREIGESCHALTET", "BADGE UNLOCKED"), W / 2, 330);
    // Medaille
    g.save(); g.shadowColor = "rgba(155,225,93,.7)"; g.shadowBlur = 80;
    g.beginPath(); g.arc(W / 2, 760, 270, 0, 7); g.fillStyle = "#16241a"; g.fill(); g.restore();
    g.lineWidth = 14; g.strokeStyle = "#9be15d"; g.beginPath(); g.arc(W / 2, 760, 270, 0, 7); g.stroke();
    g.lineWidth = 3; g.strokeStyle = "rgba(215,245,168,.5)"; g.beginPath(); g.arc(W / 2, 760, 238, 0, 7); g.stroke();
    g.font = "250px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; g.textBaseline = "middle"; g.fillText(a.s, W / 2, 775); g.textBaseline = "alphabetic";
    g.fillStyle = "#e9f2ea"; g.font = "700 96px Fraunces, Georgia, serif"; g.fillText(a.n, W / 2, 1190, W - 120);
    g.fillStyle = "#c9dccd"; g.font = "500 44px 'Source Sans 3', system-ui, sans-serif";
    umbruch(g, a.w, W / 2, 1290, W - 220, 58);
    const tb = window.TAGEBUCH, gr = tb && tb.grow();
    if (gr && gr.name) { g.fillStyle = "#9be15d"; g.font = "600 46px 'Source Sans 3', system-ui, sans-serif"; g.fillText("🌿 " + gr.name + (gr.genetik ? " · " + gr.genetik : ""), W / 2, 1500, W - 160); }
    g.fillStyle = "#c9dccd"; g.font = "600 40px 'Source Sans 3', system-ui, sans-serif"; g.fillText(t("mein Grow-Tagebuch auf", "my grow diary on"), W / 2, 1700);
    g.fillStyle = "#e9f2ea"; g.font = "700 68px Fraunces, Georgia, serif"; g.fillText("grow-rechner.com", W / 2, 1785);
    return c;
  }
  function umbruch(g, text, x, y, max, zeile) {
    const w = text.split(" "); let z = "";
    for (const wort of w) { const probe = z ? z + " " + wort : wort; if (g.measureText(probe).width > max && z) { g.fillText(z, x, y); y += zeile; z = wort; } else z = probe; }
    if (z) g.fillText(z, x, y);
  }
  async function teilen(a) {
    const c = bild(a);
    const blob = await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.92));
    const datei = new File([blob], `abzeichen-${a.id}.jpg`, { type: "image/jpeg" });
    if (navigator.canShare && navigator.canShare({ files: [datei] })) {
      try { await navigator.share({ files: [datei], text: t(`Neues Abzeichen im Grow-Tagebuch: ${a.n} ${a.s}`, `New badge in my grow diary: ${a.n} ${a.s}`) }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    const url = URL.createObjectURL(blob);
    $("azBild").src = url; $("azBildBox").hidden = false;
    $("azLaden").href = url; $("azLaden").download = datei.name;
    $("azBildBox").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  $("azListe").addEventListener("click", e => {
    const b = e.target.closest(".az-ok"); if (!b) return;
    const a = ABZEICHEN.find(x => x.id === b.dataset.az); if (a) teilen(a);
  });

  document.addEventListener("tagebuch:neu", zeigen);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", zeigen); else zeigen();
})();
