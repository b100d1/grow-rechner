// ============================================================
// GROW-RECHNER – Teilen per WhatsApp & Co. (wird von menue.js auf jeder Seite nachgeladen)
// ============================================================
// Rechner: ergänzt die "Ergebnis teilen"-Leiste um einen WhatsApp-Knopf (Link mit den eigenen Werten).
// Andere Seiten: kleine Leiste "Seite teilen" (Handy-Teilen, WhatsApp, Facebook, Telegram, Link kopieren) vor "Passt dazu".
// Es wird nichts gesendet, bevor jemand tippt.
// ============================================================
(function () {
  "use strict";
  const EN = document.documentElement.lang === "en";
  const pfad = location.pathname.replace(/^\/(en\/)?/, "").replace(/\.html$/, "");
  if (/^(index|impressum|datenschutz|privacy|404|newsletter-bestaetigen|newsletter-danke|grow-ansehen|shared-grow|einbetten|)$/.test(pfad)) return;
  const T = EN ? { fb: "📘 Facebook", mehr: "📤 Share …", wa: "💬 WhatsApp", tg: "✈️ Telegram", kopie: "🔗 Copy link", ok: "✓ Link copied", titel: "Found this useful? Share it", text: "Look at this: " }
               : { fb: "📘 Facebook", mehr: "📤 Teilen …", wa: "💬 WhatsApp", tg: "✈️ Telegram", kopie: "🔗 Link kopieren", ok: "✓ Link kopiert", titel: "Hilfreich? Teil die Seite", text: "Schau mal: " };
  const titel = () => document.title.split(" | ")[0];
  const ergebnisUrl = () => window.GrowWerte ? location.origin + location.pathname + "?" + window.GrowWerte.lesen() : location.origin + location.pathname;
  const seitenUrl = () => location.origin + location.pathname;
  const knopf = (text, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = "teilen-knopf"; b.textContent = text; b.addEventListener("click", fn); return b; };
  const oeffne = url => window.open(url, "_blank", "noopener");
  const facebook = url => oeffne("https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url));
  // Teilen-Menü des Handys (Facebook-App, Instagram, Signal …), nur wo es das gibt
  const nativ = url => navigator.share ? knopf(T.mehr, () => navigator.share({ title: titel(), url }).catch(() => {})) : null;

  function rechner(leiste) {
    if (leiste.querySelector(".teilen-wa")) return;
    const b = knopf(T.wa, () => oeffne("https://wa.me/?text=" + encodeURIComponent(T.text + titel() + "\n" + ergebnisUrl())));
    b.classList.add("teilen-wa");
    leiste.insertBefore(b, leiste.querySelector(".teilen-info"));
    leiste.insertBefore(knopf(T.fb, () => facebook(ergebnisUrl())), leiste.querySelector(".teilen-info"));
    // Nur „Ergebnis teilen“ bleibt ein großer Knopf, die übrigen sind schlicht (weniger Ablenkung vom Ergebnis)
    leiste.querySelectorAll(".teilen-knopf").forEach((b, i) => { if (i) b.classList.add("teilen-neben"); });
    stil();
  }
  function stil() {
    if (document.getElementById("teilenNebenStil")) return;
    const st = document.createElement("style"); st.id = "teilenNebenStil";
    st.textContent = `:root .teilen-knopf.teilen-neben.teilen-neben{background:transparent;color:var(--accent);border:1px solid var(--border);box-shadow:none;font-size:.88rem;padding:.45rem .85rem}
      :root .teilen-knopf.teilen-neben.teilen-neben:hover{border-color:var(--accent);background:rgba(155,225,93,.08)}
      .teilen-seite{padding-top:1rem;padding-bottom:1rem}.teilen-seite p{font-size:.95rem}`;
    document.head.appendChild(st);
  }

  function seite() {
    const main = document.querySelector("main");
    if (!main || document.querySelector(".teilen-seite")) return;
    const box = document.createElement("section");
    box.className = "card teilen-seite";
    box.innerHTML = `<p style="margin:0 0 .7rem;font-weight:700">${T.titel}</p><div class="teilen-leiste" style="margin-top:0"></div><span class="teilen-info" aria-live="polite"></span>`;
    const l = box.querySelector(".teilen-leiste"), info = box.querySelector(".teilen-info");
    const n = nativ(seitenUrl());
    if (n) l.append(n);
    l.append(
      knopf(T.wa, () => oeffne("https://wa.me/?text=" + encodeURIComponent(T.text + titel() + "\n" + seitenUrl()))),
      knopf(T.fb, () => facebook(seitenUrl())),
      knopf(T.tg, () => oeffne("https://t.me/share/url?url=" + encodeURIComponent(seitenUrl()) + "&text=" + encodeURIComponent(titel()))),
      knopf(T.kopie, async () => { try { await navigator.clipboard.writeText(seitenUrl()); info.textContent = T.ok; } catch (e) { prompt("", seitenUrl()); } setTimeout(() => info.textContent = "", 3000); }));
    l.querySelectorAll(".teilen-knopf").forEach(b => b.classList.add("teilen-neben")); stil();
    const vor = main.querySelector(".passt-dazu") || main.querySelector(".faq");
    vor ? vor.parentNode.insertBefore(box, vor) : main.appendChild(box);
  }

  function los() {
    const leiste = document.querySelector(".card .teilen-leiste:not(.teilen-seite .teilen-leiste)");
    if (leiste) rechner(leiste); else seite();
  }
  if (document.readyState === "complete") los(); else window.addEventListener("load", los);
})();
