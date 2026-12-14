// ============================================================
// GROW-RECHNER – Fernblick: Zeltwerte von überall (DE + EN)
// ============================================================
// Liest die Werte, die der Zeltwächter an den Fernblick-Worker schickt
// (fern-worker/), und zeigt sie an. Die Kennung steht im Link nach dem #.
// Aktualisiert sich jede Minute. Gemerkte Links nur auf diesem Gerät.
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("fernblick");
  if (!box) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const URL_FERN = window.FERN_URL || "https://grow-rechner-fern.grow-rechner-ki.workers.dev";
  const MERK = "grow-rechner:fernblick-gemerkt";
  const fmt = (n, s = 1) => Number(n).toLocaleString(EN ? "en-US" : "de-DE", { minimumFractionDigits: s, maximumFractionDigits: s });
  const uhr = ms => new Date(ms).toLocaleTimeString(EN ? "en-GB" : "de-DE", { hour: "2-digit", minute: "2-digit" });
  const sicher = s => String(s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const svp = tc => 0.6108 * Math.exp((17.27 * tc) / (tc + 237.3));
  const us = () => EN && typeof window.usEinheiten === "function" && window.usEinheiten();
  const temp = c => us() ? fmt(c * 9 / 5 + 32) + " °F" : fmt(c) + " °C";

  const id = (location.hash.match(/^#([a-z0-9]{16,40})$/) || [])[1];

  // ---------- Ohne Kennung: Anleitung + gemerkte Zelte ----------
  if (!id) {
    $("fbLeer").hidden = false;
    let liste = [];
    try { liste = JSON.parse(localStorage.getItem(MERK) || "[]"); } catch (e) {}
    if (liste.length) $("fbGemerkt").innerHTML = `<h3>${t("Deine Zelte auf diesem Gerät", "Your tents on this device")}</h3><ul>${liste.map(x => `<li><a href="#${sicher(x)}" onclick="setTimeout(()=>location.reload(),10)">${t("Zelt", "Tent")} ${sicher(x.slice(0, 4).toUpperCase())}</a></li>`).join("")}</ul>`;
    return;
  }
  try { const l = JSON.parse(localStorage.getItem(MERK) || "[]"); if (!l.includes(id)) localStorage.setItem(MERK, JSON.stringify([id, ...l].slice(0, 5))); } catch (e) {}
  $("fbDaten").hidden = false;

  // ---------- Anzeigen (auch für Tests) ----------
  function zeigen(d) {
    const w = d.werte || [], jetzt = d.jetzt || Date.now();
    const letzt = w[w.length - 1];
    if (!letzt) {
      $("fbStand").innerHTML = d.da === false ? t("⏳ Noch keine Werte. Läuft der Zeltwächter mit eingeschaltetem Fernblick?", "⏳ No readings yet. Is the tent guard running with remote view switched on?")
        : t("⏳ In den letzten 24 Stunden kamen keine Werte an.", "⏳ No readings in the last 24 hours.");
    } else {
      const min = Math.round((jetzt - letzt.t) / 60e3);
      $("fbStand").innerHTML = min > 15
        ? `<span style="color:#e0a84f">⚠️ ${t(`Zeltwächter sendet seit ${min} Minuten nicht mehr (WLAN, Akku, Strom?).`, `Tent guard stopped sending ${min} minutes ago (Wi-Fi, battery, power?).`)}</span>`
        : `🟢 ${t("Live", "Live")} · ${min <= 0 ? t("gerade eben", "just now") : t(`vor ${min} Min.`, `${min} min ago`)}`;
    }
    const mitKlima = [...w].reverse().find(x => x.temp != null && x.rh != null);
    $("fbLicht").textContent = letzt && letzt.licht != null ? (letzt.licht ? "💡 " + t("an", "on") : "🌙 " + t("aus", "off")) : "–";
    $("fbTemp").textContent = mitKlima ? temp(mitKlima.temp) : "–";
    $("fbRh").textContent = mitKlima ? fmt(mitKlima.rh, 0) + " %" : "–";
    $("fbVpd").textContent = mitKlima ? fmt(Math.max(0, svp(mitKlima.temp - 2) - svp(mitKlima.temp) * mitKlima.rh / 100), 2) + " kPa" : "–";
    kurve(w, jetzt);
    const m = d.meldungen || [];
    $("fbMeldungen").innerHTML = m.length ? m.map(x => `<li><span class="ideal" style="margin:0">${new Date(x.t).toLocaleString(EN ? "en-GB" : "de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span> ${sicher(x.text)}</li>`).join("")
      : `<li class="ideal">${t("Keine Meldungen. Alles ruhig. 👍", "No alerts. All quiet. 👍")}</li>`;
  }
  function kurve(w, jetzt) {
    const W = 720, H = 240, L = 44, R = 44, O = 12, U = 28, von = jetzt - 864e5;
    const x = tt => L + (tt - von) / 864e5 * (W - L - R);
    const k = w.filter(p => p.temp != null && p.rh != null);
    let s = "";
    // Licht-an-Flächen
    let start = null;
    w.forEach((p, i) => {
      if (p.licht === 1 && start === null) start = p.t;
      const ende = p.licht !== 1 || i === w.length - 1;
      if (start !== null && ende) { s += `<rect x="${x(start).toFixed(1)}" y="${O}" width="${Math.max(2, x(p.t) - x(start)).toFixed(1)}" height="${H - O - U}" fill="#f1c36b" opacity=".16"/>`; start = null; }
    });
    if (k.length >= 2) {
      const tMin = Math.min(...k.map(p => p.temp)) - 1, tMax = Math.max(...k.map(p => p.temp)) + 1;
      const yT = v => O + (1 - (v - tMin) / (tMax - tMin)) * (H - O - U), yR = v => O + (1 - v / 100) * (H - O - U);
      s += `<path d="${k.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)} ${yT(p.temp).toFixed(1)}`).join(" ")}" fill="none" stroke="#e0894f" stroke-width="3.5"/>`;
      s += `<path d="${k.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)} ${yR(p.rh).toFixed(1)}`).join(" ")}" fill="none" stroke="#5aa0f0" stroke-width="3.5"/>`;
      s += `<text x="${L - 6}" y="${O + 14}" font-size="18" text-anchor="end" fill="#e0894f">${us() ? Math.round(tMax * 9 / 5 + 32) + "°" : Math.round(tMax) + "°"}</text><text x="${L - 6}" y="${H - U}" font-size="18" text-anchor="end" fill="#e0894f">${us() ? Math.round(tMin * 9 / 5 + 32) + "°" : Math.round(tMin) + "°"}</text>`;
      s += `<text x="${W - R + 6}" y="${O + 14}" font-size="18" fill="#5aa0f0">100%</text><text x="${W - R + 6}" y="${H - U}" font-size="18" fill="#5aa0f0">0%</text>`;
    } else if (!w.length) s += `<text x="${W / 2}" y="${H / 2}" font-size="22" text-anchor="middle" fill="currentColor" opacity=".5">${t("Noch keine Kurve", "No chart yet")}</text>`;
    [0, 6, 12, 18, 24].forEach(h => { const tt = von + h * 3600e3; s += `<text x="${x(tt).toFixed(1)}" y="${H - 6}" font-size="17" text-anchor="middle" fill="currentColor" opacity=".55">${uhr(tt)}</text>`; });
    $("fbKurve").innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${t("Verlauf der letzten 24 Stunden", "Last 24 hours")}">${s}</svg>`;
  }
  window.FERNBLICK_TEST = { zeigen };

  async function laden() {
    try {
      const r = await fetch(URL_FERN + "/lesen?id=" + id, { cache: "no-store" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.fehler || r.status);
      zeigen(d);
    } catch (e) {
      $("fbStand").textContent = t("Die Werte konnten gerade nicht geladen werden. Neuer Versuch in einer Minute.", "Couldn't load the readings right now. Retrying in a minute.");
    }
  }
  laden();
  setInterval(() => { if (document.visibilityState === "visible") laden(); }, 60e3);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") laden(); });
})();
