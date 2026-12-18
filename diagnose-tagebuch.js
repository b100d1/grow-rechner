// ============================================================
// GROW-RECHNER – Diagnose ins Tagebuch (diagnose.html / en/diagnosis.html), DE + EN
// Unter den möglichen Ursachen: „📝 Im Tagebuch notieren“. Legt einen Tagebuch-Eintrag beim Grow an,
// der gerade im Cockpit ist (grow-rechner:tagebuch2-aktiv), mit Ursachen und Symptomen als Notiz.
// Ohne Grow im Tagebuch erscheint der Knopf nicht. Schreibt nur auf Knopfdruck, ändert keine Diagnose-Logik.
// ============================================================
(function () {
  "use strict";
  const erg = document.getElementById("ergebnis");
  if (!erg) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const TB = EN ? "diary.html" : "tagebuch.html";
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const sicher = x => String(x == null ? "" : x).replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));

  function grow() {
    const D = lies("grow-rechner:tagebuch2");
    if (!D || !Array.isArray(D.grows) || !D.grows.length) return null;
    let aktiv = null; try { aktiv = localStorage.getItem("grow-rechner:tagebuch2-aktiv"); } catch (e) {}
    const offen = D.grows.filter(g => !g.ende);
    return { D, g: D.grows.find(g => g.id === aktiv) || offen[offen.length - 1] || D.grows[D.grows.length - 1] };
  }

  const box = document.createElement("div");
  box.className = "dt-box";
  box.hidden = true;
  erg.after(box);
  let gespeichert = false;

  function zeigen() {
    const ursachen = [...erg.querySelectorAll(".balken-kopf > b")].map(b => b.textContent.replace(/^\d+\.\s*/, "").trim());
    const x = grow();
    if (!ursachen.length || !x) { box.hidden = true; return; }
    if (gespeichert) return;
    box.hidden = false;
    box.innerHTML = `<button type="button" class="dt-knopf">📝 ${t("Im Tagebuch notieren", "Note in diary")}</button>
      <small>${t(`bei „${sicher(x.g.name || "Mein Grow")}“`, `for “${sicher(x.g.name || "My grow")}”`)}</small>`;
  }

  box.addEventListener("click", e => {
    if (!e.target.closest(".dt-knopf")) return;
    const x = grow(); if (!x) return;
    const ursachen = [...erg.querySelectorAll(".balken-kopf > b")].map(b => b.textContent.replace(/^\d+\.\s*/, "").trim()).slice(0, 3);
    const symptome = [...document.querySelectorAll('main input[type="checkbox"][id^="s_"]:checked')]
      .map(cb => (cb.closest("label") || {}).textContent || "").map(s => s.trim()).filter(Boolean);
    const notiz = `🔍 ${t("Diagnose", "Diagnosis")}: ${ursachen.join(", ")}` + (symptome.length ? `\n${t("Symptome", "Symptoms")}: ${symptome.join(", ")}` : "");
    const { D, g } = x;
    D.eintraege = Array.isArray(D.eintraege) ? D.eintraege : [];
    D.eintraege.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), grow: g.id, datum: iso(new Date()),
      temp: null, rf: null, vpd: null, versatz: 2, ec: null, ph: null, ppfd: null, wasser: null, notiz });
    try { localStorage.setItem("grow-rechner:tagebuch2", JSON.stringify(D)); }
    catch (err) { box.innerHTML = `<p class="dt-info">${t("Speichern nicht möglich. Ist der Speicher voll?", "Could not save. Is storage full?")}</p>`; return; }
    gespeichert = true;
    box.innerHTML = `<p class="dt-info">✅ ${t(`Im Tagebuch bei „${sicher(g.name || "Mein Grow")}“ notiert.`, `Noted in your diary for “${sicher(g.name || "My grow")}”.`)} <a href="${TB}">${t("Ansehen", "View")} →</a></p>`;
  });

  new MutationObserver(() => { gespeichert = false; zeigen(); }).observe(erg, { childList: true });
  zeigen();

  const st = document.createElement("style");
  st.textContent = `.dt-box{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;margin:.9rem 0 .2rem}
    .dt-knopf{font:inherit;font-weight:700;font-size:.92rem;padding:.55rem 1rem;border-radius:999px;border:1px solid var(--accent);background:rgba(155,225,93,.1);color:var(--accent);cursor:pointer}
    .dt-box small{color:var(--muted);font-size:.82rem}.dt-info{margin:0;font-size:.92rem}`;
  document.head.appendChild(st);
})();
