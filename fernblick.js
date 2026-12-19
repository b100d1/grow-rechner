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
    // Lichtstärke kommt nur von der Zeltwächter-Box (Lichtsensor BH1750)
    const lux = letzt && letzt.lux != null ? " · " + Math.round(letzt.lux).toLocaleString(EN ? "en-GB" : "de-DE") + " lx" : "";
    $("fbLicht").textContent = letzt && letzt.licht != null ? (letzt.licht ? "💡 " + t("an", "on") : "🌙 " + t("aus", "off")) + lux : "–";
    $("fbTemp").textContent = mitKlima ? temp(mitKlima.temp) : "–";
    $("fbRh").textContent = mitKlima ? fmt(mitKlima.rh, 0) + " %" : "–";
    $("fbVpd").textContent = mitKlima ? fmt(Math.max(0, svp(mitKlima.temp - 2) - svp(mitKlima.temp) * mitKlima.rh / 100), 2) + " kPa" : "–";
    kurve(w, jetzt);
    letzteDaten = d;
    if (d.foto) {
      $("fbFotoBox").hidden = false;
      const src = URL_FERN + "/foto?id=" + id + "&t=" + d.foto;
      if ($("fbFoto").dataset.src !== src) { $("fbFoto").dataset.src = src; $("fbFoto").src = src; }
      $("fbFotoZeit").textContent = t("Letztes Foto: ", "Latest photo: ") + new Date(d.foto).toLocaleString(EN ? "en-GB" : "de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    } else $("fbFotoBox").hidden = true;
    // zweiter Blickwinkel (Kamera 2)
    if (d.foto2) {
      $("fbFoto2Box").hidden = false;
      const src2 = URL_FERN + "/foto?id=" + id + "&n=2&t=" + d.foto2;
      if ($("fbFoto2").dataset.src !== src2) { $("fbFoto2").dataset.src = src2; $("fbFoto2").src = src2; }
    } else $("fbFoto2Box").hidden = true;
    // Aktivität am Zelt heute: als Gießen abhaken (Gieß-Erinnerung auf diesem Handy)
    const heute = new Date().toDateString();
    const aktiv = (d.meldungen || []).find(x => x.text.startsWith("👋") && new Date(x.t).toDateString() === heute);
    $("fbGiessen").hidden = !aktiv;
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
  // ---------- Frag dein Zelt ----------
  let letzteDaten = null;
  function zusammenfassen(d) {
    const w = d.werte || [], k = w.filter(p => p.temp != null && p.rh != null);
    const r1 = n => Math.round(n * 10) / 10;
    const stat = (liste, f) => liste.length ? { min: r1(Math.min(...liste.map(f))), max: r1(Math.max(...liste.map(f))), mittel: r1(liste.reduce((a, p) => a + f(p), 0) / liste.length) } : null;
    const vpd = p => Math.max(0, svp(p.temp - 2) - svp(p.temp) * p.rh / 100);
    let lichtMin = 0; for (let i = 1; i < w.length; i++) if (w[i - 1].licht === 1) lichtMin += Math.min(30, (w[i].t - w[i - 1].t) / 60e3);
    const an = k.filter(p => p.licht === 1), aus = k.filter(p => p.licht === 0), letzt = w[w.length - 1];
    return {
      messungen: w.length, minutenSeitLetztemWert: letzt ? Math.round((d.jetzt - letzt.t) / 60e3) : null,
      lichtJetzt: letzt ? (letzt.licht === 1 ? "an" : letzt.licht === 0 ? "aus" : "unbekannt") : "unbekannt", lichtStunden24h: r1(lichtMin / 60),
      temperatur: { gesamt: stat(k, p => p.temp), lichtAn: stat(an, p => p.temp), lichtAus: stat(aus, p => p.temp) },
      luftfeuchte: { gesamt: stat(k, p => p.rh), lichtAn: stat(an, p => p.rh), lichtAus: stat(aus, p => p.rh) },
      vpd: stat(k, vpd), jetzt: k.length ? { temp: k[k.length - 1].temp, rh: k[k.length - 1].rh } : null,
      meldungen: (d.meldungen || []).slice(0, 8).map(m => m.text)
    };
  }
  async function bildHolen() {
    if (!letzteDaten || !letzteDaten.foto) return "";
    try {
      const b = await (await fetch(URL_FERN + "/foto?id=" + id + "&t=" + letzteDaten.foto)).blob();
      return await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = () => ok(""); r.readAsDataURL(b); });
    } catch (e) { return ""; }
  }
  const URL_KI = window.KI_URL || "https://grow-rechner-ki.grow-rechner-ki.workers.dev";
  async function fragen() {
    if (!letzteDaten) return;
    const knopf = $("fbFragen"), ziel = $("fbAntwort");
    knopf.disabled = true;
    ziel.innerHTML = `<p class="ideal" style="text-align:left;margin:0">${t("Die KI schaut sich dein Zelt an …", "The AI is looking at your tent …")}</p>`;
    try {
      const bild = await bildHolen();
      const r = await fetch(URL_KI + "/zelt", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ daten: zusammenfassen(letzteDaten), frage: $("fbFrage").value.trim(), bild, sprache: EN ? "en" : "de" }) });
      const d = await r.json().catch(() => ({}));
      if (d.fehler) throw new Error(d.fehler);
      const e = d.ergebnis || {}, farbe = { gruen: "#9be15d", gelb: "#e0c04f", rot: "#e0704f" }[e.ampel] || "#9be15d";
      ziel.innerHTML = `<div style="border-left:4px solid ${farbe};padding:.2rem 0 .2rem .8rem;white-space:pre-line">${sicher(e.antwort || "")}</div>` +
        (typeof d.uebrig === "number" ? `<p class="ideal" style="text-align:left;font-size:.75rem;margin:.4rem 0 0">${t(`Heute noch ${Math.max(0, d.uebrig)} Fragen.`, `${Math.max(0, d.uebrig)} questions left today.`)}</p>` : "");
    } catch (err) {
      ziel.innerHTML = `<p style="margin:0">${String(err.message) === "limit" ? t("Für heute sind deine Fragen aufgebraucht. Morgen geht es weiter.", "You've used today's questions. See you tomorrow.") : t("Das hat gerade nicht geklappt. Bitte später noch einmal.", "That didn't work. Please try again later.")}</p>`;
    } finally { knopf.disabled = false; }
  }
  $("fbFragen").addEventListener("click", fragen);
  $("fbFrage").addEventListener("keydown", e => { if (e.key === "Enter") fragen(); });

  $("fbGiessenKnopf").addEventListener("click", () => {
    try {
      const s = JSON.parse(localStorage.getItem("grow-rechner:guide") || "null");
      if (!s || !s.start) { $("fbGiessenInfo").textContent = t("Richte zuerst den Grow-Guide ein, dann zählt das als Gießtag.", "Set up the Grow Guide first, then this counts as watering."); return; }
      const d = new Date(); s.giessZuletzt = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      localStorage.setItem("grow-rechner:guide", JSON.stringify(s));
      $("fbGiessenInfo").textContent = t("✅ Als gegossen eingetragen.", "✅ Marked as watered.");
    } catch (e) {}
  });

  window.FERNBLICK_TEST = { zeigen, zusammenfassen };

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
