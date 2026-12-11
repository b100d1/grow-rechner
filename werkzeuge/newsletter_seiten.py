#!/usr/bin/env python3
# Seiten rund um den Newsletter: newsletter-bestaetigen.html (nach dem Absenden), newsletter-danke.html (nach dem Bestätigungslink)
# Aufruf: python3 werkzeuge/newsletter_seiten.py
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
LOGO = '<svg class="marke-zeichen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>'

def seite(datei, titel, h1, intro, inhalt, index=False, desc=""):
    return f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Newsletter (erzeugt mit werkzeuge/newsletter_seiten.py – dort ändern) -->
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{titel} | Grow-Rechner</title>
  {'<meta name="description" content="' + desc + '">' if index else '<meta name="robots" content="noindex, follow">'}
  <link rel="canonical" href="https://grow-rechner.com/{datei}">
  <link rel="stylesheet" href="style.css?v=24">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <link rel="manifest" href="manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">
</head>
<body>
  <nav class="kopfleiste" aria-label="Hauptmenü">
    <a class="marke" href="./">{LOGO}<span>Grow-Rechner</span></a>
    <div class="nav-links sprache"><a href="mein-grow.html">Mein Grow</a><a href="tagebuch.html">Tagebuch</a><a href="ratgeber.html">Ratgeber</a></div>
  </nav>
  <header>
    <h1>{h1}</h1>
    <p>{intro}</p>
  </header>
  <main>{inhalt}
  </main>
  <footer>
    <a href="./">← Alle Rechner</a><br><br>
    Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>Alle Angaben ohne Gewähr.
    <br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="https://www.instagram.com/dergrowrechner/" target="_blank" rel="noopener">Instagram</a>
  </footer>
  <script src="newsletter.js?v=2"></script>
  <script src="menue.js?v=15"></script>
</body>
</html>
'''

SEITEN = [
 ("newsletter-bestaetigen.html", "Fast geschafft", "📬 Fast geschafft!",
  "Wir haben dir gerade eine E-Mail geschickt. Tippe auf den Link darin, um deine Anmeldung zu bestätigen.",
  '''
    <section class="card">
      <h2>Keine Mail bekommen?</h2>
      <ul>
        <li>Schau im <strong>Spam- oder Werbung-Ordner</strong> nach. Absender ist <strong>info@grow-rechner.com</strong>.</li>
        <li>Liegt sie dort: bitte auf <strong>„Kein Spam“</strong> tippen und <strong>info@grow-rechner.com</strong> zu deinen Kontakten hinzufügen. Dann kommen die Montags-Mails sicher im Posteingang an.</li>
        <li>Die Mail kann ein paar Minuten dauern.</li>
        <li>Erst nach dem Bestätigen bekommst du Mails von uns. Ohne Bestätigung wirst du nicht eingetragen.</li>
      </ul>
      <p style="margin-bottom:0">Bis dahin: Leg deinen Grow im <a href="mein-grow.html">Mein-Grow-Bereich</a> an oder probier das <a href="tagebuch.html">Grow-Tagebuch</a> aus.</p>
    </section>'''),
 ("newsletter-danke.html", "Anmeldung bestätigt", "✅ Du bist dabei!",
  "Deine Anmeldung ist bestätigt. Ab jetzt bekommst du jeden Montag deinen Grow-Plan für die Woche.",
  '''
    <section class="card">
      <h2>Was jetzt kommt</h2>
      <ul>
        <li><strong>Jeden Montag</strong>: In welcher Woche dein Grow steht und wie viel ml von deinem Dünger in deine Kanne kommen.</li>
        <li>Was diese Woche wichtig ist, z. B. Umstellen auf Blüte, Spülen oder Erntezeitpunkt prüfen.</li>
        <li>Ab und zu: neue Rechner und Ratgeber.</li>
      </ul>
      <p><strong>Tipp:</strong> Füg <strong>info@grow-rechner.com</strong> zu deinen Kontakten hinzu. Dann landet dein Grow-Plan nicht im Spam.</p>
      <p>Abmelden geht jederzeit mit einem Klick unten in jeder Mail.</p>
      <p style="margin-bottom:0"><a class="teilen-knopf" style="display:inline-block;text-decoration:none" href="./">Zu den Rechnern →</a></p>
    </section>'''),
]
SEITEN.append(("newsletter.html", "Grow-Plan per Mail: deine Düngung jeden Montag", "📬 Dein Grow-Plan per Mail",
  "Jeden Montag eine kurze Mail: in welcher Woche dein Grow steht und wie viel ml von deinem Dünger in deine Kanne kommen. Kostenlos, jederzeit abbestellbar.",
  '''
    <section class="card">
      <h2>Das bekommst du</h2>
      <ul>
        <li><strong>Deine Woche</strong>: Tag und Phase, berechnet aus deinem Startdatum.</li>
        <li><strong>Deine Düngermengen</strong> in ml für deine Wassermenge, nach dem Schema deines Herstellers (24 Schemata von CANNA, BioBizz, Plagron, Hesi, Athena und Co.).</li>
        <li><strong>Was als Nächstes kommt</strong>: wann sich die Düngung ändert, wann Umstellung, Spülen und Ernte anstehen.</li>
        <li>Einen <strong>Tipp der Woche</strong> passend zu deiner Phase.</li>
      </ul>
    </section>
    <section class="card">
      <h2>Neu: Täglicher Grow-Guide 🌱</h2>
      <p>Wer mag, bekommt zusätzlich <strong>jeden Morgen</strong> eine kurze Mail mit dem, was heute im Grow ansteht: toppen, herunterbinden, entlauben, Schimmel-Check, Trichome prüfen. Oben siehst du auf einem <strong>Zeitstrahl</strong>, wo dein Grow gerade steht, unten die Düngermengen der Woche.</p>
      <p>Einfach bei der Anmeldung das Häkchen <strong>„Täglicher Grow-Guide“</strong> setzen. Das Gleiche gibt es auch ohne Mail direkt auf der <a href="./#growGuide">Startseite</a>.</p>
      <p style="margin-bottom:0"><img src="bilder/grow-guide-mail.jpg" alt="Beispiel einer täglichen Grow-Guide-Mail mit Zeitstrahl und Aufgaben" width="420" height="560" loading="lazy" style="max-width:100%;height:auto;border-radius:14px;border:1px solid var(--border)"></p>
    </section>
    <section class="card ergebnis">
      <h2>Jetzt anmelden</h2>
      <p class="ideal" data-newsletter-aus>Die Anmeldung wird gerade eingerichtet und ist in Kürze hier verfügbar.</p>
      <div id="nlFormular" data-newsletter hidden></div>
      <p class="ideal" style="margin-bottom:0">Nach dem Absenden bekommst du eine Mail mit einem Bestätigungslink. Erst danach wirst du eingetragen (Double-Opt-in). Abmelden geht mit einem Klick in jeder Mail. Mehr in der <a href="datenschutz.html#newsletter">Datenschutzerklärung</a>.</p>
    </section>''', True, "Kostenloser Grow-Plan per Mail: jeden Montag deine Woche und die Düngermengen in ml für deinen Dünger und deine Kanne. Double-Opt-in, jederzeit abbestellbar."))
for datei, titel, h1, intro, inhalt, *rest in SEITEN:
    (ROOT / datei).write_text(seite(datei, titel, h1, intro, inhalt, *rest), encoding="utf-8")
    print("geschrieben:", datei)
