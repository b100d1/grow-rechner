// ============================================================
// GROW-RECHNER – Mein Bereich (mein-bereich.html / en/my-area.html)
// Einstellungen (Hell/Dunkel, Einfach/Profi) und ein Überblick, was in diesem Browser gespeichert ist.
// Liest nur. Ändert keine Grow-Daten. Schreibt nur grow-rechner:thema und grow-rechner:modus
// (dieselben Schlüssel wie der Schalter in der Kopfleiste und im Rechner-Menü).
// ============================================================
(function () {
  "use strict";
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const $ = id => document.getElementById(id);
  const zahl = n => n.toLocaleString(EN ? "en" : "de");

  // ---------- Hell / Dunkel ----------
  const themaJetzt = () => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
  function themaZeigen() {
    document.querySelectorAll("[data-thema]").forEach(b => b.setAttribute("aria-pressed", b.dataset.thema === themaJetzt()));
  }
  document.querySelectorAll("[data-thema]").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.thema === themaJetzt()) return;
    const k = document.querySelector(".thema-knopf");   // gleicher Weg wie der Knopf oben (mit Animation)
    if (k) k.click();
    else { document.documentElement.dataset.theme = b.dataset.thema; try { localStorage.setItem("grow-rechner:thema", b.dataset.thema); } catch (e) {} }
    setTimeout(themaZeigen, 30);
  }));
  new MutationObserver(themaZeigen).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  themaZeigen();

  // ---------- Einfach / Profi (menue.js kümmert sich um das Umschalten, hier nur Anzeige) ----------
  function modusZeigen() {
    const m = document.documentElement.dataset.modus || "profi";
    document.querySelectorAll(".mb-wahl [data-modus]").forEach(b => b.setAttribute("aria-pressed", b.dataset.modus === m));
  }
  document.querySelectorAll(".mb-wahl [data-modus]").forEach(b => b.addEventListener("click", () => {
    const m = b.dataset.modus;
    const gleich = document.querySelector(`.modus-schalter button[data-modus="${m}"]`);
    if (gleich) gleich.click();
    else { document.documentElement.dataset.modus = m; try { localStorage.setItem("grow-rechner:modus", m); } catch (e) {} }
    modusZeigen();
  }));
  new MutationObserver(modusZeigen).observe(document.documentElement, { attributes: true, attributeFilter: ["data-modus"] });
  modusZeigen();

  // ---------- Was ist gespeichert? ----------
  const tb = lies("grow-rechner:tagebuch2") || {};
  const grows = Array.isArray(tb.grows) ? tb.grows : [];
  const eintraege = Array.isArray(tb.eintraege) ? tb.eintraege : [];
  const guide = lies("grow-rechner:guide");
  const laeuft = !!(guide && guide.start && !guide.beendet && !guide.geloescht);
  const fav = lies("grow-rechner:startseite-" + (EN ? "en" : "de"));
  let schluessel = 0, bytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!/^grow-rechner:/.test(k || "")) continue;
      schluessel++; bytes += (k.length + (localStorage.getItem(k) || "").length) * 2;
    }
  } catch (e) {}
  const kachel = (n, txt) => `<li><b>${n}</b>${txt}</li>`;
  const liste = $("mbDaten");
  function datenZeigen(fotos) {
    liste.innerHTML = [
      kachel(laeuft ? "1" : "0", t("laufender Grow im Cockpit", "running grow in the cockpit")),
      kachel(zahl(grows.length), grows.length === 1 ? t("Grow im Tagebuch", "grow in the diary") : t("Grows im Tagebuch", "grows in the diary")),
      kachel(zahl(eintraege.length), eintraege.length === 1 ? t("Tagebuch-Eintrag", "diary entry") : t("Tagebuch-Einträge", "diary entries")),
      fotos == null ? "" : kachel(zahl(fotos), fotos === 1 ? t("Foto", "photo") : t("Fotos", "photos")),
      kachel(zahl(Array.isArray(fav) ? fav.length : 0), t("Favoriten auf der Startseite", "favourites on the start page"))
    ].join("");
  }
  datenZeigen(null);
  const kb = Math.round(bytes / 1024);
  $("mbSpeicher").textContent = schluessel
    ? t(`Belegt: etwa ${zahl(kb)} KB in ${schluessel} Speicherfeldern, dazu die Fotos.`, `In use: about ${zahl(kb)} KB in ${schluessel} storage slots, plus photos.`)
    : t("In diesem Browser ist noch nichts gespeichert.", "Nothing is stored in this browser yet.");

  // Fotos zählen, nur wenn die Foto-Datenbank schon existiert (sonst würde open() eine leere anlegen)
  if (window.indexedDB && indexedDB.databases) {
    indexedDB.databases().then(dbs => {
      if (!dbs.some(d => d.name === "grow-rechner-fotos")) return datenZeigen(0);
      const r = indexedDB.open("grow-rechner-fotos");
      r.onsuccess = () => {
        const db = r.result;
        if (!db.objectStoreNames.contains("fotos")) { db.close(); return; }
        const z = db.transaction("fotos").objectStore("fotos").count();
        z.onsuccess = () => { datenZeigen(z.result); db.close(); };
        z.onerror = () => db.close();
      };
    }).catch(() => {});
  }

  // ---------- Benachrichtigungen und App ----------
  const pushStunde = (() => { try { return localStorage.getItem("grow-rechner:push-stunde"); } catch (e) { return null; } })();
  const kannPush = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  $("mbPush").textContent = !kannPush ? t("Dieser Browser kann keine Push-Nachrichten.", "This browser can't receive push messages.")
    : pushStunde ? t(`An, jeden Morgen um ${pushStunde} Uhr.`, `On, every morning at ${pushStunde}:00.`)
    : Notification.permission === "denied" ? t("Mitteilungen sind im Browser blockiert.", "Notifications are blocked in the browser.")
    : t("Aus. Im Cockpit einschalten, dann kommen jeden Morgen deine Aufgaben aufs Handy.", "Off. Turn it on in the cockpit to get your tasks every morning.");
  const alsApp = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent);
  $("mbApp").textContent = alsApp ? t("Läuft als App. Funktioniert auch offline.", "Running as an app. Works offline too.")
    : ios ? t("Im Teilen-Menü (□↑) „Zum Home-Bildschirm“ wählen. Dann bleiben deine Daten sicherer und alles geht offline.", "In the share menu (□↑) choose “Add to Home Screen”. Your data stays safer and everything works offline.")
    : t("Im Browser-Menü „App installieren“ oder „Zum Startbildschirm“ wählen. Dann geht alles auch offline.", "Choose “Install app” or “Add to Home screen” in the browser menu. Then everything works offline.");

  // ---------- Alles kostenlos (funktionen.js) ----------
  const frei = document.getElementById("mbFrei");
  if (frei && window.GR_FUNKTIONEN) {
    frei.innerHTML = GR_FUNKTIONEN.liste(EN).filter(f => EN ? f.name !== "partnerlinks" : true)
      .map(f => `<li><span aria-hidden="true">${f.frei ? "✓" : "•"}</span>${f.text.replace(/[&<>]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[z]))}</li>`).join("");
    const st = document.createElement("style");
    st.textContent = ".mb-frei{list-style:none;margin:.4rem 0 0;padding:0;display:grid;gap:.35rem}.mb-frei li{display:flex;gap:.5rem;font-size:.92rem}.mb-frei span{color:var(--accent);font-weight:700}.mb-text{color:var(--muted);font-size:.92rem;margin:.2rem 0 .4rem}";
    document.head.appendChild(st);
  }
})();
