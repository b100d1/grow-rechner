// ============================================================
// GROW-RECHNER – Zelt-Wetterbericht (DE + EN)
// Holt die Wettervorhersage (Open-Meteo, direkt vom Browser) und schätzt daraus die
// Temperatur im Zelt für die nächsten 3 Tage: je nach Raum, Lichtplan und Abwärme der Lampe.
// Mit Zeltwächter/Fernblick wird das Modell an die echten Messwerte angepasst.
// ============================================================
(function () {
  "use strict";
  const w = document.getElementById("zeltWetter");
  if (!w) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const KEY = "grow-rechner:zeltwetter";
  const URL_FERN = window.FERN_URL || "https://grow-rechner-fern.grow-rechner-ki.workers.dev";
  const f = (v, n = 0) => { const r = Number(Number(v).toFixed(n)); return (Object.is(r, -0) ? 0 : r).toLocaleString(EN ? "en" : "de", { maximumFractionDigits: n, minimumFractionDigits: n }); };
  const TAGE = EN ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] : ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
  let ort = null, wetter = null, korrektur = null;
  try { const g = JSON.parse(localStorage.getItem(KEY)); if (g) { ort = g.ort; ["zwRaum", "zwAn", "zwDauer", "zwLampe"].forEach(id => { if (g[id] != null) $(id).value = g[id]; }); if (ort) $("zwOrt").value = ort.name; } } catch (e) {}
  const merken = () => { const g = { ort }; ["zwRaum", "zwAn", "zwDauer", "zwLampe"].forEach(id => g[id] = $(id).value); try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) {} };
  const status = s => { $("zwStatus").textContent = s; };
  async function json(url) { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json(); }

  // ---------- Modell ----------
  function raum(aussen, sonne) {
    switch ($("zwRaum").value) {
      case "keller": return 0.12 * aussen + 0.88 * 13;
      case "unbeheizt": return 0.65 * aussen + 0.35 * 14;
      case "dach": return 0.75 * aussen + 0.25 * 16 + (sonne || 0) * 0.008;
      default: return 20 + Math.max(0, aussen - 24) * 0.5;   // beheizte Wohnung
    }
  }
  const lichtAn = (stunde, an, dauer) => ((stunde - an + 24) % 24) < dauer;
  function zelt(aussen, sonne, stunde, an) {
    const dauer = +$("zwDauer").value, delta = +$("zwLampe").value || 0;
    const k = korrektur ? (lichtAn(stunde, an, dauer) ? korrektur.an : korrektur.aus) : 0;
    return raum(aussen, sonne) + (lichtAn(stunde, an, dauer) ? delta : 0.5) + k;
  }
  function strafe(an) {   // wie unpassend ist ein Lichtplan (für den Tipp „besser um X Uhr anschalten“)
    let s = 0;
    wetter.zukunft.forEach(p => { const z = zelt(p.temp, p.sonne, p.stunde, an), licht = lichtAn(p.stunde, an, +$("zwDauer").value);
      const lo = licht ? 20 : 18, hi = 28; if (z < lo) s += lo - z; if (z > hi) s += z - hi; });
    return s;
  }

  // ---------- Daten ----------
  function kennung() {
    try { const l = JSON.parse(localStorage.getItem("grow-rechner:fernblick-gemerkt") || "[]"); if (l.length) return l[0];
      const x = JSON.parse(localStorage.getItem("grow-rechner:fernblick") || "null"); return x && x.id ? x.id : null; } catch (e) { return null; }
  }
  async function anpassen() {   // Korrektur aus echten Zeltwerten der letzten Tage
    korrektur = null;
    const id = kennung(); if (!id || !wetter) return;
    try {
      const r = await fetch(URL_FERN + "/lesen?id=" + encodeURIComponent(id), { cache: "no-store" }); if (!r.ok) return;
      const d = await r.json(), an = +$("zwAn").value, dauer = +$("zwDauer").value, res = { an: [], aus: [] };
      (d.werte || []).forEach(m => {
        if (m.temp == null) return;
        const h = wetter.stunden.find(p => Math.abs(p.ms - m.t) < 1800000); if (!h) return;
        const licht = m.licht != null ? !!m.licht : lichtAn(h.stunde, an, dauer);
        const modell = raum(h.temp, h.sonne) + (licht ? +$("zwLampe").value || 0 : 0.5);
        res[licht ? "an" : "aus"].push(m.temp - modell);
      });
      const median = a => { if (a.length < 6) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
      const kan = median(res.an), kaus = median(res.aus);
      if (kan == null && kaus == null) return;
      korrektur = { an: kan != null ? kan : kaus, aus: kaus != null ? kaus : kan, n: res.an.length + res.aus.length };
    } catch (e) {}
  }

  async function laden() {
    if (!ort) return;
    merken(); status(t("Lade Wettervorhersage …", "Loading forecast …"));
    try {
      const d = await json(`https://api.open-meteo.com/v1/forecast?latitude=${ort.lat}&longitude=${ort.lon}&hourly=temperature_2m,shortwave_radiation&past_days=3&forecast_days=3&timezone=auto`);
      const jetzt = Date.now(), stunden = d.hourly.time.map((zeit, i) => ({ zeit, ms: new Date(zeit).getTime() - (d.utc_offset_seconds - (-new Date().getTimezoneOffset() * 60)) * 1000, stunde: +zeit.slice(11, 13), temp: d.hourly.temperature_2m[i], sonne: d.hourly.shortwave_radiation[i] }));
      wetter = { stunden, zukunft: stunden.filter(p => p.ms >= jetzt - 3600000).slice(0, 72) };
      await anpassen();
      status(""); zeigen();
    } catch (e) { status(t("Wetterdienst gerade nicht erreichbar.", "Weather service not reachable right now.")); }
  }

  function zeigen() {
    if (!wetter) return;
    const an = +$("zwAn").value, dauer = +$("zwDauer").value;
    const pkt = wetter.zukunft.map(p => ({ ...p, zelt: zelt(p.temp, p.sonne, p.stunde, an), licht: lichtAn(p.stunde, an, dauer) }));
    // Tage
    const tage = {};
    pkt.forEach(p => { const k = p.zeit.slice(0, 10); (tage[k] = tage[k] || []).push(p); });
    const zeilen = [], warnungen = [];
    Object.entries(tage).forEach(([tag, ps]) => {
      const min = ps.reduce((a, b) => b.zelt < a.zelt ? b : a), max = ps.reduce((a, b) => b.zelt > a.zelt ? b : a);
      const aMin = Math.min(...ps.map(p => p.temp)), aMax = Math.max(...ps.map(p => p.temp));
      const wd = TAGE[new Date(tag + "T12:00:00").getDay()];
      const sym = min.zelt < 18 ? "🥶" : max.zelt > 30 ? "🥵" : "✅";
      zeilen.push(`<tr><td><b>${wd}</b></td><td>${f(aMin)} … ${f(aMax)} °C</td><td><b>${f(min.zelt)} … ${f(max.zelt)} °C</b></td><td>${sym}</td></tr>`);
      if (min.zelt < 18) warnungen.push(`🥶 <b>${wd}, ${t("gegen", "around")} ${String(min.stunde).padStart(2, "0")}:00</b>: ${t(`Zelt fällt auf ca. ${f(min.zelt)} °C${min.licht ? "" : " (Licht aus)"}.`, `tent drops to about ${f(min.zelt)} °C${min.licht ? "" : " (lights off)"}.`)}`);
      if (max.zelt > 30) warnungen.push(`🥵 <b>${wd}, ${t("gegen", "around")} ${String(max.stunde).padStart(2, "0")}:00</b>: ${t(`Zelt steigt auf ca. ${f(max.zelt)} °C.`, `tent rises to about ${f(max.zelt)} °C.`)}`);
    });
    // Besserer Lichtplan?
    let tipp = "";
    const jetztS = strafe(an); let best = an, bestS = jetztS;
    for (let h = 0; h < 24; h++) { const s = strafe(h); if (s < bestS - 2) { best = h; bestS = s; } }
    if (best !== an) tipp = `💡 ${t(`Tipp: Licht um <b>${String(best).padStart(2, "0")}:00</b> statt ${String(an).padStart(2, "0")}:00 anschalten. Dann leuchtet die Lampe in den ${jetztS > 0 && pkt.some(p => p.zelt < 18) ? "kalten" : "kühleren"} Stunden und das Zelt bleibt näher am Wohlfühlbereich.`, `Tip: switch the light on at <b>${String(best).padStart(2, "0")}:00</b> instead of ${String(an).padStart(2, "0")}:00. Then the lamp runs during the ${pkt.some(p => p.zelt < 18) ? "cold" : "cooler"} hours and the tent stays closer to the comfort zone.`)}`;
    if (warnungen.length && pkt.some(p => p.zelt < 18)) warnungen.push("🔥 " + t("Hilft auch: Abluft nachts drosseln, Heizmatte oder kleiner Heizlüfter mit Thermostat. Mehr dazu im <a href='klima-rechner.html'>Heizungs-Rechner</a>.", "Also helps: throttle the exhaust at night, a heat mat or small heater with thermostat. More in the <a href='heating-cooling-calculator.html'>heating calculator</a>."));
    if (warnungen.length && pkt.some(p => p.zelt > 30)) warnungen.push("🌬️ " + t("Hilft auch: Abluft hochdrehen, Lampe dimmen, Licht in die Nacht legen.", "Also helps: turn up the exhaust, dim the light, run the light at night."));
    // Kurve
    const W = 640, H = 170, lo = Math.min(...pkt.map(p => Math.min(p.zelt, p.temp))) - 2, hi = Math.max(...pkt.map(p => Math.max(p.zelt, p.temp))) + 2;
    const x = i => (i / (pkt.length - 1)) * W, y = v => H - ((v - lo) / (hi - lo)) * H;
    const linie = k => pkt.map((p, i) => `${x(i).toFixed(1)},${y(p[k]).toFixed(1)}`).join(" ");
    const lichtBalken = pkt.map((p, i) => p.licht ? `<rect x="${x(i).toFixed(1)}" y="0" width="${(W / pkt.length + .5).toFixed(1)}" height="${H}" fill="rgba(241,195,107,.08)"/>` : "").join("");
    const band = `<rect x="0" y="${y(28).toFixed(1)}" width="${W}" height="${(y(18) - y(28)).toFixed(1)}" fill="rgba(155,225,93,.07)"/>`;
    $("zwErgebnis").innerHTML = `
      ${korrektur ? `<p class="ideal" style="text-align:left;margin:0 0 .6rem">📡 ${t(`Angepasst an deine Zeltwächter-Werte (${korrektur.n} Messungen).`, `Adjusted to your tent guard readings (${korrektur.n} measurements).`)}</p>` : ""}
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;border-radius:12px;background:rgba(255,255,255,.03)">${band}${lichtBalken}
        <polyline points="${linie("temp")}" fill="none" stroke="#6aa8ff" stroke-width="2" opacity=".8"/><polyline points="${linie("zelt")}" fill="none" stroke="#9be15d" stroke-width="3"/></svg>
      <p class="ideal" style="text-align:left;font-size:.82rem;margin:.3rem 0 .8rem"><span style="color:#9be15d">━</span> ${t("Zelt (geschätzt)", "Tent (estimated)")} · <span style="color:#6aa8ff">━</span> ${t("Draußen", "Outside")} · <span style="color:#f1c36b">▮</span> ${t("Licht an", "Lights on")} · ${t("grünes Band 18 bis 28 °C", "green band 18–28 °C")}</p>
      <div class="tabelle-wrapper"><table class="info-tabelle"><tr><th>${t("Tag", "Day")}</th><th>${t("Draußen", "Outside")}</th><th>${t("Im Zelt", "In the tent")}</th><th></th></tr>${zeilen.join("")}</table></div>
      ${warnungen.length ? `<ul style="margin:.8rem 0 0;padding-left:1.1rem">${warnungen.map(x => `<li style="margin:.3rem 0">${x}</li>`).join("")}</ul>` : `<p style="margin:.8rem 0 0">✅ ${t("Die nächsten 3 Tage bleibt dein Zelt im grünen Bereich.", "Your tent stays in the green zone for the next 3 days.")}</p>`}
      ${tipp ? `<p style="margin:.8rem 0 0">${tipp}</p>` : ""}`;
    $("zwErgebnis").hidden = false;
  }

  async function suchen() {
    const q = $("zwOrt").value.trim();
    if (q.length < 2) { status(t("Bitte Ort oder Postleitzahl eingeben.", "Please enter a town or ZIP code.")); return; }
    status(t("Suche Ort …", "Searching …"));
    try {
      const d = await json(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=${EN ? "en" : "de"}`);
      const o = d.results && d.results[0];
      if (!o) { status(t("Ort nicht gefunden.", "Place not found.")); return; }
      ort = { lat: +o.latitude.toFixed(2), lon: +o.longitude.toFixed(2), name: o.name + (o.admin1 ? ", " + o.admin1 : "") };
      $("zwOrt").value = ort.name; laden();
    } catch (e) { status(t("Wetterdienst gerade nicht erreichbar.", "Weather service not reachable right now.")); }
  }
  $("zwSuchen").addEventListener("click", suchen);
  $("zwOrt").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); suchen(); } });
  $("zwStandort").addEventListener("click", () => {
    if (!navigator.geolocation) { status(t("Gib einfach deinen Ort ein.", "Just enter your town.")); return; }
    navigator.geolocation.getCurrentPosition(p => { ort = { lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2), name: t("Dein Standort", "Your location") }; $("zwOrt").value = ort.name; laden(); },
      () => status(t("Standort nicht freigegeben. Gib einfach deinen Ort ein.", "Location not shared. Just enter your town.")), { timeout: 10000, maximumAge: 600000 });
  });
  ["zwRaum", "zwAn", "zwDauer", "zwLampe"].forEach(id => $(id).addEventListener("change", async () => { merken(); if (wetter) { await anpassen(); zeigen(); } }));
  if (ort) laden();
  window.ZELTWETTER_TEST = { raum, zelt, strafe, setzeWetter: x => { wetter = x; zeigen(); } };
})();
