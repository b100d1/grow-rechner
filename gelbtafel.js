// ============================================================
// GROW-RECHNER – Gelbtafel-Zähler (DE + EN)
// Foto der Gelbtafel → KI zählt Trauermücken, Thripse, Weiße Fliegen, Blattläuse.
// Verlauf und Vergleich mit der letzten Zählung bleiben im Browser (localStorage).
// Das Foto wird nur nach Zustimmung an den Worker (/gelbtafel) geschickt und nicht gespeichert.
// ============================================================
(function () {
  "use strict";
  const w = document.getElementById("gelbtafel");
  if (!w) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const URL_KI = (window.KI_URL || "https://grow-rechner-ki.grow-rechner-ki.workers.dev") + "/gelbtafel";
  const KEY = "grow-rechner:gelbtafel";
  const ARTEN = [
    ["trauermuecken", t("Trauermücken", "Fungus gnats"), "🦟", t("Erde zwischen dem Gießen gut abtrocknen lassen, oben eine Schicht Sand. Gegen die Larven helfen Nematoden (SF) oder BTI im Gießwasser.", "Let the soil dry well between waterings and add a layer of sand on top. Nematodes (SF) or BTI in the water help against the larvae.")],
    ["thripse", t("Thripse", "Thrips"), "🪳", t("Blattunterseiten auf silbrige Flecken prüfen. Raubmilben (z. B. Amblyseius) einsetzen, zusätzlich blaue Leimtafeln.", "Check leaf undersides for silvery spots. Release predatory mites (e.g. Amblyseius) and add blue sticky traps.")],
    ["weisse_fliegen", t("Weiße Fliegen", "Whiteflies"), "🤍", t("Blattunterseiten prüfen. Schlupfwespen (Encarsia) helfen gut, mehr Gelbtafeln aufhängen.", "Check leaf undersides. Parasitic wasps (Encarsia) work well, hang more yellow traps.")],
    ["blattlaeuse", t("Blattläuse (geflügelt)", "Aphids (winged)"), "🐛", t("Triebspitzen und Blattunterseiten prüfen. Florfliegenlarven oder Marienkäfer helfen, kleine Nester abwischen.", "Check growing tips and leaf undersides. Lacewing larvae or ladybirds help, wipe off small colonies.")],
    ["sonstige", t("Sonstige", "Other"), "❔", ""],
  ];
  const FEHLER = {
    limit: t("Du hast deine 3 Zählungen für heute genutzt. Morgen geht es weiter.", "You've used your 3 counts for today. Try again tomorrow."),
    gesamtlimit: t("Der Zähler ist heute ausgelastet. Bitte versuch es morgen wieder.", "The counter is busy today. Please try again tomorrow."),
  };
  let verlauf = []; try { verlauf = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  const merken = () => { try { localStorage.setItem(KEY, JSON.stringify(verlauf.slice(-20))); } catch (e) {} };
  const summe = e => ARTEN.reduce((s, [k]) => s + (e[k] || 0), 0);
  const datum = ms => new Date(ms).toLocaleDateString(EN ? "en" : "de", { day: "numeric", month: "short" });

  $("gtOk").addEventListener("change", () => { $("gtKnopf").disabled = !$("gtOk").checked; });
  $("gtKnopf").addEventListener("click", () => { if ($("gtOk").checked) $("gtDatei").click(); });

  async function verkleinern(file) {
    const bmp = await createImageBitmap(file), f = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * f); c.height = Math.round(bmp.height * f);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    $("gtVorschau").src = c.toDataURL("image/jpeg", 0.6); $("gtVorschau").hidden = false;
    return c.toDataURL("image/jpeg", 0.88).split(",")[1];
  }

  function anzeigen(e) {
    if (!e.tafel_erkannt) {
      $("gtErgebnis").innerHTML = `<p style="margin:0"><b>${t("Die Tafel ist auf dem Foto nicht gut zu erkennen.", "The trap isn't clearly visible in this photo.")}</b></p>${e.foto_tipp ? `<p style="margin:.4rem 0 0">💡 ${e.foto_tipp}</p>` : ""}`;
      $("gtErgebnis").hidden = false; return;
    }
    const vorher = verlauf.length ? verlauf[verlauf.length - 1] : null;
    const eintrag = { t: Date.now() }; ARTEN.forEach(([k]) => eintrag[k] = Math.max(0, Math.round(e[k] || 0)));
    verlauf.push(eintrag); merken();
    const gesamt = summe(eintrag), haupt = ARTEN.filter(([k]) => k !== "sonstige").sort((a, b) => (eintrag[b[0]] || 0) - (eintrag[a[0]] || 0))[0];
    let trend = "";
    if (vorher) {
      const g0 = summe(vorher), tage = Math.max(1, Math.round((eintrag.t - vorher.t) / 86400000));
      trend = gesamt >= Math.max(5, g0 * 1.5) ? `📈 <b>${t(`Deutlich mehr als vor ${tage} Tagen (${g0} → ${gesamt}). Jetzt handeln!`, `Clearly more than ${tage} days ago (${g0} → ${gesamt}). Act now!`)}</b>`
        : gesamt <= g0 * 0.6 && g0 >= 5 ? `📉 ${t(`Weniger als vor ${tage} Tagen (${g0} → ${gesamt}). Deine Maßnahmen wirken.`, `Fewer than ${tage} days ago (${g0} → ${gesamt}). Your measures are working.`)}`
        : `➡️ ${t(`Ähnlich wie vor ${tage} Tagen (${g0} → ${gesamt}).`, `Similar to ${tage} days ago (${g0} → ${gesamt}).`)}`;
    }
    const zeilen = ARTEN.filter(([k]) => eintrag[k] > 0 || k !== "sonstige").map(([k, name, sym]) => `<tr><td>${sym} ${name}</td><td style="text-align:right"><b>${eintrag[k]}</b></td><td style="text-align:right;opacity:.7">${vorher ? (vorher[k] || 0) : "–"}</td></tr>`).join("");
    const tipp = haupt && eintrag[haupt[0]] >= 3 ? `<p style="margin:.7rem 0 0">💡 <b>${haupt[1]}:</b> ${haupt[3]}</p>` : "";
    $("gtErgebnis").innerHTML = `
      <p style="margin:0;font-size:1.15rem"><b>${gesamt}</b> ${t("Insekten auf der Tafel", "insects on the trap")} <span class="ideal" style="font-size:.85rem">(${t("Sicherheit", "confidence")}: ${{ hoch: t("hoch", "high"), mittel: t("mittel", "medium"), niedrig: t("niedrig", "low") }[e.sicherheit] || "?"})</span></p>
      <div class="tabelle-wrapper"><table class="info-tabelle" style="margin-top:.5rem"><tr><th>${t("Art", "Type")}</th><th style="text-align:right">${t("Jetzt", "Now")}</th><th style="text-align:right">${t("Letztes Mal", "Last time")}</th></tr>${zeilen}</table></div>
      ${trend ? `<p style="margin:.7rem 0 0">${trend}</p>` : `<p class="ideal" style="text-align:left;margin:.7rem 0 0">${t("Zähl in einer Woche nochmal mit einer frischen Tafel, dann siehst du den Verlauf.", "Count again in a week with a fresh trap to see the trend.")}</p>`}
      ${tipp}
      ${e.beschreibung ? `<p class="ideal" style="text-align:left;margin:.6rem 0 0">${e.beschreibung}</p>` : ""}
      ${e.foto_tipp ? `<p class="ideal" style="text-align:left;margin:.3rem 0 0">📷 ${e.foto_tipp}</p>` : ""}`;
    $("gtErgebnis").hidden = false;
    verlaufZeigen();
  }

  function verlaufZeigen() {
    if (verlauf.length < 2) { $("gtVerlauf").hidden = true; return; }
    const max = Math.max(...verlauf.map(summe), 1);
    $("gtVerlauf").innerHTML = `<h3 style="margin:0 0 .5rem">${t("Verlauf", "History")}</h3>` + verlauf.slice(-10).map(e => {
      const s = summe(e); return `<div style="display:flex;align-items:center;gap:.6rem;margin:.25rem 0"><span style="width:4.5rem;font-size:.85rem">${datum(e.t)}</span>
        <div style="flex:1;height:12px;border-radius:6px;background:rgba(255,255,255,.07);overflow:hidden"><div style="height:100%;width:${s / max * 100}%;background:${s >= 20 ? "#e0704f" : s >= 8 ? "#f1c36b" : "#9be15d"}"></div></div><b style="width:2.5rem;text-align:right">${s}</b></div>`;
    }).join("") + `<p style="margin:.6rem 0 0"><button type="button" class="zuruecksetzen" id="gtLoeschen">${t("Verlauf löschen", "Clear history")}</button></p>`;
    $("gtVerlauf").hidden = false;
    $("gtLoeschen").onclick = () => { if (confirm(t("Verlauf wirklich löschen?", "Really clear the history?"))) { verlauf = []; merken(); verlaufZeigen(); } };
  }

  $("gtDatei").addEventListener("change", async () => {
    const file = $("gtDatei").files[0]; if (!file) return;
    $("gtErgebnis").hidden = true; $("gtStatus").textContent = t("🔎 Die KI zählt die Insekten …", "🔎 The AI is counting the insects …");
    try {
      const bild = await verkleinern(file);
      const r = await fetch(URL_KI, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ bild, sprache: EN ? "en" : "de" }) });
      const d = await r.json().catch(() => ({}));
      if (d.ergebnis) { $("gtStatus").textContent = d.uebrig != null ? t(`Noch ${d.uebrig} Zählungen heute.`, `${d.uebrig} counts left today.`) : ""; anzeigen(d.ergebnis); }
      else $("gtStatus").textContent = FEHLER[d.fehler] || t("Das hat gerade nicht geklappt. Bitte versuch es gleich nochmal.", "That didn't work right now. Please try again.");
    } catch (e) { $("gtStatus").textContent = t("Keine Verbindung. Bitte später nochmal versuchen.", "No connection. Please try again later."); }
    $("gtDatei").value = "";
  });
  verlaufZeigen();
  window.GELBTAFEL_TEST = { anzeigen };
})();
