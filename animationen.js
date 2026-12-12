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
        if (window.__aniZaehlt) return;
        const jetzt = erg.innerText;
        if (jetzt === alt) return;
        alt = jetzt;
        erg.classList.remove("ani-puls"); void erg.offsetWidth; erg.classList.add("ani-puls");
      }, 60);
    }).observe(erg, { subtree: true, childList: true, characterData: true });
    erg.addEventListener("animationend", e => { if (e.animationName === "aniPuls") erg.classList.remove("ani-puls"); });
  }

  // ---------- 5. Ergebnis-Zahlen zählen zum neuen Wert ----------
  // Nur nach einer Eingabe der Person (nicht beim Laden) und nur bei großen, reinen Zahlen.
  if (erg && "MutationObserver" in window) {
    const EN = document.documentElement.lang === "en";
    const DEZ = EN ? "." : ",", TAUS = EN ? "," : ".";
    let eingabe = 0;
    document.addEventListener("input", () => { eingabe = Date.now(); }, true);
    document.addEventListener("change", () => { eingabe = Date.now(); }, true);
    const MUSTER = EN ? /^-?\d{1,3}(,\d{3})*(\.\d+)?$|^-?\d+(\.\d+)?$/ : /^-?\d{1,3}(\.\d{3})*(,\d+)?$|^-?\d+(,\d+)?$/;
    const lesen = s => Number(s.split(TAUS).join("").replace(DEZ, "."));
    const laufend = new WeakMap();
    // zählt nur den Text-Knoten mit der Zahl, Einheiten wie <span>kPa</span> bleiben stehen
    function zaehlen(knoten, von, nach) {
      const vorne = knoten.nodeValue.match(/^\s*/)[0], hinten = knoten.nodeValue.match(/\s*$/)[0];
      const stellen = (nach.split(DEZ)[1] || "").length, gruppen = nach.includes(TAUS);
      const a = lesen(von), b = lesen(nach);
      if (!isFinite(a) || !isFinite(b) || a === b) return;
      const fmt = v => v.toLocaleString(EN ? "en-US" : "de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen, useGrouping: gruppen });
      cancelAnimationFrame(laufend.get(knoten) || 0);
      const start = performance.now(), dauer = 450;
      window.__aniZaehlt = true;
      const schritt = jetzt => {
        if (!knoten.isConnected) { window.__aniZaehlt = false; return; }
        const x = Math.min(1, (jetzt - start) / dauer), e = 1 - Math.pow(1 - x, 3);
        const text = vorne + (x < 1 ? fmt(a + (b - a) * e) : nach) + hinten;
        knoten.__aniText = text; knoten.nodeValue = text;
        if (x < 1) laufend.set(knoten, requestAnimationFrame(schritt));
        else { laufend.delete(knoten); setTimeout(() => { window.__aniZaehlt = false; }, 80); }
      };
      laufend.set(knoten, requestAnimationFrame(schritt));
    }
    new MutationObserver(liste => {
      if (Date.now() - eingabe > 1500) return;
      const gesehen = new Set();
      for (const m of liste) {
        let knoten, von;
        if (m.type === "characterData") { knoten = m.target; von = m.oldValue || ""; }
        else {
          knoten = m.target.firstChild;
          const alt = [...m.removedNodes][0];
          von = alt && alt.nodeType === 3 ? alt.nodeValue : "";
        }
        if (!knoten || knoten.nodeType !== 3 || gesehen.has(knoten) || knoten.__aniText === knoten.nodeValue) continue;
        gesehen.add(knoten);
        const nach = knoten.nodeValue.trim(); von = von.trim();
        if (!MUSTER.test(nach) || !MUSTER.test(von)) continue;
        const el = knoten.parentElement;
        if (!el || parseFloat(getComputedStyle(el).fontSize) < 22) continue;
        zaehlen(knoten, von, nach);
      }
    }).observe(erg, { subtree: true, childList: true, characterData: true, characterDataOldValue: true });
  }

  // ---------- 6. LED-Lesebalken in Ratgebern ----------
  if (document.querySelector('meta[property="og:type"][content="article"]') && document.documentElement.scrollHeight > innerHeight * 2.2) {
    const balken = document.createElement("div");
    balken.className = "lese-balken"; balken.setAttribute("aria-hidden", "true");
    document.body.appendChild(balken);
    let wartet = false;
    const setzen = () => {
      wartet = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      balken.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    };
    addEventListener("scroll", () => { if (!wartet) { wartet = true; requestAnimationFrame(setzen); } }, { passive: true });
    setzen();
  }

  // ---------- 7. Grow-Guide: Abhaken mit Pop, Blätter wenn alles erledigt ----------
  function blaetter(x, y, anzahl) {
    const ZEICHEN = ["🌿", "🍃", "🌱", "✨"];
    for (let i = 0; i < anzahl; i++) {
      const b = document.createElement("span");
      b.className = "blatt-flug"; b.textContent = ZEICHEN[i % ZEICHEN.length];
      const w = (Math.random() * 1.6 - .8) * Math.PI / 2 - Math.PI / 2, weite = 60 + Math.random() * (anzahl > 8 ? 140 : 70);
      b.style.left = x + "px"; b.style.top = y + "px";
      b.style.setProperty("--dx", Math.cos(w) * weite + "px"); b.style.setProperty("--dy", Math.sin(w) * weite + "px");
      b.style.setProperty("--dr", (Math.random() * 360 - 180) + "deg");
      b.style.animationDelay = (Math.random() * 120) + "ms";
      document.body.appendChild(b);
      setTimeout(() => b.remove(), 1400);
    }
  }
  document.addEventListener("change", e => {
    const box = e.target;
    if (!box.matches || !box.matches('#growGuide input[type="checkbox"][data-id]') || !box.checked) return;
    const r = box.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, id = box.dataset.id;
    blaetter(x, y, 5);
    setTimeout(() => {   // grow-guide.js zeichnet die Karte neu, danach Effekte setzen
      const li = document.querySelector(`#growGuide input[data-id="${id}"]`);
      if (li && li.closest("li")) li.closest("li").classList.add("gg-pop");
      const alle = document.querySelector("#growGuide .gg-alle");
      if (alle) { alle.classList.add("gg-jubel"); const a = alle.getBoundingClientRect(); blaetter(a.left + a.width / 2, a.top + a.height / 2, 16); }
    }, 0);
  }, true);
})();

// ---------- Tastatur: „/“ springt auf der Startseite in die Suche (auch bei reduzierter Bewegung) ----------
(function () {
  const suche = document.getElementById("nSuche");
  if (!suche) return;
  document.addEventListener("keydown", e => {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault(); suche.focus(); suche.select();
  });
})();
