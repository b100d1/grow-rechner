// ============================================================
// GROW-RECHNER – Kreuzungs-Planer (DE + EN)
// ============================================================
// Zwei Sorten aus dem Sorten-Lexikon (window.SORTEN) kreuzen: Stammbaum der Kreuzung, rechnerische
// Landrassen-Anteile, Blütezeit-Spanne, Generationen (F1, F2, Rückkreuzung) und Pheno-Suche.
// Bewusst OHNE THC- oder Ertragsprognose: Das lässt sich aus den Eltern nicht seriös berechnen.
// Nichts wird gespeichert oder gesendet.
// ============================================================
(function () {
  "use strict";
  const EN = document.documentElement.lang === "en";
  const t = (de, en) => (EN ? en : de);
  const $ = id => document.getElementById(id);
  const S = window.SORTEN || {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ids = Object.keys(S).filter(i => S[i][1] !== "Z").sort((a, b) => S[a][0].localeCompare(S[b][0]));
  $("kzListe").innerHTML = ids.map(i => `<option value="${esc(S[i][0])}">`).join("");
  const finde = txt => { const q = txt.trim().toLowerCase(); return ids.find(i => S[i][0].toLowerCase() === q || i === q) || null; };
  const sortenLink = i => (EN ? "strain-" : "sorte-") + i + ".html";

  // Rechnerische Anteile der Vorfahren ohne bekannte Eltern (meist Landrassen)
  const memo = {};
  function anteile(id, tiefe = 0) {
    if (memo[id]) return memo[id];
    const x = S[id]; let r;
    if (!x || tiefe > 14) r = { [id]: 1 };
    else {
      const [, k, m, v] = x;
      if (k === "L" || (!m && !v)) r = { [id]: 1 };
      else if (m && v && m !== v) r = mischen([[anteile(m, tiefe + 1), .5], [anteile(v, tiefe + 1), .5]]);
      else r = anteile(m || v, tiefe + 1);
    }
    return (memo[id] = r);
  }
  function mischen(teile) {
    const r = {};
    teile.forEach(([a, f]) => Object.entries(a).forEach(([k, w]) => r[k] = (r[k] || 0) + w * f));
    return r;
  }
  const wochen = id => { const b = S[id] && S[id][6]; if (!b) return null; const z = String(b).split(/[–-]/).map(Number).filter(Boolean); return z.length ? [z[0], z[z.length - 1]] : null; };

  const GEN = {
    f1: { name: "F1", text: t("Die erste Generation direkt aus den beiden Eltern. F1-Pflanzen aus zwei stabilen Sorten sind meist recht einheitlich und oft besonders wüchsig (Heterosis). Je weniger stabil die Eltern sind, desto mehr streuen auch die F1.",
                            "The first generation straight from the two parents. F1 plants from two stable strains are usually fairly uniform and often extra vigorous (heterosis). The less stable the parents, the more the F1 varies too.") },
    f2: { name: "F2", text: t("Zwei F1-Geschwister miteinander gekreuzt. Jetzt spalten die Merkmale auf: Manche Pflanzen ähneln stark der Mutter, manche dem Vater, manche zeigen neue Kombinationen. Hier findet man die spannendsten, aber auch die unterschiedlichsten Phenos.",
                            "Two F1 siblings crossed. Now traits segregate: some plants resemble the mother, some the father, some show new combinations. This is where you find the most interesting but also the most varied phenos.") },
    bx: { name: "BX1", text: t("Rückkreuzung: Eine F1-Pflanze wird wieder mit der Mutter-Sorte gekreuzt. So holst du Merkmale der Mutter zurück und machst die Linie ihr ähnlicher. Rechnerisch stammen dann etwa 75 % von der Mutter-Seite.",
                            "Backcross: an F1 plant is crossed back to the mother strain. This brings back the mother's traits and makes the line more like her. On paper, about 75 % then comes from the mother's side.") }
  };

  function rechnen() {
    const m = finde($("kzMutter").value), v = finde($("kzVater").value), g = $("kzGen").value;
    $("kzMutterInfo").textContent = $("kzMutter").value && !m ? t("Nicht im Lexikon", "Not in the library") : "";
    $("kzVaterInfo").textContent = $("kzVater").value && !v ? t("Nicht im Lexikon", "Not in the library") : "";
    if (!m || !v) { $("kzErgebnis").hidden = true; return; }
    $("kzErgebnis").hidden = false;
    const mn = S[m][0], vn = S[v][0], name = `${mn} × ${vn}`;
    $("kzTitel").textContent = (g === "f1" ? "" : GEN[g].name + " ") + name;

    // Anteile
    const a = g === "bx" ? mischen([[anteile(m), .75], [anteile(v), .25]]) : mischen([[anteile(m), .5], [anteile(v), .5]]);
    const liste = Object.entries(a).sort((x, y) => y[1] - x[1]);
    const zeile = ([id, w]) => { const x = S[id]; const n = x ? x[0] : id, land = x && x[1] === "L";
      return `<div class="kz-anteil"><span>${x ? `<a href="${sortenLink(id)}">${esc(n)}</a>` : esc(n)}<small>${land ? (x[5] ? " · " + esc(x[5]) : "") : t(" · Eltern unbekannt", " · parents unknown")}</small></span><b>${Math.round(w * 100)} %</b><i style="width:${(w * 100).toFixed(1)}%"></i></div>`; };
    $("kzAnteile").innerHTML = liste.slice(0, 8).map(zeile).join("") + (liste.length > 8 ? `<p class="ideal">${t("+ " + (liste.length - 8) + " weitere mit kleinem Anteil", "+ " + (liste.length - 8) + " more with a small share")}</p>` : "");

    // Blütezeit
    const wm = wochen(m), wv = wochen(v);
    $("kzBluete").innerHTML = wm && wv
      ? t(`Wahrscheinlich <strong>${Math.min(wm[0], wv[0])}–${Math.max(wm[1], wv[1])} Wochen</strong> (Mutter ${S[m][6]}, Vater ${S[v][6]} Wochen). Die Nachkommen streuen meist zwischen den Eltern, einzelne auch darüber.`,
          `Probably <strong>${Math.min(wm[0], wv[0])}–${Math.max(wm[1], wv[1])} weeks</strong> (mother ${S[m][6]}, father ${S[v][6]} weeks). Offspring usually fall between the parents, some beyond.`)
      : t("Für mindestens eine Sorte ist keine Blütezeit hinterlegt.", "No flowering time is listed for at least one strain.");
    $("kzGenText").textContent = GEN[g].text;

    // Stammbaum
    const lex = Stammbaum.lexInfo(sortenLink);
    const info = id => {
      if (id === "__k") return { name, sub: GEN[g].name + t(" · deine Kreuzung", " · your cross"), farbe: "kreuzung",
        eltern: g === "f1" ? [[m, "♀"], [v, "♂"]] : g === "f2" ? [["__f1", "♀×♂"]] : [["__f1", "♀"], [m, "♂"]] };
      if (id === "__f1") return { name: `F1 ${name}`, sub: t("Zwischengeneration", "Intermediate generation"), farbe: "kreuzung", eltern: [[m, "♀"], [v, "♂"]] };
      return lex(id);
    };
    Stammbaum.zeichnen($("kzBaum"), "__k", info, { titel: name });
    $("kzTagebuch").href = (EN ? "diary.html" : "tagebuch.html") + `#kreuzung=${encodeURIComponent(m)},${encodeURIComponent(v)},${g}`;
    pheno();
    try { history.replaceState(null, "", `?m=${encodeURIComponent(m)}&v=${encodeURIComponent(v)}&g=${g}`); } catch (e) {}
  }

  function pheno() {
    const n = +$("kzHaeufig").value, p = 1 / n;
    const samen = Math.ceil(Math.log(0.1) / Math.log(1 - p));
    $("kzPheno").innerHTML = t(
      `Um ein Merkmal, das bei <strong>1 von ${n}</strong> Pflanzen auftaucht, mit 90 % Wahrscheinlichkeit mindestens einmal zu finden, brauchst du etwa <strong>${samen} weibliche Pflanzen</strong>. Mit höchstens 3 Pflanzen gleichzeitig sind das rund <strong>${Math.ceil(samen / 3)} Durchgänge</strong>.`,
      `To find a trait that shows up in <strong>1 of ${n}</strong> plants at least once with 90 % probability, you need about <strong>${samen} female plants</strong>. With 3 plants at a time, that's roughly <strong>${Math.ceil(samen / 3)} runs</strong>.`);
  }

  ["kzMutter", "kzVater", "kzGen"].forEach(id => $(id).addEventListener("input", rechnen));
  $("kzHaeufig").addEventListener("input", pheno);
  $("kzTausch").addEventListener("click", () => { const a = $("kzMutter").value; $("kzMutter").value = $("kzVater").value; $("kzVater").value = a; rechnen(); });
  // Start: aus dem Link oder ein Beispiel
  const P = new URLSearchParams(location.search);
  const start = (id, fallback) => S[P.get(id)] ? S[P.get(id)][0] : fallback;
  $("kzMutter").value = start("m", "Gelato"); $("kzVater").value = start("v", "OG Kush");
  if (["f1", "f2", "bx"].includes(P.get("g"))) $("kzGen").value = P.get("g");
  rechnen();
})();
