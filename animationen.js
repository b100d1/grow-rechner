// ============================================================
// GROW-RECHNER – Animationen (wird von menue.js nachgeladen)
//   1. Lichtstaub im Kopf der Startseite (schwebende Partikel wie im Licht der LED)
//   2. Wachsende Pflanze neben der Überschrift der Startseite (ab Tablet-Breite)
//   3. Karten und Kacheln gleiten beim Scrollen sanft herein
//   4. Ergebnis-Karte leuchtet kurz auf, wenn sich das Ergebnis ändert
// Wer in den Systemeinstellungen „Bewegung reduzieren“ an hat, bekommt nichts davon.
// ============================================================
(function () {
  if (window.top !== window.self) return;
  if (!window.matchMedia || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  root.classList.add("ani");

  // ---------- 1. Lichtstaub ----------
  const held = document.querySelector(".n-held");
  if (held && !held.querySelector(".n-staub")) {
    const c = document.createElement("canvas");
    c.className = "n-staub"; c.setAttribute("aria-hidden", "true");
    held.insertBefore(c, held.firstChild.nextSibling);
    const ctx = c.getContext("2d");
    let w = 0, h = 0, dpr = 1, teile = [], sichtbar = true, lauf = 0;
    const FARBEN = ["155,225,93", "215,245,168", "177,151,252"];
    const neu = (unten) => ({
      x: Math.random() * w, y: unten ? h + 10 : Math.random() * h,
      r: .6 + Math.random() * 1.8, v: .12 + Math.random() * .35,
      dx: (Math.random() - .5) * .18, p: Math.random() * Math.PI * 2,
      f: FARBEN[Math.random() < .7 ? 0 : Math.random() < .6 ? 1 : 2], a: .25 + Math.random() * .5
    });
    const groesse = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = held.clientWidth; h = held.clientHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const anzahl = Math.round(Math.min(70, w * h / 9000));
      teile = Array.from({ length: anzahl }, () => neu(false));
    };
    const schritt = (t) => {
      lauf = 0;
      if (!sichtbar || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      for (const s of teile) {
        s.y -= s.v; s.x += s.dx + Math.sin(t / 2400 + s.p) * .15;
        if (s.y < -10 || s.x < -10 || s.x > w + 10) Object.assign(s, neu(true));
        const glanz = s.a * (.65 + .35 * Math.sin(t / 900 + s.p));
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 3.2, 0, 7);
        ctx.fillStyle = `rgba(${s.f},${glanz * .12})`; ctx.fill();
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7);
        ctx.fillStyle = `rgba(${s.f},${glanz})`; ctx.fill();
      }
      lauf = requestAnimationFrame(schritt);
    };
    const starten = () => { if (!lauf && sichtbar && !document.hidden) lauf = requestAnimationFrame(schritt); };
    groesse();
    let zeit; addEventListener("resize", () => { clearTimeout(zeit); zeit = setTimeout(groesse, 200); });
    new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; starten(); }).observe(held);
    document.addEventListener("visibilitychange", starten);
    starten();
  }

  // ---------- 2. Wachsende Pflanze ----------
  if (held && !held.querySelector(".n-pflanze")) {
    const p = document.createElement("div");
    p.className = "n-pflanze"; p.setAttribute("aria-hidden", "true");
    p.innerHTML = `<svg viewBox="0 0 200 260" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <defs><linearGradient id="nPfl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#5a9e3a"/><stop offset="1" stop-color="#b8ef7e"/></linearGradient></defs>
      <path class="pf-erde" d="M40 248c40-10 80-10 120 0" stroke="#e07a4f" stroke-width="5"/>
      <path class="pf-stiel" d="M100 246C98 200 104 160 100 118 97 86 102 60 100 34" stroke="url(#nPfl)" stroke-width="5"/>
      <g class="pf-blatt pf-b1"><path d="M100 196c-30 2-52-12-60-38 30-4 52 10 60 38z" fill="#6fbf45"/></g>
      <g class="pf-blatt pf-b2"><path d="M101 176c4-30 26-48 56-48-2 30-24 48-56 48z" fill="#86d35a"/></g>
      <g class="pf-blatt pf-b3"><path d="M100 130c-24-2-40-16-44-38 24 0 40 14 44 38z" fill="#8edb5f"/></g>
      <g class="pf-blatt pf-b4"><path d="M101 112c4-24 20-38 44-38-2 24-18 38-44 38z" fill="#9be15d"/></g>
      <g class="pf-blatt pf-b5"><path d="M100 60c-14-4-22-14-22-28 14 2 22 12 22 28zM101 56c2-16 12-24 26-24-2 14-12 22-26 24z" fill="#c7f39a"/></g>
      <circle class="pf-knospe" cx="100" cy="32" r="6" fill="#b197fc"/>
    </svg>`;
    held.appendChild(p);
  }

  // ---------- 3. Hereingleiten beim Scrollen ----------
  const ziele = [...document.querySelectorAll("main .card, main .n-kachel, main .n-artikel, main .n-gruppe-kopf, main .kachel, main .ratgeber-karte, .ww > div")];
  if ("IntersectionObserver" in window && ziele.length) {
    const io = new IntersectionObserver(eintraege => {
      for (const e of eintraege) if (e.isIntersecting) {
        e.target.classList.add("ani-da");
        io.unobserve(e.target);
        setTimeout(() => e.target.classList.remove("ani-warte", "ani-da"), 1200);
      }
    }, { rootMargin: "0px 0px -6% 0px" });
    const unterkante = innerHeight;
    for (const el of ziele) {
      if (el.getBoundingClientRect().top < unterkante) continue;   // schon sichtbar: nichts verstecken
      const geschwister = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.style.setProperty("--ani-v", (Math.min(geschwister, 4) * 70) + "ms");
      el.classList.add("ani-warte");
      io.observe(el);
    }
  }

  // ---------- 4. Ergebnis leuchtet bei Änderung ----------
  const roh = document.querySelector("main #ergebnis");
  const erg = document.querySelector("main section.card.ergebnis") || (roh && roh.closest("section.card"));
  if (erg && "MutationObserver" in window) {
    let alt = erg.innerText, ruhe = 0;
    new MutationObserver(() => {
      clearTimeout(ruhe);
      ruhe = setTimeout(() => {
        const jetzt = erg.innerText;
        if (jetzt === alt) return;
        alt = jetzt;
        erg.classList.remove("ani-puls"); void erg.offsetWidth; erg.classList.add("ani-puls");
      }, 60);
    }).observe(erg, { subtree: true, childList: true, characterData: true });
    erg.addEventListener("animationend", e => { if (e.animationName === "aniPuls") erg.classList.remove("ani-puls"); });
  }
})();
