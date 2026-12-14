// ============================================================
// GROW-RECHNER – Geruchs-Ampel für den Outdoor-Grow (DE + EN)
// ============================================================
// Holt Wind und Temperatur für die nächsten 48 Stunden (Open-Meteo, ohne Schlüssel)
// und schätzt, wann der Geruch Richtung Nachbar zieht. Richtung zum Nachbarn und
// Phase wählt der Nutzer. Ort wird nur an Open-Meteo geschickt, nicht an uns.
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("geruchAmpel");
  if (!box) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const KEY = "grow-rechner:geruch";
  const RICHTUNGEN = EN ? ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] : ["N", "NO", "O", "SO", "S", "SW", "W", "NW"];
  const sicher = s => String(s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const us = () => EN && typeof window.usEinheiten === "function" && window.usEinheiten();
  const wind = ms => us() ? Math.round(ms * 2.237) + " mph" : Math.round(ms * 3.6) + " km/h";
  const PHASE = { wachstum: 0.3, bluete: 0.8, spaet: 1 };

  // ---------- Bewertung (auch für Tests) ----------
  // windAus: Richtung, AUS der der Wind kommt (Grad, meteorologisch); nachbar: Richtung vom Garten zum Nachbarn (Grad)
  function stunde(windAus, ms, tempC, nachbar, phase) {
    const zieht = (windAus + 180) % 360;                                   // wohin die Luft zieht
    const diff = Math.abs(((zieht - nachbar + 540) % 360) - 180);
    const richtung = diff <= 30 ? 1 : diff <= 60 ? 0.6 : diff <= 90 ? 0.25 : 0;
    const tempo = ms < 1.5 ? 0.55 : ms < 4.5 ? 1 : ms < 8 ? 0.6 : 0.3;   // windstill: Geruch staut sich rundum
    const basis = ms < 1.5 ? 0.55 : richtung * tempo;                     // windstill: rundum, Richtung egal
    const waerme = tempC >= 25 ? 1.2 : tempC <= 12 ? 0.7 : 1;
    const wert = (PHASE[phase] || 0.8) * basis * waerme;
    return { wert, stufe: wert < 0.3 ? "gruen" : wert < 0.6 ? "gelb" : "rot", diff };
  }
  window.GERUCH_TEST = { stunde };

  // ---------- Einstellungen ----------
  let ort = null;
  $("grRichtung").innerHTML = RICHTUNGEN.map((r, i) => `<option value="${i * 45}">${r}</option>`).join("");
  try { const g = JSON.parse(localStorage.getItem(KEY) || "{}"); if (g.richtung != null) $("grRichtung").value = g.richtung; if (g.phase) $("grPhase").value = g.phase; if (g.ort) { ort = g.ort; $("grOrt").value = g.ort.name || ""; } } catch (e) {}
  const merken = () => { try { localStorage.setItem(KEY, JSON.stringify({ richtung: $("grRichtung").value, phase: $("grPhase").value, ort })); } catch (e) {} };
  const status = s => { $("grStatus").textContent = s; };
  async function json(url) { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json(); }

  async function suchen() {
    const q = $("grOrt").value.trim();
    if (q.length < 2) { status(t("Bitte Ort oder Postleitzahl eingeben.", "Please enter a town or ZIP code.")); return; }
    status(t("Suche Ort …", "Searching …"));
    try {
      const d = await json(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=${EN ? "en" : "de"}`);
      const o = d.results && d.results[0];
      if (!o) { status(t("Ort nicht gefunden.", "Place not found.")); return; }
      ort = { lat: +o.latitude.toFixed(2), lon: +o.longitude.toFixed(2), name: o.name + (o.admin1 ? ", " + o.admin1 : "") };
      laden();
    } catch (e) { status(t("Wetterdienst gerade nicht erreichbar.", "Weather service not reachable right now.")); }
  }
  function standort() {
    if (!navigator.geolocation) { status(t("Gib einfach deinen Ort ein.", "Just enter your town.")); return; }
    status(t("Frage Standort ab …", "Getting location …"));
    navigator.geolocation.getCurrentPosition(p => { ort = { lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2), name: t("Dein Standort", "Your location") }; $("grOrt").value = ort.name; laden(); },
      () => status(t("Standort nicht freigegeben. Gib einfach deinen Ort ein.", "Location not shared. Just enter your town.")), { timeout: 10000, maximumAge: 600000 });
  }

  let daten = null;
  async function laden() {
    if (!ort) return;
    merken();
    status(t("Lade Wind …", "Loading wind …"));
    try {
      daten = await json(`https://api.open-meteo.com/v1/forecast?latitude=${ort.lat}&longitude=${ort.lon}&hourly=temperature_2m,wind_speed_10m,wind_direction_10m&wind_speed_unit=ms&forecast_hours=48&timezone=auto`);
      status("");
      zeigen();
    } catch (e) { status(t("Wetterdienst gerade nicht erreichbar.", "Weather service not reachable right now.")); }
  }

  const FARBE = { gruen: "#5fbf5a", gelb: "#e0c04f", rot: "#e0704f" };
  const TEXT = {
    gruen: t("Entspannt: Der Geruch zieht kaum Richtung Nachbar.", "Relaxed: smell hardly drifts toward the neighbour."),
    gelb: t("Aufpassen: Ein Teil des Geruchs kann rüberziehen.", "Careful: some smell may drift over."),
    rot: t("Ungünstig: Der Wind trägt den Geruch zum Nachbarn.", "Unfavourable: the wind carries the smell to the neighbour.")
  };
  function zeigen() {
    if (!daten || !daten.hourly) return;
    merken();
    const h = daten.hourly, nachbar = +$("grRichtung").value, phase = $("grPhase").value;
    const st = h.time.map((zeit, i) => ({ zeit, ms: h.wind_speed_10m[i], aus: h.wind_direction_10m[i], temp: h.temperature_2m[i], ...stunde(h.wind_direction_10m[i], h.wind_speed_10m[i], h.temperature_2m[i], nachbar, phase) }));
    const jetzt = st[0];
    const uhrzeit = z => z.slice(11, 16), tag = z => new Date(z + ":00").toLocaleDateString(EN ? "en-GB" : "de-DE", { weekday: "short" });
    const richtungName = g => RICHTUNGEN[Math.round(((g % 360) + 360) % 360 / 45) % 8];
    $("grErgebnis").hidden = false;
    $("grJetzt").innerHTML = `<div style="display:flex;align-items:center;gap:1rem"><span style="flex:none;width:64px;height:64px;border-radius:50%;background:${FARBE[jetzt.stufe]};box-shadow:0 0 30px ${FARBE[jetzt.stufe]}88"></span>
      <div><b style="font-size:1.15rem">${TEXT[jetzt.stufe]}</b><span style="display:block;color:var(--muted);font-size:.88rem">${t("Wind aus", "Wind from")} ${richtungName(jetzt.aus)}, ${wind(jetzt.ms)} · ${sicher(ort.name)}</span></div></div>`;
    // 3-Stunden-Blöcke
    const bloecke = [];
    for (let i = 0; i < st.length; i += 3) { const b = st.slice(i, i + 3); const max = b.reduce((m, x) => x.wert > m.wert ? x : m, b[0]); bloecke.push({ ...max, zeit: b[0].zeit }); }
    $("grVerlauf").innerHTML = bloecke.map(b => `<div class="gr-b" title="${t("Wind aus", "Wind from")} ${richtungName(b.aus)}, ${wind(b.ms)}"><span style="background:${FARBE[b.stufe]}"></span><small>${b.zeit.slice(11, 13) === "00" || b === bloecke[0] ? tag(b.zeit) + " " : ""}${uhrzeit(b.zeit)}</small><i style="transform:rotate(${(b.aus + 180) % 360}deg)">↑</i></div>`).join("");
    // beste Zeit zum Arbeiten an der Pflanze (tagsüber 8–20 Uhr)
    const tags = st.filter(x => { const hh = +x.zeit.slice(11, 13); return hh >= 8 && hh <= 19; });
    const best = tags.length ? tags.reduce((m, x) => x.wert < m.wert ? x : m, tags[0]) : null;
    $("grTipp").innerHTML = best ? `🌿 ${t("Beste Zeit zum Entlauben oder Ernten:", "Best time to defoliate or harvest:")} <b>${tag(best.zeit)} ${uhrzeit(best.zeit)}</b> (${t("Wind aus", "wind from")} ${richtungName(best.aus)}, ${wind(best.ms)})` : "";
  }

  $("grSuchen").addEventListener("click", suchen);
  $("grOrt").addEventListener("keydown", e => { if (e.key === "Enter") suchen(); });
  $("grStandort").addEventListener("click", standort);
  ["grRichtung", "grPhase"].forEach(id => $(id).addEventListener("change", zeigen));
  if (ort) laden();
})();
