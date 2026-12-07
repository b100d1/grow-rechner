// ============================================================
// GROW-RECHNER – Live-Wetter-Check für Outdoor-Pflanzen
// ============================================================
// Amtliche Unwetterwarnungen des Deutschen Wetterdienstes (über api.brightsky.dev)
// und 7-Tage-Vorhersage (api.open-meteo.com), übersetzt in Hinweise für Pflanzen.
// Abfragen laufen erst, wenn du einen Ort eingibst oder den Standort freigibst.
// Der gewählte Ort wird nur in deinem Browser gespeichert (localStorage).
// ============================================================
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  if (!$("wetterOrt")) return;
  const SPEICHER = "grow-wetter-ort";
  const sicher = s => String(s == null ? "" : s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const tag = d => new Date(d + "T12:00").toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "numeric" });
  const zeit = d => new Date(d).toLocaleString("de-DE", { weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" });
  const STUFE = { minor: ["gelb", "Wetterwarnung"], moderate: ["orange", "Markante Wetterwarnung"], severe: ["rot", "Unwetterwarnung"], extreme: ["violett", "Extremes Unwetter"] };
  const REGION_NAME = { nord: "Norddeutschland / Küste", mitte: "Mitte / Flachland", sued: "Süden / Weinbaugebiete", hoch: "Mittelgebirge / Alpenvorland" };

  function status(t) { $("wetterStatus").textContent = t; }
  async function json(url) { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json(); }

  async function suchen() {
    const q = $("wetterOrt").value.trim();
    if (q.length < 2) { status("Bitte Ort oder Postleitzahl eingeben."); return; }
    status("Suche Ort …");
    try {
      const d = await json(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=de&countryCode=DE`);
      const o = d.results && d.results[0];
      if (!o) { status("Ort nicht gefunden. Versuch es mit der Postleitzahl."); return; }
      laden({ lat: o.latitude, lon: o.longitude, name: o.name + (o.admin1 ? ", " + o.admin1 : "") });
    } catch (e) { status("Wetterdienst gerade nicht erreichbar. Bitte später nochmal."); }
  }

  function standort() {
    if (!navigator.geolocation) { status("Dein Browser kann den Standort nicht teilen. Gib einfach deinen Ort ein."); return; }
    status("Frage Standort ab …");
    navigator.geolocation.getCurrentPosition(
      p => laden({ lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2), name: "Dein Standort" }),
      () => status("Standort nicht freigegeben. Gib einfach deinen Ort ein."),
      { timeout: 10000, maximumAge: 3600e3 });
  }

  function regionVorschlag(lat, hoehe) {
    if (hoehe >= 500) return "hoch";
    if (lat >= 53) return "nord";
    if (lat < 49.3) return "sued";
    return "mitte";
  }

  function hinweise(d, i) {
    const tmin = d.temperature_2m_min[i], tmax = d.temperature_2m_max[i], boe = d.wind_gusts_10m_max[i], regen = d.precipitation_sum[i], code = d.weather_code[i];
    const h = [];
    if (tmin <= 0) h.push(["rot", `Frost (${Math.round(tmin)} °C): Pflanzen reinholen oder mit Vlies abdecken.`]);
    else if (tmin <= 4) h.push(["gelb", `Kalte Nacht (${Math.round(tmin)} °C): Jungpflanzen lieber reinholen.`]);
    if (boe >= 75) h.push(["rot", `Sturmböen bis ${Math.round(boe)} km/h: Pflanzen anbinden, Töpfe in den Windschatten stellen.`]);
    else if (boe >= 55) h.push(["gelb", `Windböen bis ${Math.round(boe)} km/h: Stäbe und Bindungen prüfen.`]);
    if (code === 96 || code === 99) h.push(["rot", "Gewitter mit Hagel möglich: Pflanzen schützen oder unterstellen."]);
    else if (code >= 95) h.push(["gelb", "Gewitter möglich: Pflanzen gut anbinden."]);
    if (regen >= 20) h.push(["rot", `Starkregen (${Math.round(regen)} mm): Staunässe vermeiden, in der Blüte überdachen.`]);
    else if (regen >= 8) h.push(["gelb", `Viel Regen (${Math.round(regen)} mm): In der Blüte auf Schimmel achten, Buds danach abschütteln.`]);
    if (tmax >= 32) h.push(["gelb", `Hitze (${Math.round(tmax)} °C): Morgens gießen, Töpfe beschatten.`]);
    return h;
  }

  async function laden(ort) {
    try { localStorage.setItem(SPEICHER, JSON.stringify(ort)); } catch (e) { }
    status(`Lade Wetter für ${ort.name} …`);
    $("wetterErgebnis").hidden = true;
    const [warn, vorh] = await Promise.allSettled([
      json(`https://api.brightsky.dev/alerts?lat=${ort.lat}&lon=${ort.lon}`),
      json(`https://api.open-meteo.com/v1/forecast?latitude=${ort.lat}&longitude=${ort.lon}&daily=weather_code,temperature_2m_min,temperature_2m_max,wind_gusts_10m_max,precipitation_sum&timezone=Europe%2FBerlin&forecast_days=7`)
    ]);
    if (warn.status === "rejected" && vorh.status === "rejected") { status("Wetterdienst gerade nicht erreichbar. Bitte später nochmal."); return; }

    // Amtliche Warnungen
    let w = "";
    if (warn.status === "fulfilled") {
      const A = (warn.value.alerts || []).filter(a => a.status !== "cancel");
      const gebiet = warn.value.location && warn.value.location.name;
      w = `<h3>Amtliche Warnungen${gebiet ? " für " + sicher(gebiet) : ""}</h3>` + (A.length
        ? A.map(a => { const [f, t] = STUFE[a.severity] || STUFE.minor; return `<details class="wt-warnung wt-${f}"><summary><b>${sicher(a.headline_de || a.event_de || t)}</b><small>${sicher(t)} · ${zeit(a.onset || a.effective)}${a.expires ? " bis " + zeit(a.expires) : ""}</small></summary><p>${sicher(a.description_de)}</p>${a.instruction_de ? `<p><i>${sicher(a.instruction_de)}</i></p>` : ""}</details>`; }).join("")
        : `<p class="wt-ruhig">✅ Aktuell keine Warnungen des Deutschen Wetterdienstes.</p>`);
    } else w = `<p class="ideal">Die amtlichen Warnungen konnten gerade nicht geladen werden.</p>`;

    // Vorhersage für Pflanzen
    let v = "", vorschlag = "";
    if (vorh.status === "fulfilled") {
      const d = vorh.value.daily;
      v = `<h3>Die nächsten 7 Tage für deine Pflanzen</h3><ul class="wt-tage">` + d.time.map((t, i) => {
        const h = hinweise(d, i), farbe = h.some(x => x[0] === "rot") ? "rot" : h.length ? "gelb" : "ok";
        return `<li class="wt-${farbe}"><span class="wt-datum">${tag(t)}</span><span class="wt-werte">${Math.round(d.temperature_2m_min[i])}° / ${Math.round(d.temperature_2m_max[i])}° · Böen ${Math.round(d.wind_gusts_10m_max[i])} km/h · ${Math.round(d.precipitation_sum[i] * 10) / 10} mm</span><span class="wt-tipp">${h.length ? h.map(x => sicher(x[1])).join("<br>") : "Unkritisch für deine Pflanzen."}</span></li>`;
      }).join("") + `</ul>`;
      const r = regionVorschlag(ort.lat, vorh.value.elevation || 0);
      if ($("region") && $("region").value !== r) vorschlag = `<p class="ideal">Für deinen Ort passt die Region „${REGION_NAME[r]}“ im Kalender oben. <button type="button" class="teilen-knopf" id="wetterRegion" data-r="${r}">Übernehmen</button></p>`;
    }
    $("wetterErgebnis").innerHTML = w + v + vorschlag;
    $("wetterErgebnis").hidden = false;
    status(`Stand: ${new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr · ${ort.name}`);
    const knopf = $("wetterRegion");
    if (knopf) knopf.addEventListener("click", () => {
      const s = $("region"); s.value = knopf.dataset.r;
      s.dispatchEvent(new Event("input", { bubbles: true })); s.dispatchEvent(new Event("change", { bubbles: true }));
      knopf.parentElement.textContent = "✓ Region übernommen, der Zeitplan oben ist angepasst.";
    });
  }

  $("wetterSuchen").addEventListener("click", suchen);
  $("wetterOrt").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); suchen(); } });
  $("wetterStandort").addEventListener("click", standort);
  try { const o = JSON.parse(localStorage.getItem(SPEICHER) || "null"); if (o && o.lat) { $("wetterOrt").value = o.name === "Dein Standort" ? "" : o.name.split(",")[0]; laden(o); } } catch (e) { }
})();
