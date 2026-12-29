// ============================================================
// GROW-RECHNER – Bud-Porn-Film für die Battle-Jury (battle-jury.html, nur Deutsch)
// ============================================================
// Macht aus den Hauptblüten-Fotos aller Teilnehmer einen Film im Kino-Stil (1080 × 1920, 30 fps):
//   Intro mit Lichtstrahl und Glitzer, je Teilnehmer seine Hauptblüte Woche für Woche mit
//   Kamerafahrt, am Ende die Siegerehrung Platz 3, 2, 1 mit Konfetti, dann der Abspann.
// Musik entsteht im Browser (Web Audio: Klangteppich, Beat, Whoosh und Paukenschlag), also ohne Lizenz.
// Alles passiert auf dem Gerät, nichts wird hochgeladen. Daten: window.BATTLE_JURY (battle-jury.js).
// Nur Pflanzenfotos, kein Konsum, keine Personen.
// ============================================================
(function () {
  "use strict";
  const knopf = document.getElementById("jyFilm"), box = document.getElementById("jyFilmBox");
  if (!knopf || !box || !window.BATTLE_JURY || !window.BATTLE) return;
  const J = window.BATTLE_JURY, B = window.BATTLE;
  const W = 1080, H = 1920, FPS = 30;
  const FORMATE = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4;codecs=avc3,mp4a.40.2", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
  const kann = !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream);
  const format = kann ? FORMATE.find(f => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(f)) : null;
  const $ = id => document.getElementById(id);
  const GOLD = "#f5c542", GRUEN = "#9be15d", LILA = "#b197fc";
  const schrift = (gew, px, fam) => `${gew} ${px}px ${fam === "s" ? "Fraunces, Georgia, serif" : '"Source Sans 3", system-ui, sans-serif'}`;
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);
  const easeIO = x => x < 0 ? 0 : x > 1 ? 1 : x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const zufall = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);

  // ---------- Bausteine fürs Bild ----------
  const korn = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const k = c.getContext("2d"), d = k.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 22; } k.putImageData(d, 0, 0); return c; })();
  const funken = Array.from({ length: 90 }, () => ({ x: zufall() * W, y: zufall() * H, r: 1 + zufall() * 3.2, v: 10 + zufall() * 40, p: zufall() * 6.28, f: zufall() < .3 ? GOLD : "#fff" }));
  const konfetti = Array.from({ length: 160 }, () => ({ x: zufall() * W, y: -zufall() * H * .6, vx: (zufall() - .5) * 160, vy: 260 + zufall() * 420, r: zufall() * 6.28, vr: (zufall() - .5) * 9, f: [GOLD, GRUEN, LILA, "#fff"][Math.floor(zufall() * 4)], w: 10 + zufall() * 14 }));
  function cover(k, img, zoom, dx, dy, alpha) {
    if (!img) return;
    const s = Math.max(W / img.width, H / img.height) * zoom, w = img.width * s, h = img.height * s;
    k.globalAlpha = alpha; k.drawImage(img, (W - w) / 2 + dx, (H - h) / 2 + dy, w, h); k.globalAlpha = 1;
  }
  function vignette(k, st) { const g = k.createRadialGradient(W / 2, H * .45, H * .18, W / 2, H / 2, H * .78); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${st})`); k.fillStyle = g; k.fillRect(0, 0, W, H); }
  function lichtfleck(k, t, farbe, st) {
    k.save(); k.globalCompositeOperation = "lighter";
    const x = W * (.5 + .45 * Math.sin(t * .7)), y = H * (.3 + .25 * Math.cos(t * .45));
    const g = k.createRadialGradient(x, y, 0, x, y, W * .9); g.addColorStop(0, farbe.replace("A", st)); g.addColorStop(1, "rgba(0,0,0,0)");
    k.fillStyle = g; k.fillRect(0, 0, W, H); k.restore();
  }
  function glitzer(k, t, st) {
    k.save(); k.globalCompositeOperation = "lighter";
    for (const f of funken) {
      const y = (f.y - t * f.v + H * 10) % H, a = st * (.35 + .65 * Math.max(0, Math.sin(t * 3 + f.p)));
      k.globalAlpha = a; k.fillStyle = f.f; k.beginPath(); k.arc(f.x + Math.sin(t + f.p) * 12, y, f.r, 0, 6.28); k.fill();
      if (f.r > 3) { k.fillRect(f.x - 9, y - .7, 18, 1.4); k.fillRect(f.x - .7, y - 9, 1.4, 18); }
    }
    k.restore(); k.globalAlpha = 1;
  }
  function schatten(k, y0, y1, st) { const g = k.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.5, `rgba(0,0,0,${st})`); g.addColorStop(1, "rgba(0,0,0,0)"); k.fillStyle = g; k.fillRect(0, y0, W, y1 - y0); }
  function schild(k, s, x, y, font, farbe, ausr) {   // Text auf dunklem, abgerundetem Schild
    k.save(); k.font = font; const w = k.measureText(s).width + 44, h = 74, x0 = ausr === "right" ? x - w : x;
    k.fillStyle = "rgba(0,0,0,.55)"; k.beginPath(); k.roundRect ? k.roundRect(x0, y - h / 2, w, h, 37) : k.rect(x0, y - h / 2, w, h); k.fill();
    k.fillStyle = farbe; k.textBaseline = "middle"; k.textAlign = "left"; k.fillText(s, x0 + 22, y + 2); k.restore();
  }
  function balken(k, st) { const h = 150 * st; k.fillStyle = "#000"; k.fillRect(0, 0, W, h); k.fillRect(0, H - h, W, h); }
  function text(k, s, x, y, font, farbe, alpha, glow, ausr = "center") {
    k.save(); k.globalAlpha = alpha; k.font = font; k.textAlign = ausr; k.textBaseline = "middle"; k.fillStyle = farbe;
    if (glow) { k.shadowColor = glow; k.shadowBlur = 40; } k.fillText(s, x, y); k.restore();
  }
  function lichtstrahl(k, p) {   // Strahl, der einmal über das Bild wischt
    if (p <= 0 || p >= 1) return;
    k.save(); k.globalCompositeOperation = "lighter"; k.translate(W * (-.4 + p * 1.8), 0); k.rotate(.35);
    const g = k.createLinearGradient(-160, 0, 160, 0); g.addColorStop(0, "rgba(255,240,200,0)"); g.addColorStop(.5, "rgba(255,240,200,.45)"); g.addColorStop(1, "rgba(255,240,200,0)");
    k.fillStyle = g; k.fillRect(-160, -H, 320, H * 3); k.restore();
  }

  // ---------- Drehbuch ----------
  function drehbuch(tn, rang) {
    const sz = [];
    let t = 0; const add = (typ, d, daten) => { sz.push({ typ, a: t, d, ...daten }); t += d; };
    add("intro", 5.2);
    const fertig = rang && !J.rundenOffen();
    const reihe = fertig ? rang.slice().reverse().map(r => r.t) : tn;   // mit Rangliste: Spannung, letzter Platz zuerst
    reihe.forEach((t1, i) => {
      add("name", 1.3, { t: t1, i, n: reihe.length });
      t1._bilder.forEach((b, j) => add("blüte", j === t1._bilder.length - 1 ? 2.2 : 1.25, { t: t1, b, j, letztes: j === t1._bilder.length - 1 }));
    });
    if (fertig && rang.length) {
      add("trommel", 2.4);
      rang.slice(0, 3).reverse().forEach(r => add("platz", r.platz === 1 ? 4.6 : 2.8, { r }));
    }
    add("abspann", 4.2, { fertig });
    return { sz, dauer: t };
  }

  function zeichnen(k, buch, zeit) {
    const s = buch.sz.find(x => zeit >= x.a && zeit < x.a + x.d) || buch.sz[buch.sz.length - 1];
    const p = Math.min(1, (zeit - s.a) / s.d), lt = zeit - s.a;
    k.fillStyle = "#050806"; k.fillRect(0, 0, W, H);
    if (s.typ === "intro") {
      lichtfleck(k, zeit, "rgba(155,225,93,A)", .18 * ease(p * 2)); lichtfleck(k, zeit + 3, "rgba(177,151,252,A)", .14 * ease(p * 2));
      glitzer(k, zeit, ease(p * 1.5));
      text(k, "🏆 " + J.battleName().toUpperCase(), W / 2, H * .36, schrift(800, 42), GRUEN, ease((lt - .3) / .8), "rgba(155,225,93,.6)");
      const z = .7 + .3 * ease((lt - .9) / 1.2);
      k.save(); k.translate(W / 2, H * .48); k.scale(z, z); text(k, "BUD", 0, -95, schrift(900, 250, "s"), "#fff", ease((lt - .9) / .6), GOLD); text(k, "PORN", 0, 150, schrift(900, 250, "s"), GOLD, ease((lt - 1.3) / .6), GOLD); k.restore();
      text(k, "Die schönsten Blüten des Battles", W / 2, H * .66, schrift(600, 48), "#e8efe9", ease((lt - 2.3) / .8));
      lichtstrahl(k, (lt - 1.6) / 1.4);
      balken(k, 1 - ease((lt - 4.4) / .8));
    } else if (s.typ === "name") {
      const t1 = s.t, hero = t1._bilder[t1._bilder.length - 1];
      cover(k, hero && hero.img, 1.25 - .05 * p, 0, 0, .35); k.fillStyle = "rgba(5,8,6,.55)"; k.fillRect(0, 0, W, H);
      lichtfleck(k, zeit, "rgba(245,197,66,A)", .12);
      const ein = ease(lt / .45), aus = 1 - ease((lt - (s.d - .3)) / .3);
      text(k, `Teilnehmer ${s.i + 1} von ${s.n}`, W / 2, H * .38, schrift(700, 40), GRUEN, ein * aus);
      k.save(); k.translate((1 - ein) * -300, 0); text(k, "Nr. " + t1.nr, W / 2, H * .47, schrift(900, 210, "s"), "#fff", ein * aus, "rgba(245,197,66,.55)"); k.restore();
      if (t1.insta) text(k, t1.insta, W / 2, H * .57, schrift(700, 60), GOLD, ein * aus);
      balken(k, .6);
    } else if (s.typ === "blüte") {
      const img = s.b.img, rein = ease(lt / .35);
      const zoom = s.letztes ? 1.05 + .25 * easeIO(p) : 1.08 + .12 * p, dx = (s.j % 2 ? -1 : 1) * 40 * (p - .5), dy = -30 * p;
      cover(k, img, zoom, dx, dy, 1);
      if (rein < 1) { k.fillStyle = `rgba(255,250,235,${(1 - rein) * .55})`; k.fillRect(0, 0, W, H); }   // weißer Blitz beim Schnitt
      lichtfleck(k, zeit, "rgba(255,190,90,A)", .10); vignette(k, .75);
      if (s.letztes) { glitzer(k, zeit, .7 * ease(p * 2)); lichtstrahl(k, (lt - .5) / 1.3); }
      balken(k, .85);
      schatten(k, 120, 420, .5);
      schild(k, "Nr. " + s.t.nr + (s.t.insta ? "  ·  " + s.t.insta : ""), 60, 230, schrift(800, 42), GOLD, "left");
      schild(k, `WOCHE ${s.b.w}`, W - 60, 230, schrift(900, 46), "#fff", "right");
      // Fortschritt der Wochen als feine Linie
      k.fillStyle = "rgba(255,255,255,.25)"; k.fillRect(60, 300, W - 120, 6); k.fillStyle = GRUEN; k.fillRect(60, 300, (W - 120) * ((s.j + p) / s.t._bilder.length), 6);
    } else if (s.typ === "trommel") {
      lichtfleck(k, zeit * 2, "rgba(245,197,66,A)", .2 * p); glitzer(k, zeit, p);
      const puls = 1 + .04 * Math.sin(lt * 18) * p;
      k.save(); k.translate(W / 2, H * .46); k.scale(puls, puls); text(k, "DIE SIEGER", 0, 0, schrift(900, 150, "s"), "#fff", ease(lt / .6), GOLD); k.restore();
      text(k, "Jury-Durchschnitt · Wachstum, Gesundheit, Bud-Porn", W / 2, H * .56, schrift(600, 40), "#cfe0d2", ease((lt - .5) / .6));
      balken(k, 1);
    } else if (s.typ === "platz") {
      const r = s.r, t1 = r.t, hero = t1._bilder[t1._bilder.length - 1], sieg = r.platz === 1;
      cover(k, hero && hero.img, 1.15 + .15 * easeIO(p), 0, 0, ease(lt / .5)); vignette(k, .85);
      const farbe = [GOLD, "#dfe5ea", "#d08a4e"][r.platz - 1] || "#fff";
      lichtfleck(k, zeit, sieg ? "rgba(245,197,66,A)" : "rgba(255,255,255,A)", sieg ? .3 : .12);
      if (sieg) glitzer(k, zeit, 1);
      schatten(k, H * .15, H * .45, .75); schatten(k, H * .56, H * .9, .8);
      const ein = ease((lt - .2) / .5);
      k.save(); k.translate(W / 2, H * .3); const sc = .6 + .4 * ein + (sieg ? .05 * Math.sin(lt * 4) : 0); k.scale(sc, sc);
      text(k, "PLATZ " + r.platz, 0, 0, schrift(900, 150, "s"), farbe, ein, "rgba(0,0,0,.95)"); text(k, "PLATZ " + r.platz, 0, 0, schrift(900, 150, "s"), farbe, ein * .6, farbe); k.restore();
      text(k, "Nr. " + t1.nr, W / 2, H * .66, schrift(900, 150, "s"), "#fff", ease((lt - .5) / .5), "rgba(0,0,0,.9)");
      if (t1.insta) text(k, t1.insta, W / 2, H * .73, schrift(700, 56), farbe, ease((lt - .7) / .5), "rgba(0,0,0,.9)");
      const punkte = r.gesamt * ease((lt - .8) / 1.2);
      text(k, punkte.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " Punkte", W / 2, H * .8, schrift(800, 68), "#fff", ease((lt - .8) / .4), "rgba(0,0,0,.9)");
      if (sieg) { k.save(); for (const c of konfetti) { const tt = Math.max(0, lt - .9); const y = c.y + c.vy * tt, x = c.x + c.vx * tt; if (y > H + 40) continue; k.save(); k.translate(x, y); k.rotate(c.r + c.vr * tt); k.fillStyle = c.f; k.fillRect(-c.w / 2, -c.w / 4, c.w, c.w / 2); k.restore(); } k.restore(); }
      if (lt < .25) { k.fillStyle = `rgba(255,255,255,${(1 - lt / .25) * .8})`; k.fillRect(0, 0, W, H); }
      balken(k, .7);
    } else if (s.typ === "abspann") {
      lichtfleck(k, zeit, "rgba(155,225,93,A)", .14); glitzer(k, zeit, .7);
      const e1 = ease(lt / .7);
      text(k, "Danke an alle Grower", W / 2, H * .38, schrift(900, 92, "s"), "#fff", e1, "rgba(155,225,93,.5)");
      text(k, "und an die Jury", W / 2, H * .45, schrift(900, 92, "s"), "#fff", ease((lt - .3) / .7), "rgba(155,225,93,.5)");
      text(k, J.battleName(), W / 2, H * .55, schrift(700, 52), GOLD, ease((lt - .8) / .7));
      text(k, "Dokumentiert mit dem Battle-Modus", W / 2, H * .66, schrift(600, 44), "#cfe0d2", ease((lt - 1.3) / .7));
      text(k, "grow-rechner.com", W / 2, H * .71, schrift(800, 64), GRUEN, ease((lt - 1.5) / .7));
      text(k, "Nur ab 18 · nach KCanG · Ernte nicht zum Verkauf", W / 2, H - 230, schrift(600, 34), "#9fb8a4", ease((lt - 1.8) / .7));
      balken(k, ease((lt - 3.2) / 1));
      if (lt > s.d - .6) { k.fillStyle = `rgba(0,0,0,${ease((lt - (s.d - .6)) / .6)})`; k.fillRect(0, 0, W, H); }
    }
    // Filmkorn über alles
    const ox = Math.floor(zufall() * 256), oy = Math.floor(zufall() * 256);
    k.save(); k.globalAlpha = .55; k.translate(-ox, -oy); k.fillStyle = k.createPattern(korn, "repeat"); k.fillRect(0, 0, W + 256, H + 256); k.restore();
  }

  // ---------- Musik (Web Audio) ----------
  // ac: AudioContext (live, Ton läuft mit) oder OfflineAudioContext (Ton wird vorab fertig berechnet)
  function musik(buch, ac) {
    if (!ac) return null;
    const live = !!ac.createMediaStreamDestination && !(window.OfflineAudioContext && ac instanceof OfflineAudioContext);
    const ziel = live ? ac.createMediaStreamDestination() : null, master = ac.createGain(); master.gain.value = .9;
    const komp = ac.createDynamicsCompressor(); master.connect(komp); if (ziel) komp.connect(ziel); komp.connect(ac.destination);
    const t0 = live ? ac.currentTime + .15 : 0, ende = t0 + buch.dauer;
    // Klangteppich: zwei leicht verstimmte Sägezähne durch ein langsam atmendes Tiefpassfilter (a-Moll, Akkordwechsel)
    const pad = ac.createGain(); pad.gain.setValueAtTime(0, t0); pad.gain.linearRampToValueAtTime(.11, t0 + 3); pad.gain.setValueAtTime(.11, ende - 2.5); pad.gain.linearRampToValueAtTime(0, ende);
    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700; lp.Q.value = 6; lp.connect(pad); pad.connect(master);
    const lfo = ac.createOscillator(), lfoG = ac.createGain(); lfo.frequency.value = .08; lfoG.gain.value = 420; lfo.connect(lfoG); lfoG.connect(lp.frequency); lfo.start(t0); lfo.stop(ende);
    const akkorde = [[110, 130.8, 164.8], [87.3, 130.8, 174.6], [98, 146.8, 196], [82.4, 123.5, 164.8]];
    for (let i = 0, t = t0; t < ende; i++, t += 6) for (const f of akkorde[i % 4]) for (const d of [-6, 6]) {
      const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = d;
      const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.25, t + 1.2); g.gain.setValueAtTime(.25, t + 5); g.gain.linearRampToValueAtTime(0, t + 6.3);
      o.connect(g); g.connect(lp); o.start(t); o.stop(Math.min(ende, t + 6.4));
    }
    const rauschen = (() => { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
    const kick = (t, st = 1) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .18); g.gain.setValueAtTime(.9 * st, t); g.gain.exponentialRampToValueAtTime(.001, t + .45); o.connect(g); g.connect(master); o.start(t); o.stop(t + .5); };
    const hat = t => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rauschen; f.type = "highpass"; f.frequency.value = 7000; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .06); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + .08); };
    const whoosh = (t, d) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rauschen; s.loop = true; f.type = "bandpass"; f.Q.value = 2; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(5000, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + d * .85); g.gain.linearRampToValueAtTime(0, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d + .05); };
    const boom = t => { kick(t, 1.3); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rauschen; f.type = "lowpass"; f.frequency.value = 400; g.gain.setValueAtTime(.6, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.6); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 1.7); };
    // Beat ab dem Ende des Intros (96 BPM), Pause beim Trommelwirbel
    const takt = 60 / 96, intro = buch.sz[0].d, trommel = buch.sz.find(x => x.typ === "trommel"), abspann = buch.sz.find(x => x.typ === "abspann");
    for (let t = t0 + intro - .2; t < t0 + (trommel ? trommel.a : abspann.a); t += takt) { kick(t, .7); hat(t + takt / 2); }
    whoosh(t0 + 1.4, 1.6); boom(t0 + 3.0);
    for (const s of buch.sz) if (s.typ === "name") whoosh(t0 + s.a - .5, .6);
    if (trommel) { for (let i = 0; i < 24; i++) { const t = t0 + trommel.a + i * (trommel.d / 24) * (1 - i / 60); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rauschen; f.type = "bandpass"; f.frequency.value = 900; g.gain.setValueAtTime(.08 + i * .012, t); g.gain.exponentialRampToValueAtTime(.001, t + .09); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + .1); } }
    for (const s of buch.sz) if (s.typ === "platz") boom(t0 + s.a);
    return { ac, spur: ziel ? ziel.stream.getAudioTracks()[0] : null, t0 };
  }

  // ---------- Ablauf ----------
  async function bildLaden(url) { try { const bl = await (await fetch(url)).blob(); return await createImageBitmap(bl); } catch (e) { return null; } }
  async function sammeln(info) {
    const tn = J.teilnehmer();
    let n = 0;
    for (const t of tn) {
      t._bilder = [];
      const wochen = Object.keys(t.wochen).map(Number).sort((a, b) => a - b);
      let art = wochen.some(w => t.stand[w] && t.stand[w].fotos.bluete) ? "bluete" : "pflanze";
      let liste = wochen.filter(w => t.stand[w] && t.stand[w].fotos[art]);
      if (liste.length > 6) { const k = liste.length - 1; liste = [0, 1, 2, 3, 4, 5].map(i => liste[Math.round(i * k / 5)]); }   // höchstens 6, gleichmäßig verteilt
      for (const w of liste) { const u = await J.fotoUrl(t, w, art); const img = u && await bildLaden(u); if (img) t._bilder.push({ w, img }); info(`Fotos werden geladen … ${++n}`); }
    }
    return tn.filter(t => t._bilder.length);
  }
  // ---------- Weg 1: Instagram-taugliche MP4 (WebCodecs) ----------
  // Bild für Bild berechnet (genau 30 Bilder pro Sekunde), Ton vorab fertig berechnet und als AAC kodiert,
  // dann mit mp4-muxer.js in eine normale MP4-Datei gelegt (H.264 + AAC, Index am Anfang). Das nimmt Instagram an.
  // Läuft nicht in Echtzeit, darum kann nichts abbrechen, auch wenn das Handy langsam ist.
  const VCODECS = ["avc1.640028", "avc1.4d0028", "avc1.42002a", "avc1.420028"];
  const ACFG = { codec: "mp4a.40.2", sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 };
  async function mp4Weg(tonAn) {
    if (!window.VideoEncoder || !window.VideoFrame) return null;
    let vcfg = null;
    for (const c of VCODECS) {
      const cfg = { codec: c, width: W, height: H, bitrate: 10000000, framerate: FPS, avc: { format: "avc" } };
      try { if ((await VideoEncoder.isConfigSupported(cfg)).supported) { vcfg = cfg; break; } } catch (e) {}
    }
    if (!vcfg) return null;
    let aac = false;
    if (tonAn && window.AudioEncoder && window.AudioData && window.OfflineAudioContext) { try { aac = !!(await AudioEncoder.isConfigSupported(ACFG)).supported; } catch (e) {} }
    if (tonAn && !aac) return null;   // Ton gewünscht, aber kein AAC möglich: lieber Weg 2 (mit Ton)
    return { vcfg, aac };
  }
  let muxerLaden = null;
  function muxerHolen() {
    if (window.Mp4Muxer) return Promise.resolve();
    if (!muxerLaden) muxerLaden = new Promise((ok, nein) => {
      const s = document.createElement("script"); s.src = (knopf.ownerDocument.querySelector('script[src*="battle-film.js"]') || {}).src.replace(/battle-film\.js.*$/, "mp4-muxer.js?v=1");
      s.onload = ok; s.onerror = nein; document.head.appendChild(s);
    });
    return muxerLaden;
  }
  async function mp4Bauen(buch, k, cv, weg, info) {
    await muxerHolen();
    const M = window.Mp4Muxer, ziel = new M.ArrayBufferTarget();
    const muxer = new M.Muxer({ target: ziel, fastStart: "in-memory", firstTimestampBehavior: "offset",
      video: { codec: "avc", width: W, height: H, frameRate: FPS },
      audio: weg.aac ? { codec: "aac", numberOfChannels: 2, sampleRate: 48000 } : undefined });
    let fehler = null;
    // Ton: komplett vorab berechnen, dann in Stücken kodieren
    if (weg.aac) {
      info("🎵 Musik wird berechnet …");
      const oac = new OfflineAudioContext(2, Math.ceil(buch.dauer * 48000), 48000);
      musik(buch, oac);
      const puffer = await oac.startRendering();
      const aenc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => { fehler = e; } });
      aenc.configure(ACFG);
      const L = puffer.getChannelData(0), R = puffer.getChannelData(1), STK = 4800;
      for (let i = 0; i < puffer.length; i += STK) {
        const n = Math.min(STK, puffer.length - i), d = new Float32Array(n * 2);
        d.set(L.subarray(i, i + n), 0); d.set(R.subarray(i, i + n), n);
        const ad = new AudioData({ format: "f32-planar", sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / 48000 * 1e6), data: d });
        aenc.encode(ad); ad.close();
      }
      await aenc.flush(); aenc.close();
    }
    // Bild: jedes Bild genau zu seinem Zeitpunkt zeichnen und kodieren
    const venc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => { fehler = e; } });
    venc.configure(weg.vcfg);
    const N = Math.round(buch.dauer * FPS), dt = 1e6 / FPS;
    for (let i = 0; i < N; i++) {
      if (fehler) throw fehler;
      zeichnen(k, buch, Math.min(i / FPS, buch.dauer - .001));
      const fr = new VideoFrame(cv, { timestamp: Math.round(i * dt), duration: Math.round(dt) });
      venc.encode(fr, { keyFrame: i % (FPS * 2) === 0 }); fr.close();
      while (venc.encodeQueueSize > 4) await new Promise(ok => setTimeout(ok, 4));
      if (i % 6 === 0) { info(`🎬 Film wird gebaut … ${Math.round(i / N * 100)} %`); await new Promise(ok => setTimeout(ok, 0)); }
    }
    await venc.flush(); venc.close();
    if (fehler) throw fehler;
    muxer.finalize();
    return new Blob([ziel.buffer], { type: "video/mp4" });
  }

  // ---------- Weg 2: Aufnahme in Echtzeit (MediaRecorder), falls Weg 1 nicht geht ----------
  async function aufnehmen(buch, k, cv, ac, info) {
    let sperre = null;
    if (ac) { try { await ac.resume(); } catch (e) {} if (ac.state !== "running") { ac.close(); ac = null; } }
    const m = musik(buch, ac);
    try { if (navigator.wakeLock) sperre = await navigator.wakeLock.request("screen"); } catch (e) {}
    const strom = cv.captureStream(FPS);
    if (m && m.spur) strom.addTrack(m.spur);
    const rec = new MediaRecorder(strom, { mimeType: format, videoBitsPerSecond: 10000000 });
    const teile = []; rec.ondataavailable = e => { if (e.data && e.data.size) teile.push(e.data); };
    const fertig = new Promise(ok => { rec.onstop = ok; });
    rec.start();   // ohne Zeitscheiben: eine vollständige Datei, sonst spielt Safari nur den Anfang ab
    // Uhr des Films: steht still, solange die Seite im Hintergrund ist (Bildschirm aus, App gewechselt)
    let z = 0, letzte = performance.now(), weg = false;
    const sicht = async () => {
      if (document.hidden && !weg) { weg = true; try { rec.pause(); } catch (e) {} if (m) m.ac.suspend(); }
      else if (!document.hidden && weg) { weg = false; letzte = performance.now(); if (m) await m.ac.resume(); try { rec.resume(); } catch (e) {} try { if (navigator.wakeLock) sperre = await navigator.wakeLock.request("screen"); } catch (e) {} }
    };
    document.addEventListener("visibilitychange", sicht);
    await new Promise(ok => {
      const schritt = () => {
        const jetzt = performance.now();
        if (!weg) z += Math.min(1, (jetzt - letzte) / 1000);
        letzte = jetzt;
        zeichnen(k, buch, Math.min(z, buch.dauer - .001));
        info(`🎬 Film läuft … ${Math.min(100, Math.round(z / buch.dauer * 100))} % · Bildschirm bitte anlassen`);
        if (z < buch.dauer) requestAnimationFrame(schritt); else ok();
      };
      requestAnimationFrame(schritt);
    });
    document.removeEventListener("visibilitychange", sicht);
    rec.stop(); await fertig;
    strom.getTracks().forEach(t => t.stop());
    if (sperre) sperre.release().catch(() => {});
    return new Blob(teile, { type: format.split(";")[0] });
  }

  let videoUrl = null;
  knopf.addEventListener("click", async () => {
    if (!format && !window.VideoEncoder) { box.hidden = false; box.innerHTML = `<p class="ideal">Dieser Browser kann keine Videos erstellen. Bitte Chrome oder Safari in der neuesten Version nutzen.</p>`; return; }
    knopf.disabled = true; box.hidden = false;
    // Für Weg 2: Ton sofort beim Antippen starten. iPhone und Android lassen Ton nur direkt nach einem Tippen zu.
    const tonAn = $("jyFilmTon") ? $("jyFilmTon").checked : true;
    const AC = window.AudioContext || window.webkitAudioContext;
    let ac = null; if (tonAn && AC) { try { ac = new AC(); ac.resume(); } catch (e) { ac = null; } }
    box.innerHTML = `<div class="jy-film"><canvas id="jyFilmCv" width="${W}" height="${H}"></canvas><p class="ideal" id="jyFilmInfo" aria-live="polite">Wird vorbereitet …</p></div>`;
    const info = t => { const el = $("jyFilmInfo"); if (el) el.textContent = t; };
    let tn = [];
    try {
      await Promise.all(["900 100px Fraunces", "800 50px \"Source Sans 3\"", "700 50px \"Source Sans 3\"", "600 50px \"Source Sans 3\""].map(f => document.fonts.load(f).catch(() => {})));
      tn = await sammeln(info);
      if (!tn.length) { info("Es gibt noch keine Fotos für den Film."); return; }
      const rang = J.rangliste().filter(r => r.t._bilder && r.t._bilder.length);
      const buch = drehbuch(tn, rang);
      const cv = $("jyFilmCv"), k = cv.getContext("2d");
      zeichnen(k, buch, 0);
      let blob = null, insta = false, mitTon = false;
      const weg = await mp4Weg(tonAn);
      if (weg) { try { if (ac) { ac.close().catch(() => {}); ac = null; } blob = await mp4Bauen(buch, k, cv, weg, info); insta = true; mitTon = weg.aac; } catch (e) { blob = null; } }
      if (!blob) {
        if (!format) throw new Error("kein Weg");
        if (!ac && tonAn && AC) { try { ac = new AC(); } catch (e) {} }
        blob = await aufnehmen(buch, k, cv, ac, info); ac = null;
      }
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      videoUrl = URL.createObjectURL(blob);
      const endung = blob.type === "video/mp4" ? "mp4" : "webm";
      const name = `bud-porn-${J.battleName().toLowerCase().replace(/[^a-z0-9äöü]+/g, "-").replace(/^-|-$/g, "")}.${endung}`;
      const hinweis = insta ? (mitTon ? " Fertig für Instagram (MP4 mit H.264 und AAC-Ton)." : " Fertig für Instagram (MP4 mit H.264, ohne Ton).")
        : endung === "webm" ? " Dein Browser speichert WebM, das nimmt Instagram nicht an. Bitte in einem aktuellen Chrome oder Safari erstellen."
        : " Dein Browser kann nur die einfache Aufnahme. Falls Instagram den Film nicht richtig zeigt: in einem aktuellen Chrome oder Safari neu erstellen.";
      box.innerHTML = `<div class="jy-film"><video src="${videoUrl}" controls playsinline loop></video>
        <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin:.7rem 0 0"><button type="button" class="teilen-knopf" id="jyFilmTeilen">📲 Teilen</button><a class="zuruecksetzen" href="${videoUrl}" download="${name}">⬇ Film speichern</a></p>
        <p class="ideal" style="font-size:.85rem;margin:.5rem 0 0">${Math.round(buch.dauer)} Sekunden, ${(blob.size / 1048576).toLocaleString("de-DE", { maximumFractionDigits: 1 })} MB.${hinweis} Bitte nur Pflanzenfotos posten, keine Personen und kein Konsum.</p></div>`;
      const vid = box.querySelector("video");
      vid.addEventListener("loadedmetadata", () => {
        if (isFinite(vid.duration) && vid.duration > 0 && vid.duration < buch.dauer * .7) {
          const h = document.createElement("p"); h.className = "ideal"; h.style.cssText = "font-size:.85rem;margin:.4rem 0 0;color:var(--warn,#f5c542)";
          h.textContent = `⚠️ Der Film ist nur ${Math.round(vid.duration)} statt ${Math.round(buch.dauer)} Sekunden lang geworden. Bitte noch einmal erstellen, dabei den Bildschirm anlassen und die App nicht wechseln.`;
          vid.parentNode.appendChild(h);
        }
      }, { once: true });
      const f = new File([blob], name, { type: blob.type });
      $("jyFilmTeilen").hidden = !(navigator.canShare && navigator.canShare({ files: [f] }));
      $("jyFilmTeilen").onclick = () => navigator.share({ files: [f], title: "Bud-Porn: " + J.battleName() }).catch(() => {});
    } catch (e) { info("Der Film konnte nicht erstellt werden."); }
    finally {
      knopf.disabled = false; if (ac) ac.close().catch(() => {});
      tn.forEach(t => (t._bilder || []).forEach(b => b.img.close && b.img.close()));
    }
  });
  window.BATTLE_FILM = { drehbuch, zeichnen, musik, mp4Weg };
})();
