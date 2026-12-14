#!/usr/bin/env python3
# Infoseite für Anbauvereinigungen (fuer-vereine.html) und das Infoblatt zum Weitergeben (druck/infoblatt-vereine.html → PDF)
# Aufruf: python3 werkzeuge/vereine_seite.py   (PDF danach mit: node werkzeuge/vereine_pdf.js)
import pathlib, json
ROOT = pathlib.Path(__file__).resolve().parent.parent
LOGO = '<svg class="marke-zeichen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>'

# Was Vereine bekommen: (Titel, Text, Link)
VORSTAND = [
 ("Abgabebuch nach KCanG (neu)", "Abgaben an Mitglieder erfassen, Tages- und Monatsgrenzen automatisch prüfen, Chargen mit THC-Gehalt und CSV-Export für die Jahresmeldung. Daten bleiben im Browser.", "verein-abgabebuch.html"),
 ("Düngeplan für alle Zelte", "Jedes Zelt mit eigenem Dünger, Startdatum und Gießmenge. Der Planer zeigt für heute, was in Kanne oder Tank kommt, für bis zu 12 Zelte.", "verein.html"),
 ("Ernte-Zeitstrahl", "Wann blüht was, wann wird geerntet und wann sollte das nächste Zelt starten, damit regelmäßig geerntet wird.", "verein.html"),
 ("Dünger-Einkaufsliste mit aktuellen Preisen", "Wie viel Dünger alle Zelte bis zur Ernte brauchen, mit tagesaktuellen Preisen und Gesamtkosten.", "verein.html"),
 ("Gießpläne und QR-Aufkleber", "Pro Zelt ein Gießplan zum Aufhängen und ein QR-Aufkleber: Scannen zeigt sofort die Düngung für heute.", "verein.html"),
 ("Termine im Kalender", "Wochenwechsel, Blütebeginn und Ernte als Kalenderdatei für Google- oder Apple-Kalender.", "verein.html"),
 ("Widget für eure Website", "Die Düngung aller Zelte oder einzelne Rechner direkt auf eurer Vereinsseite, per Code zum Einfügen.", "einbetten.html"),
]
MITGLIEDER = [
 ("Mangel-Diagnose", "Symptome antippen oder Foto hochladen, mögliche Ursachen und Lösung finden.", "diagnose.html"),
 ("Setup-Planer", "Für Mitglieder, die zu Hause anfangen: komplette Einkaufsliste mit Kosten.", "setup-planer.html"),
 ("Grow-Tagebuch", "Werte, Fotos, Mutterpflanzen und Stammbaum, alles auf dem eigenen Handy.", "tagebuch.html"),
 ("Grow-Plan per Mail", "Jeden Montag die Woche und die Düngermengen für die eigene Kanne.", "newsletter.html"),
 ("Sorten-Lexikon", "Über 100 Sorten mit Abstammung und Stammbaum.", "sorten.html"),
 ("Alle Rechner", "VPD, Licht, Abluft, Dünger, Gießen, Strom, Ertrag und mehr.", "./"),
]

def karten(liste, p=""):
    return "".join(f'<a class="kachel" href="{p}{h}"><h3>{t}</h3><p>{x}</p></a>' for t, x, h in liste)

faq = [
 ("Was kostet das für unseren Verein?", "Nichts. Alle Rechner, der Vereins-Planer, Widgets und Druckvorlagen sind kostenlos, ohne Anmeldung und ohne Vertrag."),
 ("Wo werden unsere Daten gespeichert?", "Nirgends auf einem Server. Der Vereins-Plan steckt im Link und im Browser. Im Plan stehen keine Namen von Mitgliedern und keine Erntemengen."),
 ("Fehlt euer Dünger?", "Schreibt uns, welches Düngeschema ihr nutzt. Wir bauen es ein, dann steht es allen Vereinen zur Verfügung."),
 ("Können wir uns Funktionen wünschen?", "Ja, gerne. Viele Funktionen sind aus Gesprächen mit Vereinen entstanden. Schreibt uns oder meldet euch per Instagram."),
]
ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}

seite = f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Infoseite für Anbauvereinigungen (erzeugt mit werkzeuge/vereine_seite.py – dort ändern) -->
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Grow-Rechner für Anbauvereinigungen: kostenlose Werkzeuge für CSCs | Grow-Rechner</title>
  <meta name="description" content="Kostenlose Werkzeuge für Anbauvereinigungen nach KCanG: Düngeplan für alle Zelte, Ernte-Zeitstrahl, Dünger-Einkaufsliste mit Preisen, Gießpläne mit QR-Aufklebern, Widgets und Druckvorlagen. Ohne Anmeldung, ohne Server.">
  <link rel="canonical" href="https://grow-rechner.com/fuer-vereine.html">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="de_DE">
  <meta property="og:site_name" content="Grow-Rechner">
  <meta property="og:title" content="Grow-Rechner für Anbauvereinigungen">
  <meta property="og:description" content="Düngeplan für alle Zelte, Ernte-Zeitstrahl, Einkaufsliste mit Preisen, Gießpläne mit QR-Aufklebern. Kostenlos für CSCs.">
  <meta property="og:url" content="https://grow-rechner.com/fuer-vereine.html">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/verein.jpg?v=4">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="style.css?v=32">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <link rel="manifest" href="manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>
<body>
  <nav class="kopfleiste" aria-label="Hauptmenü">
    <a class="marke" href="./">{LOGO}<span>Grow-Rechner</span></a>
    <div class="nav-links sprache"><a href="verein.html">Vereins-Planer</a><a href="mein-grow.html">Mein Grow</a></div>
  </nav>
  <header>
    <h1>Grow-Rechner für Anbauvereinigungen</h1>
    <p>Kostenlose Werkzeuge für Vorstand, Anbauverantwortliche und Mitglieder: vom Düngeplan für alle Zelte bis zur Mangel-Diagnose fürs Handy. Ohne Anmeldung, ohne Server, ohne Vertrag.</p>
  </header>

  <main>
    <section class="card ergebnis">
      <h2>In 3 Minuten startklar</h2>
      <ol class="mg-schritte" style="text-align:left">
        <li><b>Vereins-Planer öffnen</b> und eure Zelte mit Dünger, Startdatum und Gießmenge anlegen</li>
        <li><b>Link teilen</b> in eurer Vereinsgruppe, dann sehen alle Mitglieder die Düngung für heute</li>
        <li><b>QR-Aufkleber drucken</b> und an die Zelte kleben, fertig</li>
      </ol>
      <p style="margin-bottom:0;display:flex;gap:.6rem;flex-wrap:wrap"><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="verein.html">Vereins-Planer öffnen →</a>
        <a class="zuruecksetzen" href="druck/infoblatt-vereine.pdf" download>📄 Infoblatt als PDF</a></p>
    </section>

    <section class="card">
      <h2>Für Vorstand und Anbau</h2>
      <div class="kacheln">{karten(VORSTAND)}</div>
    </section>

    <section class="card">
      <h2>Für eure Mitglieder</h2>
      <p class="ideal" style="margin-top:0">Alles läuft im Browser am Handy, ohne App und ohne Konto. Ideal für Mitglieder, die zusätzlich zu Hause anbauen oder anfangen wollen.</p>
      <div class="kacheln">{karten(MITGLIEDER)}</div>
    </section>

    <section class="card">
      <h2>Zum Ausdrucken</h2>
      <ul>
        <li><a href="druck/aufsteller-tisch-a4.pdf" download>QR-Tischaufsteller A4</a> und <a href="druck/aufsteller-a5.pdf" download>A5</a> für eure Ausgabestelle: Mitglieder scannen und haben alle Rechner auf dem Handy</li>
        <li><a href="druck/infoblatt-vereine.pdf" download>Infoblatt für den Vorstand</a> (2 Seiten) zum Weitergeben oder für die Mitgliederversammlung</li>
        <li>Gießpläne und QR-Aufkleber pro Zelt erstellt ihr direkt im <a href="verein.html">Vereins-Planer</a></li>
      </ul>
    </section>

    <section class="card">
      <h2>Datenschutz</h2>
      <p style="margin-bottom:0">Der Grow-Rechner speichert <b>nichts auf einem Server</b>. Der Vereins-Plan steckt im Link und im Browser, Tagebuch und Werte bleiben auf dem Handy der Mitglieder. Im Plan stehen keine Namen und keine Erntemengen. Damit passt er auch zu den Dokumentationspflichten nach KCanG, ohne neue Daten zu erzeugen.</p>
    </section>

    <section class="card">
      <h2>Wer steckt dahinter?</h2>
      <p>Ich bin Daniel, Hobby-Grower aus Niedersachsen, und baue den Grow-Rechner seit 2026. Er wird schon von Anbauvereinigungen genutzt, zum Beispiel vom <b>CSC Gronau</b>, und viele Funktionen sind aus Gesprächen mit Vereinen entstanden.</p>
      <p style="margin-bottom:0">Fragen, Wünsche oder ein fehlendes Düngeschema? Schreibt an <a href="mailto:info@grow-rechner.com">info@grow-rechner.com</a> oder auf Instagram an <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">@dergrowrechner</a>. Gern komme ich auch mal vorbei.</p>
    </section>

    <section class="card faq">
      <h2>Häufige Fragen</h2>{"".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in faq)}
    </section>
    <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False)}
    </script>
  </main>

  <footer>
    <a href="./">← Alle Rechner</a> · <a href="verein.html">Vereins-Planer</a> · <a href="einbetten.html">Widgets</a><br><br>
    Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>Alle Angaben ohne Gewähr.
    <br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">Instagram</a>
  </footer>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  <script src="menue.js?v=29"></script>
  <script src="ui.js"></script>
</body>
</html>
'''
(ROOT / "fuer-vereine.html").write_text(seite, encoding="utf-8")

# ---------- Infoblatt (2 Seiten A4) ----------
punkt = lambda t, x: f'<div class="p"><b>{t}</b><span>{x}</span></div>'
blatt = f'''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><title>Grow-Rechner für Anbauvereinigungen – Infoblatt</title>
<style>
@font-face{{font-family:F;src:url(../fonts/fraunces-latin-wght-normal.woff2);font-weight:300 900}}
@font-face{{font-family:S;src:url(../fonts/source-sans-3-latin-400-normal.woff2);font-weight:400}}
@font-face{{font-family:S;src:url(../fonts/source-sans-3-latin-700-normal.woff2);font-weight:700}}
@page{{size:A4;margin:0}} *{{box-sizing:border-box}} body{{margin:0;font-family:S;color:#1e2620}}
.seite{{width:210mm;height:297mm;padding:16mm 16mm 14mm;position:relative;overflow:hidden;page-break-after:always;background:#f4efe4}}
.kopf{{display:flex;align-items:center;gap:3mm;font-family:F;font-weight:700;font-size:15pt;color:#2f5e3b}} .kopf svg{{width:9mm;height:9mm}}
h1{{font-family:F;font-weight:680;font-size:32pt;line-height:1.02;margin:9mm 0 4mm;letter-spacing:-.01em}} h1 em{{font-style:normal;color:#2f5e3b}}
h2{{font-family:F;font-weight:650;font-size:16pt;margin:7mm 0 3mm;color:#2f5e3b}}
p{{font-size:11pt;line-height:1.45;margin:0 0 3mm}}
.raster{{display:grid;grid-template-columns:1fr 1fr;gap:3mm}}
.p{{background:#fffdf8;border-radius:3mm;padding:3.5mm 4mm;border-left:2mm solid #2f5e3b}} .p b{{display:block;font-size:11.5pt;margin-bottom:1mm}} .p span{{font-size:10pt;line-height:1.4;color:#3a423a}}
.schritte{{counter-reset:s;margin:0;padding:0;list-style:none}} .schritte li{{counter-increment:s;position:relative;padding:2.2mm 0 2.2mm 11mm;font-size:11pt}}
.schritte li:before{{content:counter(s);position:absolute;left:0;top:1.2mm;width:7.5mm;height:7.5mm;border-radius:50%;background:#2f5e3b;color:#fff;font-weight:700;display:grid;place-items:center;font-size:10pt}}
.qr{{position:absolute;right:16mm;bottom:16mm;width:42mm;text-align:center;font-size:9pt;color:#3a423a}} .qr div{{background:#fff;padding:2.5mm;border-radius:3mm}} .qr svg{{width:100%;display:block}}
.fuss{{position:absolute;left:16mm;bottom:14mm;font-size:9pt;color:#5d6559;max-width:120mm;line-height:1.45}}
.band{{background:#2f5e3b;color:#f4efe4;border-radius:4mm;padding:5mm 6mm;margin-top:6mm}} .band p{{color:#f4efe4;margin:0}} .band b{{color:#fff}}
</style></head><body>
<div class="seite">
  <div class="kopf">{LOGO}Grow-Rechner</div>
  <h1>Kostenlose Werkzeuge für <em>Anbauvereinigungen</em></h1>
  <p>Der Grow-Rechner hilft Vorstand, Anbauverantwortlichen und Mitgliedern im Alltag: vom Düngeplan für alle Zelte bis zur Mangel-Diagnose fürs Handy. Alles läuft im Browser, ohne Anmeldung, ohne Server und ohne Kosten.</p>
  <h2>Für Vorstand und Anbau: der Vereins-Planer</h2>
  <div class="raster">{"".join(punkt(t, x) for t, x, _ in VORSTAND)}</div>
  <div class="band"><p><b>Datenschutz:</b> Nichts wird auf einem Server gespeichert. Der Plan steckt im Link, ohne Namen von Mitgliedern und ohne Erntemengen.</p></div>
  <div class="fuss">grow-rechner.com/fuer-vereine.html · info@grow-rechner.com · Instagram @dergrowrechner</div>
  <div class="qr"><div id="qr1"></div>Alles für Vereine</div>
</div>
<div class="seite">
  <div class="kopf">{LOGO}Grow-Rechner</div>
  <h2 style="margin-top:9mm">In 3 Minuten startklar</h2>
  <ol class="schritte">
    <li><b>grow-rechner.com/verein.html</b> öffnen und eure Zelte mit Dünger, Startdatum und Gießmenge anlegen</li>
    <li>Den <b>Link in eurer Vereinsgruppe teilen</b>: Alle sehen die Düngung für heute</li>
    <li><b>QR-Aufkleber drucken</b> und an die Zelte kleben, Gießpläne aushängen</li>
  </ol>
  <h2>Für eure Mitglieder</h2>
  <div class="raster">{"".join(punkt(t, x) for t, x, _ in MITGLIEDER)}</div>
  <h2>Kostenlos dazu</h2>
  <p>QR-Tischaufsteller für die Ausgabestelle (A4 und A5), Widgets für eure Website und auf Wunsch euer Düngeschema im Rechner. Fragen und Wünsche gern an <b>info@grow-rechner.com</b>. Ich komme auch gern vorbei.</p>
  <p style="font-size:9.5pt;color:#5d6559">Informationen für den legalen Anbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren. Alle Angaben ohne Gewähr.</p>
  <div class="fuss">Daniel · grow-rechner.com · info@grow-rechner.com</div>
  <div class="qr"><div id="qr2"></div>Vereins-Planer öffnen</div>
</div>
<script src="../qrcode.js"></script>
<script>
  for (const [id, url] of [["qr1", "https://grow-rechner.com/fuer-vereine.html"], ["qr2", "https://grow-rechner.com/verein.html"]]) {{
    const q = qrcode(0, "M"); q.addData(url); q.make();
    document.getElementById(id).innerHTML = q.createSvgTag({{ cellSize: 4, margin: 0, scalable: true }});
  }}
</script>
</body></html>
'''
(ROOT / "druck" / "infoblatt-vereine.html").write_text(blatt, encoding="utf-8")
print("geschrieben: fuer-vereine.html, druck/infoblatt-vereine.html")
