// ============================================================
// GROW-RECHNER – Wie laut ist mein Zelt? (DE + EN)
// Misst mit dem Handy-Mikrofon ungefähr den Schallpegel, vergleicht mit Alltagsgeräuschen
// und mit der Ruhe ohne Zelt. Es wird nichts aufgenommen oder gesendet.
// Handy-Mikrofone sind nicht geeicht: Werte sind Schätzungen, der Vergleich vorher/nachher ist genauer.
// ============================================================
(function () {
  "use strict";
  const wurzel = document.getElementById("zeltLaut");
  if (!wurzel) return;
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const KEY = "grow-rechner:zeltlaut";
  let gespeichert = {}; try { gespeichert = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const merken = () => { try { localStorage.setItem(KEY, JSON.stringify(gespeichert)); } catch (e) {} };
  const OFFSET = 94;   // grobe Umrechnung dBFS → dB(A) für typische Handy-Mikrofone
  const VERGLEICH = [[20, t("Blätterrauschen", "rustling leaves")], [25, t("Flüstern", "a whisper")], [30, t("ruhiges Schlafzimmer nachts", "a quiet bedroom at night")],
    [40, t("leiser Kühlschrank", "a quiet fridge")], [45, t("Regen am Fenster", "rain on the window")], [50, t("leise Unterhaltung", "a quiet conversation")],
    [60, t("normales Gespräch", "normal conversation")], [70, t("Staubsauger", "a vacuum cleaner")]];
  const naechster = db => VERGLEICH.reduce((a, b) => Math.abs(b[0] - db) < Math.abs(a[0] - db) ? b : a);
  const kalib = () => (Number($("zlKalib").value) || 0);

  let ctx, analyser, stream, laeuft = false, werte = [];
  async function messen(art) {
    if (laeuft) return;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) { $("zlInfo").textContent = t("Mikrofon nicht erlaubt. Bitte in den Browser-Einstellungen erlauben.", "Microphone not allowed. Please allow it in your browser settings."); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = ctx.createAnalyser(); analyser.fftSize = 2048;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const buf = new Float32Array(analyser.fftSize); werte = []; laeuft = true;
    const start = performance.now(), DAUER = 8000;
    $("zlInfo").textContent = t("Messe 8 Sekunden … bitte leise sein.", "Measuring for 8 seconds … please stay quiet.");
    const schritt = () => {
      analyser.getFloatTimeDomainData(buf);
      let s = 0; for (const x of buf) s += x * x;
      const db = 20 * Math.log10(Math.sqrt(s / buf.length) + 1e-9) + OFFSET + kalib();
      werte.push(db);
      $("zlLive").textContent = db > 10 ? Math.round(db) + " dB" : "– dB";
      $("zlBalken").style.width = Math.max(0, Math.min(100, (db - 15) / 65 * 100)) + "%";
      if (performance.now() - start < DAUER) requestAnimationFrame(schritt); else fertig(art);
    };
    requestAnimationFrame(schritt);
  }
  function fertig(art) {
    laeuft = false; stream.getTracks().forEach(x => x.stop()); ctx.close();
    const s = werte.slice(10).sort((a, b) => a - b), mittel = s[Math.floor(s.length / 2)];   // Median gegen kurze Ausreißer
    if (!(mittel > 10)) { $("zlInfo").textContent = t("Das Mikrofon liefert kein Signal. Anderen Browser probieren oder Mikrofon-Zugriff prüfen.", "The microphone gives no signal. Try another browser or check microphone access."); $("zlLive").textContent = "– dB"; return; }
    gespeichert[art] = Math.round(mittel * 10) / 10; merken(); zeigen();
    $("zlInfo").textContent = "";
  }
  function zeigen() {
    const z = gespeichert.zelt, r = gespeichert.ruhe, out = [];
    if (z != null) {
      const [vdb, vname] = naechster(z);
      out.push(`<p style="font-size:1.3rem;margin:.2rem 0"><b>${Math.round(z)} dB</b> ${t("mit Zelt", "with tent")} · ${t("etwa so laut wie", "about as loud as")} <b>${vname}</b></p>`);
      out.push(z <= 32 ? "✅ " + t("Sehr leise. Auch im Schlafzimmer kein Problem.", "Very quiet. Fine even in a bedroom.")
        : z <= 40 ? "🟡 " + t("Leise, aber nachts im Schlafzimmer hörbar. Für ruhigen Schlaf werden etwa 30 dB empfohlen.", "Quiet, but audible in a bedroom at night. About 30 dB is recommended for good sleep.")
        : "🔴 " + t("Deutlich hörbar. Nachts kann das stören, auch durch dünne Wände zum Nachbarn. Tipps unten.", "Clearly audible. At night it can be disturbing, also through thin walls to the neighbours. Tips below."));
    }
    if (z != null && r != null) {
      const d = z - r;
      out.push(`<p style="margin:.6rem 0 0">${t("Ohne Zelt", "Without tent")}: ${Math.round(r)} dB → ${t("dein Zelt macht", "your tent adds")} <b>${d > 0 ? "+" : ""}${Math.round(d)} dB</b>. ${d < 3 ? t("Kaum Unterschied zur Ruhe im Raum.", "Barely different from the room's quiet.") : d < 10 ? t("Hörbar, aber nicht doppelt so laut.", "Audible, but not twice as loud.") : t("Das wird als mehr als doppelt so laut empfunden wie die Ruhe im Raum.", "That sounds more than twice as loud as the room's quiet.")}</p>`);
    }
    $("zlErgebnis").innerHTML = out.join("<br>");
    $("zlErgebnis").hidden = !out.length;
  }
  $("zlZelt").addEventListener("click", () => messen("zelt"));
  $("zlRuhe").addEventListener("click", () => messen("ruhe"));
  $("zlKalib").value = gespeichert.kalib || 0;
  $("zlKalib").addEventListener("change", () => { gespeichert.kalib = kalib(); merken(); });
  zeigen();
})();
