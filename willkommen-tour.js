// ============================================================
// GROW-RECHNER – Willkommen beim allerersten Besuch (DE + EN)
// Kleine Karte unten: was die Seite kann, in 3 Schritten, mit „Grow starten“.
// Nur einmal pro Gerät (grow-rechner:willkommen). Nicht im Assistenten, im Cockpit,
// in eingebetteten Rechnern und auf Rechtsseiten. Kommt nach ein paar Sekunden oder beim ersten Scrollen,
// damit sie nicht sofort über dem Rechner hängt, den jemand bei Google gesucht hat.
// Wird von menue.js nachgeladen.
// ============================================================
(function () {
  "use strict";
  const KEY = "grow-rechner:willkommen";
  if (window.top !== window) return;                                   // eingebettet
  if (/(impressum|datenschutz|privacy|404|einbetten|embed)/.test(location.pathname)) return;
  if (document.getElementById("assistent") || document.getElementById("ggPlatz")) return;   // Assistent / Cockpit haben eigene Hilfen
  try {
    if (localStorage.getItem(KEY)) return;
    // Wer schon einen Grow, ein Tagebuch oder einen Plan angelegt hat, ist nicht neu (gleiche Prüfung wie Einfach/Profi in menue.js)
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || "";
      if (/^grow-rechner:(tagebuch2|tagebuch|guide|profil)$|^grow-rechner:\/.*:an$/.test(k)) { localStorage.setItem(KEY, "alt"); return; }
    }
  } catch (e) { return; }

  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const inEn = location.pathname.includes("/en/");
  const basis = EN ? (inEn ? "" : "en/") : (inEn ? "../" : "");
  const L = (de, en) => basis + (EN ? en : de);

  let gezeigt = false;
  function zeigen() {
    if (gezeigt || document.querySelector(".nk-box")) return;
    gezeigt = true;
    try { localStorage.setItem(KEY, "1"); } catch (e) {}
    const box = document.createElement("aside");
    box.className = "wk-box"; box.setAttribute("role", "dialog"); box.setAttribute("aria-labelledby", "wkTitel");
    box.innerHTML = `<button type="button" class="wk-zu" aria-label="${t("Schließen", "Close")}">✕</button>
      <b class="wk-titel" id="wkTitel">👋 ${t("Neu hier? So hilft dir der Grow-Rechner", "New here? Here is how Grow Calculator helps")}</b>
      <p class="wk-unter">${t("Kostenlos, ohne Anmeldung. Alles bleibt auf deinem Handy.", "Free, no sign-up. Everything stays on your phone.")}</p>
      <ol>
        <li><span>🚀</span><div><b>${t("Grow starten", "Start your grow")}</b><small>${t("Ein paar Fragen in 2 Minuten, dann steht dein Plan.", "A few questions in 2 minutes, then your plan is ready.")}</small></div></li>
        <li><span>📅</span><div><b>${t("Cockpit", "Cockpit")}</b><small>${t("Jeden Tag sehen, was heute zu tun ist.", "See what to do today, every day.")}</small></div></li>
        <li><span>🔍</span><div><b>${t("Pflanze krank?", "Plant sick?")}</b><small>${t("Foto hochladen, Ursache finden.", "Upload a photo, find the cause.")}</small></div></li>
      </ol>
      <div class="wk-knoepfe"><a class="wk-los" href="${L("grow-starten.html", "start-grow.html")}">🚀 ${t("Grow starten", "Start my grow")}</a><button type="button" class="wk-spaeter">${t("Erst mal umschauen", "Just look around")}</button></div>`;
    const st = document.createElement("style");
    st.textContent = `.wk-box{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:61;width:min(430px,calc(100% - 24px));max-height:70vh;overflow:auto;padding:1rem 1rem .9rem;border-radius:18px;background:var(--card,#132018);color:var(--text);border:1px solid var(--accent,#9be15d);box-shadow:0 18px 50px rgba(0,0,0,.45);animation:wkRein .35s ease-out}
      @keyframes wkRein{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}
      .wk-titel{display:block;margin:0 2.2rem .2rem 0;font-size:1.05rem;line-height:1.3}.wk-unter{margin:0 0 .6rem;color:var(--muted);font-size:.85rem}
      .wk-zu{position:absolute;top:.5rem;right:.5rem;width:2.2rem;height:2.2rem;border-radius:50%;border:0;background:var(--card2,#18261c);color:var(--text);font-size:1rem;cursor:pointer}
      .wk-box ol{list-style:none;margin:0 0 .8rem;padding:0;display:grid;gap:.45rem}.wk-box li{display:flex;gap:.7rem;align-items:center}
      .wk-box li span{font-size:1.4rem;width:1.8rem;text-align:center}.wk-box li b{display:block;font-size:.95rem}.wk-box li small{display:block;color:var(--muted);font-size:.82rem;line-height:1.3}
      .wk-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}
      :root .wk-box a.wk-los{background:var(--accent);color:#0b120d;font-weight:700;text-decoration:none;padding:.6rem 1.1rem;border-radius:999px}
      .wk-spaeter{background:transparent;border:1px solid var(--border);color:var(--text);padding:.55rem 1rem;border-radius:999px;font-weight:600;cursor:pointer;font-size:.9rem}
      :root[data-theme="light"] body:not(.neu-start) .wk-box a.wk-los{color:#fff}
      @media (min-width:900px){.wk-box{bottom:24px;left:auto;right:24px;transform:none;animation:none}}`;
    document.head.appendChild(st);
    document.body.appendChild(box);
    const zu = () => box.remove();
    box.querySelector(".wk-zu").addEventListener("click", zu);
    box.querySelector(".wk-spaeter").addEventListener("click", zu);
    document.addEventListener("keydown", e => { if (e.key === "Escape") zu(); });
  }
  // Startseite: gleich zeigen. Andere Seiten: nach 8 Sekunden oder beim ersten Scrollen
  const start = /(^|\/)(index\.html)?$/.test(location.pathname);
  if (start) setTimeout(zeigen, 1200);
  else {
    setTimeout(zeigen, 8000);
    const beimScrollen = () => { if (window.scrollY > 500) { window.removeEventListener("scroll", beimScrollen); setTimeout(zeigen, 600); } };
    window.addEventListener("scroll", beimScrollen, { passive: true });
  }
})();
