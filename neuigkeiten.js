// ============================================================
// GROW-RECHNER – „Neu seit deinem letzten Besuch“ (DE + EN)
// ============================================================
// Wer schon einmal da war, sieht einmalig ein kleines Fenster mit den Neuheiten.
// Neue Besucher sehen nichts (Stand wird still gemerkt). Nachgeladen von menue.js.
// Neue Ausgabe: STAND erhöhen und Liste oben ergänzen.
// ============================================================
(function () {
  "use strict";
  if (window.top !== window.self) return;                       // nicht in Widgets/iframes
  const STAND = 5;
  const KEY = "grow-rechner:neu-gesehen";
  const EN = document.documentElement.lang === "en";
  const LISTE = EN ? [
    ["🌍", "Remote view", "See light, temperature and humidity of your tent from anywhere.", "remote-view.html"],
    ["🌾", "Harvest countdown", "Days until harvest on the home page, shareable as a story.", "today.html#countdown"],
    ["⚖️", "Compare grows", "Two grows side by side with yield and grams per day.", "diary.html"],
    ["📄", "Grow report as PDF", "Your whole grow with curves, photos and notes.", "diary.html#growBerichtKarte"],
    ["📱", "Tent guard", "An old phone watches your tent: light leaks, timer, fan, power cuts.", "tent-guard.html"],
    ["🔬", "Trichome check", "Photo through a loupe, AI estimates ripeness.", "trichome-check.html"],
  ] : [
    ["🌍", "Fernblick", "Licht, Temperatur und Luftfeuchte deines Zelts von überall sehen.", "fernblick.html"],
    ["🌾", "Ernte-Countdown", "Tage bis zur Ernte auf der Startseite, als Story teilbar.", "heute.html#countdown"],
    ["⚖️", "Grow-Vergleich", "Zwei Grows nebeneinander, mit Ertrag und Gramm pro Tag.", "tagebuch.html"],
    ["📄", "Grow-Bericht als PDF", "Dein ganzer Grow mit Kurven, Fotos und Notizen.", "tagebuch.html#growBerichtKarte"],
    ["📱", "Zeltwächter", "Altes Handy bewacht dein Zelt: Lichtlecks, Zeitschaltuhr, Lüfter, Stromausfall.", "zeltwaechter.html"],
    ["🔬", "Trichom-Check", "Foto durch die Lupe, die KI schätzt die Reife.", "trichom-check.html"],
  ];

  let gesehen = null, warSchonDa = false;
  try {
    gesehen = Number(localStorage.getItem(KEY)) || 0;
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith("grow-rechner:") && k !== KEY) { warSchonDa = true; break; } }
  } catch (e) { return; }
  const merken = () => { try { localStorage.setItem(KEY, String(STAND)); } catch (e) {} };
  if (gesehen >= STAND) return;
  if (!warSchonDa) { merken(); return; }                        // Erstbesuch: nichts zeigen

  // Pfade: Links stehen relativ zum Sprachordner (DE: Hauptordner, EN: en/)
  const basis = EN ? (location.pathname.includes("/en/") ? "" : "en/") : (location.pathname.includes("/en/") ? "../" : "");
  const sicher = s => String(s).replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));

  function zeigen() {
    const box = document.createElement("aside");
    box.className = "nk-box"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", EN ? "What's new" : "Was ist neu");
    box.innerHTML = `<button type="button" class="nk-zu" aria-label="${EN ? "Close" : "Schließen"}">✕</button>
      <b class="nk-titel">✨ ${EN ? "New since your last visit" : "Neu seit deinem letzten Besuch"}</b>
      <ul>${LISTE.map(([s, n, txt, h]) => `<li><a href="${basis}${h}"><span>${s}</span><div><b>${sicher(n)}</b><small>${sicher(txt)}</small></div></a></li>`).join("")}</ul>`;
    const st = document.createElement("style");
    st.textContent = `.nk-box{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:60;width:min(430px,calc(100% - 24px));max-height:62vh;overflow:auto;padding:1rem 1rem .6rem;border-radius:18px;background:var(--card,#132018);border:1px solid var(--accent,#9be15d);box-shadow:0 18px 50px rgba(0,0,0,.45);animation:nkRein .35s ease-out}
      @keyframes nkRein{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}
      .nk-titel{display:block;margin:0 2rem .5rem 0;font-size:1.02rem}.nk-zu{position:absolute;top:.5rem;right:.5rem;width:2.2rem;height:2.2rem;border-radius:50%;border:0;background:var(--card2,#18261c);color:var(--text);font-size:1rem;cursor:pointer}
      .nk-box ul{list-style:none;margin:0;padding:0;display:grid;gap:.2rem}.nk-box li a{display:flex;gap:.7rem;align-items:center;padding:.45rem .3rem;border-radius:10px;text-decoration:none;color:var(--text)}
      .nk-box li a:hover{background:var(--card2,#18261c)}.nk-box li span{font-size:1.4rem;width:1.8rem;text-align:center}.nk-box li b{display:block;font-size:.95rem}.nk-box li small{display:block;color:var(--muted);font-size:.8rem;line-height:1.3}
      @media (min-width:900px){.nk-box{bottom:24px;left:auto;right:24px;transform:none;animation:none}}`;
    document.head.appendChild(st);
    document.body.appendChild(box);
    const zu = () => { merken(); box.remove(); };
    box.querySelector(".nk-zu").addEventListener("click", zu);
    box.querySelectorAll("a").forEach(a => a.addEventListener("click", merken));
    document.addEventListener("keydown", e => { if (e.key === "Escape") zu(); }, { once: true });
  }
  // kurz warten, damit die Seite erst in Ruhe lädt
  setTimeout(zeigen, 1800);
})();
