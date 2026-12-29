// ============================================================
// GROW-RECHNER – Battle-Modus im Grow-Tagebuch (nur tagebuch.html, Deutsch)
// ============================================================
// Für Grow-Battles wie das „Living Soil Battle 2027“: ein Grow wird als Battle-Grow markiert
// (grow.battle), mit Startnummer, Battle-Start und festen Battle-Wochen.
//   • Wochen-Check nach Regelwerk: Pflicht-Fotos (§9), Tagebuch-Eintrag je Woche (§7), Topf 25 bis 50 L (§3),
//     nur Wasser und ein einmaliges Top-Dressing mit Datum, Inhalt und Menge (§6)
//   • Foto-Hilfe: Kamera mit Rahmen und Geisterbild vom Vorwochen-Foto, Hinweis auf Zettel und weißes Licht,
//     Prüfung auf Lila-Licht, Dunkelheit und Unschärfe. Keine Filter, das Bild wird nur verkleinert.
//   • Jede Woche wird nach dem Ende versiegelt (Prüfwert + Server-Siegel, battle-kern.js). Spätere Änderungen
//     bleiben möglich, sind aber für die Jury sichtbar („nachträglich geändert“).
//   • Battle-Paket für die Veranstalter (JSON mit Fotos, Werten, Zeitstempeln, Siegeln, Prüfsumme)
//   • Erinnerung: Push (sw.js liest battle-stand.json), Kalender-Datei, Hinweis vor Wochenende
//   • Wöchentliche Sicherung über datensicherung.js
// Daten: grow.battle = { an, nr, name, start, wochen, topf, bluete, td: {datum, inhalt, menge, erfasst, geaendert},
//   nurWasser: {woche: ms}, siegel: {woche: {h, zeit, sg, hJetzt}}, log: [{zeit, w, was}], insta, ok18, okRegeln }
// Fotos sind normale Tagebuch-Einträge mit e.battle = { art, w, auf, quelle, h, sg, check }.
// ============================================================
(function () {
  "use strict";
  const TB = window.TAGEBUCH, B = window.BATTLE, karte = document.getElementById("battleKarte");
  if (!TB || !B || !karte || document.documentElement.lang === "en") return;
  const $ = id => document.getElementById(id);
  const sicher = s => String(s ?? "").replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const heute = () => B.iso(new Date());
  const ART = Object.fromEntries(B.ARTEN.map(a => [a.k, a]));
  const BATTLES = [{ k: "lsb2027", name: "Living Soil Battle 2027", start: "", wochen: 16 }];
  const INFO = "living-soil-battle.html";
  let offeneWoche = null, pflegeLaeuft = false, nochmal = false;


  const g = () => TB.grow();
  const bat = () => { const x = g(); return x && x.battle && x.battle.an ? x.battle : null; };
  const D = () => TB.daten();
  const blueteDatum = (x, b) => b.bluete || (x.bluete != null ? B.plusTage(x.start, x.bluete) : null);
  const bInfo = (x, b) => ({ ...b, bluete: blueteDatum(x, b) });
  const nr = b => String(b.nr || "").trim() || "?";
  const logEintrag = (b, w, was) => { (b.log = b.log || []).push({ zeit: Date.now(), w, was }); if (b.log.length > 300) b.log = b.log.slice(-300); };
  // ---------- Nur für eingeladene Teilnehmer ----------
  // Einladung = persönlicher Teilnehmer-Code von den Veranstaltern, am einfachsten als Link
  // tagebuch.html#battle=CODE. Der Server prüft den Code und nennt die Startnummer. Erst dann gibt es
  // im Tagebuch den Reiter „🏆 Battle“. Ohne Einladung bleibt der Battle-Modus unsichtbar.
  const EINL = "grow-rechner:battle-einladung";
  const einladungLesen = () => { try { const e = JSON.parse(localStorage.getItem(EINL)); return e && e.code && e.nr ? e : null; } catch (e) { return null; } };
  let einl = TB.demo ? { code: "demo", nr: "07", demo: true } : einladungLesen();
  window.addEventListener("hashchange", () => { if (/[#&]battle=/.test(location.hash)) location.reload(); });   // Link geöffnet, während das Tagebuch schon offen war
  const linkCode = (location.hash.match(/[#&]battle=([^&]+)/) || [])[1];
  if (linkCode && !TB.demo) {
    history.replaceState(null, "", location.pathname + location.search);   // Code nicht in der Adresszeile lassen
    const c = decodeURIComponent(linkCode).trim();
    const hinweis = txt => { const main = document.querySelector("main"); if (!main) return; let h = document.getElementById("btEinladungInfo"); if (!h) { h = document.createElement("section"); h.className = "card bt-demo"; h.id = "btEinladungInfo"; main.insertBefore(h, main.firstChild); } h.innerHTML = txt; };
    hinweis("<p style=\"margin:0\">🏆 Deine Battle-Einladung wird geprüft …</p>");
    B.juryAnfrage("/battle/pruefen", { code: c }).then(r => {
      if (r.ok && r.nr) {
        try { localStorage.setItem(EINL, JSON.stringify({ code: c, nr: String(r.nr), zeit: Date.now() })); localStorage.setItem("grow-rechner:tagebuch-reiter", "battle"); } catch (e) {}
        location.reload();
      } else hinweis(r.status === 403 ? "<p style=\"margin:0\"><b>⚠️ Diese Battle-Einladung gilt nicht.</b> Bitte prüf den Link oder frag bei den Veranstaltern nach.</p>" : "<p style=\"margin:0\"><b>⚠️ Die Einladung konnte gerade nicht geprüft werden.</b> Bist du online? Öffne den Link gleich noch einmal.</p>");
    });
  }
  const eingeladen = !!einl || D().grows.some(x => x.battle && x.battle.an);
  if (!eingeladen) { karte.removeAttribute("data-reiter"); karte.hidden = true; return; }
  if (!einl) { const bg = D().grows.find(x => x.battle && x.battle.an && x.battle.code); if (bg) einl = { code: bg.battle.code, nr: String(bg.battle.nr) }; }

  // ---------- Wochenstand ----------
  function stand(x, b, w) {
    const ein = D().eintraege.filter(e => e.grow === x.id && e.datum >= w.von && e.datum < w.bis).map(B.eintragKanon);
    const s = B.wocheStand(bInfo(x, b), w, ein);
    const sg = (b.siegel || {})[w.w];
    s.versiegelt = !!sg; s.geaendert = !!(sg && sg.hJetzt && sg.hJetzt !== sg.h); s.siegel = sg;
    s.vorbei = Date.now() >= w.ende; s.laeuft = Date.now() >= w.beginn && !s.vorbei;
    s.voll = !s.fehlt.length && s.tagebuch;
    return s;
  }
  const fotoEintrag = (x, w, art) => D().eintraege.filter(e => e.grow === x.id && e.battle && e.battle.art === art && e.datum >= w.von && e.datum < w.bis).sort((a, c) => (a.erstellt || 0) - (c.erstellt || 0)).pop() || null;
  const vorFoto = (x, w, art) => D().eintraege.filter(e => e.grow === x.id && e.battle && e.battle.art === art && e.foto && e.datum < w.von).sort((a, c) => a.datum.localeCompare(c.datum) || (a.erstellt || 0) - (c.erstellt || 0)).pop() || null;
  const restText = ms => { const h = Math.max(0, Math.floor(ms / 3600000)); return h >= 48 ? `noch ${Math.floor(h / 24)} Tage` : h >= 24 ? "noch 1 Tag" : h >= 1 ? `noch ${h} Std.` : "nur noch Minuten"; };

  // ---------- Zeichnen ----------
  function zeichnen() {
    const x = g();
    karte.hidden = false;
    if (!x) { karte.innerHTML = willkommen(); return; }
    const b = bat();
    if (!b) { karte.innerHTML = einladung(x); return; }
    const l = B.wochen(b), a = B.aktuelleWoche(b), jetzt = Date.now();
    const akt = a.woche;
    const sAkt = akt ? stand(x, b, akt) : null;
    const topfOk = b.topf >= 25 && b.topf <= 50;
    const m = window.GR_SICHERUNG ? GR_SICHERUNG.metaLesen() : {};
    const sicherAlt = m.download ? Math.floor((jetzt - new Date(m.download).getTime()) / B.TAG) : null;
    const sicherFaellig = sicherAlt == null || sicherAlt >= 7;
    let haupt = "";
    if (a.vorher) haupt = `<div class="bt-status"><span class="bt-gsym">⏳</span><div><b>Start am ${B.lang(b.start)}</b><span>${a.tage ? `noch ${a.tage} Tag${a.tage === 1 ? "" : "e"}` : ""}</span></div></div>
      <p class="bt-tipp">Bis dahin: Zettel drucken, Erinnerung in den Kalender holen und die Kamera einmal ausprobieren. Alles unter „Mehr“.</p>`;
    else if (a.vorbei) haupt = `<div class="bt-status bt-s-ok"><span class="bt-gsym">🏁</span><div><b>Battle geschafft!</b><span>Schick jetzt dein letztes Paket an die Jury.</span></div></div>`;
    else {
      const wasser = !!(b.nurWasser && b.nurWasser[akt.w]);
      const offen = sAkt.fehlt.length + (sAkt.tagebuch ? 0 : 1) + (wasser ? 0 : 1), rest = akt.ende - jetzt, eng = rest < 2 * B.TAG && offen;
      const gesamt = sAkt.pflicht.length + 2, fertig = gesamt - offen;
      haupt = `<div class="bt-status${offen ? (eng ? " bt-s-eng" : "") : " bt-s-ok"}">
          <span class="bt-gsym">${offen ? (eng ? "⏰" : "📋") : "✅"}</span>
          <div><b class="bt-zeile">${offen ? `Noch ${offen} Aufgabe${offen > 1 ? "n" : ""} offen` : "Diese Woche ist komplett."}</b>
          <span>Woche ${akt.w} von ${l.length} · ${restText(rest)}${eng ? " · bitte heute erledigen!" : ""}</span></div>
          <span class="bt-zahl">${fertig}/${gesamt}</span>
        </div>
        <div class="bt-balken" role="progressbar" aria-valuemin="0" aria-valuemax="${gesamt}" aria-valuenow="${fertig}" aria-label="${fertig} von ${gesamt} Aufgaben erledigt"><i style="width:${(fertig / gesamt * 100).toFixed(1)}%"></i></div>
        <h3 class="bt-h3">Deine Aufgaben in Woche ${akt.w}</h3>
        <div class="bt-aufgaben">
          ${sAkt.pflicht.map(k => fotoZeile(x, akt, k)).join("")}
          ${aufgabe(sAkt.tagebuch, "📒", "Tagebuch", sAkt.tagebuch ? "Eintrag gemacht" : "mind. 1 Eintrag pro Woche, sonst 1 Punkt Abzug", sAkt.tagebuch ? "" : `<button type="button" class="bt-los" id="btEintrag">✏️ Schreiben</button>`)}
          ${aufgabe(wasser, "💧", "Nur Wasser gegossen", wasser ? "bestätigt" : "bitte jede Woche bestätigen", `<button type="button" class="bt-los${wasser ? " bt-leise" : ""}" id="btWasser" aria-pressed="${wasser}">${wasser ? "Zurück" : "✓ Bestätigen"}</button>`)}
        </div>
        ${B.inBluete(bInfo(x, b), akt) ? "" : `<p class="bt-tipp">🌸 Sobald die Blüte startet, kommt das Foto der Hauptblüte dazu. Trag den Blütestart unter „Mehr“ ein.</p>`}`;
    }
    const knoepfe = a.vorher ? "" : `<div class="bt-gross2">
        <button type="button" class="teilen-knopf" id="btPaket">☁️ An die Jury senden</button>
        <button type="button" class="teilen-knopf bt-zweit" id="btStory">📲 Story teilen</button>
      </div>
      <p class="bt-tipp" style="margin-top:.4rem">${b.gesendet ? `☁️ Die Jury hat deinen Stand vom ${B.zeit(b.gesendet.zeit)}.${b.autoSenden !== false ? " Neues geht automatisch hin." : ""}` : b.code ? "☁️ Noch nichts gesendet." : "☁️ Für das Senden brauchst du deinen Teilnehmer-Code von den Veranstaltern."}</p>`;
    karte.innerHTML = `<div class="bt-titel"><h2>🏆 ${sicher(b.name || "Battle")}</h2><span class="bt-nr">Nr. ${sicher(nr(b))}</span></div>
      ${haupt}
      ${knoepfe}
      <div id="btPaketBox" hidden></div>
      <div id="btStoryBox" hidden><p class="ideal" id="btStoryInfo" aria-live="polite" style="margin:.6rem 0 0"></p><img id="btStoryBild" alt="Battle-Story" style="width:100%;max-width:260px;border-radius:14px;display:block;margin-top:.6rem" hidden><p style="margin:.6rem 0 0;display:flex;gap:.5rem;flex-wrap:wrap"><button type="button" class="teilen-knopf" id="btStoryTeilen" hidden>📲 Teilen</button><a class="zuruecksetzen" id="btStoryLaden" hidden>⬇ Bild speichern</a></p></div>
      ${sicherFaellig && !a.vorher ? `<div class="bt-hinweis"><span>💾 ${sicherAlt == null ? "Noch keine Sicherung gemacht." : `Letzte Sicherung vor ${sicherAlt} Tagen.`} Bitte jede Woche sichern.</span><button type="button" class="bt-los" id="btSichern">Jetzt sichern</button></div>` : ""}
      <p class="ideal" id="btSicherInfo" style="font-size:.88rem;margin:.4rem 0 0"></p>
      <h3 class="bt-h3">Deine Wochen</h3>
      <div class="bt-leiste" role="list" aria-label="Battle-Wochen">${l.map(w => chip(x, b, w)).join("")}</div>
      <p class="bt-legende"><span><i class="bt-p bt-voll"></i>komplett</span><span><i class="bt-p bt-teil"></i>teilweise</span><span><i class="bt-p bt-leer"></i>verpasst</span><span>🔒 versiegelt</span><span>Tippen für Details</span></p>
      <div id="btDetail"></div>
      <h3 class="bt-h3">Regeln im Blick</h3>
      <div class="bt-aufgaben">
        ${aufgabe(topfOk, "🪴", `Topf: ${b.topf ? String(b.topf).replace(".", ",") + " L" : "nicht eingetragen"}`, topfOk ? "passt (erlaubt 25 bis 50 L)" : "erlaubt sind 25 bis 50 L, unter „Mehr“ ändern", "", !topfOk)}
        ${aufgabe(!!b.td, "🌱", "Top-Dressing (einmalig)", b.td ? `${B.lang(b.td.datum)}: ${sicher(b.td.inhalt)}, ${sicher(b.td.menge)} 🔒${b.td.geaendert ? " (nachträglich geändert)" : ""}` : "noch keins, nur einmal im Battle erlaubt", b.td ? "" : `<button type="button" class="bt-los bt-leise" id="btTdAuf">Eintragen</button>`, false, true)}
      </div>
      ${b.td ? "" : `<div class="bt-detail" id="btTdBox" hidden>
        <p class="ideal" style="margin-top:0">Nur einmal im ganzen Battle erlaubt. Danach ist der Eintrag gesperrt und Änderungen sind für die Jury sichtbar.</p>
        <div class="eingaben"><div><label for="btTdDatum">Datum</label><input id="btTdDatum" type="date" value="${heute()}"></div>
        <div><label for="btTdInhalt">Was (Inhalt)</label><input id="btTdInhalt" type="text" maxlength="120" placeholder="z. B. Wurmhumus, Steinmehl"></div>
        <div><label for="btTdMenge">Menge</label><input id="btTdMenge" type="text" maxlength="60" placeholder="z. B. 2 Liter"></div></div>
        <p style="margin:.6rem 0 0"><button type="button" class="teilen-knopf" id="btTdSpeichern">Top-Dressing speichern</button> <span class="teilen-info" id="btTdInfo"></span></p></div>`}
      <details class="bt-klapp bt-mehr" id="btMehr"><summary>Mehr: Sicherung, Erinnerung, Zettel, Angaben</summary>
        <div class="bt-mehrknoepfe">
          <button type="button" id="btSichern2">💾 Sicherung speichern</button>
          <button type="button" id="btKalender">📅 Erinnerung in den Kalender</button>
          <button type="button" id="btZettel">🖨 Zettel mit Startnummer drucken</button>
          <a href="${INFO}">ℹ️ So funktioniert der Battle-Modus</a>
        </div>
        <h3 class="bt-h3">⚙️ Battle-Angaben</h3>${formular(x, b)}
        <p class="ideal" style="font-size:.85rem;margin:.8rem 0 0">Nur ab 18, nur mit Wohnsitz in Deutschland, nach KCanG. Kein Verkauf und keine Weitergabe der Ernte. Keine Bilder mit Konsum oder Kindern.</p>
      </details>`;
    sicherInfo();
    if (offeneWoche) detail(offeneWoche);
    // Vorschaubilder in den Foto-Zeilen
    karte.querySelectorAll("img[data-bt-foto]").forEach(async img => { try { const bl = await TB.fotoLaden(img.dataset.btFoto); if (bl) img.src = URL.createObjectURL(bl); } catch (e) {} });
  }

  // Eine Zeile der Aufgabenliste: Haken links, Text, Knopf rechts
  function aufgabe(ok, sym, titel, unter, knopf, schlecht, neutral) {
    return `<div class="bt-auf${ok ? " bt-auf-ok" : schlecht ? " bt-auf-schlecht" : neutral ? "" : " bt-auf-offen"}">
      <span class="bt-haken" aria-hidden="true">${ok ? "✓" : schlecht ? "!" : ""}</span>
      <span class="bt-asym" aria-hidden="true">${sym}</span>
      <span class="bt-atext"><b>${titel}</b><small>${unter}</small></span>
      ${knopf || ""}</div>`;
  }
  function fotoZeile(x, w, art) {
    const a = ART[art], e = fotoEintrag(x, w, art);
    const wann = e ? new Date(e.battle.auf || e.erstellt || Date.now()).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" }) : "";
    return `<div class="bt-auf${e ? " bt-auf-ok" : " bt-auf-offen"}">
      <span class="bt-haken" aria-hidden="true">${e ? "✓" : ""}</span>
      ${e && e.foto ? `<img class="bt-amini" data-bt-foto="${e.foto}" alt="${a.name}, Woche ${w.w}">` : `<span class="bt-asym" aria-hidden="true">${a.sym}</span>`}
      <span class="bt-atext"><b>Foto: ${a.name}</b><small>${e ? `gemacht ${wann}${e.battle.sg ? " · 🔏 gesiegelt" : ""}` : a.tipp}</small></span>
      <span class="bt-fknoepfe"><button type="button" class="bt-los${e ? " bt-leise" : ""}" data-bt-kamera="${art}" aria-label="${a.name} aufnehmen">📷 ${e ? "Neu" : "Foto"}</button>
      <label class="bt-galerie" title="Foto aus der Galerie">Galerie<input type="file" accept="image/*" data-bt-datei="${art}" hidden></label></span>
    </div>`;
  }
  function chip(x, b, w) {
    const s = stand(x, b, w), z = Date.now() < w.beginn ? "zukunft" : s.laeuft ? "jetzt" : s.voll ? "voll" : (s.fehlt.length < s.pflicht.length || s.tagebuch) ? "teil" : "leer";
    const sym = { zukunft: "", jetzt: "●", voll: "✓", teil: "!", leer: "✕" }[z];
    return `<button type="button" role="listitem" class="bt-chip bt-${z}${offeneWoche === w.w ? " aktiv" : ""}" data-bt-woche="${w.w}" title="Woche ${w.w}: ${B.kurz(w.von)} bis ${B.kurz(B.plusTage(w.bis, -1))}">${w.w}<i>${sym}${s.versiegelt ? "🔒" : ""}${s.geaendert ? "✎" : ""}</i></button>`;
  }
  function detail(wn) {
    const x = g(), b = bat(), box = $("btDetail"); if (!x || !b || !box) return;
    const w = B.wochen(b).find(q => q.w === wn); if (!w) { box.innerHTML = ""; return; }
    const s = stand(x, b, w);
    const zukunft = Date.now() < w.beginn;
    const sg = s.siegel;
    const log = (b.log || []).filter(q => q.w === w.w);
    box.innerHTML = `<div class="bt-detail">
      <p style="margin:0 0 .4rem"><b>Woche ${w.w}</b> · ${B.lang(w.von)} bis ${B.lang(B.plusTage(w.bis, -1))}${B.inBluete(bInfo(x, b), w) ? " · Blüte" : ""}</p>
      ${zukunft ? `<p class="ideal" style="margin:0">Diese Woche kommt noch.</p>` : `
      <div class="bt-mini">${s.pflicht.concat(s.pflicht.includes("bluete") ? [] : []).map(k => { const e = fotoEintrag(x, w, k); return `<figure>${e && e.foto ? `<img data-bt-foto="${e.foto}" alt="">` : `<span class="bt-leer">${ART[k].sym}<br>fehlt</span>`}<figcaption>${ART[k].kurz}${e && e.battle ? `<br><small>${e.battle.quelle === "kamera" ? "📷 Kamera" : "🖼 Galerie"}${e.battle.sg ? " · 🔏 " + B.zeit(e.battle.sg.t) : " · ohne Siegel"}</small>` : ""}</figcaption></figure>`; }).join("")}</div>
      <ul class="bt-liste">
        <li>${s.tagebuch ? "✅ Tagebuch-Eintrag vorhanden" : s.vorbei ? "❌ Kein Tagebuch-Eintrag: 1 Punkt Abzug (§7)" : "⏳ Noch kein Tagebuch-Eintrag"}</li>
        <li>${s.fehlt.length ? (s.vorbei ? `❌ Fehlende Fotos: ${s.fehlt.map(k => ART[k].kurz).join(", ")}. Fehlt das Foto für eine Wertungsrunde, gibt es dort 0 Punkte (§9).` : `⏳ Noch offen: ${s.fehlt.map(k => ART[k].kurz).join(", ")}`) : "✅ Alle Pflicht-Fotos da"}</li>
        <li>${b.nurWasser && b.nurWasser[w.w] ? "✅ Nur Wasser bestätigt" : "◻️ Nur Wasser nicht bestätigt"}</li>
        <li>${sg ? `🔒 Versiegelt am ${B.zeit(sg.zeit)}${sg.sg ? ` · 🔏 Server-Siegel ${B.zeit(sg.sg.t)}` : " · Server-Siegel fehlt noch (offline)"}` : s.vorbei ? "⏳ Wird gleich versiegelt" : "🔓 Läuft noch, wird nach dem Wochenende versiegelt"}</li>
        ${s.geaendert ? `<li class="bt-warn">✎ Nach dem Versiegeln verändert. Die Jury sieht das.</li>` : ""}
        ${log.map(q => `<li class="bt-warn"><small>${B.zeit(q.zeit)}: ${sicher(q.was)}</small></li>`).join("")}
      </ul>`}</div>`;
    box.querySelectorAll("img[data-bt-foto]").forEach(async img => { try { const bl = await TB.fotoLaden(img.dataset.btFoto); if (bl) img.src = URL.createObjectURL(bl); } catch (e) {} });
  }

  const wer = () => einl ? `<p class="bt-ok-zeile">✓ Du bist eingeladen: Startnummer <b>${sicher(einl.nr)}</b></p>` : "";
  function willkommen() {
    return `<div class="bt-titel"><h2>🏆 Willkommen im Battle</h2>${einl ? `<span class="bt-nr">Nr. ${sicher(einl.nr)}</span>` : ""}</div>
      <p class="ideal" style="margin-top:0">Schön, dass du dabei bist! Leg zuerst deinen Battle-Grow an. Danach führt dich das Tagebuch jede Woche durch alle Aufgaben.</p>
      <p style="margin:.6rem 0 0"><button type="button" class="teilen-knopf" id="btGrowNeu">🌱 Battle-Grow anlegen</button></p>
      <p class="ideal" style="font-size:.85rem;margin:.8rem 0 0"><a href="${INFO}">So funktioniert der Battle-Modus</a> · <a href="tagebuch.html?demo">🎬 Demo ansehen</a></p>`;
  }
  function einladung(x) {
    const anderer = D().grows.find(q => q.id !== x.id && q.battle && q.battle.an);
    if (anderer) return `<h2>🏆 Battle</h2><p class="ideal" style="margin-top:0">Dein Battle läuft im Grow „${sicher(anderer.name)}“.</p>
      <p style="margin:.6rem 0 0"><button type="button" class="teilen-knopf" data-grow="${anderer.id}" id="btZumGrow">Zum Battle-Grow</button></p>`;
    return `<div class="bt-titel"><h2>🏆 Battle-Modus einschalten</h2>${einl ? `<span class="bt-nr">Nr. ${sicher(einl.nr)}</span>` : ""}</div>
      ${wer()}
      <p class="ideal" style="margin-top:0">Für den Grow „${sicher(x.name)}“. Trag Battle-Start, Wochen und Topf ein und bestätige die Regeln. Danach zeigt dir das Tagebuch jede Woche, was fehlt, hilft beim Foto und sendet deinen Stand an die Jury. <a href="${INFO}">Mehr dazu</a></p>
      <p style="margin:.2rem 0 .8rem"><button type="button" class="zuruecksetzen" id="btGrowNeu">🌱 Lieber einen neuen Battle-Grow anlegen</button></p>
      ${formular(x, null)}`;
  }
  function formular(x, b) {
    const v = b || { name: BATTLES[0].name, wochen: BATTLES[0].wochen, start: BATTLES[0].start };
    return `<div class="eingaben" style="margin-top:.6rem">
        <div><label for="btName">Battle</label><input id="btName" type="text" maxlength="60" value="${sicher(v.name || "")}"></div>
        <div><label for="btNr">Startnummer${einl ? " (aus deiner Einladung)" : ""}</label><input id="btNr" type="text" maxlength="8" inputmode="numeric" value="${sicher(einl ? einl.nr : v.nr || "")}"${einl ? ' readonly style="opacity:.7;cursor:not-allowed"' : ""} placeholder="z. B. 07"></div>
        <div><label for="btStart">Battle-Start (Tag 1)</label><input id="btStart" type="date" value="${sicher(v.start || "")}"></div>
        <div><label for="btWochen">Battle-Wochen</label><input id="btWochen" type="number" min="4" max="40" step="1" value="${sicher(v.wochen || 16)}"></div>
        <div><label for="btTopf">Topfgröße (Liter)</label><input id="btTopf" type="number" min="1" max="200" step="1" inputmode="decimal" value="${sicher(v.topf || "")}" placeholder="25 bis 50"></div>
        <div><label for="btBluete">Blüte ab (Datum, optional)</label><input id="btBluete" type="date" value="${sicher(v.bluete || "")}"></div>
        <div style="grid-column:1/-1"><label for="btInsta">Instagram-Name (freiwillig, nur im Paket für die Jury)</label><input id="btInsta" type="text" maxlength="40" value="${sicher(v.insta || "")}" placeholder="@dein.name"></div>
      </div>
      ${b ? "" : `<label class="bt-check"><input type="checkbox" id="btOk18"> Ich bin mindestens 18 Jahre alt und wohne in Deutschland.</label>
      <label class="bt-check"><input type="checkbox" id="btOkRegeln"> Ich halte das KCanG ein. Die Ernte wird weder verkauft noch verschenkt. Auf Fotos und Videos gibt es keinen Konsum und keine Kinder.</label>`}
      <p style="margin:.7rem 0 0;display:flex;gap:.6rem;flex-wrap:wrap;align-items:center"><button type="button" class="teilen-knopf" id="btAn">${b ? "Angaben speichern" : "🏆 Battle-Modus einschalten"}</button>${b ? `<button type="button" class="zuruecksetzen" id="btAus">Battle-Modus ausschalten</button>` : ""}<span class="teilen-info" id="btFormInfo" aria-live="polite"></span></p>`;
  }

  function sicherInfo() {
    const el = $("btSicherInfo"); if (!el) return;
    const m = window.GR_SICHERUNG ? GR_SICHERUNG.metaLesen() : {};
    const t = m.download ? Math.floor((Date.now() - new Date(m.download).getTime()) / B.TAG) : null;
    el.innerHTML = t != null && t < 7 ? `💾 Letzte Sicherung vor ${t === 0 ? "weniger als einem Tag" : t + (t === 1 ? " Tag" : " Tagen")} · <a href="datensicherung.html">Wiederherstellen</a>` : "";
  }

  // Nicht neu zeichnen, während jemand im Battle-Bereich etwas ausfüllt (Paket, Story, Kamera, Eingabefeld)
  const beschaeftigt = () => { const p = $("btPaketBox"), st = $("btStoryBox"); return !!((p && !p.hidden) || (st && !st.hidden) || karte.contains(document.activeElement) && /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName) || document.querySelector(".bt-kamera")); };

  // ---------- Versiegeln, Siegel nachholen, Stand für Push ----------
  async function pflegen(stumm) {
    if (pflegeLaeuft) { nochmal = true; return; }
    pflegeLaeuft = true;
    try {
      const x = g(), b = bat(); if (!x || !b) return;
      let geaendert = false, vorH = "", neuVersiegelt = false;
      b.siegel = b.siegel || {};
      for (const w of B.wochen(b)) {
        if (Date.now() < w.ende) break;
        const s = b.siegel[w.w];
        const h = await B.sha(B.kanon(B.wocheInhalt(x, D().eintraege, w, vorH)));
        if (!s) { b.siegel[w.w] = { h, zeit: Date.now(), sg: null }; geaendert = true; neuVersiegelt = true; }
        else if (h !== s.h && s.hJetzt !== h) { s.hJetzt = h; logEintrag(b, w.w, "Woche nach dem Versiegeln verändert"); geaendert = true; }
        else if (h === s.h && s.hJetzt) { delete s.hJetzt; geaendert = true; }   // wieder wie im Siegel
        vorH = b.siegel[w.w].h;
      }
      if (geaendert) TB.speichern();
      // Server-Siegel nachholen (Wochen und Fotos)
      for (const [w, s] of Object.entries(b.siegel)) if (!s.sg) { const sg = await B.siegelHolen(s.h, "woche"); if (sg) { s.sg = sg; geaendert = true; } else break; }
      for (const e of D().eintraege) if (e.grow === x.id && e.battle && e.battle.h && !e.battle.sg) { const sg = await B.siegelHolen(e.battle.h, "foto"); if (sg) { e.battle.sg = sg; geaendert = true; } else break; }
      if (geaendert) { TB.speichern(); if (!stumm && !beschaeftigt()) zeichnen(); }
      standFuerPush(x, b);
      if (!stumm && (neuVersiegelt || (b.gesendet && Date.now() - b.gesendet.zeit > B.TAG && D().eintraege.some(q => q.grow === x.id && (q.erstellt || 0) > b.gesendet.zeit)))) autoSenden();
    } finally { pflegeLaeuft = false; if (nochmal) { nochmal = false; setTimeout(() => pflegen(), 50); } }
  }
  async function standFuerPush(x, b) {
    if (TB.demo) return;   // Demo stört die echten Erinnerungen nicht
    try {
      if (!("caches" in window)) return;
      const daten = { nr: nr(b), name: b.name, wochen: B.wochen(b).map(w => { const s = stand(x, b, w); return { w: w.w, beginn: w.beginn, ende: w.ende, fehlt: s.fehlt.length, tagebuch: s.tagebuch }; }) };
      const c = await caches.open("grow-rechner-guide");
      await c.put(location.origin + "/battle-stand.json", new Response(JSON.stringify(daten), { headers: { "content-type": "application/json" } }));
    } catch (e) {}
  }

  // ---------- Foto speichern ----------
  function verkleinern(blob, max = 1600) {
    return new Promise((ok, f) => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        c.toBlob(bl => bl ? ok(bl) : f(new Error("Bild")), "image/jpeg", 0.86);
      };
      img.onerror = f; img.src = URL.createObjectURL(blob);
    });
  }
  // Bild prüfen: Helligkeit, Lila- oder Orange-Stich (Grow-Licht statt weißem Licht), Schärfe
  function bildPruefen(quelle) {
    const W = 240, s = W / Math.max(quelle.width || quelle.videoWidth, quelle.height || quelle.videoHeight);
    const w = Math.max(1, Math.round((quelle.width || quelle.videoWidth) * s)), h = Math.max(1, Math.round((quelle.height || quelle.videoHeight) * s));
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const k = c.getContext("2d", { willReadFrequently: true }); k.drawImage(quelle, 0, 0, w, h);
    const d = k.getImageData(0, 0, w, h).data;
    let r = 0, gr = 0, bl = 0; const grau = new Float32Array(w * h);
    for (let i = 0, j = 0; i < d.length; i += 4, j++) { r += d[i]; gr += d[i + 1]; bl += d[i + 2]; grau[j] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; }
    const n = w * h; r /= n; gr /= n; bl /= n;
    let sum = 0, sum2 = 0, m = 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; const l = 4 * grau[i] - grau[i - 1] - grau[i + 1] - grau[i - w] - grau[i + w]; sum += l; sum2 += l * l; m++; }
    const schaerfe = m ? sum2 / m - (sum / m) ** 2 : 0, hell = 0.299 * r + 0.587 * gr + 0.114 * bl;
    const hinweise = [];
    if (hell < 45) hinweise.push("Das Bild ist sehr dunkel. Mach mehr weißes Licht an.");
    if ((r + bl) / 2 > gr * 1.22 && bl > gr * 1.05) hinweise.push("Lila Licht erkannt. Bitte bei weißem Licht fotografieren (Grow-Lampe auf Weiß oder aus, Raumlicht an).");
    else if (r > bl * 1.7 && r > gr * 1.25) hinweise.push("Sehr orangefarbenes Licht. Bitte bei weißem Licht fotografieren.");
    if (schaerfe < 35) hinweise.push("Das Bild wirkt unscharf. Halt das Handy ruhig und tipp zum Scharfstellen auf die Pflanze.");
    return { hell: Math.round(hell), schaerfe: Math.round(schaerfe), stich: [Math.round(r), Math.round(gr), Math.round(bl)], hinweise };
  }
  async function fotoUebernehmen(art, roh, quelle, auf, check) {
    const x = g(), b = bat(); if (!x || !b) return;
    const w = B.aktuelleWoche(b).woche;
    if (!w) { alert("Gerade läuft keine Battle-Woche. Fotos zählen nur während des Battles."); return; }
    const blob = quelle === "datei" && roh.__klein ? roh.__klein : await verkleinern(roh);
    const h = await B.sha(blob);
    await TB.eintragHinzufuegen({ datum: heute(), notiz: `📸 Battle-Foto Woche ${w.w}: ${ART[art].name}`, battle: { art, w: w.w, auf, quelle, h, sg: null, check: check ? { hell: check.hell, schaerfe: check.schaerfe, hinweise: check.hinweise.length } : null } }, blob);
    const e = D().eintraege.filter(q => q.battle && q.battle.h === h).pop();
    zeichnen();
    const sg = await B.siegelHolen(h, "foto");
    if (sg && e) { e.battle.sg = sg; TB.speichern(); zeichnen(); }
    autoSenden();
  }

  // ---------- Kamera mit Geisterbild ----------
  let strom = null;
  async function kamera(art) {
    const x = g(), b = bat(); if (!x || !b) return;
    const w = B.aktuelleWoche(b).woche;
    if (!w) { alert("Gerade läuft keine Battle-Woche. Fotos zählen nur während des Battles."); return; }
    const a = ART[art], vor = vorFoto(x, w, art);
    const ov = document.createElement("div");
    ov.className = "bt-kamera"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", `Kamera: ${a.name}`);
    ov.innerHTML = `<div class="bt-kbild"><video playsinline muted autoplay></video>${vor ? `<img class="bt-geist" alt="Geisterbild vom letzten Foto">` : ""}<div class="bt-rahmen bt-r-${art}"><i></i><i></i><i></i><i></i></div>
        <div class="bt-ktipp"><b>${a.sym} ${a.name} · Woche ${w.w}</b><span>${a.tipp}</span><span>📝 Zettel ins Bild: <b>Nr. ${sicher(nr(b))} · ${B.lang(heute())}</b></span><span>💡 Weißes Licht, kein Filter</span></div>
        <div class="bt-kvorschau" hidden><img alt="Vorschau"><div class="bt-khinw"></div></div></div>
      <div class="bt-kleiste">
        <button type="button" class="bt-kzu" aria-label="Schließen">✕</button>
        ${vor ? `<label class="bt-kgeist">👻 <input type="range" min="0" max="80" value="35" aria-label="Geisterbild Deckkraft"></label>` : `<span class="bt-kgeist">1. Foto: Abstand merken</span>`}
        <button type="button" class="bt-kausloeser" aria-label="Foto aufnehmen"></button>
        <button type="button" class="bt-knein" hidden>Nochmal</button><button type="button" class="bt-kja teilen-knopf" hidden>✓ Verwenden</button>
      </div>`;
    document.body.appendChild(ov); document.body.style.overflow = "hidden";
    const video = ov.querySelector("video"), geist = ov.querySelector(".bt-geist"), vorschau = ov.querySelector(".bt-kvorschau");
    let aufnahme = null;
    const zu = () => { if (strom) strom.getTracks().forEach(t => t.stop()); strom = null; ov.remove(); document.body.style.overflow = ""; };
    ov.querySelector(".bt-kzu").onclick = zu;
    if (vor) { try { const bl = await TB.fotoLaden(vor.foto); if (bl) geist.src = URL.createObjectURL(bl); } catch (e) {} geist.style.opacity = .35; ov.querySelector(".bt-kgeist input").oninput = ev => { geist.style.opacity = ev.target.value / 100; }; }
    try {
      strom = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false });
      video.srcObject = strom; await video.play().catch(() => {});
    } catch (e) {
      zu();
      alert("Die Kamera ließ sich nicht öffnen. Erlaube den Kamera-Zugriff oder nimm das Foto über 🖼 aus der Galerie auf.");
      return;
    }
    ov.querySelector(".bt-kausloeser").onclick = () => {
      if (!video.videoWidth) return;
      const c = document.createElement("canvas"); c.width = video.videoWidth; c.height = video.videoHeight;
      c.getContext("2d").drawImage(video, 0, 0);
      const zeitpunkt = Date.now(), check = bildPruefen(c);
      c.toBlob(bl => {
        aufnahme = { bl, zeitpunkt, check };
        vorschau.querySelector("img").src = URL.createObjectURL(bl);
        vorschau.querySelector(".bt-khinw").innerHTML = check.hinweise.length ? check.hinweise.map(h => `<p>⚠️ ${h}</p>`).join("") : "<p>✓ Licht und Schärfe sehen gut aus.</p>";
        vorschau.hidden = false;
        ov.querySelector(".bt-kausloeser").hidden = true; ov.querySelector(".bt-knein").hidden = false; ov.querySelector(".bt-kja").hidden = false;
      }, "image/jpeg", 0.92);
    };
    ov.querySelector(".bt-knein").onclick = () => { aufnahme = null; vorschau.hidden = true; ov.querySelector(".bt-kausloeser").hidden = false; ov.querySelector(".bt-knein").hidden = true; ov.querySelector(".bt-kja").hidden = true; };
    ov.querySelector(".bt-kja").onclick = async () => { if (!aufnahme) return; const a2 = aufnahme; zu(); await fotoUebernehmen(art, a2.bl, "kamera", a2.zeitpunkt, a2.check); };
  }
  async function ausDatei(art, datei) {
    const x = g(), b = bat(); if (!x || !b || !datei) return;
    const w = B.aktuelleWoche(b).woche;
    if (!w) { alert("Gerade läuft keine Battle-Woche. Fotos zählen nur während des Battles."); return; }
    const auf = datei.lastModified || Date.now();
    if (auf < w.beginn && !confirm(`Dieses Foto ist laut Datei vom ${B.zeit(auf)}, also vor Beginn von Woche ${w.w}. Im Battle zählen nur Fotos aus der aktuellen Woche. Trotzdem verwenden? Die Jury sieht das Datum.`)) return;
    let check = null;
    try { const bmp = await createImageBitmap(datei); check = bildPruefen(bmp); bmp.close && bmp.close(); } catch (e) {}
    if (check && check.hinweise.length && !confirm("Hinweis zum Foto:\n\n" + check.hinweise.join("\n") + "\n\nTrotzdem verwenden?")) return;
    // Schon einmal verwendet? (gleiches Bild ergibt denselben Prüfwert)
    try {
      const klein = await verkleinern(datei), h = await B.sha(klein);
      const alt = D().eintraege.find(q => q.grow === x.id && q.battle && q.battle.h === h);
      if (alt && !confirm(`Dieses Foto hast du schon verwendet (${ART[alt.battle.art] ? ART[alt.battle.art].name : "Foto"}, ${B.lang(alt.datum)}). Jede Woche braucht ein neues Foto, die Jury sieht das. Trotzdem verwenden?`)) return;
      datei.__klein = klein;
    } catch (e) {}
    await fotoUebernehmen(art, datei, "datei", auf, check);
  }

  // ---------- Battle-Paket ----------
  // ---------- An die Jury senden: direkt auf den Server (Teilnehmer-Code), Datei als Notlösung ----------
  function paketBox(offenLassen) {
    const x = g(), b = bat(), box = $("btPaketBox"); if (!x || !b) return;
    const l = B.wochen(b).filter(w => Date.now() >= w.beginn);
    const zuletzt = l.filter(w => Date.now() >= w.ende).pop() || l[l.length - 1];
    if (!offenLassen) box.hidden = !box.hidden;
    if (box.hidden) return;
    const gs = b.gesendet;
    box.innerHTML = `<div class="bt-detail bt-senden">
      <p style="margin:0 0 .4rem"><b>☁️ An die Jury senden</b></p>
      <p class="ideal" style="margin:0 0 .7rem">Dein Battle-Stand geht direkt zur Jury: Fotos, Werte, Notizen, Zeitstempel und Siegel. Die Jury sieht ihn sofort, du musst nichts verschicken.</p>
      ${b.code ? `<p class="bt-ok-zeile">✓ Teilnehmer-Code für Nr. ${sicher(nr(b))} ist eingetragen. <button type="button" class="bt-textknopf" id="btCodeWeg">ändern</button></p>`
        : `<label for="btCode">Dein Teilnehmer-Code (von den Veranstaltern)</label>
      <div class="bt-codezeile"><input id="btCode" type="password" autocomplete="off" maxlength="120" placeholder="wort-wort-wort-1234"><button type="button" class="bt-los" id="btCodeOk">Prüfen</button></div>`}
      <label class="bt-check"><input type="checkbox" id="btPOk"${b.okServer ? " checked" : ""}> Ich bin einverstanden, dass mein Battle-Stand mit Startnummer${b.insta ? ", Instagram-Name" : ""}, Fotos und Tagebuch auf dem Server von grow-rechner.com gespeichert wird und die Jury ihn sieht. Gelöscht wird alles automatisch 60 Tage nach Battle-Ende, auf Wunsch sofort.</label>
      <label class="bt-check"><input type="checkbox" id="btPSorte"${b.sorteMit ? " checked" : ""}> Sorte mitschicken${x.genetik ? ` (${sicher(x.genetik)})` : ""}</label>
      <label class="bt-check"><input type="checkbox" id="btAuto"${b.autoSenden !== false ? " checked" : ""}> Automatisch senden, sobald es Neues gibt (neues Foto, Woche fertig)</label>
      <p style="margin:.8rem 0 0;display:flex;gap:.6rem;flex-wrap:wrap;align-items:center"><button type="button" class="teilen-knopf" id="btSenden">☁️ Jetzt senden</button><span class="teilen-info" id="btPInfo" aria-live="polite">${gs ? `Zuletzt gesendet: ${B.zeit(gs.zeit)} ✓` : ""}</span></p>
      <details class="bt-klapp" style="margin-top:.9rem"><summary>Ohne Internet? Als Datei speichern</summary>
        <p class="ideal">Die Datei kannst du per WhatsApp oder Mail an die Veranstalter schicken. Die Jury lädt sie dann auf ihrer Seite.</p>
        ${l.length ? `<label for="btPWoche">Fotos aus</label><select id="btPWoche" class="kein-segment">${l.map(w => `<option value="${w.w}"${zuletzt && w.w === zuletzt.w ? " selected" : ""}>Woche ${w.w}${Date.now() < w.ende ? " (läuft noch)" : ""}</option>`).join("")}<option value="alle">allen Wochen (große Datei)</option></select>
        <p style="margin:.6rem 0 0"><button type="button" class="zuruecksetzen" id="btPLos">📦 Datei erstellen</button> <span class="teilen-info" id="btPDInfo"></span></p>` : `<p class="ideal">Ab Woche 1.</p>`}
      </details>
      ${b.code ? `<p style="margin:.6rem 0 0"><button type="button" class="bt-textknopf" id="btServerLoeschen">Meine Daten vom Server löschen</button></p>` : ""}
    </div>`;
  }
  const alsB64 = async bl => { const u = new Uint8Array(await bl.arrayBuffer()); let s2 = ""; for (let i = 0; i < u.length; i += 32768) s2 += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s2); };
  let sendetGerade = false;
  async function senden(still) {
    const x = g(), b = bat(); if (!x || !b || sendetGerade) return false;
    const info = txt => { if (still) return; const el = $("btPInfo"); if (el) el.textContent = txt; };
    if (!b.code) { info("Bitte zuerst deinen Teilnehmer-Code eintragen."); return false; }
    if (!b.okServer) { info("Bitte zuerst das Einverständnis ankreuzen."); return false; }
    if (Date.now() < B.wochen(b)[0].beginn) { info("Senden geht ab Woche 1."); return false; }
    if (TB.demo) {   // Demo: nichts senden, nur zeigen, wie es aussieht
      await pflegen(true);
      b.gesendet = { zeit: Date.now(), demo: true }; TB.speichern();
      const el = $("btPInfo"); if (el) el.textContent = "✓ Demo: In echt wäre dein Stand jetzt bei der Jury. Schau ihn dir in der Jury-Demo an.";
      return true;
    }
    sendetGerade = true;
    try {
      info("Wird gesendet …");
      await pflegen(true);
      const p = await paketBauen("server", !!b.sorteMit);
      const r = await B.juryAnfrage("/battle/hochladen", { code: b.code, paket: p });
      if (!r.ok) {
        info(r.status === 403 ? "⚠️ Dein Teilnehmer-Code wird nicht angenommen. Bitte prüfen." : r.status === 409 && r.nr ? `⚠️ Dein Code gehört zu Startnummer ${r.nr}. Bitte unter „Mehr“ die Startnummer anpassen.` : "⚠️ Gerade keine Verbindung. Versuch es gleich noch einmal.");
        return false;
      }
      const fehlt = r.fehlt || [];
      for (let i = 0; i < fehlt.length; i++) {
        info(`Foto ${i + 1} von ${fehlt.length} wird gesendet …`);
        const e = D().eintraege.find(q => q.grow === x.id && q.battle && q.battle.h === fehlt[i] && q.foto);
        const bl = e && await TB.fotoLaden(e.foto); if (!bl) continue;
        const rf = await B.juryAnfrage("/battle/foto", { code: b.code, h: fehlt[i], daten: await alsB64(bl) });
        if (!rf.ok) { info("⚠️ Ein Foto ging nicht durch. Später noch einmal senden."); return false; }
      }
      b.gesendet = { zeit: Date.now(), erstellt: p.erstellt, h: p.pruefsumme }; TB.speichern();
      const el = $("btPInfo"); if (el) el.textContent = `✓ Gesendet: ${B.zeit(b.gesendet.zeit)}. Die Jury sieht deinen Stand jetzt.`;
      return true;
    } finally { sendetGerade = false; }
  }
  // Automatisch senden (nach neuem Foto oder versiegelter Woche), leise im Hintergrund
  let autoUhr = null;
  function autoSenden() { const b = bat(); if (!b || b.autoSenden === false || !b.code || !b.okServer || !navigator.onLine) return; clearTimeout(autoUhr); autoUhr = setTimeout(() => senden(true).then(ok => { if (ok && !beschaeftigt()) zeichnen(); }), 1500); }
  async function codePruefen() {
    const b = bat(), c = $("btCode").value.trim(); if (!c) return;
    const info = $("btPInfo"); info.textContent = "Wird geprüft …";
    const r = TB.demo ? { ok: true, nr: b.nr } : await B.juryAnfrage("/battle/pruefen", { code: c });
    if (!r.ok || !r.nr) { info.textContent = r.status === 403 ? "⚠️ Dieser Code stimmt nicht." : "⚠️ Gerade keine Verbindung."; return; }
    if (String(r.nr) !== String(b.nr)) {
      if (!confirm(`Dieser Code gehört zu Startnummer ${r.nr}. Eingetragen ist Nr. ${nr(b)}. Startnummer auf ${r.nr} ändern?`)) return;
      if (b.siegel && Object.keys(b.siegel).length) logEintrag(b, 0, `Startnummer ${b.nr} → ${r.nr} (Teilnehmer-Code)`);
      b.nr = String(r.nr);
    }
    b.code = c; TB.speichern(); zeichnen(); $("btPaketBox").hidden = false; paketBox(true);
  }
  const alsDataUrl = bl => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(bl); });
  async function paketBauen(fotoWochen, mitSorte) {
    const x = g(), b = bat();
    const alle = B.wochen(b).filter(w => Date.now() >= w.beginn);
    const wochen = [], fotos = {};
    let vorH = "";
    for (const w of alle) {
      const inhalt = B.wocheInhalt(x, D().eintraege, w, vorH);
      const s = stand(x, b, w), sg = (b.siegel || {})[w.w];
      const fotoSiegel = {};
      for (const e of D().eintraege) if (e.grow === x.id && e.battle && e.battle.h && e.datum >= w.von && e.datum < w.bis) {
        if (e.battle.sg) fotoSiegel[e.battle.h] = e.battle.sg;
        if ((fotoWochen === "alle" || fotoWochen === w.w) && e.foto) { const bl = await TB.fotoLaden(e.foto); if (bl) fotos[e.battle.h] = await alsDataUrl(bl); }
      }
      wochen.push({ w: w.w, von: w.von, bis: w.bis, phase: B.inBluete(bInfo(x, b), w) ? "bluete" : "wachstum", pflicht: s.pflicht, inhalt, siegel: sg ? { h: sg.h, zeit: sg.zeit, sg: sg.sg || null } : null, fotoSiegel, laeuft: Date.now() < w.ende });
      if (sg) vorH = sg.h;
    }
    const p = { format: "grow-rechner-battle", v: 1, erstellt: Date.now(), app: "grow-rechner.com",
      teilnehmer: { nr: nr(b), insta: (b.insta || "").trim() || null },
      battle: { name: b.name || "", start: b.start, wochen: B.wochen(b).length, topf: b.topf || null, bluete: blueteDatum(x, b), medium: x.medium || "", sorte: mitSorte ? (x.genetik || "") : null, td: b.td || null },
      wochen, fotos, fotoWochen, log: b.log || [] };
    p.pruefsumme = await B.sha(B.kanon(p));
    return p;
  }
  async function paketLos() {
    const info = txt => { const el = $("btPDInfo"); if (el) el.textContent = txt; };
    const x = g(), b = bat();
    const wahl = $("btPWoche").value, fw = wahl === "alle" ? "alle" : +wahl, sorte = $("btPSorte").checked;
    $("btPLos").disabled = true; info("Paket wird gebaut …");
    try {
      await pflegen(true);
      const p = await paketBauen(fw, sorte);
      const name = `battle-nr${nr(b).replace(/[^\w-]/g, "")}-${fw === "alle" ? "alle-wochen" : "woche" + String(fw).padStart(2, "0")}-${heute()}.json`;
      const datei = new File([JSON.stringify(p)], name, { type: "application/json" });
      const mb = (datei.size / 1048576).toLocaleString("de-DE", { maximumFractionDigits: 1 });
      if (navigator.canShare && navigator.canShare({ files: [datei] })) {
        try { await navigator.share({ files: [datei], title: `Battle-Paket Nr. ${nr(b)}`, text: `${b.name || "Battle"}: Paket von Startnummer ${nr(b)}` }); info(`✓ Geteilt (${mb} MB)`); return; } catch (e) { if (e && e.name === "AbortError") { info(""); return; } }
      }
      const a = document.createElement("a"); a.href = URL.createObjectURL(datei); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      info(`✓ Gespeichert: ${name} (${mb} MB). Schick die Datei jetzt an die Veranstalter.`);
    } catch (e) { info("Das Paket konnte nicht erstellt werden."); }
    finally { const k = $("btPLos"); if (k) k.disabled = false; }
  }

  // ---------- Battle-Story: schöne Zusammenfassung als Bild (1080 × 1920) für Instagram, WhatsApp usw. ----------
  // Zeigt das neueste Pflanzenfoto, die Pflanze Woche für Woche und die wichtigsten Zahlen. Keine Sorte, kein Konsum.
  const bildLaden = bl => new Promise(ok => { if (!bl) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = URL.createObjectURL(bl); });
  function rundRechteck(k, x, y, w, h, r) { k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r); k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath(); }
  function fuellen(k, img, x, y, w, h, r) {
    k.save(); rundRechteck(k, x, y, w, h, r); k.clip();
    if (img) { const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s; k.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); }
    else { k.fillStyle = "rgba(255,255,255,.06)"; k.fillRect(x, y, w, h); }
    k.restore();
  }
  async function storyBauen() {
    const x = g(), b = bat(); if (!x || !b) return null;
    const l = B.wochen(b), a = B.aktuelleWoche(b), jetzt = Date.now();
    const bis = a.woche ? a.woche.w : a.vorbei ? l.length : 0;
    const gelaufen = l.filter(w => w.w <= bis);
    const pflanzen = [];
    for (const w of gelaufen) { const e = fotoEintrag(x, w, "pflanze"); pflanzen.push({ w: w.w, img: e && e.foto ? await bildLaden(await TB.fotoLaden(e.foto)) : null }); }
    const neu = [...pflanzen].reverse().find(p => p.img);
    const bl = a.woche ? fotoEintrag(x, a.woche, "bluete") : null;
    const held = neu ? neu.img : null, nebenbild = bl && bl.foto ? await bildLaden(await TB.fotoLaden(bl.foto)) : null;
    const komplett = gelaufen.filter(w => stand(x, b, w).voll).length;
    const fotos = D().eintraege.filter(e => e.grow === x.id && e.battle).length;
    const wasser = D().eintraege.filter(e => e.grow === x.id && e.datum >= b.start).reduce((s2, e) => s2 + (e.wasser || 0), 0);
    const tag = Math.max(0, Math.floor((jetzt - B.ab(b.start).getTime()) / B.TAG) + 1);
    const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
    const k = c.getContext("2d");
    const v = k.createLinearGradient(0, 0, W, H); v.addColorStop(0, "#0e1d13"); v.addColorStop(.6, "#14261a"); v.addColorStop(1, "#231833"); k.fillStyle = v; k.fillRect(0, 0, W, H);
    const schrift = (gew, px) => `${gew} ${px}px "Source Sans 3", system-ui, sans-serif`;
    k.fillStyle = "#9be15d"; k.font = schrift(800, 34); k.fillText("🏆 " + (b.name || "Grow-Battle").toUpperCase(), 70, 120);
    k.fillStyle = "#fff"; k.font = schrift(800, 92);
    k.fillText(a.vorher ? "Bald geht's los" : a.vorbei ? "Battle geschafft" : `Woche ${a.woche.w}`, 70, 225);
    k.fillStyle = "#bcd3c0"; k.font = schrift(600, 38);
    k.fillText(`Startnummer ${nr(b)}${a.woche ? ` · Tag ${tag} · von ${l.length} Wochen` : ""}`, 70, 285);
    // großes Foto, daneben (ab Blüte) die Hauptblüte
    if (nebenbild && held) { fuellen(k, held, 70, 330, 600, 800, 36); fuellen(k, nebenbild, 690, 330, 320, 800, 36); }
    else fuellen(k, held, 70, 330, W - 140, 800, 36);
    if (!held) { k.fillStyle = "#bcd3c0"; k.font = schrift(600, 40); k.textAlign = "center"; k.fillText("Hier kommt dein erstes Pflanzenfoto hin 🌱", W / 2, 740); k.textAlign = "left"; }
    // Verlauf Woche für Woche
    const reihe = pflanzen.slice(-8);
    if (reihe.length > 1) {
      k.fillStyle = "#fff"; k.font = schrift(700, 36); k.fillText("So ist sie gewachsen", 70, 1205);
      const n = reihe.length, gap = 14, bw = (W - 140 - gap * (n - 1)) / n, bh = Math.min(bw * 4 / 3, 260);
      reihe.forEach((p, i) => { const px = 70 + i * (bw + gap); fuellen(k, p.img, px, 1230, bw, bh, 18); k.fillStyle = "#bcd3c0"; k.font = schrift(700, 26); k.textAlign = "center"; k.fillText(`W${p.w}`, px + bw / 2, 1230 + bh + 36); k.textAlign = "left"; });
    }
    // Zahlen
    const kacheln = [[String(fotos), "Battle-Fotos"], [`${komplett}/${Math.max(1, gelaufen.length)}`, "Wochen komplett"], [wasser ? `${zahlKurz(wasser)} L` : "–", "nur Wasser gegossen"], [b.td ? "✓" : "–", "Top-Dressing"]];
    const ky = 1600, kw = (W - 140 - 3 * 18) / 4;
    kacheln.forEach(([z, t2], i) => {
      const kx = 70 + i * (kw + 18);
      k.fillStyle = "rgba(155,225,93,.12)"; rundRechteck(k, kx, ky, kw, 170, 24); k.fill();
      k.fillStyle = "#9be15d"; k.font = schrift(800, 54); k.textAlign = "center"; k.fillText(z, kx + kw / 2, ky + 82);
      k.fillStyle = "#d7e6da"; k.font = schrift(600, 24); k.fillText(t2, kx + kw / 2, ky + 128); k.textAlign = "left";
    });
    k.fillStyle = "#9be15d"; k.font = schrift(700, 32); k.fillText("Mein Battle-Tagebuch auf grow-rechner.com", 70, H - 80);
    return new Promise(ok => c.toBlob(ok, "image/png"));
  }
  const zahlKurz = v => Number(v).toLocaleString("de-DE", { maximumFractionDigits: v < 10 ? 1 : 0 });
  let storyDatei = null;
  async function story() {
    const box = $("btStoryBox"), info = $("btStoryInfo"); box.hidden = false; info.textContent = "Story wird gemalt …";
    try { await document.fonts.ready; } catch (e) {}
    const bl = await storyBauen(); if (!bl) { info.textContent = "Das hat nicht geklappt."; return; }
    const b = bat();
    storyDatei = new File([bl], `battle-story-nr${nr(b).replace(/[^\w-]/g, "")}-${heute()}.png`, { type: "image/png" });
    const url = URL.createObjectURL(bl);
    $("btStoryBild").src = url; $("btStoryBild").hidden = false;
    $("btStoryLaden").href = url; $("btStoryLaden").download = storyDatei.name; $("btStoryLaden").hidden = false;
    $("btStoryTeilen").hidden = !(navigator.canShare && navigator.canShare({ files: [storyDatei] }));
    info.textContent = "✓ Fertig. Teilen oder speichern und dann in deiner Story posten. Bitte keine Bilder mit Konsum oder Kindern posten (§11).";
  }
  async function storyTeilen() {
    if (!storyDatei) return;
    try { await navigator.share({ files: [storyDatei], title: "Mein Battle-Grow", text: `${bat().name || "Grow-Battle"}: mein Stand. Battle-Tagebuch auf grow-rechner.com` }); } catch (e) {}
  }

  // ---------- Kalender und Zettel ----------
  function kalender() {
    const b = bat(); if (!b) return;
    const st = d => d.replace(/-/g, "");
    const zeilen = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//grow-rechner.com//Battle//DE", "CALSCALE:GREGORIAN"];
    for (const w of B.wochen(b)) {
      const tag = B.plusTage(w.bis, -2);   // vorletzter Tag der Woche, 18 Uhr
      zeilen.push("BEGIN:VEVENT", `UID:battle-${nr(b)}-w${w.w}-${st(b.start)}@grow-rechner.com`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
        `DTSTART:${st(tag)}T180000`, `DTEND:${st(tag)}T181500`, `SUMMARY:🏆 Battle Woche ${w.w}: Fotos und Tagebuch prüfen`,
        `DESCRIPTION:Woche ${w.w} endet morgen um Mitternacht. Pflicht-Fotos mit Zettel (Nr. ${nr(b)} und Datum)\\, Tagebuch-Eintrag. https://grow-rechner.com/tagebuch.html`,
        "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Battle-Fotos", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT");
    }
    zeilen.push("END:VCALENDAR");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([zeilen.join("\r\n")], { type: "text/calendar" })); a.download = `battle-erinnerung-nr${nr(b)}.ics`;
    document.body.appendChild(a); a.click(); a.remove();
  }
  function zettel() {
    const b = bat(); if (!b) return;
    const f = window.open("", "_blank"); if (!f) { alert("Bitte Pop-ups für diese Seite erlauben."); return; }
    const karten = B.wochen(b).map(w => `<div class="z"><small>${sicher(b.name || "Battle")}</small><b>Nr. ${sicher(nr(b))}</b><span>Woche ${w.w}</span><em>Datum: ______________</em></div>`).join("");
    f.document.write(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Battle-Zettel Nr. ${sicher(nr(b))}</title><style>
      body{font-family:system-ui,sans-serif;margin:0;padding:10mm}h1{font-size:14pt;margin:0 0 6mm}p{font-size:10pt;margin:0 0 6mm}
      .g{display:grid;grid-template-columns:1fr 1fr;gap:5mm}.z{border:2px dashed #333;border-radius:4mm;padding:5mm;display:flex;flex-direction:column;align-items:center;gap:1mm;break-inside:avoid}
      .z small{font-size:9pt;color:#555}.z b{font-size:40pt;line-height:1}.z span{font-size:14pt;font-weight:700}.z em{font-style:normal;font-size:13pt;margin-top:2mm}
      @media print{button{display:none}}</style></head><body><h1>Battle-Zettel für deine Fotos</h1><p>Ausschneiden, Datum mit dickem Stift eintragen und bei jedem Foto gut lesbar ins Bild legen. <button onclick="print()">Drucken</button></p><div class="g">${karten}</div></body></html>`);
    f.document.close();
  }

  // ---------- Ereignisse ----------
  karte.addEventListener("click", async e => {
    const k = e.target.closest("[data-bt-kamera]"); if (k) { kamera(k.dataset.btKamera); return; }
    const c = e.target.closest("[data-bt-woche]"); if (c) { const w = +c.dataset.btWoche; offeneWoche = offeneWoche === w ? null : w; zeichnen(); return; }
    const id = e.target.id;
    if (id === "btAn") return anSpeichern();
    if (id === "btGrowNeu") { const n = $("ersterGrow") || $("growNeu"); if (n) n.click(); setTimeout(() => { const x = g(); if (x) { x.name = `Battle Nr. ${einl ? einl.nr : ""}`.trim(); TB.speichern(); TB.alles(); const r = $("reiter-battle"); if (r) r.click(); } }, 60); return; }
    if (id === "btZumGrow") { const c = document.querySelector(`#growListe [data-grow="${e.target.dataset.grow}"]`); if (c) c.click(); return; }
    if (id === "btAus") { if (!confirm("Battle-Modus für diesen Grow ausschalten? Fotos und Einträge bleiben im Tagebuch, Siegel und Wochen-Stand bleiben gespeichert.")) return; g().battle.an = false; TB.speichern(); zeichnen(); return; }
    if (id === "btTdSpeichern") return tdSpeichern();
    if (id === "btPaket") return paketBox();
    if (id === "btPLos") return paketLos();
    if (id === "btSenden") { const ok = await senden(false); if (ok) { const el = $("btPInfo"); const t2 = el && el.textContent; zeichnen(); $("btPaketBox").hidden = false; paketBox(true); if ($("btPInfo")) $("btPInfo").textContent = t2; } return; }
    if (id === "btCodeOk") return codePruefen();
    if (id === "btCodeWeg") { const b = bat(); delete b.code; TB.speichern(); paketBox(true); return; }
    if (id === "btServerLoeschen") {
      const b = bat(); if (!confirm("Alle deine Battle-Daten vom Server löschen? Die Jury sieht dann nichts mehr von dir. Dein Tagebuch auf dem Handy bleibt.")) return;
      const r = TB.demo ? { ok: true } : await B.juryAnfrage("/battle/loeschen", { code: b.code });
      if (r.ok) { b.autoSenden = false; delete b.gesendet; TB.speichern(); paketBox(true); $("btPInfo").textContent = "✓ Vom Server gelöscht. Automatisches Senden ist aus."; } else $("btPInfo").textContent = "⚠️ Löschen hat nicht geklappt. Bitte später noch einmal.";
      return;
    }
    if (id === "btKalender") return kalender();
    if (id === "btStory") return story();
    if (id === "btStoryTeilen") return storyTeilen();
    if (id === "btZettel") return zettel();
    if (id === "btWasser") {
      const b = bat(), w = B.aktuelleWoche(b).woche; if (!w) return;
      b.nurWasser = b.nurWasser || {};
      if (b.nurWasser[w.w]) delete b.nurWasser[w.w]; else b.nurWasser[w.w] = Date.now();
      TB.speichern(); zeichnen(); return;
    }
    if (id === "btEintrag") { const n = $("eNotiz"); if (n) { n.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => n.focus(), 300); } return; }
    if (id === "btTdAuf") { const t = $("btTdBox"); if (t) { t.hidden = !t.hidden; if (!t.hidden) $("btTdInhalt").focus(); } return; }
    if (id === "btSichern" || id === "btSichern2") {
      if (!window.GR_SICHERUNG) { location.href = "datensicherung.html"; return; }
      e.target.disabled = true;
      try { await GR_SICHERUNG.sichern(true); zeichnen(); $("btSicherInfo").textContent = "✓ Sicherung gespeichert. Leg die Datei in deine Cloud oder schick sie dir per Mail."; } catch (x) { $("btSicherInfo").textContent = "Das hat nicht geklappt. Versuch es auf der Seite Datensicherung."; }
      e.target.disabled = false;
    }
  });
  karte.addEventListener("change", e => {
    if (["btPOk", "btPSorte", "btAuto"].includes(e.target.id)) {
      const b = bat(); if (!b) return;
      if (e.target.id === "btPOk") { if (e.target.checked) b.okServer = Date.now(); else delete b.okServer; }
      if (e.target.id === "btPSorte") b.sorteMit = e.target.checked;
      if (e.target.id === "btAuto") b.autoSenden = e.target.checked;
      TB.speichern(); return;
    }
    if (e.target.dataset && e.target.dataset.btDatei) { const f = e.target.files[0]; e.target.value = ""; ausDatei(e.target.dataset.btDatei, f); return; }

  });
  function anSpeichern() {
    const x = g(); if (!x) return;
    const alt = x.battle && x.battle.an ? x.battle : null;
    const v = { name: $("btName").value.trim().slice(0, 60) || "Battle", nr: $("btNr").value.trim().slice(0, 8), start: $("btStart").value, wochen: Math.max(4, Math.min(40, Math.round(+$("btWochen").value || 16))),
      topf: parseFloat(String($("btTopf").value).replace(",", ".")) || null, bluete: $("btBluete").value || null, insta: $("btInsta").value.trim().slice(0, 40) };
    const info = $("btFormInfo");
    if (!v.nr) { info.textContent = "Bitte die Startnummer eintragen."; return; }
    if (!v.start) { info.textContent = "Bitte den Battle-Start eintragen."; return; }
    if (!alt && (!$("btOk18").checked || !$("btOkRegeln").checked)) { info.textContent = "Bitte beide Punkte bestätigen. Der Battle ist nur ab 18 und nur in Deutschland."; return; }
    if (v.topf && (v.topf < 25 || v.topf > 50) && !confirm(`Der Topf hat ${v.topf} Liter. Erlaubt sind 25 bis 50 Liter (§3). Trotzdem speichern?`)) return;
    if (alt && alt.siegel && Object.keys(alt.siegel).length && (alt.start !== v.start || String(alt.nr) !== v.nr)) {
      if (!confirm("Es gibt schon versiegelte Wochen. Wenn du Start oder Startnummer änderst, passen die Siegel nicht mehr und die Jury sieht die Änderung. Trotzdem ändern?")) return;
      logEintrag(alt, 0, `Angaben geändert: ${alt.start !== v.start ? `Start ${alt.start} → ${v.start} ` : ""}${String(alt.nr) !== v.nr ? `Nr. ${alt.nr} → ${v.nr}` : ""}`.trim());
    }
    if (alt && alt.topf && v.topf !== alt.topf) logEintrag(alt, 0, `Topfgröße geändert: ${alt.topf} → ${v.topf || "–"} L`);
    if (einl) { v.nr = String(einl.nr); }
    x.battle = Object.assign(x.battle || {}, v, { an: true });
    if (einl && !x.battle.code) x.battle.code = einl.code;   // Teilnehmer-Code aus der Einladung
    if (!alt) { x.battle.ok18 = Date.now(); x.battle.okRegeln = Date.now(); x.battle.siegel = x.battle.siegel || {}; x.battle.log = x.battle.log || []; if (x.medium !== "living" && confirm("Living Soil Battle: Medium dieses Grows auf „Living Soil“ setzen?")) x.medium = "living"; }
    TB.speichern(); TB.alles();
    setTimeout(() => { const i = $("btFormInfo"); if (i) i.textContent = "✓ Gespeichert"; }, 30);
  }
  function tdSpeichern() {
    const x = g(), b = bat(); if (!b) return;
    const td = { datum: $("btTdDatum").value || heute(), inhalt: $("btTdInhalt").value.trim().slice(0, 120), menge: $("btTdMenge").value.trim().slice(0, 60), erfasst: Date.now() };
    if (!td.inhalt || !td.menge) { $("btTdInfo").textContent = "Bitte Inhalt und Menge eintragen."; return; }
    if (!confirm(`Top-Dressing am ${B.lang(td.datum)}: ${td.inhalt}, ${td.menge}. Das ist nur einmal erlaubt und danach gesperrt. Speichern?`)) return;
    b.td = td;
    TB.eintragHinzufuegen({ datum: td.datum, notiz: `🌱 Top-Dressing (Battle, einmalig): ${td.inhalt}, ${td.menge}` });
  }
  // Abgeschlossene Wochen: Ändern oder Löschen nur nach Rückfrage, dann im Protokoll
  document.getElementById("liste").addEventListener("click", e => {
    const k = e.target.closest("[data-bearbeiten],[data-loeschen]"); const x = g(), b = bat(); if (!k || !x || !b) return;
    const eid = k.dataset.bearbeiten || k.dataset.loeschen, ein = D().eintraege.find(q => q.id === eid); if (!ein) return;
    const w = B.wocheVon(b, ein.datum); if (!w || !(b.siegel || {})[w.w]) return;
    if (!confirm(`Dieser Eintrag gehört zu Battle-Woche ${w.w}. Die Woche ist abgeschlossen und versiegelt. Wenn du ihn ${k.dataset.loeschen ? "löschst" : "änderst"}, sieht die Jury „nachträglich geändert“. Trotzdem?`)) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    logEintrag(b, w.w, `Eintrag vom ${B.lang(ein.datum)} ${k.dataset.loeschen ? "gelöscht" : "bearbeitet"}`); TB.speichern();
  }, true);
  // Dünger-Warnung im Eintrags-Formular
  const notiz = $("eNotiz");
  if (notiz) {
    const warn = document.createElement("p"); warn.className = "bt-duenger"; warn.hidden = true;
    warn.textContent = "🏆 Battle: Hier klingt es nach Dünger oder Zusatz. Im Battle ist nur Wasser erlaubt (§6). Das einmalige Top-Dressing trägst du im Battle-Bereich ein.";
    ($("eCheck") || notiz).after(warn);
    notiz.addEventListener("input", () => { warn.hidden = !(bat() && B.DUENGER.test(notiz.value)); });
  }
  // Battle-Fotos in der Eintragsliste kennzeichnen
  // Neue oder geänderte Einträge (tagebuch.js zeichnet dann nur die Liste neu): Battle-Stand nachziehen
  let nachziehen = null;
  const liste = $("liste");
  if (liste) new MutationObserver(() => { clearTimeout(nachziehen); nachziehen = setTimeout(() => { if (bat()) { if (!beschaeftigt()) zeichnen(); pflegen(); } }, 120); }).observe(liste, { childList: true });
  if (liste) new MutationObserver(() => {
    const x = g(); if (!x || !x.battle) return;
    liste.querySelectorAll(".tb-eintrag[data-id]").forEach(el => {
      if (el.querySelector(".bt-marke")) return;
      const e = D().eintraege.find(q => q.id === el.dataset.id); if (!e) return;
      const w = x.battle.an ? B.wocheVon(x.battle, e.datum) : null;
      const zu = w && (x.battle.siegel || {})[w.w];
      if (!e.battle && !zu) return;
      const m = document.createElement("span"); m.className = "bt-marke";
      m.textContent = (e.battle ? `🏆 ${ART[e.battle.art] ? ART[e.battle.art].kurz : "Foto"}${e.battle.sg ? " 🔏" : ""}` : "🏆") + (zu ? " 🔒" : "") + (e.geaendert && w && e.geaendert > w.ende ? " ✎ nachträglich geändert" : "");
      const kopf = el.querySelector(".tb-kopf span"); if (kopf) kopf.append(" ", m);
    });
  }).observe(liste, { childList: true });

  document.addEventListener("tagebuch:neu", () => { zeichnen(); pflegen(); });
  zeichnen(); pflegen();
  setInterval(() => { if (bat() && !document.hidden && !beschaeftigt()) { zeichnen(); pflegen(); } }, 10 * 60 * 1000);
  window.BATTLE_TAGEBUCH = { paketBauen, pflegen, zeichnen, bildPruefen };
})();
