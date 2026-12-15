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
  const STAND = 8;
  const KEY = "grow-rechner:neu-gesehen";
  const EN = document.documentElement.lang === "en";
  const LISTE = EN ? [
    ["💧", "Your tap water", "Postal code in, water hardness and CalMag tip out.", "nutrient-calculator.html#wasserKarte"],
    ["🚨", "Tent guard: emergency alarm", "Leaks, power cuts and heat ring through even at night.", "tent-guard.html"],
    ["📷", "Second phone as camera 2", "Pair a second old phone by QR code.", "tent-guard.html#zwKoppelnBox"],
    ["🩺", "Daily AI check", "The tent guard checks the plant every day, plus a weekly report.", "tent-guard.html"],
    ["🤖", "Ask your tent", "Remote view with photo: the AI checks the last 24 hours.", "remote-view.html"],
    ["👃", "Smell forecast", "Will the smell drift to the neighbours? Next 48 hours.", "smell-forecast.html"],
  ] : [
    ["💧", "Dein Gießwasser", "PLZ eingeben: Härte, Calcium, Magnesium und ob du CalMag brauchst.", "duenger-rechner.html#wasserKarte"],
    ["🚨", "Zeltwächter: Notfall-Alarm", "Leck, Stromausfall und Hitze klingeln auch nachts durch.", "zeltwaechter.html"],
    ["📷", "Zweites Handy als Kamera 2", "Ein zweites altes Handy per QR-Code koppeln.", "zeltwaechter.html#zwKoppelnBox"],
    ["📒", "Zeltwerte ins Tagebuch", "Jeden Tag Foto und Klima automatisch im Grow-Tagebuch.", "tagebuch.html"],
    ["🤖", "Frag dein Zelt", "Fernblick mit Foto: Die KI prüft die letzten 24 Stunden.", "fernblick.html"],
    ["🌱", "Grow-Zwilling", "Eine Pflanze auf der Startseite, die mit deinem Grow wächst.", "./"],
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
