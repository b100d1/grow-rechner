#!/usr/bin/env python3
# Seite zum Ansehen geteilter Grows: grow-ansehen.html (DE) und en/shared-grow.html (EN). Logik: grow-ansehen.js
# Aufruf: python3 werkzeuge/grow_ansehen_seiten.py
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
LOGO = '<svg class="marke-zeichen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>'
S = {
 "de": dict(datei="grow-ansehen.html", p="", lang="de", marke="Grow-Rechner", tb="tagebuch.html", titel="Geteilter Grow | Grow-Rechner",
   werte="Letzte Werte", verlauf="Verlauf", eintraege="Einträge", stamm="Stammbaum",
   fehler_h="Dieser Link ist unvollständig", fehler_p='Der geteilte Grow konnte nicht gelesen werden. Vielleicht wurde der Link beim Kopieren abgeschnitten. Bitte den Absender, ihn nochmal zu schicken.',
   cta_h="Dein eigenes Grow-Tagebuch", cta_p="Werte, Fotos, Zielwerte pro Sorte, Mutterpflanzen und Stammbaum, und mit einem Tipp teilen wie dieser Grow. Kostenlos, ohne Konto, deine Daten bleiben auf deinem Handy.", cta_k="Grow-Tagebuch öffnen →",
   info="Dieser Grow wurde aus dem Grow-Tagebuch geteilt. Die Daten stecken nur im Link, nichts davon ist auf einem Server gespeichert.",
   footer='<a href="./">← Alle Rechner</a> · <a href="tagebuch.html">Grow-Tagebuch</a><br><br>Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>Alle Angaben ohne Gewähr.<br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a>'),
 "en": dict(datei="en/shared-grow.html", p="../", lang="en", marke="Grow Calculator", tb="diary.html", titel="Shared grow | Grow Calculator",
   werte="Latest values", verlauf="Trend", eintraege="Entries", stamm="Family tree",
   fehler_h="This link is incomplete", fehler_p="The shared grow could not be read. The link may have been cut off when copying. Ask the sender to send it again.",
   cta_h="Your own grow diary", cta_p="Values, photos, targets per strain, mother plants and family trees, and share it in one tap like this grow. Free, no account, your data stays on your phone.", cta_k="Open grow diary →",
   info="This grow was shared from the grow diary. The data lives only inside the link, none of it is stored on a server.",
   footer='<a href="./">← All calculators</a> · <a href="diary.html">Grow diary</a><br><br>For adults only. Only grow where home cultivation is legal where you live. All information without guarantee.<br><br><a href="../impressum.html">Imprint</a> (German) · <a href="privacy.html">Privacy policy</a>'),
}
for s in S.values():
    p = s["p"]
    html = f'''<!DOCTYPE html>
<!-- GROW-RECHNER – geteilter Grow (erzeugt mit werkzeuge/grow_ansehen_seiten.py – dort ändern; Logik in grow-ansehen.js) -->
<html lang="{s["lang"]}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{s["titel"]}</title>
  <meta name="robots" content="noindex, follow">
  <link rel="stylesheet" href="{p}style.css?v=24">
  <link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="{p}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="{p}apple-touch-icon.png">
  <link rel="manifest" href="{p}manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>
<body>
  <nav class="kopfleiste" aria-label="Menu">
    <a class="marke" href="./">{LOGO}<span>{s["marke"]}</span></a>
    <div class="nav-links sprache"><a href="{s["tb"]}">{"Grow diary" if p else "Grow-Tagebuch"}</a></div>
  </nav>
  <header>
    <h1 id="titel">{"Shared grow" if p else "Geteilter Grow"}</h1>
    <p id="unter"></p>
  </header>
  <main>
    <section class="card" id="fehler" hidden><h2>{s["fehler_h"]}</h2><p style="margin-bottom:0">{s["fehler_p"]}</p></section>
    <div id="inhalt">
      <section class="card ergebnis">
        <p class="ideal" id="stand" style="margin-top:0;font-weight:600"></p>
        <h2>{s["werte"]}</h2>
        <div class="kennzahlen" id="werte" style="margin-top:0"></div>
        <p class="gen-notiz" id="notiz" hidden></p>
      </section>
      <section class="card" id="verlaufKarte">
        <h2>{s["verlauf"]}</h2>
        <div class="segment" id="tabs" role="group"></div>
        <div id="kurve" class="tb-kurve" style="margin-top:.8rem"></div>
      </section>
      <section class="card" id="stammKarte" hidden>
        <h2>{s["stamm"]}</h2>
        <div id="stammbaum" class="stammbaum"></div>
      </section>
      <section class="card">
        <h2>{s["eintraege"]} <small class="ideal" style="font-size:.9rem">(<span id="anzahl">0</span>)</small></h2>
        <div id="liste"></div>
      </section>
    </div>
    <section class="card ergebnis">
      <h2>{s["cta_h"]}</h2>
      <p>{s["cta_p"]}</p>
      <p style="margin-bottom:0"><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="{s["tb"]}">{s["cta_k"]}</a></p>
    </section>
    <p class="ideal" style="font-size:.85rem">{s["info"]}</p>
  </main>
  <footer>
    {s["footer"]}
  </footer>
  <script src="{p}stammbaum.js?v=1"></script>
  <script src="{p}grow-teilen.js?v=1"></script>
  <script src="{p}grow-ansehen.js?v=1"></script>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  <script src="{p}menue.js?v=15"></script>
</body>
</html>
'''
    (ROOT / s["datei"]).write_text(html, encoding="utf-8"); print("geschrieben:", s["datei"])
