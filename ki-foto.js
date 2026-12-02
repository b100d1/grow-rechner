// ============================================================
// GROW-RECHNER – KI-Foto-Analyse auf der Diagnose-Seite (DE + EN)
// ============================================================
// Verkleinert das Foto im Browser, schickt es (nur nach Zustimmung) an den
// Cloudflare Worker (ki-worker/) und hakt die erkannten Symptome an.
// Die Ursachen berechnet danach wie gewohnt die Diagnose-Seite.
// ============================================================

(function () {
  // Adresse des Workers. Leer = Funktion ausgeblendet (noch nicht eingerichtet).
  const KI_URL = "https://grow-rechner-ki.grow-rechner-ki.workers.dev";

  const karte = document.getElementById("kiKarte");
  if (!karte || !KI_URL) return;
  const EN = document.documentElement.lang === "en";
  const T = EN ? {
    titel: "Analyze a photo (AI, beta)",
    text: "Take a photo of the affected leaves. The AI ticks the visible symptoms below, and the diagnosis does the rest.",
    zustimmung: "I agree that my photo is sent to Cloudflare and Anthropic (USA) for analysis. It is not stored. <a href=\"privacy.html#ki\">More info</a>",
    knopf: "📷 Choose or take a photo",
    laeuft: "Analyzing … this can take up to a minute.",
    keine: "No typical symptoms visible. Tick what you see yourself, or try a closer, sharper photo.",
    gefunden: n => `${n} symptom${n === 1 ? "" : "s"} detected and ticked below:`,
    mittel: "likely",
    uebrig: n => `${n} analys${n === 1 ? "is" : "es"} left today.`,
    fehler: {
      limit: "You've used your 3 photo analyses for today. Tick the symptoms by hand, or try again tomorrow.",
      gesamtlimit: "The photo analysis is busy today. Please tick the symptoms by hand.",
      bild: "The photo couldn't be read. Please try another one.",
      abgelehnt: "The AI couldn't assess this photo. Please tick the symptoms by hand.",
      kein: "That doesn't look like a plant. Please photograph the affected leaves.",
      sonst: "The analysis didn't work right now. Please try again later or tick the symptoms by hand."
    },
    hinweis: "AI can be wrong. Always check that the ticked symptoms really match your plant."
  } : {
    titel: "Foto analysieren (KI, Beta)",
    text: "Fotografiere die betroffenen Blätter. Die KI hakt die sichtbaren Symptome unten an, den Rest erledigt die Diagnose.",
    zustimmung: "Ich bin einverstanden, dass mein Foto zur Analyse an Cloudflare und Anthropic (USA) übertragen wird. Es wird nicht gespeichert. <a href=\"datenschutz.html#ki\">Mehr dazu</a>",
    knopf: "📷 Foto aufnehmen oder auswählen",
    laeuft: "Wird analysiert … das kann bis zu einer Minute dauern.",
    keine: "Keine typischen Symptome erkennbar. Hak selbst an, was du siehst, oder versuch ein näheres, schärferes Foto.",
    gefunden: n => `${n} Symptom${n === 1 ? "" : "e"} erkannt und unten angehakt:`,
    mittel: "wahrscheinlich",
    uebrig: n => `Heute noch ${n} Analyse${n === 1 ? "" : "n"} möglich.`,
    fehler: {
      limit: "Du hast deine 3 Foto-Analysen für heute genutzt. Hak die Symptome von Hand an oder versuch es morgen wieder.",
      gesamtlimit: "Die Foto-Analyse ist heute ausgelastet. Bitte hak die Symptome von Hand an.",
      bild: "Das Foto konnte nicht gelesen werden. Bitte versuch ein anderes.",
      abgelehnt: "Die KI konnte dieses Foto nicht bewerten. Bitte hak die Symptome von Hand an.",
      kein: "Das sieht nicht nach einer Pflanze aus. Bitte fotografiere die betroffenen Blätter.",
      sonst: "Die Analyse hat gerade nicht geklappt. Bitte später erneut versuchen oder die Symptome von Hand anhaken."
    },
    hinweis: "Eine KI kann sich irren. Prüf immer, ob die angehakten Symptome wirklich zu deiner Pflanze passen."
  };
  const sicher = t => String(t).replace(/[&<>"']/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));

  karte.hidden = false;
  karte.innerHTML = `
    <h2>${T.titel}</h2>
    <p class="ideal" style="margin-top:0">${T.text}</p>
    <label class="merken" style="align-items:flex-start;margin:.6rem 0 .9rem"><input type="checkbox" id="kiOk" style="margin-top:.25rem"> <span>${T.zustimmung}</span></label>
    <input type="file" id="kiDatei" accept="image/*" capture="environment" hidden>
    <button type="button" class="teilen-knopf" id="kiKnopf" disabled>${T.knopf}</button>
    <div id="kiStatus" class="tipp" style="margin:1rem 0 0" aria-live="polite"></div>`;

  const ok = karte.querySelector("#kiOk"), datei = karte.querySelector("#kiDatei"),
        knopf = karte.querySelector("#kiKnopf"), status = karte.querySelector("#kiStatus");
  ok.addEventListener("change", () => { knopf.disabled = !ok.checked; });
  knopf.addEventListener("click", () => { if (ok.checked) datei.click(); });

  // Foto im Browser auf max. 1280 px verkleinern und als JPEG kodieren (entfernt auch Metadaten wie GPS)
  async function verkleinern(file) {
    const bmp = await createImageBitmap(file);
    const f = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * f); c.height = Math.round(bmp.height * f);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.85).split(",")[1];
  }

  datei.addEventListener("change", async () => {
    const file = datei.files[0]; datei.value = "";
    if (!file) return;
    knopf.disabled = true;
    status.textContent = T.laeuft;
    try {
      const bild = await verkleinern(file);
      const phase = (document.getElementById("phase") || {}).value;
      const r = await fetch(KI_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bild, phase, sprache: EN ? "en" : "de" })
      });
      const d = await r.json().catch(() => ({}));
      if (d.fehler) { status.textContent = T.fehler[d.fehler] || T.fehler.sonst; return; }
      const e = d.ergebnis || {};
      if (!e.pflanze_erkannt) { status.textContent = T.fehler.kein + (e.foto_tipp ? " " + e.foto_tipp : ""); return; }

      // Erkannte Symptome anhaken und die Diagnose neu berechnen lassen
      const treffer = (e.symptome || []).filter(s => document.getElementById(s.id));
      treffer.forEach(s => {
        const cb = document.getElementById(s.id);
        if (!cb.checked) { cb.checked = true; cb.dispatchEvent(new Event("input", { bubbles: true })); cb.dispatchEvent(new Event("change", { bubbles: true })); }
      });
      const liste = treffer.map(s => {
        const text = document.getElementById(s.id).parentElement.textContent.trim();
        return `<li>${sicher(text)}${s.sicherheit === "mittel" ? ` <small class="ideal">(${T.mittel})</small>` : ""}</li>`;
      }).join("");
      status.innerHTML =
        (e.beschreibung ? `<p style="margin:0 0 .5rem">${sicher(e.beschreibung)}</p>` : "") +
        (treffer.length ? `<p style="margin:0">${T.gefunden(treffer.length)}</p><ul style="margin:.3rem 0 .5rem">${liste}</ul>` : `<p style="margin:0">${T.keine}</p>`) +
        (e.foto_tipp ? `<p class="ideal" style="margin:.3rem 0">${sicher(e.foto_tipp)}</p>` : "") +
        `<p class="ideal" style="margin:.3rem 0 0;font-size:.85rem">${T.hinweis}${typeof d.uebrig === "number" ? " " + T.uebrig(Math.max(0, d.uebrig)) : ""}</p>`;
      if (treffer.length) document.querySelector(".card.ergebnis")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      status.textContent = T.fehler.sonst;
    } finally {
      knopf.disabled = !ok.checked;
    }
  });
})();
