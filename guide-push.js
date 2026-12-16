// ============================================================
// GROW-RECHNER – Grow-Guide als tägliche Push-Nachricht (DE + EN)
// ============================================================
// Meldet den Browser beim Push-Worker (push-worker/) an. Gespeichert wird dort nur
// die anonyme Push-Adresse und die Uhrzeit. Den Text baut sw.js auf dem Handy aus
// den Guide-Daten, die grow-guide.js lokal ablegt.
// ============================================================
(function () {
  "use strict";
  const box = document.getElementById("ggPush");
  if (!box) return;
  const EN = document.documentElement.lang === "en";
  const WORKER = "https://grow-rechner-push.grow-rechner-ki.workers.dev";
  const VAPID = "BE7S5UBIbkDFAnQkZ1sbBz2E7Zeim7cXEI63qFEpppiaEjbezKJ8bsM28QuuExwP4p0FU1VoN7elnFJATNEavV4";
  const KEY = "grow-rechner:push-stunde";
  const T = EN ? {
    an: "Turn on push notification", aus: "Turn off", test: "Send test notification", zeit: "Time", aktiv: "✅ Push notification is on. Every morning at",
    uhr: "", kein: "Your browser doesn't support push notifications.", ios: "On iPhone: first add this page to your home screen (share button □↑ → “Add to Home Screen”), open it from the icon and turn the notification on there.",
    abgelehnt: "Notifications are blocked. Allow them in your browser or phone settings for grow-rechner.com.", fehler: "That didn't work. Please try again later.", testOk: "Test sent. It should arrive in a few seconds.",
    ohneGuide: "Set up your Grow Guide above first, so the notification knows your grow.", warte: "One moment …", gespeichert: "Saved.",
    s1: "Step 1 of 3: please allow notifications. Tap “Allow” at the top. If you only see a small bell 🔔 in the address bar, tap it and choose “Allow”.",
    s2: "Step 2 of 3: connecting to your phone …", s3: "Step 3 of 3: saving …",
    f2: "Step 2 got stuck: the phone's background service won't start. Please reload the page and try again.", f3: "Step 2 got stuck: your browser's push service isn't responding. Is Chrome allowed to send notifications in your phone settings?", f4: "Step 3 failed: our server can't be reached right now. Please try again later."
  } : {
    an: "Push-Nachricht einschalten", aus: "Ausschalten", test: "Test-Nachricht senden", zeit: "Uhrzeit", aktiv: "✅ Push-Nachricht ist an. Jeden Morgen um",
    uhr: " Uhr", kein: "Dein Browser kann keine Push-Nachrichten.", ios: "Auf dem iPhone: Leg die Seite zuerst auf den Home-Bildschirm (Teilen-Knopf □↑ → „Zum Home-Bildschirm“), öffne sie über das Symbol und schalte die Nachricht dort ein.",
    abgelehnt: "Mitteilungen sind blockiert. Erlaube sie in den Einstellungen von Browser oder Handy für grow-rechner.com.", fehler: "Das hat nicht geklappt. Bitte später noch einmal versuchen.", testOk: "Test verschickt. Er sollte in ein paar Sekunden ankommen.",
    ohneGuide: "Richte oben zuerst deinen Grow-Guide ein, damit die Nachricht deinen Grow kennt.", warte: "Einen Moment …", gespeichert: "Gespeichert.",
    s1: "Schritt 1 von 3: Bitte Mitteilungen erlauben. Tippe oben auf „Zulassen“. Siehst du nur eine kleine Glocke 🔔 in der Adressleiste, tippe darauf und wähle „Zulassen“.",
    s2: "Schritt 2 von 3: Verbinde mit deinem Handy …", s3: "Schritt 3 von 3: Speichern …",
    f2: "Schritt 2 hängt: Der Hintergrunddienst auf dem Handy startet nicht. Bitte Seite neu laden und noch einmal versuchen.", f3: "Schritt 2 hängt: Der Push-Dienst deines Browsers antwortet nicht. Darf Chrome in den Handy-Einstellungen Mitteilungen senden?", f4: "Schritt 3 hat nicht geklappt: Unser Server ist gerade nicht erreichbar. Bitte später noch einmal versuchen."
  };
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const alsApp = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const kann = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const swUrl = new URL((EN ? "../" : "") + "sw.js", location.href).href;
  const utcStunde = h => { const d = new Date(); d.setHours(h, 0, 0, 0); return d.getUTCHours(); };
  const keyBytes = s => { const b = atob(s.replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(b, c => c.charCodeAt(0)); };
  const lesen = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const merken = v => { try { v === null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, v); } catch (e) {} };
  const guideDa = () => { try { const s = JSON.parse(localStorage.getItem("grow-rechner:guide")); return !!(s && (s.start || (s.trocknung && !s.trocknung.aus))); } catch (e) { return false; } };

  const ui = document.createElement("div");
  box.appendChild(ui);
  const meldung = (txt, gut) => { const m = ui.querySelector(".gp-meldung"); if (m) { m.textContent = txt; m.style.color = gut ? "var(--accent)" : ""; } };

  const frist = (versprechen, ms, fehler) => Promise.race([versprechen, new Promise((_, nein) => setTimeout(() => nein(new Error(fehler)), ms))]);
  async function reg() { return (await navigator.serviceWorker.getRegistration(swUrl)) || navigator.serviceWorker.register(swUrl); }
  // Warten, bis der Service Worker aktiv ist (ohne serviceWorker.ready, das bei fremdem Scope ewig wartet)
  function aktiv(r) {
    if (r.active) return Promise.resolve(r);
    const sw = r.installing || r.waiting;
    return new Promise((ja, nein) => {
      if (!sw) return nein(new Error("f2"));
      sw.addEventListener("statechange", () => { if (sw.state === "activated") ja(r); else if (sw.state === "redundant") nein(new Error("f2")); });
    });
  }
  async function abo() { const r = await navigator.serviceWorker.getRegistration(swUrl); return r && r.pushManager.getSubscription(); }
  async function post(pfad, daten) {
    const r = await fetch(WORKER + pfad, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(daten) });
    return r.json().catch(() => ({ ok: false }));
  }

  function zeichne(sub) {
    if (!kann) { ui.innerHTML = '<p class="ideal" style="text-align:left">' + (ios && !alsApp ? T.ios : T.kein) + "</p>"; return; }
    const h = Number(lesen() || 7);
    const optionen = Array.from({ length: 18 }, (_, i) => i + 5).map(i => '<option value="' + i + '"' + (i === h ? " selected" : "") + ">" + String(i).padStart(2, "0") + ":00</option>").join("");
    ui.innerHTML = (sub ? '<p style="margin:0 0 .8rem;font-weight:600">' + T.aktiv + " " + String(h).padStart(2, "0") + ":00" + T.uhr + ".</p>" : "") +
      '<div class="eingaben"><div><label for="gpZeit">' + T.zeit + '</label><select id="gpZeit">' + optionen + "</select></div></div>" +
      '<p style="display:flex;flex-wrap:wrap;gap:.5rem;margin:.9rem 0 .4rem">' +
      (sub ? '<button type="button" data-gp="test">' + T.test + '</button><button type="button" class="zuruecksetzen" data-gp="aus">' + T.aus + "</button>"
           : '<button type="button" data-gp="an" style="background:var(--accent);color:#0b120d;border-color:var(--accent);font-weight:700">' + T.an + "</button>") + "</p>" +
      (ios && !alsApp && !sub ? '<p class="ideal" style="text-align:left">' + T.ios + "</p>" : "") +
      (!guideDa() ? '<p class="ideal" style="text-align:left">' + T.ohneGuide + "</p>" : "") +
      '<p class="gp-meldung ideal" style="text-align:left;margin:0" aria-live="polite"></p>';
  }

  async function einschalten() {
    const h = Number(document.getElementById("gpZeit").value);
    if (Notification.permission !== "granted") {
      meldung(T.s1);
      const erlaubt = await Notification.requestPermission();
      if (erlaubt !== "granted") { meldung(T.abgelehnt); return; }
    }
    try {
      meldung(T.s2);
      const r = await frist(reg().then(aktiv), 20000, "f2");
      const sub = (await r.pushManager.getSubscription()) || await frist(r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID) }), 20000, "f3");
      meldung(T.s3);
      const a = await frist(post("/abo", { sub: sub.toJSON(), stunde: utcStunde(h) }), 15000, "f4").catch(() => ({ ok: false }));
      if (!a.ok) { meldung(T.f4); return; }
      merken(String(h)); zeichne(sub); meldung(T.gespeichert, true);
    } catch (x) {
      const k = /^f[234]$/.test(x.message) ? x.message : (x.name === "NotAllowedError" ? "abgelehnt" : "f3");
      meldung(T[k] + (k === "f3" && x.message && x.message !== "f3" ? " (" + x.message + ")" : ""));
    }
  }

  ui.addEventListener("click", async e => {
    const k = e.target.dataset && e.target.dataset.gp;
    if (!k) return;
    e.target.disabled = true;
    try {
      if (k === "an") await einschalten();
      else if (k === "test") { const s = await abo(); const a = s && await post("/test", { endpoint: s.endpoint }); meldung(a && a.ok ? T.testOk : (a && a.fehler) || T.fehler, a && a.ok); }
      else if (k === "aus") { const s = await abo(); if (s) { await post("/abo/loeschen", { endpoint: s.endpoint }).catch(() => {}); await s.unsubscribe(); } merken(null); zeichne(null); }
    } catch (x) { meldung(T.fehler); }
    e.target.disabled = false;
  });
  ui.addEventListener("change", async e => {
    if (e.target.id !== "gpZeit") return;
    const s = await abo().catch(() => null);
    if (!s) return;
    const h = Number(e.target.value);
    const a = await post("/abo", { sub: s.toJSON(), stunde: utcStunde(h) }).catch(() => ({}));
    if (a.ok) { merken(String(h)); zeichne(s); meldung(T.gespeichert, true); } else meldung(T.fehler);
  });

  // Nach dem Einrichten des Guides den Hinweis oben aktualisieren
  const gp = document.getElementById("ggPlatz");
  if (gp) gp.addEventListener("click", e => { if (/^(los|speichern)$/.test(e.target.dataset && e.target.dataset.gg || "")) setTimeout(async () => zeichne(kann ? await abo().catch(() => null) : null), 50); });

  // Beim Öffnen: Status zeigen und Uhrzeit nachziehen (z. B. nach Sommer-/Winterzeit)
  (async () => {
    let s = null;
    if (kann) { try { s = await abo(); } catch (e) {} }
    zeichne(s);
    if (s && lesen()) post("/abo", { sub: s.toJSON(), stunde: utcStunde(Number(lesen())) }).catch(() => {});
  })();
})();
