// ============================================================
// GROW-RECHNER – Grow-Guide auf der Startseite (DE + EN)
// ============================================================
// Freiwillig einschalten: Keimdatum, Autoflower/Photo und Medium angeben,
// dann zeigt die Startseite jeden Tag, was heute im Grow ansteht, mit
// Zeitstrahl, Aufgaben zum Abhaken und einfachen Skizzen.
// Alles bleibt auf dem Gerät (localStorage). Logik: grow-guide-kern.js
// ============================================================
(function () {
  "use strict";
  if (typeof GROWGUIDE === "undefined") return;
  const EN = document.documentElement.lang === "en";
  const KEY = "grow-rechner:guide";
  const platz = document.getElementById("ggPlatz");
  const ziel = platz || document.querySelector("main .filter-leiste") || document.querySelector("main .kacheln");
  if (!ziel) return;

  const T = EN ? {
    teaserTitel: "🌱 New: your daily Grow Guide",
    teaserText: "Enter your germination date and see every day what's due: topping, training, defoliating, checking trichomes. With a timeline of your whole grow.",
    start: "Germination date", typ: "Type", photo: "Photoperiod (indoor)", auto: "Autoflower (indoor)", photoOut: "Photoperiod outdoor", autoOut: "Autoflower outdoor", medium: "Medium", erde: "Soil", coco: "Coco", hydro: "Hydro",
    los: "Start Grow Guide", heute: "Today in your grow", fertig: "done", heuteErledigt: "Done today", alleFertig: "✅ All done for today. See you tomorrow!",
    umgestellt: "🌙 Switched to 12/12 today", einst: "⚙️ Settings", aus: "Hide guide", speichern: "Save", bluete: "Flower start (12/12)",
    mail: "", mailLink: "", zurRechner: "open", taeglich: "every day",
    hinweis: "Guide values for beginners. Every plant is different, so always look at your plant first.", geplant: "planned",
    wieder: "Show Grow Guide again", einrichten: "Set up my Grow Guide",
    push: "📲 Every morning as a push notification on your phone", pushLink: "today.html#ggPush",
    giessen: "Watering reminder", giessAus: "off", giessAlle: n => n === 1 ? "every day" : `every ${n} days`,
    giessHeute: "💧 Watering day today", giessNaechst: (tag, n) => `💧 Next watering: ${tag} (in ${n} day${n === 1 ? "" : "s"})`,
    giessZuletzt: d => `last watered ${d}`, gegossen: "Watered ✓", giessPush: "Also in your morning push notification.",
    beenden: "🏁 End grow", beendenFrage: "End this grow?", beendenText: "Your diary entries and photos stay saved. The daily grow tasks and the watering reminder stop.",
    ernte: "🌾 Harvested", abbruch: "✖ Cancelled", beendenJa: "Yes, end grow", beendenNein: "Keep going",
    beendetTitel: g => g === "abbruch" ? "Grow cancelled" : "Grow finished 🎉",
    beendetText: (n, d, g) => `${n ? "“" + n + "” " : "Your grow "}${g === "abbruch" ? "was cancelled" : "was harvested"} on ${d}. Your diary stays saved.`,
    neuStarten: "🌱 Start a new grow", neuLink: "start-grow.html?neu", tagebuch: "Open diary", tagebuchLink: "diary.html", rueck: "Undo",
    trBegleiten: "🌬️ Then guide me through drying and curing", trStarten: "🌬️ Guide me through drying", trLink: "drying-calculator.html",
    trInsGlas: "🫙 Stems snap: into the jars", trZurueck: "Back to drying", trBeenden: "Stop drying guide", trFertigTitel: "Cured and ready 🎉",
    trFertigText: "Four weeks in the jar are done. From now on just store cool and dark. Up to 8 weeks of curing often makes the taste even smoother.",
    trSchritte: ["Hang", "Dry", "Jar", "Cure"],
    verwalten: "Your grow", verwaltenZu: "⚙️ End or delete grow", verwaltenText: "Harvested or want to stop? End the grow here. Your diary stays saved.",
    loeschen: "🗑 Delete grow", loeschenFrage: "Delete this grow for good?", loeschenText: n => `The grow, its ${n} diary entr${n === 1 ? "y" : "ies"} and all photos will be deleted. This cannot be undone. If you only want to stop, use “End grow” instead.`,
    ohnePlanTitel: n => `${n ? "“" + n + "”" : "This grow"} has no plan yet`, ohnePlanText: "Your diary entries are saved. Create a plan and the cockpit shows tasks, phases and dates for this grow.",
    ohnePlanLos: "🌱 Create plan", ohnePlanLink: "start-grow.html?neu&projekt=",
    loeschenJa: "Yes, delete everything", geloeschtTitel: "Grow deleted", geloeschtText: n => `${n ? "“" + n + "”" : "Your grow"} has been deleted.`
  } : {
    teaserTitel: "🌱 Neu: Dein täglicher Grow-Guide",
    teaserText: "Keimdatum eintragen und jeden Tag sehen, was ansteht: toppen, herunterbinden, entlauben, Trichome prüfen. Mit Zeitstrahl über deinen ganzen Grow.",
    start: "Keimdatum", typ: "Art", photo: "Photoperiodisch (Indoor)", auto: "Autoflower (Indoor)", photoOut: "Photoperiodisch Outdoor", autoOut: "Autoflower Outdoor", medium: "Medium", erde: "Erde", coco: "Coco", hydro: "Hydro",
    los: "Grow-Guide starten", heute: "Heute in deinem Grow", fertig: "erledigt", heuteErledigt: "Heute erledigt", alleFertig: "✅ Alles erledigt für heute. Bis morgen!",
    umgestellt: "🌙 Heute auf 12/12 umgestellt", einst: "⚙️ Einstellungen", aus: "Guide ausblenden", speichern: "Speichern", bluete: "Blütestart (12/12)",
    mail: "📬 Lieber jeden Morgen per Mail? Täglicher Grow-Guide per Mail", mailLink: "newsletter.html", zurRechner: "öffnen", taeglich: "täglich",
    hinweis: "Richtwerte für Einsteiger. Jede Pflanze ist anders, schau immer zuerst auf deine Pflanze.", geplant: "geplant",
    wieder: "Grow-Guide wieder anzeigen", einrichten: "Grow-Guide einrichten",
    push: "📲 Jeden Morgen als Push-Nachricht aufs Handy, ohne E-Mail", pushLink: "heute.html#ggPush",
    giessen: "Gieß-Erinnerung", giessAus: "aus", giessAlle: n => n === 1 ? "jeden Tag" : `alle ${n} Tage`,
    giessHeute: "💧 Heute ist Gießtag", giessNaechst: (tag, n) => `💧 Nächstes Gießen: ${tag} (in ${n} Tag${n === 1 ? "" : "en"})`,
    giessZuletzt: d => `zuletzt gegossen am ${d}`, gegossen: "Gegossen ✓", giessPush: "Steht auch in deiner Push-Nachricht am Morgen.",
    beenden: "🏁 Grow beenden", beendenFrage: "Diesen Grow beenden?", beendenText: "Deine Einträge und Fotos im Tagebuch bleiben gespeichert. Die Aufgaben für den Grow und die Gieß-Erinnerung hören auf.",
    ernte: "🌾 Geerntet", abbruch: "✖ Abgebrochen", beendenJa: "Ja, Grow beenden", beendenNein: "Doch nicht",
    beendetTitel: g => g === "abbruch" ? "Grow abgebrochen" : "Grow geschafft 🎉",
    beendetText: (n, d, g) => `${n ? "„" + n + "“" : "Dein Grow"} wurde am ${d} ${g === "abbruch" ? "abgebrochen" : "beendet und geerntet"}. Dein Tagebuch bleibt gespeichert.`,
    neuStarten: "🌱 Neuen Grow starten", neuLink: "grow-starten.html?neu", tagebuch: "Tagebuch ansehen", tagebuchLink: "tagebuch.html", rueck: "Rückgängig",
    trBegleiten: "🌬️ Danach Schritt für Schritt durchs Trocknen und Fermentieren führen", trStarten: "🌬️ Durchs Trocknen führen", trLink: "trocknungs-rechner.html",
    trInsGlas: "🫙 Stiele knacken: ab ins Glas", trZurueck: "Zurück zum Trocknen", trBeenden: "Begleitung beenden", trFertigTitel: "Fertig fermentiert 🎉",
    trFertigText: "Vier Wochen im Glas sind geschafft. Ab jetzt reicht es, kühl und dunkel zu lagern. Bis zu 8 Wochen Fermentieren macht den Geschmack oft noch runder.",
    trSchritte: ["Aufhängen", "Trocknen", "Ins Glas", "Fermentieren"],
    verwalten: "Dein Grow", verwaltenZu: "⚙️ Grow beenden oder löschen", verwaltenText: "Geerntet oder willst du aufhören? Hier beendest du den Grow. Dein Tagebuch bleibt gespeichert.",
    loeschen: "🗑 Grow löschen", loeschenFrage: "Grow wirklich ganz löschen?", loeschenText: n => `Der Grow, ${n === 1 ? "sein Eintrag" : "seine " + n + " Einträge"} im Tagebuch und alle Fotos werden gelöscht. Das kann man nicht rückgängig machen. Willst du nur aufhören, nimm lieber „Grow beenden“.`,
    ohnePlanTitel: n => `${n ? "„" + n + "“" : "Dieser Grow"} hat noch keinen Plan`, ohnePlanText: "Deine Tagebuch-Einträge sind gespeichert. Leg einen Plan an, dann zeigt das Cockpit Aufgaben, Phasen und Termine für diesen Grow.",
    ohnePlanLos: "🌱 Plan anlegen", ohnePlanLink: "grow-starten.html?neu&projekt=",
    loeschenJa: "Ja, alles löschen", geloeschtTitel: "Grow gelöscht", geloeschtText: n => `${n ? "„" + n + "“" : "Dein Grow"} wurde gelöscht.`
  };

  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const heute = iso(new Date());
  const tageZwischen = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);
  const sicher = s => String(s).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const lesen = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
  const schreiben = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  const offen = !!(platz && platz.dataset.offen);            // Tagesansicht (heute.html): Formular gleich zeigen
  const mitPush = !!document.getElementById("ggPush");
  // Kopie für den Service Worker (Push-Nachricht baut daraus den Text) und Zahl am App-Symbol
  function spiegeln(s, offeneAufgaben) {
    try {
      if ("caches" in window) caches.open("grow-rechner-guide").then(c => c.put(location.origin + "/guide-daten.json",
        new Response(JSON.stringify({ s, lang: EN ? "en" : "de" }), { headers: { "content-type": "application/json" } }))).catch(() => {});
      if ("setAppBadge" in navigator) (offeneAufgaben ? navigator.setAppBadge(offeneAufgaben) : navigator.clearAppBadge()).catch(() => {});
    } catch (e) {}
  }
  const pushHtml = () => mitPush ? "" : `<a class="gg-mail" href="${T.pushLink}">${T.push} →</a>`;

  // Vorschlag aus dem Grow-Tagebuch (aktiver Grow) übernehmen
  function ausTagebuch() {
    try {
      const D = JSON.parse(localStorage.getItem("grow-rechner:tagebuch2"));
      if (!D || !D.grows || !D.grows.length) return null;
      const aktiv = localStorage.getItem("grow-rechner:tagebuch2-aktiv");
      const laufend = D.grows.filter(x => !x.ende);
      const g = laufend.find(x => x.id === aktiv) || laufend.sort((a, b) => (b.start || "").localeCompare(a.start || ""))[0];
      if (!g || !g.start) return null;
      const d = new Date(g.start + "T12:00:00");
      if (Number.isFinite(g.bluete)) d.setDate(d.getDate() + g.bluete);
      return { start: g.start, medium: g.medium || "erde", bluete: Number.isFinite(g.bluete) ? iso(d) : null };
    } catch (e) { return null; }
  }

  // ---------- Stil (nur für diese Karte) ----------
  const css = document.createElement("style");
  css.textContent = `
  .gg{background:var(--card,#fffdf8);border:1px solid var(--border,#e0d6c2);border-radius:18px;overflow:hidden;margin:0 0 1.4rem}
  .gg-kopf{background:#2f5e3b;color:#f4efe4;padding:1.1rem 1.2rem .9rem}
  .gg-kopf small{display:block;font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:.72rem;color:#cde3c9}
  .gg-kopf h2{margin:.2rem 0 .1rem;font-size:1.35rem;color:#f4efe4}
  .gg-kopf p{margin:0;font-size:.9rem;opacity:.9}
  .gg-zeit{display:flex;height:12px;border-radius:6px;overflow:hidden;margin:.9rem 0 .35rem;position:relative;background:rgba(255,255,255,.15)}
  .gg-zeit span{display:block;height:100%}
  .gg-pin{position:absolute;top:-5px;width:4px;height:22px;background:#fff;border-radius:2px;box-shadow:0 0 0 2px #2f5e3b}
  .gg-leg{display:flex;justify-content:space-between;font-size:.68rem;color:#cde3c9;gap:.2rem}
  .gg-leg b{color:#fff}
  .gg-liste{list-style:none;margin:0;padding:.4rem 1.2rem}
  .gg-liste li{display:grid;grid-template-columns:auto 1fr;gap:.7rem;padding:.85rem 0;border-bottom:1px solid var(--border,#e0d6c2)}
  .gg-liste li:last-child{border-bottom:0}
  .gg-liste input{width:1.35rem;height:1.35rem;margin-top:.15rem;accent-color:#2f5e3b}
  .gg-liste b{font-size:1.02rem}
  .gg-liste p{margin:.2rem 0 0;font-size:.92rem;color:var(--muted,#5d6559);line-height:1.45}
  .gg-liste .gg-tag{font-size:.7rem;font-weight:700;color:#3b7dd8;margin-left:.4rem;text-transform:uppercase;letter-spacing:.04em}
  .gg-liste .gg-skizze{margin-top:.5rem;background:#f4efe4;border-radius:12px;display:inline-block;padding:.3rem .6rem}
  .gg-liste li.gg-ok b,.gg-liste li.gg-ok p{opacity:.45;text-decoration:line-through}
  .gg-erledigt{margin:0 1.2rem .3rem;font-size:.92rem}.gg-erledigt summary{cursor:pointer;color:var(--muted,#5d6559);font-weight:600;padding:.4rem 0}.gg-erledigt .gg-liste{padding:0}
  .gg-fuss{padding:.2rem 1.2rem 1.1rem;display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}
  .gg-fuss button{font-size:.85rem;padding:.45rem .8rem}
  .gg-fuss .gg-klein{background:none;border:0;color:var(--muted,#5d6559);text-decoration:underline;padding:.2rem;cursor:pointer}
  .gg-mail{display:block;margin:0 1.2rem 1rem;padding:.7rem .9rem;border-radius:12px;background:var(--card2,#f4efe4);font-weight:600;font-size:.92rem;text-decoration:none}
  .gg-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.7rem;padding:1rem 1.2rem .4rem}
  .gg-form label{font-size:.85rem;font-weight:700;display:block;margin-bottom:.25rem}
  .gg-hinweis{font-size:.78rem;color:var(--muted,#5d6559);padding:0 1.2rem 1rem;margin:0}
  .gg-alle{padding:.6rem 1.2rem;margin:0;font-weight:600;color:#2f5e3b}
  .gg-ende{margin:0 1.2rem 1rem;padding:.9rem 1rem;border-radius:14px;border:1px solid #b4542d;background:rgba(180,84,45,.08)}
  .gg-ende h3{margin:0 0 .3rem;font-size:1.05rem} .gg-ende p{margin:0 0 .7rem;font-size:.9rem;color:var(--muted,#5d6559)}
  .gg-ende .gg-wahl{display:flex;flex-wrap:wrap;gap:.5rem;margin:0 0 .8rem}
  .gg-ende .gg-wahl label{display:inline-flex;flex-direction:row;align-items:center;gap:.45rem;margin:0;padding:.5rem .9rem;border:1px solid var(--border,#e0d6c2);border-radius:999px;cursor:pointer;font-weight:600;font-size:.95rem;white-space:nowrap}
  .gg-ende .gg-wahl input{width:auto;height:auto;margin:0;accent-color:#b4542d}
  .gg-ende .gg-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem}
  .gg-ende .gg-tr-wahl{display:flex;align-items:center;gap:.5rem;margin:0 0 .9rem;font-size:.92rem;font-weight:600;cursor:pointer}
  .gg-ende .gg-tr-wahl[hidden]{display:none}
  .gg-ende .gg-tr-wahl input{width:1.2rem;height:1.2rem;margin:0;flex:none;accent-color:#5a3a5e}
  .gg-ende .gg-ja{background:#b4542d;color:#fff;border:0}
  .gg-verwalten{margin:.2rem 1.2rem 1rem;padding:.6rem 1rem;border-radius:14px;border:1px solid var(--border,#e0d6c2);background:var(--card2,rgba(255,255,255,.03))}
  .gg-verwalten summary{cursor:pointer;font-weight:600;font-size:.92rem;color:var(--muted,#5d6559)} .gg-verwalten[open] summary{margin-bottom:.5rem} .gg-verwalten h3{margin:0 0 .25rem;font-size:1.05rem} .gg-verwalten p{margin:0 0 .7rem;font-size:.9rem;color:var(--muted,#5d6559)}
  .gg-verwalten .gg-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem}
  .gg-ende-knopf,.gg-loesch-knopf{font:inherit;font-weight:700;font-size:.95rem;padding:.6rem 1rem;border-radius:999px;cursor:pointer}
  .gg-ende-knopf{background:#b4542d;color:#fff;border:0}
  .gg-loesch-knopf{background:none;color:#e07a5f;border:1px solid #e07a5f}
  .gg-loesch{border-color:#e07a5f;background:rgba(224,122,95,.10)}
  .gg-fertig-knoepfe{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;padding:1rem 1.2rem}
  .gg-fertig-knoepfe a{text-decoration:none;display:inline-flex;align-items:center}
  .gg-fertig-knoepfe a.zuruecksetzen{padding:.6rem 1rem;border:1px solid var(--border,#e0d6c2);border-radius:999px;font-size:.95rem}
  `;
  document.head.appendChild(css);

  const karte = document.createElement("section");
  karte.className = "gg";
  karte.id = "growGuide";
  if (platz) platz.appendChild(karte); else ziel.before(karte);

  if (!document.getElementById("ggGiessStil")) {
    const st = document.createElement("style"); st.id = "ggGiessStil";
    st.textContent = `.gg-giess{display:flex;align-items:center;justify-content:space-between;gap:.8rem;margin:.9rem 0 .2rem;padding:.7rem .9rem;border-radius:14px;border:1px solid var(--border);background:rgba(59,125,216,.10)}
      .gg-giess small{display:block;color:var(--muted);font-size:.8rem;margin-top:.15rem}.gg-giess-jetzt{border-color:#5aa0f0;background:rgba(59,125,216,.22)}
      .gg-giess button{flex:none;border:0;border-radius:999px;padding:.45rem .9rem;background:#5aa0f0;color:#06121f;font:inherit;font-weight:700;cursor:pointer}`;
    document.head.appendChild(st);
  }
  const FARBEN = { keimen: "#cde3c9", keimling: "#9fc7a8", wachstum: "#5f9e6e", stretch: "#c9a227", bluete: "#b4542d", reife: "#5a3a5e", trocknen: "#8a8f80" };

  const typVon = v => (v.auto ? "auto" : "photo") + (v.outdoor ? "Out" : "");
  function formular(s) {
    const v = s || ausTagebuch() || {};
    return `<div class="gg-form">
      <div><label for="ggStart">${T.start}</label><input id="ggStart" type="date" value="${v.start || heute}" max="${heute}"></div>
      <div style="grid-column:1/-1"><label for="ggTyp">${T.typ}</label><select id="ggTyp">${[["photo", T.photo], ["auto", T.auto], ["photoOut", T.photoOut], ["autoOut", T.autoOut]].map(([k, n]) => `<option value="${k}"${typVon(v) === k ? " selected" : ""}>${n}</option>`).join("")}</select></div>
      <div><label for="ggMedium">${T.medium}</label><select id="ggMedium">${["erde", "coco", "hydro"].map(m => `<option value="${m}"${(v.medium || "erde") === m ? " selected" : ""}>${T[m]}</option>`).join("")}</select></div>
      <div><label for="ggGiess">${T.giessen}</label><select id="ggGiess">${[0, 1, 2, 3, 4, 5, 7].map(n => `<option value="${n}"${(v.giessAlle || 0) === n ? " selected" : ""}>${n ? T.giessAlle(n) : T.giessAus}</option>`).join("")}</select></div>
      <div id="ggBluetefeld"${v.auto || v.outdoor ? " hidden" : ""}><label for="ggBluete">${T.bluete} <small>${EN ? "(if switched)" : "(falls umgestellt)"}</small></label><input id="ggBluete" type="date" value="${v.bluete || ""}" max="${heute}"></div>
    </div>`;
  }
  function formWerte(alt) {
    const typ = document.getElementById("ggTyp").value, auto = /^auto/.test(typ), outdoor = /Out$/.test(typ);
    return { ...(alt || {}), an: true, start: document.getElementById("ggStart").value || heute, auto, outdoor, medium: document.getElementById("ggMedium").value,
      bluete: auto || outdoor ? null : (document.getElementById("ggBluete").value || null), erledigt: (alt && alt.erledigt) || {},
      giessAlle: Number((document.getElementById("ggGiess") || {}).value) || 0, giessZuletzt: (alt && alt.giessZuletzt) || null };
  }

  // Letztes Gießen aus dem Grow-Tagebuch (Einträge mit Wassermenge) übernehmen, wenn es neuer ist
  function giessAusTagebuch(s) {
    try {
      const D = JSON.parse(localStorage.getItem("grow-rechner:tagebuch2") || "null"), aktiv = localStorage.getItem("grow-rechner:tagebuch2-aktiv");
      if (!D || !Array.isArray(D.eintraege)) return false;
      const tage = D.eintraege.filter(e => e.wasser != null && (!aktiv || e.grow === aktiv) && e.datum <= heute).map(e => e.datum).sort();
      const letzt = tage[tage.length - 1];
      if (letzt && (!s.giessZuletzt || letzt > s.giessZuletzt)) { s.giessZuletzt = letzt; return true; }
    } catch (e) {}
    return false;
  }
  const datumKurz = d => new Date(d + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "de-DE", { weekday: "short", day: "numeric", month: "numeric" });
  function giessBlock(s) {
    if (!s.giessAlle) return { html: "", faellig: false };
    const seit = s.giessZuletzt ? tageZwischen(s.giessZuletzt, heute) : null;
    const faellig = seit === null || seit >= s.giessAlle;
    const naechst = faellig ? 0 : s.giessAlle - seit;
    const tagName = new Date(Date.now() + naechst * 864e5).toLocaleDateString(EN ? "en-GB" : "de-DE", { weekday: "long" });
    return { faellig, html: `<div class="gg-giess${faellig ? " gg-giess-jetzt" : ""}"><div><b>${faellig ? T.giessHeute : T.giessNaechst(tagName, naechst)}</b>
      <small>${T.giessAlle(s.giessAlle)}${s.giessZuletzt ? " · " + T.giessZuletzt(datumKurz(s.giessZuletzt)) : ""}</small></div>
      ${faellig ? `<button type="button" data-gg="gegossen">${T.gegossen}</button>` : ""}</div>` };
  }

  function trockenKarte(s) {
    const tr = s.trocknung, r = GROWGUIDE.trocknung({ start: tr.start, glas: tr.glas, heute, lang: EN ? "en" : "de" }), erl = tr.erledigt || {};
    const ok = a => erl[a.id] === heute || (a.einmal && erl[a.id]);
    const liste = r.aufgaben.filter(a => !(a.einmal && erl[a.id] && erl[a.id] !== heute));
    spiegeln(s, liste.filter(a => !ok(a)).length);   // Push-Nachricht am Morgen nennt dann die Trocken-Aufgaben
    const schritte = T.trSchritte.map((n, i) => i === r.schritt ? `<b>${n}</b>` : n).join("<span>·</span>");
    const pin = [6, 30, 60, 85][r.schritt];
    karte.className = "gg";
    karte.innerHTML = `<div class="gg-kopf" style="background:#5a3a5e"><small>${sicher(s.name || "")}${s.name ? " · " : ""}${r.titel}</small><h2>${r.fertig ? T.trFertigTitel : sicher(r.tagText)}</h2><p>${r.fertig ? T.trFertigText : r.unter}</p>
        <div class="gg-zeit"><span style="width:35%;background:#8a8f80"></span><span style="width:65%;background:#c9a227"></span><i class="gg-pin" style="left:calc(${pin}% - 2px);box-shadow:0 0 0 2px #5a3a5e"></i></div>
        <div class="gg-leg">${schritte}</div></div>
      <ul class="gg-liste">${liste.map(a => `<li class="${ok(a) ? "gg-ok" : ""}"><input type="checkbox" data-tid="${a.id}"${ok(a) ? " checked" : ""} aria-label="${sicher(a.titel)} ${T.fertig}">
        <div><b>${sicher(a.titel)}</b>${a.taeglich ? `<span class="gg-tag">${T.taeglich}</span>` : ""}<p>${sicher(a.text)}${a.link ? ` <a href="${a.link}">${T.zurRechner} →</a>` : ""}</p></div></li>`).join("")}</ul>
      <div class="gg-fuss">${!tr.glas ? `<button type="button" data-gg="insGlas">${T.trInsGlas}</button>` : (tageZwischen(tr.glas, heute) <= 2 ? `<button type="button" class="gg-klein" data-gg="trZurueck">${T.trZurueck}</button>` : "")}
        ${r.fertig ? `<a class="teilen-knopf" href="${T.neuLink}" style="text-decoration:none">${T.neuStarten}</a>` : ""}
        <a class="gg-klein" href="${T.tagebuchLink}" style="color:var(--muted);font-size:.85rem">${T.tagebuch}</a><button type="button" class="gg-klein" data-gg="trAus">${T.trBeenden}</button></div>
      <p class="gg-hinweis">${T.hinweis}</p>`;
  }

  function eintraegeZahl() {
    try {
      const D = JSON.parse(localStorage.getItem("grow-rechner:tagebuch2")), p = JSON.parse(localStorage.getItem("grow-rechner:profil") || "null");
      const aktiv = (p && p.growId) || localStorage.getItem("grow-rechner:tagebuch2-aktiv");
      return ((D && D.eintraege) || []).filter(e => e.grow === aktiv).length;
    } catch (e) { return 0; }
  }

  function zeichne() {
    const s = lesen();
    if (s && s.giessAlle && giessAusTagebuch(s)) schreiben(s);
    if (s && s.beendet && s.trocknung && !s.trocknung.aus) { trockenKarte(s); return; }
    if (s && s.geloescht) {
      spiegeln(null, 0);
      karte.className = "gg";
      karte.innerHTML = `<div class="gg-kopf"><small>Grow-Guide</small><h2>${T.geloeschtTitel}</h2><p>${T.geloeschtText(sicher(s.name || ""))}</p></div>
        <div class="gg-fertig-knoepfe"><a class="teilen-knopf" href="${T.neuLink}">${T.neuStarten}</a><a class="zuruecksetzen" href="${T.tagebuchLink}">${T.tagebuch}</a></div>`;
      return;
    }
    if (s && s.beendet) {
      spiegeln(null, 0);
      karte.className = "gg";
      const d = new Date(s.beendet + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "de-DE");
      karte.innerHTML = `<div class="gg-kopf"><small>Grow-Guide</small><h2>${T.beendetTitel(s.grund)}</h2><p>${T.beendetText(sicher(s.name || ""), d, s.grund)}</p></div>
        <div class="gg-fertig-knoepfe">${s.grund !== "abbruch" && (!s.trocknung || s.trocknung.aus) ? `<button type="button" data-gg="trStart">${T.trStarten}</button>` : ""}<a class="teilen-knopf" href="${T.neuLink}">${T.neuStarten}</a><a class="zuruecksetzen" href="${T.tagebuchLink}">${T.tagebuch}</a>
        ${window.GROW_PROFIL && GROW_PROFIL.rueckgaengig && s.vorher ? `<button type="button" class="gg-klein" data-gg="rueck" style="background:none;border:0;color:var(--muted);text-decoration:underline;cursor:pointer">${T.rueck}</button>` : ""}</div>`;
      return;
    }
    if (s && s.ohnePlan) {   // Projekt gewechselt, dieser Tagebuch-Grow hat (noch) keinen Plan
      spiegeln(null, 0);
      karte.className = "gg";
      karte.innerHTML = `<div class="gg-kopf gg-ohneplan"><small>Grow-Guide</small><h2>${T.ohnePlanTitel(sicher(s.name || ""))}</h2><p>${T.ohnePlanText}</p></div>
        <div class="gg-fertig-knoepfe"><a class="teilen-knopf" href="${T.ohnePlanLink}${encodeURIComponent(s.projekt || "")}">${T.ohnePlanLos}</a><a class="zuruecksetzen" href="${T.tagebuchLink}">${T.tagebuch}</a></div>`;
      return;
    }
    if (s && s.an === false) {
      spiegeln(null, 0);
      karte.className = "";
      karte.innerHTML = `<p style="margin:0 0 1rem;text-align:right"><button type="button" class="zuruecksetzen" data-gg="wieder">${T.wieder}</button></p>`;
      return;
    }
    karte.className = "gg";
    if (!s || !s.start) {
      karte.innerHTML = `<div class="gg-kopf"><small>Grow-Guide</small><h2>${T.teaserTitel}</h2><p>${T.teaserText}</p></div>
        <div id="ggEinrichten"${offen ? "" : " hidden"}>${formular(null)}<div class="gg-fuss"><button type="button" data-gg="los">${T.los}</button></div></div>
        <div class="gg-fuss" id="ggTeaserFuss"${offen ? " hidden" : ""}><button type="button" data-gg="oeffnen">${T.einrichten}</button></div>
        ${pushHtml()}${T.mailLink ? `<a class="gg-mail" href="${T.mailLink}">${T.mail} →</a>` : ""}`;
      return;
    }
    const tage = tageZwischen(s.start, heute);
    const bluete = s.bluete ? tageZwischen(s.start, s.bluete) : null;
    const r = GROWGUIDE.tag({ tage, auto: s.auto, outdoor: !!s.outdoor, startDatum: s.start, bluete, medium: s.medium, lang: EN ? "en" : "de" });
    const ende = r.phasen[r.phasen.length - 1].bis;
    const balken = r.phasen.map(p => `<span title="${sicher(p.name)}" style="width:${(p.bis - p.von) / ende * 100}%;background:${FARBEN[p.k]}"></span>`).join("");
    const pin = Math.min(100, r.tage / ende * 100);
    const leg = [r.phasen[0], r.phasen[2], r.phasen[4], r.phasen[6]].map(p => p.k === r.phase.k ? `<b>${p.name}</b>` : p.name).join("<span>·</span>");
    const erledigt = s.erledigt || {};
    const aufgaben = r.aufgaben.filter(a => !(a.einmal && erledigt[a.id] && erledigt[a.id] !== heute));
    const ok = a => erledigt[a.id] === heute || (a.einmal && erledigt[a.id]);
    // Erledigte Aufgaben wandern in „Heute erledigt“ (zugeklappt), offen bleibt nur, was noch zu tun ist
    const eintrag = a => `<li class="${ok(a) ? "gg-ok" : ""}"><input type="checkbox" data-id="${a.id}"${ok(a) ? " checked" : ""} aria-label="${sicher(a.titel)} ${T.fertig}">
      <div><b>${sicher(a.titel)}</b>${a.taeglich ? `<span class="gg-tag">${T.taeglich}</span>` : ""}<p>${sicher(a.text)}${a.link ? ` <a href="${a.link}">${T.zurRechner} →</a>` : ""}</p>
      ${a.skizze ? `<div class="gg-skizze">${GROWGUIDE.skizze(a.skizze, EN ? "en" : "de")}</div>` : ""}</div></li>`;
    const liste = aufgaben.filter(a => !ok(a)).map(eintrag).join("");
    const fertigListe = aufgaben.filter(ok);
    const eigeneOffen = window.EIGENE_AUFGABEN ? EIGENE_AUFGABEN.offen() : 0;
    const alleFertig = aufgaben.length && aufgaben.every(ok) && !eigeneOffen;
    const giess = giessBlock(s);
    spiegeln(s, aufgaben.filter(a => !ok(a)).length + eigeneOffen + (giess.faellig ? 1 : 0));
    karte.innerHTML = `<div class="gg-kopf"><small>${T.heute}</small><h2>${sicher(r.tagText)}</h2><p>${sicher(r.ernteText)}${s.bluete || s.auto || s.outdoor ? "" : ` (${T.geplant})`}${s.outdoor ? " · 🌤 Outdoor" : ""}</p>
        <div class="gg-zeit">${balken}<i class="gg-pin" style="left:calc(${pin}% - 2px)"></i></div>
        <div class="gg-leg">${leg}</div></div>
      ${giess.html}
      ${alleFertig ? `<p class="gg-alle">${T.alleFertig}</p>` : ""}
      ${liste ? `<ul class="gg-liste">${liste}</ul>` : ""}
      ${fertigListe.length ? `<details class="gg-erledigt"><summary>✓ ${T.heuteErledigt} (${fertigListe.length})</summary><ul class="gg-liste">${fertigListe.map(eintrag).join("")}</ul></details>` : ""}
      <div id="ggEigene"></div>
      <div class="gg-fuss">${!s.auto && !s.outdoor && !s.bluete && r.tage >= 21 ? `<button type="button" data-gg="umgestellt">${T.umgestellt}</button>` : ""}
        <button type="button" class="gg-klein" data-gg="einst">${T.einst}</button><button type="button" class="gg-klein" data-gg="aus">${T.aus}</button>
</div>
      ${window.GROW_PROFIL && GROW_PROFIL.beenden ? `<details class="gg-verwalten" id="ggVerwalten"${/^#gg(Platz|Verwalten)$/.test(location.hash) ? " open" : ""}><summary>${T.verwaltenZu}</summary><p>${T.verwaltenText}</p>
        <div class="gg-knoepfe"><button type="button" class="gg-ende-knopf" data-gg="ende">${T.beenden}</button><button type="button" class="gg-loesch-knopf" data-gg="loesch">${T.loeschen}</button></div></details>` : ""}
      <div class="gg-ende" id="ggEnde" hidden role="group" aria-labelledby="ggEndeTitel"><h3 id="ggEndeTitel">${T.beendenFrage}</h3><p>${T.beendenText}</p>
        <div class="gg-wahl"><label><input type="radio" name="ggGrund" value="ernte" checked> ${T.ernte}</label><label><input type="radio" name="ggGrund" value="abbruch"> ${T.abbruch}</label></div>
        <label class="gg-tr-wahl" id="ggTrWahl"><input type="checkbox" id="ggTrocknen" checked> ${T.trBegleiten}</label>
        <div class="gg-knoepfe"><button type="button" class="gg-ja" data-gg="endeJa">${T.beendenJa}</button><button type="button" class="zuruecksetzen" data-gg="endeNein">${T.beendenNein}</button></div></div>
      <div class="gg-ende gg-loesch" id="ggLoesch" hidden role="group" aria-labelledby="ggLoeschTitel"><h3 id="ggLoeschTitel">${T.loeschenFrage}</h3><p>${T.loeschenText(eintraegeZahl())}</p>
        <div class="gg-knoepfe"><button type="button" class="gg-ja" data-gg="loeschJa">${T.loeschenJa}</button><button type="button" class="zuruecksetzen" data-gg="loeschNein">${T.beendenNein}</button></div></div>
      <div id="ggEinst" hidden>${formular(s)}<div class="gg-fuss"><button type="button" data-gg="speichern">${T.speichern}</button></div></div>
      ${pushHtml()}${T.mailLink ? `<a class="gg-mail" href="${T.mailLink}">${T.mail} →</a>` : ""}
      <p class="gg-hinweis">${T.hinweis}</p>`;
    if (window.EIGENE_AUFGABEN) EIGENE_AUFGABEN.zeichnen();
  }

  karte.addEventListener("change", e => {
    if (e.target.name === "ggGrund") { const w = document.getElementById("ggTrWahl"); if (w) w.hidden = e.target.value === "abbruch"; return; }
    if (e.target.dataset.tid) {
      const s = lesen(); if (!s || !s.trocknung) return;
      const erl = s.trocknung.erledigt = s.trocknung.erledigt || {};
      if (e.target.checked) erl[e.target.dataset.tid] = heute; else delete erl[e.target.dataset.tid];
      schreiben(s); zeichne(); return;
    }
    if (e.target.id === "ggTyp") { const f = document.getElementById("ggBluetefeld"); if (f) f.hidden = e.target.value !== "photo"; return; }
    if (!e.target.dataset.id) return;
    const s = lesen(); if (!s) return;
    s.erledigt = s.erledigt || {};
    if (e.target.checked) s.erledigt[e.target.dataset.id] = heute; else delete s.erledigt[e.target.dataset.id];
    schreiben(s); zeichne();
  });
  karte.addEventListener("click", e => {
    const k = e.target.dataset && e.target.dataset.gg;
    if (!k) return;
    const s = lesen();
    if (k === "los" || k === "speichern") { schreiben(formWerte(s)); zeichne(); }
    else if (k === "umgestellt" && s) { s.bluete = heute; schreiben(s); zeichne(); }
    else if (k === "gegossen" && s) { s.giessZuletzt = heute; schreiben(s); zeichne(); }
    else if (k === "oeffnen") { document.getElementById("ggEinrichten").hidden = false; document.getElementById("ggTeaserFuss").hidden = true; }
    else if (k === "einst") { const el = document.getElementById("ggEinst"); el.hidden = !el.hidden; }
    else if (k === "aus") { schreiben({ ...(s || {}), an: false }); zeichne(); }
    else if (k === "ende") { const el = document.getElementById("ggEnde"); document.getElementById("ggLoesch").hidden = true; el.hidden = !el.hidden; if (!el.hidden) el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    else if (k === "endeNein") { document.getElementById("ggEnde").hidden = true; }
    else if (k === "loesch") { const el = document.getElementById("ggLoesch"); document.getElementById("ggEnde").hidden = true; el.hidden = !el.hidden; if (!el.hidden) el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    else if (k === "loeschNein") { document.getElementById("ggLoesch").hidden = true; }
    else if (k === "loeschJa" && window.GROW_PROFIL && GROW_PROFIL.loeschen) { e.target.disabled = true; GROW_PROFIL.loeschen().then(() => { zeichne(); karte.scrollIntoView({ block: "start", behavior: "smooth" }); }); }
    else if (k === "endeJa" && window.GROW_PROFIL) {
      const r = karte.querySelector('input[name="ggGrund"]:checked'), grund = r ? r.value : "ernte", tr = document.getElementById("ggTrocknen");
      GROW_PROFIL.beenden(grund);
      if (grund === "ernte" && tr && tr.checked) { const n = lesen(); n.trocknung = { start: heute, glas: null, erledigt: {} }; schreiben(n); }
      zeichne(); karte.scrollIntoView({ block: "start", behavior: "smooth" });
    }
    else if (k === "trStart" && s) { s.trocknung = { start: heute, glas: null, erledigt: {} }; schreiben(s); zeichne(); }
    else if (k === "insGlas" && s && s.trocknung) { s.trocknung.glas = heute; schreiben(s); zeichne(); }
    else if (k === "trZurueck" && s && s.trocknung) { s.trocknung.glas = null; schreiben(s); zeichne(); }
    else if (k === "trAus" && s && s.trocknung) { s.trocknung.aus = heute; schreiben(s); zeichne(); }
    else if (k === "rueck" && window.GROW_PROFIL) { GROW_PROFIL.rueckgaengig(); zeichne(); }
    else if (k === "wieder") { schreiben({ ...(s || {}), an: true }); zeichne(); }
  });
  window.GROW_GUIDE_NEU = zeichne;   // eigene-aufgaben.js lässt neu zeichnen (Zähler, „alles erledigt“)
  zeichne();
})();

// „Grow beenden“ direkt ansteuern: heute.html#ggVerwalten (Cockpit-Kachel, Tagebuch, Assistent)
(function () {
  const auf = () => { if (location.hash !== "#ggVerwalten") return; const d = document.getElementById("ggVerwalten"); if (!d) return; d.open = true; setTimeout(() => d.scrollIntoView({ block: "center", behavior: "smooth" }), 80); };
  window.addEventListener("hashchange", auf); window.addEventListener("load", auf);
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest('a[href="#ggVerwalten"]'); if (a && location.hash === "#ggVerwalten") { e.preventDefault(); auf(); } });
})();
