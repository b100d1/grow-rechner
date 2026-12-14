// ============================================================
// GROW-RECHNER – Ernte-Countdown (DE + EN)
// ============================================================
// Großer Countdown bis zur Ernte aus den Grow-Guide-Daten (grow-rechner:guide),
// oben auf Startseite und „Grow-Guide heute“. Mit Fortschrittsring und
// „Als Story teilen“ (1080 × 1920). Braucht grow-guide-kern.js (GROWGUIDE).
// ============================================================
(function () {
  "use strict";
  const platz = document.getElementById("ggPlatz");
  if (!platz || typeof GROWGUIDE === "undefined") return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const tageZwischen = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);

  function daten() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem("grow-rechner:guide") || "null"); } catch (e) {}
    if (!s || !s.start || s.an === false) return null;
    const heute = iso(new Date());
    const r = GROWGUIDE.tag({ tage: tageZwischen(s.start, heute), auto: s.auto, outdoor: !!s.outdoor, startDatum: s.start, bluete: s.bluete ? tageZwischen(s.start, s.bluete) : null, medium: s.medium, lang: EN ? "en" : "de" });
    const rest = Math.max(0, Math.round(r.ernte - r.tage));
    const datum = new Date(new Date(s.start + "T12:00:00").getTime() + r.ernte * 864e5);
    let sorte = "";
    try { const D = JSON.parse(localStorage.getItem("grow-rechner:tagebuch2") || "null"), a = localStorage.getItem("grow-rechner:tagebuch2-aktiv"); const g = D && D.grows && D.grows.find(x => x.id === a); sorte = g ? (g.genetik || g.name || "") : ""; } catch (e) {}
    return { rest, anteil: Math.max(0, Math.min(1, r.tage / Math.max(1, r.ernte))), datum, phase: r.phase && r.phase.name, geplant: !s.bluete && !s.auto && !s.outdoor, sorte, tagText: r.tagText };
  }
  window.ERNTE_COUNTDOWN = { daten };

  const box = document.createElement("section");
  box.className = "ec-box"; box.id = "countdown";
  platz.parentNode.insertBefore(box, platz);
  const st = document.createElement("style");
  st.textContent = `.ec-box{display:flex;align-items:center;gap:1.1rem;margin:0 0 1.2rem;padding:1rem 1.1rem;border-radius:20px;border:1px solid rgba(201,162,39,.45);background:linear-gradient(135deg,rgba(201,162,39,.16),rgba(155,225,93,.08)),var(--card)}
    .ec-box[hidden]{display:none}.ec-ring{flex:none;width:92px;height:92px;position:relative}.ec-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
    .ec-zahl{position:absolute;inset:0;display:grid;place-items:center;text-align:center;line-height:1}.ec-zahl b{font-family:Fraunces,Georgia,serif;font-size:2rem}.ec-zahl small{display:block;font-size:.68rem;color:var(--muted);margin-top:2px}
    .ec-text{flex:1;min-width:0}.ec-text b{display:block;font-size:1.05rem}.ec-text span{display:block;color:var(--muted);font-size:.86rem;margin-top:.15rem}
    .ec-teilen{margin-top:.5rem;background:none;border:1px solid rgba(201,162,39,.6);color:var(--text);border-radius:999px;padding:.3rem .8rem;font:inherit;font-size:.82rem;cursor:pointer}`;
  document.head.appendChild(st);

  function zeigen() {
    const d = daten();
    box.hidden = !d;
    if (!d) return;
    const U = 2 * Math.PI * 40;
    const datumText = d.datum.toLocaleDateString(EN ? "en-GB" : "de-DE", { weekday: "short", day: "numeric", month: "long" });
    box.innerHTML = `<div class="ec-ring"><svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="40" fill="none" stroke="rgba(201,162,39,.2)" stroke-width="8"/>
      <circle cx="46" cy="46" r="40" fill="none" stroke="#d9b440" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(U * d.anteil).toFixed(1)} ${U.toFixed(1)}"/></svg>
      <div class="ec-zahl"><div><b>${d.rest}</b><small>${d.rest === 1 ? t("Tag", "day") : t("Tage", "days")}</small></div></div></div>
      <div class="ec-text"><b>${d.rest ? t("🌾 bis zur Ernte", "🌾 until harvest") : t("🌾 Erntezeit!", "🌾 Harvest time!")}</b>
      <span>${d.rest ? t("ca. ", "approx. ") + datumText : t("Trichome prüfen und los.", "Check the trichomes and go.")}${d.geplant ? t(" · geplant, Blüte noch nicht eingetragen", " · planned, flower start not set") : ""}</span>
      <button type="button" class="ec-teilen">📤 ${t("Als Story teilen", "Share as story")}</button></div>`;
    box.querySelector(".ec-teilen").addEventListener("click", () => teilen(d));
  }

  // ---------- Story-Bild ----------
  function bild(d) {
    const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    g.fillStyle = "#0b120d"; g.fillRect(0, 0, W, H);
    let r = g.createRadialGradient(W / 2, 820, 0, W / 2, 820, 800); r.addColorStop(0, "rgba(217,180,64,.30)"); r.addColorStop(1, "rgba(217,180,64,0)"); g.fillStyle = r; g.fillRect(0, 0, W, H);
    r = g.createRadialGradient(950, 1750, 0, 950, 1750, 700); r.addColorStop(0, "rgba(155,225,93,.22)"); r.addColorStop(1, "rgba(155,225,93,0)"); g.fillStyle = r; g.fillRect(0, 0, W, H);
    g.textAlign = "center";
    g.fillStyle = "#d9b440"; g.font = "700 46px 'Source Sans 3', system-ui, sans-serif"; g.fillText(t("ERNTE-COUNTDOWN", "HARVEST COUNTDOWN"), W / 2, 330);
    // Ring
    g.lineCap = "round"; g.lineWidth = 34;
    g.strokeStyle = "rgba(217,180,64,.18)"; g.beginPath(); g.arc(W / 2, 820, 320, 0, 7); g.stroke();
    g.save(); g.shadowColor = "rgba(217,180,64,.8)"; g.shadowBlur = 40; g.strokeStyle = "#d9b440";
    g.beginPath(); g.arc(W / 2, 820, 320, -Math.PI / 2, -Math.PI / 2 + d.anteil * 2 * Math.PI); g.stroke(); g.restore();
    g.fillStyle = "#f4ffe6"; g.font = "700 260px Fraunces, Georgia, serif"; g.fillText(String(d.rest), W / 2, 900);
    g.fillStyle = "#c9dccd"; g.font = "600 56px 'Source Sans 3', system-ui, sans-serif"; g.fillText(d.rest === 1 ? t("Tag bis zur Ernte", "day until harvest") : t("Tage bis zur Ernte", "days until harvest"), W / 2, 990);
    g.fillStyle = "#e9f2ea"; g.font = "700 64px Fraunces, Georgia, serif";
    if (d.sorte) g.fillText("🌿 " + d.sorte, W / 2, 1330, W - 160);
    g.fillStyle = "#9fb5a5"; g.font = "600 44px 'Source Sans 3', system-ui, sans-serif"; g.fillText(d.tagText || "", W / 2, d.sorte ? 1410 : 1340, W - 160);
    g.fillStyle = "#c9dccd"; g.font = "600 40px 'Source Sans 3', system-ui, sans-serif"; g.fillText(t("mein Grow-Guide auf", "my grow guide on"), W / 2, 1700);
    g.fillStyle = "#e9f2ea"; g.font = "700 68px Fraunces, Georgia, serif"; g.fillText("grow-rechner.com", W / 2, 1785);
    return c;
  }
  async function teilen(d) {
    const blob = await new Promise(ok => bild(d).toBlob(ok, "image/jpeg", 0.92));
    const datei = new File([blob], "ernte-countdown.jpg", { type: "image/jpeg" });
    if (navigator.canShare && navigator.canShare({ files: [datei] })) { try { await navigator.share({ files: [datei] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = datei.name; a.click();
  }

  zeigen();
  // Grow-Guide speichert Änderungen in localStorage → nach Klicks im Guide neu zeichnen
  platz.addEventListener("click", () => setTimeout(zeigen, 60));
  window.addEventListener("storage", zeigen);
})();
