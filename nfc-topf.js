// ============================================================
// GROW-RECHNER – NFC-Sticker / QR am Topf (DE + EN)
// Jeder Grow bekommt einen eigenen Link (tagebuch.html#topf=<id>). Auf einen NFC-Sticker
// geschrieben (oder als QR ausgedruckt) öffnet er das Tagebuch genau dieses Grows mit
// Schnellknöpfen: „Gegossen“, „Eintrag einsprechen“, „Eintrag schreiben“.
// Muss VOR tagebuch.js geladen werden (setzt den aktiven Grow aus dem Link).
// ============================================================
(function () {
  "use strict";
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const m = location.hash.match(/^#topf=([a-z0-9]+)/i);
  const topfId = m ? m[1] : null;
  if (topfId) { try { localStorage.setItem("grow-rechner:tagebuch2-aktiv", topfId); } catch (e) {} }

  const heute = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const link = id => "https://grow-rechner.com/" + (EN ? "en/diary.html" : "tagebuch.html") + "#topf=" + id;

  function schnellPanel(g) {
    const p = document.createElement("div");
    p.id = "topfPanel";
    p.style.cssText = "position:fixed;left:12px;right:12px;bottom:84px;z-index:60;padding:1rem 1.1rem;border-radius:20px;background:rgba(14,22,17,.97);border:1px solid rgba(155,225,93,.55);box-shadow:0 20px 60px rgba(0,0,0,.6)";
    const tag = TAGEBUCH.tageSeit(g.start, heute()) + 1;
    p.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem">
        <strong>🌱 ${String(g.name).replace(/[<>&]/g, "")} · ${t("Tag", "day")} ${tag}</strong>
        <button type="button" id="topfZu" aria-label="${t("Schließen", "Close")}" style="background:none;border:0;color:inherit;font-size:1.4rem;cursor:pointer">×</button></div>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.7rem">
        <button type="button" class="teilen-knopf" id="topfGegossen">💧 ${t("Gegossen", "Watered")}</button>
        <button type="button" id="topfSprechen">🎤 ${t("Einsprechen", "Speak")}</button>
        <button type="button" id="topfSchreiben">📝 ${t("Eintrag schreiben", "Write entry")}</button></div>
      <p id="topfInfo" class="ideal" style="margin:.6rem 0 0;font-size:.85rem" aria-live="polite"></p>`;
    document.body.appendChild(p);
    const zu = () => { p.remove(); history.replaceState(null, "", location.pathname); };
    p.querySelector("#topfZu").onclick = zu;
    p.querySelector("#topfGegossen").onclick = async () => {
      const ok = await TAGEBUCH.eintragHinzufuegen({ notiz: "💧 " + t("Gegossen (per Sticker)", "Watered (via sticker)"), quelle: "nfc" });
      try { const s = JSON.parse(localStorage.getItem("grow-rechner:guide") || "null"); if (s) { s.giessZuletzt = heute(); localStorage.setItem("grow-rechner:guide", JSON.stringify(s)); } } catch (e) {}
      p.querySelector("#topfInfo").textContent = ok ? "✅ " + t("Eingetragen. Gieß-Erinnerung ist zurückgesetzt.", "Saved. Watering reminder reset.") : t("Das hat nicht geklappt.", "That didn't work.");
      if (ok) setTimeout(zu, 1800);
    };
    const zumFormular = () => { const e = document.getElementById("eNotiz"); if (e) e.closest("section").scrollIntoView({ behavior: "smooth" }); zu(); };
    p.querySelector("#topfSchreiben").onclick = zumFormular;
    p.querySelector("#topfSprechen").onclick = () => { zumFormular(); setTimeout(() => { const k = document.getElementById("spKnopf"); if (k) k.click(); }, 500); };
  }

  function karteZeigen() {
    const karte = document.getElementById("nfcKarte");
    if (!karte || !window.TAGEBUCH) return;
    const g = TAGEBUCH.grow();
    if (!g) { karte.hidden = true; return; }
    if (karte.dataset.grow === g.id) return;
    karte.dataset.grow = g.id;
    const l = link(g.id), kannNfc = "NDEFReader" in window;
    karte.innerHTML = `<h2>📲 ${t("Sticker für deinen Topf", "Sticker for your pot")}</h2>
      <p class="ideal" style="margin-top:0">${t("Kleb einen NFC-Sticker an Topf oder Zelt (gibt es für ein paar Cent). Handy dranhalten, und dieser Grow öffnet sich mit dem Knopf „Gegossen“. Ohne App. Statt NFC geht auch der QR-Code zum Ausdrucken.", "Stick an NFC tag on your pot or tent (costs a few cents). Hold your phone to it and this grow opens with a “Watered” button. No app. Instead of NFC you can print the QR code.")}</p>
      <div style="display:flex;gap:1rem;flex-wrap:wrap;align-items:center">
        <div id="nfcQr" style="background:#fff;padding:8px;border-radius:12px;line-height:0"></div>
        <div style="flex:1;min-width:200px">
          <input id="nfcLink" readonly value="${l}" style="width:100%;font-size:.85rem" onclick="this.select()">
          <p style="display:flex;gap:.5rem;flex-wrap:wrap;margin:.6rem 0 0">
            ${kannNfc ? `<button type="button" class="teilen-knopf" id="nfcSchreiben">📲 ${t("Auf Sticker schreiben", "Write to sticker")}</button>` : ""}
            <button type="button" id="nfcKopieren">${t("Link kopieren", "Copy link")}</button></p>
          <p class="ideal" id="nfcInfo" style="margin:.5rem 0 0;font-size:.85rem">${kannNfc ? t("Tippen, dann den Sticker hinten ans Handy halten.", "Tap, then hold the sticker to the back of your phone.") : t("Dein Browser kann keine Sticker beschreiben (geht in Chrome auf Android). Alternativ: Gratis-App „NFC Tools“, Datensatz „URL“ hinzufügen, Link einfügen, schreiben.", "Your browser can't write tags (works in Chrome on Android). Or use the free app “NFC Tools”: add a “URL” record, paste the link, write.")}</p>
        </div></div>`;
    try { const q = qrcode(0, "M"); q.addData(l); q.make(); karte.querySelector("#nfcQr").innerHTML = q.createSvgTag({ cellSize: 3, margin: 1 }); } catch (e) {}
    karte.querySelector("#nfcKopieren").onclick = () => { navigator.clipboard && navigator.clipboard.writeText(l); karte.querySelector("#nfcInfo").textContent = "✅ " + t("Link kopiert.", "Link copied."); };
    const s = karte.querySelector("#nfcSchreiben");
    if (s) s.onclick = async () => {
      try { const w = new NDEFReader(); karte.querySelector("#nfcInfo").textContent = t("Sticker jetzt ans Handy halten …", "Hold the sticker to your phone now …"); await w.write({ records: [{ recordType: "url", data: l }] }); karte.querySelector("#nfcInfo").textContent = "✅ " + t("Sticker beschrieben! Einmal testen: Handy sperren, entsperren, dranhalten.", "Sticker written! Test it: lock, unlock, hold the phone to it."); }
      catch (e) { karte.querySelector("#nfcInfo").textContent = t("Hat nicht geklappt. NFC am Handy einschalten und nochmal versuchen.", "Didn't work. Turn on NFC on your phone and try again."); }
    };
    karte.hidden = false;
  }

  window.addEventListener("load", () => {
    karteZeigen();
    document.addEventListener("click", () => setTimeout(() => { const k = document.getElementById("nfcKarte"); if (k) { k.dataset.grow = TAGEBUCH.grow() && k.dataset.grow === TAGEBUCH.grow().id ? k.dataset.grow : ""; } karteZeigen(); }, 400));
    if (topfId && window.TAGEBUCH) { const g = TAGEBUCH.grow(); if (g && g.id === topfId) schnellPanel(g); }
  });
})();
