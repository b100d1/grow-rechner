// ============================================================
// GROW-RECHNER – Cockpit als Pflanzen-Ansicht (heute.html / en/today.html), DE + EN
//   • Pflanzen-Karte oben: Name, Sorte, Chips (Typ, Medium, Ort), Foto, Tag / Phase / Ernte, Keimdatum
//   • Werkzeugleiste: Angaben ändern, Eintrag, Erinnerungen, Teilen, Beenden/Löschen
//   • „Aktueller Status“: Klima, Licht, Wasser & Dünger aus dem Tagebuch, mit „Messen“ / „Eintragen“
//   • „Nächste Aktion“: die nächste offene Aufgabe von heute
//   • Fortschritt in Prozent bis zur geschätzten Ernte (Tag / Erntetag aus GROWGUIDE)
// Liest grow-rechner:guide, :profil, :tagebuch2 und die Fotos. Schreibt nichts.
// Braucht grow-guide-kern.js (GROWGUIDE). Der Kopf des Grow-Guides wird ausgeblendet (steht jetzt hier).
// ============================================================
(function () {
  "use strict";
  const platz = document.getElementById("ggPlatz");
  if (!platz || !window.GROWGUIDE) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const s = lies("grow-rechner:guide"), p = lies("grow-rechner:profil") || {};
  if (!s || !s.start || !s.an || s.beendet) return;
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const heute = iso(new Date());
  const tz = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const tage = tz(s.start, heute);
  if (tage < 0) return;
  const r = GROWGUIDE.tag({ tage, auto: s.auto, outdoor: !!s.outdoor, startDatum: s.start, bluete: s.bluete ? tz(s.start, s.bluete) : null, medium: s.medium, lang: EN ? "en" : "de" });
  const sicher = x => String(x == null ? "" : x).replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));
  const zahl = (w, st) => w.toLocaleString(EN ? "en-GB" : "de-DE", { minimumFractionDigits: st, maximumFractionDigits: st });
  const datum = d => new Date(d + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
  const kurzDatum = d => d.toLocaleDateString(EN ? "en-GB" : "de-DE", { day: "numeric", month: "short" });
  const L = n => (EN ? { tagebuch: "diary.html", start: "start-grow.html?aendern", licht: "light-meter.html", duenger: "nutrient-calculator.html", klima: "vpd-calculator.html", waechter: "tent-guard.html" }
    : { tagebuch: "tagebuch.html", start: "grow-starten.html?aendern", licht: "licht-messen.html", duenger: "duenger-rechner.html", klima: "vpd-rechner.html", waechter: "zeltwaechter.html" })[n];

  // ---------- Daten ----------
  const D = lies("grow-rechner:tagebuch2");
  let aktiv = null; try { aktiv = localStorage.getItem("grow-rechner:tagebuch2-aktiv"); } catch (e) {}
  const g = D && Array.isArray(D.grows) && D.grows.length ? (D.grows.find(x => x.id === aktiv) || D.grows[D.grows.length - 1]) : null;
  const ein = g && Array.isArray(D.eintraege) ? D.eintraege.filter(e => e.grow === g.id).sort((a, b) => a.datum.localeCompare(b.datum) || String(a.id).localeCompare(String(b.id))) : [];
  const letzter = (...k) => { for (let i = ein.length - 1; i >= 0; i--) if (k.some(x => typeof ein[i][x] === "number")) return ein[i]; return null; };
  const name = (g && g.name) || s.name || p.name || t("Mein Grow", "My grow");
  const genetik = (g && g.genetik) || p.genetik || "";
  const ernteTag = (() => { const d = new Date(s.start + "T12:00:00"); d.setDate(d.getDate() + r.ernte); return d; })();
  const bisErnte = Math.max(0, r.ernte - tage);
  const prozent = r.ernte > 0 ? Math.max(0, Math.min(100, Math.round(tage / r.ernte * 100))) : 0;
  const vor = d => { const n = tz(d, heute); return n === 0 ? t("heute", "today") : n === 1 ? t("gestern", "yesterday") : t(`vor ${n} Tagen`, `${n} days ago`); };

  // ---------- Pflanzen-Karte ----------
  const chips = [s.auto ? t("Automatik", "Autoflower") : t("Photoperiodisch", "Photoperiod"), { erde: t("Erde", "Soil"), coco: "Coco", hydro: "Hydro" }[s.medium] || null, s.outdoor ? t("Draußen", "Outdoor") : t("Zelt", "Tent")].filter(Boolean);
  const ICON = {
    stift: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    glocke: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/>',
    teilen: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 14v6h14v-6"/>',
    muell: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    bild: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>',
    keim: '<path d="M12 20v-8"/><path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/>',
  };
  const svg = (n, cls) => `<svg class="${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

  const wrap = document.createElement("div");
  wrap.className = "cp-wrap";
  wrap.innerHTML = `
    <nav class="cp-leiste" aria-label="${t("Grow bearbeiten", "Edit grow")}">
      <a href="${L("start")}" title="${t("Angaben ändern", "Change details")}" aria-label="${t("Angaben ändern", "Change details")}">${svg("stift")}</a>
      <a href="${L("tagebuch")}" title="${t("Neuer Eintrag", "New entry")}" aria-label="${t("Neuer Eintrag", "New entry")}">${svg("plus")}</a>
      <button type="button" data-cp="erinnern" title="${t("Erinnerungen", "Reminders")}" aria-label="${t("Erinnerungen", "Reminders")}">${svg("glocke")}</button>
      <button type="button" data-cp="teilen" title="${t("Teilen", "Share")}" aria-label="${t("Teilen", "Share")}">${svg("teilen")}</button>
      <button type="button" data-cp="ende" title="${t("Grow beenden oder löschen", "End or delete grow")}" aria-label="${t("Grow beenden oder löschen", "End or delete grow")}">${svg("muell")}</button>
    </nav>
    <section class="cp-pflanze">
      <div class="cp-oben">
        <div class="cp-name">
          <h2>${sicher(name)}</h2>
          ${genetik ? `<p class="cp-sorte">${sicher(genetik)}</p>` : ""}
          <div class="cp-chips">${chips.map(c => `<span>${sicher(c)}</span>`).join("")}</div>
        </div>
        <button type="button" class="cp-bild" data-cp="foto" aria-label="${t("Foto wählen", "Choose photo")}">${svg("bild", "cp-bild-icon")}<small>${t("Foto wählen", "Choose photo")}</small></button>
      </div>
      <div class="cp-drei">
        <div><small>${t("Tag", "Day")}</small><b>${tage + 1}</b><i>${t("Woche", "Week")} ${r.woche}</i></div>
        <div><small>${t("Phase", "Phase")}</small><b>${sicher(r.phase.name)}</b></div>
        <div><small>${t("Ernte", "Harvest")}</small><b>${bisErnte ? t(`ca. ${bisErnte} Tage`, `~${bisErnte} days`) : t("jetzt", "now")}</b><i>${kurzDatum(ernteTag)}${s.bluete || s.auto ? "" : t(" (geplant)", " (planned)")}</i></div>
      </div>
      <p class="cp-fortschritt"><span>${t("Fortschritt bis zur Ernte", "Progress to harvest")}</span><b>${prozent} %</b><i>${t(`Tag ${tage + 1} von ca. ${r.ernte}`, `Day ${tage + 1} of ~${r.ernte}`)}</i></p>
      <div class="cp-zeit">${r.phasen.map(ph => `<span style="flex:${ph.bis - ph.von}" class="${ph.k === r.phase.k ? "cp-jetzt" : tage >= ph.bis ? "cp-vorbei" : ""}"></span>`).join("")}</div>
      <p class="cp-keim">${svg("keim", "cp-mini")} ${t("Keimung", "Germination")}: ${datum(s.start)}${s.bluete ? ` · ${t("Blüte seit", "Flowering since")} ${datum(s.bluete)}` : ""}</p>
    </section>`;

  // ---------- Aktueller Status ----------
  const kl = letzter("temp", "rf"), li = letzter("ppfd"), wa = letzter("wasser", "ec", "ph");
  const wert = (e, felder) => felder.filter(([k]) => typeof e[k] === "number").map(([k, n, st, ein]) => `${n} ${zahl(e[k], st)}${ein}`).join(" · ");
  const zeile = (sym, titel, e, felder, knopf) => `<li><span class="cp-sym" aria-hidden="true">${sym}</span><div><small>${titel}</small>
      <b>${e ? wert(e, felder) : `<span class="cp-punkt"></span>${t("Keine Daten", "No data")}`}</b>${e ? `<i>${vor(e.datum)}</i>` : ""}</div>${knopf}</li>`;
  const offen = (() => { const erl = s.erledigt || {}; return r.aufgaben.filter(a => !(erl[a.id] === heute || (a.einmal && erl[a.id])))[0] || null; })();
  const status = document.createElement("section");
  status.className = "cp-status";
  // Quelle: „live“ (Zeltwächter über Fernblick oder Bluetooth-Thermometer) oder „tagebuch“ (selbst eingetragen).
  // Gemerkt in grow-rechner:status-quelle; ohne Wahl: live, sobald Live-Werte da sind.
  const QKEY = "grow-rechner:status-quelle";
  let wahl = null; try { wahl = localStorage.getItem(QKEY); } catch (e) {}
  let live = null, bleStatus = "", ble = null;
  const svp = x => 0.6108 * Math.exp(17.27 * x / (x + 237.3));
  const vpdW = (tc, rh) => Math.max(0, svp(tc - 2) - svp(tc) * rh / 100);
  const vorMin = ms => { const m = Math.round((Date.now() - ms) / 60e3); return m <= 0 ? t("gerade eben", "just now") : m < 90 ? t(`vor ${m} Min.`, `${m} min ago`) : t(`vor ${Math.round(m / 60)} Std.`, `${Math.round(m / 60)} h ago`); };
  const quelle = () => wahl || (live ? "live" : "tagebuch");
  const knopf = (href, text) => `<a class="cp-mess" href="${href}">${text}</a>`;
  function malen() {
    const q = quelle(), tb = t("aus dem Tagebuch", "from your diary");
    const vonTb = e => e ? `${vor(e.datum)}${q === "live" ? " · " + tb : ""}` : "";
    const z = (sym, titel, inhalt, unter, kn) => `<li><span class="cp-sym" aria-hidden="true">${sym}</span><div><small>${titel}</small><b>${inhalt}</b>${unter ? `<i>${unter}</i>` : ""}</div>${kn}</li>`;
    const leer = `<span class="cp-punkt"></span>${t("Keine Daten", "No data")}`;
    let klima, licht;
    if (q === "live") {
      if (live) {
        const quelleName = live.von === "ble" ? t("Bluetooth", "Bluetooth") : t("Zeltwächter", "Tent guard");
        const alt = Date.now() - live.zeit > 15 * 60e3;
        klima = z("🌡️", t("Klima", "Climate"), `${zahl(live.temp, 1)} °C · ${zahl(live.rh, 0)} % · VPD ${zahl(vpdW(live.temp, live.rh), 2)}`,
          `<span class="cp-live${alt ? " alt" : ""}"></span>${alt ? "" : "Live · "}${quelleName} · ${vorMin(live.zeit)}`, knopf(L("klima"), "VPD"));
        licht = live.licht != null
          ? z("☀️", t("Licht", "Light"), live.licht ? t("Lampe an", "Light on") : t("Lampe aus", "Light off"), (li ? `PPFD ${zahl(li.ppfd, 0)} · ` : "") + vonTb(li) , knopf(L("licht"), "✦ " + t("Messen", "Measure")))
          : z("☀️", t("Licht", "Light"), li ? `PPFD ${zahl(li.ppfd, 0)}` : leer, vonTb(li), knopf(L("licht"), "✦ " + t("Messen", "Measure")));
      } else {
        klima = z("🌡️", t("Klima", "Climate"), bleStatus ? sicher(bleStatus) : `<span class="cp-punkt"></span>${t("Kein Live-Sensor verbunden", "No live sensor connected")}`,
          `<a href="${L("waechter")}">${t("Zeltwächter einrichten", "Set up tent guard")}</a>`, `<button type="button" class="cp-mess" data-cpq="ble">🔵 ${t("Verbinden", "Connect")}</button>`);
        licht = z("☀️", t("Licht", "Light"), li ? `PPFD ${zahl(li.ppfd, 0)}` : leer, vonTb(li), knopf(L("licht"), "✦ " + t("Messen", "Measure")));
      }
    } else {
      klima = z("🌡️", t("Klima", "Climate"), kl ? wert(kl, [["temp", "", 1, " °C"], ["rf", "", 0, " %"]]) : leer, vonTb(kl), knopf(kl ? L("klima") : L("tagebuch"), kl ? "VPD" : t("Eintragen", "Add")));
      licht = z("☀️", t("Licht", "Light"), li ? `PPFD ${zahl(li.ppfd, 0)}` : leer, vonTb(li), knopf(L("licht"), "✦ " + t("Messen", "Measure")));
    }
    const wasser = z("💧", t("Wasser & Nährstoffe", "Water & nutrients"), wa ? wert(wa, [["wasser", "", 1, " l"], ["ec", "EC", 1, ""], ["ph", "pH", 1, ""]]) : leer, vonTb(wa), knopf(wa ? L("duenger") : L("tagebuch"), wa ? t("Dünger", "Feed") : t("Eintragen", "Add")));
    const unter = q === "live" ? (live ? t("Live vom Sensor im Zelt", "Live from the sensor in your tent") : t("Verbinde einen Sensor für Live-Werte", "Connect a sensor for live readings"))
      : (kl || li || wa ? t("Letzte Werte aus deinem Tagebuch", "Latest values from your diary") : t("Noch keine Messdaten", "No readings yet"));
    status.innerHTML = `
    <div class="cp-kopf"><span class="cp-puls" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg></span>
      <div><h3>${t("Aktueller Status", "Current status")}</h3><small>${unter}</small></div></div>
    <div class="cp-quelle" role="group" aria-label="${t("Welche Werte zeigen?", "Which values to show?")}">
      <button type="button" data-cpq="live" aria-pressed="${q === "live"}">📡 ${t("Live-Sensor", "Live sensor")}</button>
      <button type="button" data-cpq="tagebuch" aria-pressed="${q === "tagebuch"}">✍️ ${t("Eingetragen", "My entries")}</button>
    </div>
    <ul>${klima}${licht}${wasser}</ul>`;
  }
  malen();
  status.addEventListener("click", async e => {
    const b = e.target.closest("[data-cpq]"); if (!b) return;
    const k = b.dataset.cpq;
    if (k === "live" || k === "tagebuch") { wahl = k; try { localStorage.setItem(QKEY, k); } catch (x) {} malen(); return; }
    if (k === "ble") {
      if (!window.BLE_SENSOR) await new Promise(ok => { const sc = document.createElement("script"); sc.src = (EN ? "../" : "") + "ble-sensor.js?v=1"; sc.onload = sc.onerror = ok; document.head.appendChild(sc); });
      if (!window.BLE_SENSOR) return;
      if (ble) ble.trennen();
      ble = await window.BLE_SENSOR.verbinden({ en: EN,
        beiWert: (temp, rh) => { live = { von: "ble", temp, rh, licht: live && live.von === "fern" ? live.licht : null, zeit: Date.now() }; bleStatus = ""; malen(); },
        beiStatus: (text, ok) => { if (!ok && !live) { bleStatus = text; malen(); } } });
    }
  });
  // Live-Werte vom Zeltwächter (zelt-jetzt.js meldet sie, sobald es sie geholt hat). Bluetooth hat Vorrang.
  const fernNehmen = d => { if (!d || d.temp == null || (live && live.von === "ble")) return; live = { von: "fern", temp: d.temp, rh: d.rh, licht: d.licht, zeit: d.zeit }; malen(); };
  document.addEventListener("zelt:live", e => fernNehmen(e.detail));
  fernNehmen(window.ZELT_LIVE);
  setInterval(() => { if (live && quelle() === "live") malen(); }, 60e3);
  const aktion = document.createElement("a");
  aktion.className = "cp-aktion"; aktion.href = "#ggPlatz";
  aktion.innerHTML = `<span class="cp-sym" aria-hidden="true">📅</span><div><small>${t("Nächste Aktion", "Next action")}</small><b>${offen ? sicher(offen.titel) : t("Für heute ist alles erledigt", "All done for today")}</b></div><span aria-hidden="true">›</span>`;

  const reiter = document.querySelector(".cockpit-reiter");
  const vorPlatz = platz;
  vorPlatz.parentNode.insertBefore(wrap, vorPlatz);
  vorPlatz.parentNode.insertBefore(status, vorPlatz);
  vorPlatz.parentNode.insertBefore(aktion, vorPlatz);
  const ueber = document.createElement("h2");
  ueber.className = "cp-ueber"; ueber.textContent = "✅ " + t("Heute zu tun", "To do today");
  vorPlatz.parentNode.insertBefore(ueber, vorPlatz);
  document.documentElement.classList.add("cp-an");
  if (reiter) reiter.classList.add("cp-reiter");

  // Foto: letztes Tagebuch-Foto zeigen
  const fotoE = [...ein].reverse().find(e => e.foto);
  if (fotoE && window.indexedDB) {
    const q = indexedDB.open("grow-rechner-fotos", 1);
    q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains("fotos")) q.result.createObjectStore("fotos"); };
    q.onsuccess = () => { try { const x = q.result.transaction("fotos").objectStore("fotos").get(fotoE.foto); x.onsuccess = () => { if (x.result) { const b = wrap.querySelector(".cp-bild"); b.classList.add("cp-hat-bild"); b.innerHTML = `<img src="${URL.createObjectURL(x.result)}" alt="${t("Letztes Foto", "Latest photo")}">`; } }; } catch (e) {} };
  }

  wrap.addEventListener("click", e => {
    const b = e.target.closest("[data-cp]"); if (!b) return;
    const k = b.dataset.cp;
    if (k === "foto") { const i = document.querySelector(".ck-foto input"); if (i) i.click(); else location.href = L("tagebuch"); }
    if (k === "erinnern") { const d = document.getElementById("ggErinnern"); if (d) { d.open = true; d.scrollIntoView({ block: "start", behavior: "smooth" }); } }
    if (k === "ende") { const d = document.getElementById("ggVerwalten"); if (d) { d.open = true; d.scrollIntoView({ block: "center", behavior: "smooth" }); } }
    if (k === "teilen") {
      const text = t(`${name}: Tag ${tage + 1}, ${r.phase.name}. Ernte in ca. ${bisErnte} Tagen.`, `${name}: day ${tage + 1}, ${r.phase.name}. Harvest in about ${bisErnte} days.`);
      if (navigator.share) navigator.share({ title: name, text, url: location.origin + "/" + (EN ? "en/" : "") }).catch(() => {});
      else location.href = L("tagebuch") + "#teilenKarte";
    }
  });

  const st = document.createElement("style");
  st.textContent = `
    .cp-an .gg-kopf{display:none}
    .cp-wrap{position:relative;margin:0 0 1rem}
    .cp-leiste{display:flex;justify-content:flex-end;gap:.15rem;margin:0 0 .7rem auto;width:max-content;padding:.3rem .5rem;border-radius:999px;background:var(--card,#18261c);border:1px solid var(--border)}
    .cp-leiste a,.cp-leiste button{display:grid;place-items:center;width:2.6rem;height:2.6rem;border-radius:50%;border:0;background:transparent;color:var(--text);cursor:pointer;padding:0}
    .cp-leiste a:hover,.cp-leiste button:hover{background:rgba(155,225,93,.12);color:var(--accent)}
    .cp-leiste svg{width:22px;height:22px}
    .cp-pflanze{border-radius:22px;padding:1.2rem 1.2rem 1rem;background:linear-gradient(160deg,#1f4a2c,#173822 60%,#132e1c);border:1px solid rgba(155,225,93,.18);box-shadow:0 14px 40px rgba(0,0,0,.35);color:#eef6ee}
    :root[data-theme="light"] .cp-pflanze{background:linear-gradient(160deg,#2f5e3b,#264d31);color:#f4efe4}
    .cp-oben{display:grid;grid-template-columns:1fr 38%;gap:.9rem;align-items:start}
    .cp-name h2{margin:0;font-size:1.65rem;line-height:1.15;color:inherit}
    .cp-sorte{margin:.25rem 0 0;opacity:.8;font-size:.95rem}
    .cp-chips{display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.7rem}
    .cp-chips span{font-size:.72rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;padding:.35rem .65rem;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.1)}
    .cp-bild{aspect-ratio:1;border-radius:16px;border:1px dashed rgba(255,255,255,.22);background:rgba(255,255,255,.05);color:rgba(255,255,255,.65);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.35rem;cursor:pointer;padding:0;overflow:hidden}
    .cp-bild-icon{width:30px;height:30px}.cp-bild small{font-size:.78rem}
    .cp-bild.cp-hat-bild{border-style:solid}.cp-bild img{width:100%;height:100%;object-fit:cover}
    .cp-drei{display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem;margin-top:1.1rem;padding-top:.9rem;border-top:1px solid rgba(255,255,255,.1)}
    .cp-drei small{display:block;font-size:.7rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#9be15d}
    .cp-drei b{display:block;font-size:1.05rem;margin-top:.2rem}.cp-drei i{display:block;font-style:normal;font-size:.78rem;opacity:.7;margin-top:.1rem}
    .cp-fortschritt{display:flex;align-items:baseline;gap:.5rem;margin:1rem 0 0;font-size:.82rem}
    .cp-fortschritt span{opacity:.75}.cp-fortschritt b{font-size:1.05rem;color:#9be15d}.cp-fortschritt i{font-style:normal;opacity:.7;margin-left:auto}
    .cp-zeit{display:flex;gap:3px;height:6px;margin:.45rem 0 .7rem}.cp-zeit span{border-radius:3px;background:rgba(255,255,255,.14)}
    .cp-zeit .cp-vorbei{background:rgba(155,225,93,.55)}.cp-zeit .cp-jetzt{background:#9be15d;box-shadow:0 0 10px rgba(155,225,93,.7)}
    .cp-keim{margin:0;font-size:.82rem;opacity:.75;display:flex;align-items:center;gap:.35rem}.cp-mini{width:15px;height:15px}
    .cp-status{border-radius:20px;padding:1rem 1.1rem;margin:0 0 .8rem;background:var(--card,#131d16);border:1.5px solid rgba(155,225,93,.75);box-shadow:0 0 0 4px rgba(155,225,93,.08),0 0 24px rgba(155,225,93,.15)}
    .cp-kopf{display:flex;gap:.75rem;align-items:center;padding-bottom:.8rem;border-bottom:1px solid var(--border)}
    .cp-kopf h3{margin:0;font-size:1rem;letter-spacing:.04em;text-transform:uppercase}.cp-kopf small{color:var(--muted);font-size:.84rem}
    .cp-puls{display:grid;place-items:center;width:2.4rem;height:2.4rem;border-radius:12px;background:rgba(155,225,93,.12);color:var(--accent)}.cp-puls svg{width:20px;height:20px}
    .cp-status ul{list-style:none;margin:0;padding:0}
    .cp-status li{display:grid;grid-template-columns:1.8rem 1fr auto;gap:.6rem;align-items:center;padding:.7rem 0;border-bottom:1px solid var(--border)}
    .cp-status li:last-child{border-bottom:0;padding-bottom:0}
    .cp-sym{font-size:1.15rem;text-align:center}
    .cp-status small,.cp-aktion small{display:block;font-size:.7rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
    .cp-status b{display:block;font-size:1rem;margin-top:.1rem}.cp-status i{display:block;font-style:normal;font-size:.78rem;line-height:1.4;margin-top:.15rem;color:var(--muted)}
    .cp-punkt{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--muted);margin:0 .45rem .15rem 0}
    .cp-mess{font-size:.82rem;font-weight:700;color:var(--accent);text-decoration:none;padding:.35rem .75rem;border-radius:999px;background:rgba(155,225,93,.12);white-space:nowrap}
    .cp-quelle{display:grid;grid-template-columns:1fr 1fr;gap:.3rem;margin:.8rem 0 .2rem;padding:.25rem;border-radius:999px;background:rgba(155,225,93,.08);border:1px solid var(--border)}
    .cp-quelle button{border:0;border-radius:999px;padding:.5rem .4rem;font:inherit;font-size:.85rem;font-weight:700;background:transparent;color:var(--muted);cursor:pointer}
    .cp-quelle button[aria-pressed="true"]{background:var(--accent);color:#0d1a10}
    :root[data-theme="light"] .cp-quelle button[aria-pressed="true"]{color:#fff}
    .cp-status i a{color:var(--accent)}
    button.cp-mess{border:0;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer}
    .cp-live{display:inline-block;width:7px;height:7px;border-radius:50%;background:#4cd964;box-shadow:0 0 6px #4cd964;margin:0 .4rem .1rem 0}.cp-live.alt{background:#e0a84f;box-shadow:none}
    .cp-aktion{display:grid;grid-template-columns:1.8rem 1fr auto;gap:.6rem;align-items:center;padding:.85rem 1.1rem;margin:0 0 1.4rem;border-radius:18px;background:var(--card,#131d16);border:1px solid var(--border);color:var(--text);text-decoration:none}
    .cp-aktion b{display:block;margin-top:.1rem}.cp-aktion>span:last-child{font-size:1.4rem;color:var(--muted)}
    .cp-ueber{margin:0 0 .6rem;font-size:1.2rem}
    @media (min-width:900px){.cp-name h2{font-size:2rem}}`;
  document.head.appendChild(st);
})();
