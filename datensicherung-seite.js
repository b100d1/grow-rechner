// ============================================================
// GROW-RECHNER – Seite „Datensicherung“ (datensicherung.html / en/backup.html)
// ============================================================
// Bedienung für datensicherung.js (window.GR_SICHERUNG):
//  • Was ist auf diesem Gerät gespeichert? → Datei herunterladen (mit/ohne Fotos)
//  • Datei auswählen → Vorschau (was kommt dazu, was wird ersetzt) → Ergänzen
//    oder Ersetzen. Vorher wird automatisch der jetzige Stand gemerkt (Rückgängig).
//  • Automatische Stände der letzten Tage: zurückholen oder herunterladen
//  • Speicher-Status: dauerhafter Speicher, belegter Platz
// ============================================================
(function () {
  "use strict";
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const sicher = s => String(s ?? "").replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const datumZeit = iso => iso ? new Date(iso).toLocaleString(EN ? "en-GB" : "de-DE", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
  const mb = b => (b / 1048576).toLocaleString(EN ? "en-US" : "de-DE", { maximumFractionDigits: 1 }) + " MB";
  if (!$("dsSichern")) return;

  // datensicherung.js wird von menue.js nachgeladen. Falls es noch fehlt, selbst laden.
  function bereit() {
    return new Promise(ok => {
      if (window.GR_SICHERUNG) return ok(window.GR_SICHERUNG);
      const s = document.createElement("script");
      s.src = (EN ? "../" : "") + "datensicherung.js?v=1";
      s.onload = () => ok(window.GR_SICHERUNG);
      s.onerror = () => ok(null);
      if (!document.querySelector('script[src*="datensicherung.js"]')) document.head.appendChild(s);
      else { const w = setInterval(() => { if (window.GR_SICHERUNG) { clearInterval(w); ok(window.GR_SICHERUNG); } }, 100); setTimeout(() => { clearInterval(w); ok(window.GR_SICHERUNG || null); }, 8000); }
    });
  }

  function inhaltText(z) {
    const teile = [];
    teile.push(z.plan ? t(`Laufender Grow (${z.plan})`, `Current grow (${z.plan})`) : t("Kein laufender Grow", "No current grow"));
    teile.push(t(`${z.grows} ${z.grows === 1 ? "Grow" : "Grows"} im Tagebuch mit ${z.eintraege} Einträgen`, `${z.grows} ${z.grows === 1 ? "grow" : "grows"} in the diary with ${z.eintraege} entries`));
    if (z.weitere) teile.push(t(`${z.weitere} weitere Einstellungen und Listen`, `${z.weitere} more settings and lists`));
    return teile;
  }

  bereit().then(S => {
    if (!S) { $("dsGeraet").innerHTML = `<p class="ds-fehler">${t("Die Datensicherung konnte nicht geladen werden. Bitte lade die Seite neu.", "Backup could not be loaded. Please reload the page.")}</p>`; return; }

    // ---------- Was ist auf dem Gerät? ----------
    function geraetZeigen() {
      const z = S.zusammenfassen(S.datenLesen());
      const m = S.metaLesen();
      $("dsGeraet").innerHTML = `<ul class="ds-liste">${inhaltText(z).map(x => `<li>${sicher(x)}</li>`).join("")}</ul>
        <p class="ideal" style="text-align:left;margin:.4rem 0 0">${m.download ? t(`Letzte heruntergeladene Sicherung: ${datumZeit(m.download)}`, `Last downloaded backup: ${datumZeit(m.download)}`) : t("Du hast noch keine Sicherung heruntergeladen.", "You haven't downloaded a backup yet.")}</p>`;
      $("dsSichern").disabled = !S.hatWichtiges(S.datenLesen()) && !z.schluessel;
    }
    geraetZeigen();

    $("dsSichern").addEventListener("click", async () => {
      $("dsSichern").disabled = true; $("dsSichernInfo").textContent = t("Wird vorbereitet …", "Preparing …");
      try {
        const r = await S.sichern($("dsMitFotos").checked);
        $("dsSichernInfo").textContent = "✓ " + t(`Gespeichert (${mb(r.groesse)}, ${r.fotos} Fotos). Lege die Datei in deine Cloud oder schick sie dir per Mail.`, `Saved (${mb(r.groesse)}, ${r.fotos} photos). Keep the file in your cloud or email it to yourself.`);
      } catch (e) { $("dsSichernInfo").textContent = t("Das hat nicht geklappt: ", "That didn't work: ") + (e && e.message || ""); }
      $("dsSichern").disabled = false; geraetZeigen();
    });

    // ---------- Wiederherstellen ----------
    let datei = null;
    $("dsDatei").addEventListener("change", async () => {
      const f = $("dsDatei").files[0];
      $("dsVorschau").hidden = true; $("dsErgebnis").innerHTML = ""; datei = null;
      if (!f) return;
      try { datei = S.dateiPruefen(await f.text()); }
      catch (e) { $("dsErgebnis").innerHTML = `<p class="ds-fehler">⚠ ${sicher(e.message)}</p>`; $("dsDatei").value = ""; return; }
      const v = S.vergleichen(datei);
      const zeile = (titel, g, d) => `<tr><th scope="row">${titel}</th><td>${sicher(g)}</td><td>${sicher(d)}</td></tr>`;
      $("dsVergleich").innerHTML = `
        <p style="margin:0 0 .5rem">${datei.erstellt ? t(`Sicherung vom <b>${datumZeit(datei.erstellt)}</b>`, `Backup from <b>${datumZeit(datei.erstellt)}</b>`) : t("Sicherung ohne Datum", "Backup without date")}${datei.alt ? t(" (alte Tagebuch-Sicherung, nur Tagebuch)", " (old diary backup, diary only)") : ""}</p>
        <div class="ds-tabelle-rahmen"><table class="ds-tabelle">
          <thead><tr><th></th><th>${t("Jetzt auf dem Gerät", "On this device now")}</th><th>${t("In der Datei", "In the file")}</th></tr></thead>
          <tbody>
            ${zeile(t("Laufender Grow", "Current grow"), v.geraet.plan || "–", v.datei.plan || "–")}
            ${zeile(t("Grows im Tagebuch", "Grows in diary"), v.geraet.grows, v.datei.grows)}
            ${zeile(t("Tagebuch-Einträge", "Diary entries"), v.geraet.eintraege, v.datei.eintraege)}
            ${zeile(t("Fotos", "Photos"), "–", v.fotos)}
            ${zeile(t("Weitere Einstellungen", "Other settings"), v.geraet.weitere, v.datei.weitere)}
          </tbody></table></div>
        <p class="ideal" style="text-align:left;margin:.5rem 0 0">${t(`Bereiche in der Datei: ${v.neu.length} neu, ${v.ersetzt.length} anders als auf dem Gerät, ${v.gleich.length} schon gleich.`, `Parts in the file: ${v.neu.length} new, ${v.ersetzt.length} different from this device, ${v.gleich.length} already the same.`)}</p>`;
      // Modus nur anbieten, wenn auf dem Gerät schon Daten sind
      $("dsModusWahl").hidden = !v.geraetHatDaten;
      $("dsModusErgaenzen").checked = true;
      $("dsWarnung").hidden = true;
      $("dsVorschau").hidden = false;
      $("dsVorschau").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("dsModusWahl").addEventListener("change", () => { $("dsWarnung").hidden = !$("dsModusErsetzen").checked; });
    $("dsAbbrechen").addEventListener("click", () => { datei = null; $("dsDatei").value = ""; $("dsVorschau").hidden = true; });

    $("dsWiederherstellen").addEventListener("click", async () => {
      if (!datei) return;
      const modus = $("dsModusWahl").hidden ? "ersetzen" : ($("dsModusErsetzen").checked ? "ersetzen" : "ergaenzen");
      if (modus === "ersetzen" && !$("dsModusWahl").hidden && !confirm(t("Deine jetzigen Grow-Daten werden durch die Sicherung ersetzt. Der jetzige Stand wird vorher gemerkt, du kannst es rückgängig machen. Weiter?", "Your current grow data will be replaced by the backup. The current state is saved first, so you can undo it. Continue?"))) return;
      $("dsWiederherstellen").disabled = true;
      try {
        const r = await S.wiederherstellen(datei, modus);
        $("dsVorschau").hidden = true; $("dsDatei").value = ""; datei = null;
        $("dsErgebnis").innerHTML = `<div class="ds-ok"><p style="margin:0"><b>✓ ${t("Sicherung übernommen.", "Backup restored.")}</b> ${t(`${r.geschrieben} Bereiche und ${r.fotos} Fotos übernommen.`, `${r.geschrieben} parts and ${r.fotos} photos restored.`)}</p>
          <p style="margin:.6rem 0 0;display:flex;gap:.5rem;flex-wrap:wrap"><a class="teilen-knopf ds-link-knopf" href="${EN ? "today.html" : "heute.html"}">${t("Zum Cockpit", "Go to cockpit")}</a>
          ${r.stand ? `<button type="button" id="dsRueckgaengig">↶ ${t("Rückgängig machen", "Undo")}</button>` : ""}</p></div>`;
        if (r.stand) $("dsRueckgaengig").addEventListener("click", async () => {
          try { await S.standZurueck(r.stand); $("dsErgebnis").innerHTML = `<p class="ds-ok">✓ ${t("Der Stand von vorher ist wieder da.", "The previous state is back.")}</p>`; }
          catch (e) { $("dsErgebnis").innerHTML = `<p class="ds-fehler">⚠ ${sicher(e.message)}</p>`; }
          geraetZeigen(); staendeZeigen();
        });
      } catch (e) { $("dsErgebnis").innerHTML = `<p class="ds-fehler">⚠ ${sicher(e.message)}</p>`; }
      $("dsWiederherstellen").disabled = false;
      geraetZeigen(); staendeZeigen();
    });

    // ---------- Automatische Stände ----------
    async function staendeZeigen() {
      const alle = await S.staendeLesen();
      if (!alle.length) { $("dsStaende").innerHTML = `<p class="ideal" style="text-align:left;margin:0">${t("Noch keine. Sobald du Grow-Daten hast, wird hier einmal am Tag automatisch ein Stand gemerkt.", "None yet. Once you have grow data, a snapshot is saved here automatically once a day.")}</p>`; return; }
      $("dsStaende").innerHTML = `<ul class="ds-staende">${alle.map(s => {
        const z = S.zusammenfassen(s.daten || {});
        const art = s.grund === "auto" ? t("Automatisch", "Automatic") : s.grund === "vor-wechsel" ? t("Vor dem Projektwechsel", "Before switching grows") : t("Vor dem Wiederherstellen", "Before restoring");
        return `<li><div><b>${sicher(datumZeit(s.zeit))}</b> <span class="ds-art">${art}</span><br><small>${sicher(t(`${z.grows} Grows, ${z.eintraege} Einträge`, `${z.grows} grows, ${z.eintraege} entries`))}${z.plan ? " · " + sicher(z.plan) : ""}</small></div>
          <div class="ds-aktionen"><button type="button" data-zurueck="${sicher(s.id)}">${t("Zurückholen", "Restore")}</button><button type="button" data-laden="${sicher(s.id)}" aria-label="${t("Herunterladen", "Download")}">⬇</button></div></li>`;
      }).join("")}</ul>`;
    }
    staendeZeigen();
    $("dsStaende").addEventListener("click", async e => {
      const z = e.target.closest("[data-zurueck]"), l = e.target.closest("[data-laden]");
      if (z) {
        if (!confirm(t("Diesen Stand zurückholen? Dein jetziger Stand wird vorher gemerkt. Fotos bleiben, wie sie sind.", "Restore this snapshot? Your current state is saved first. Photos stay as they are."))) return;
        try { await S.standZurueck(z.dataset.zurueck); $("dsStandInfo").textContent = "✓ " + t("Stand zurückgeholt.", "Snapshot restored."); }
        catch (x) { $("dsStandInfo").textContent = "⚠ " + x.message; }
        geraetZeigen(); staendeZeigen();
      }
      if (l) {
        const s = (await S.staendeLesen()).find(x => x.id === l.dataset.laden); if (!s) return;
        const blob = new Blob([JSON.stringify({ format: "grow-rechner-sicherung", version: 1, quelle: "grow-rechner.com", erstellt: s.zeit, schluessel: s.daten, fotos: {} })], { type: "application/json" });
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `grow-rechner-stand-${String(s.zeit).slice(0, 10)}.json`;
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }
    });

    // ---------- Speicher-Status ----------
    async function speicherZeigen() {
      let dauerhaft = null, belegt = null;
      try { if (navigator.storage && navigator.storage.persisted) dauerhaft = await navigator.storage.persisted(); } catch (e) {}
      try { if (navigator.storage && navigator.storage.estimate) belegt = (await navigator.storage.estimate()).usage; } catch (e) {}
      const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      const app = window.matchMedia && matchMedia("(display-mode: standalone)").matches || navigator.standalone;
      $("dsSpeicher").innerHTML = `<ul class="ds-liste">
        <li>${dauerhaft ? "✅ " + t("Dauerhafter Speicher ist an. Der Browser löscht deine Daten nicht von selbst.", "Persistent storage is on. The browser won't delete your data on its own.")
          : "⚠️ " + t("Dauerhafter Speicher ist aus. Der Browser darf Daten löschen, wenn der Platz knapp wird.", "Persistent storage is off. The browser may delete data when space runs low.") + (dauerhaft === false ? ` <button type="button" id="dsDauerhaft">${t("Einschalten", "Turn on")}</button>` : "")}</li>
        ${belegt != null ? `<li>${t("Belegt auf diesem Gerät: ", "Used on this device: ")}${mb(belegt)}</li>` : ""}
        ${ios && !app ? `<li>📱 ${t("iPhone: Safari löscht Daten von Websites, die du 7 Tage nicht öffnest. Lege den Grow-Rechner auf den Home-Bildschirm (Teilen → Zum Home-Bildschirm) und lade regelmäßig eine Sicherung herunter.", "iPhone: Safari deletes data of websites you don't open for 7 days. Add the Grow Calculator to your home screen (Share → Add to Home Screen) and download a backup regularly.")}</li>` : ""}
      </ul>`;
      const k = $("dsDauerhaft");
      if (k) k.addEventListener("click", async () => {
        const r = await S.dauerhaftAnfragen(true);
        if (!r) $("dsSpeicher").insertAdjacentHTML("beforeend", `<p class="ideal" style="text-align:left;margin:.4rem 0 0">${t("Der Browser hat das abgelehnt. Das ist häufig, solange die Seite nicht als App installiert ist. Dann ist die Sicherungsdatei umso wichtiger.", "The browser declined. That's common while the site isn't installed as an app. Then the backup file matters even more.")}</p>`);
        else speicherZeigen();
      });
    }
    speicherZeigen();
  });
})();
