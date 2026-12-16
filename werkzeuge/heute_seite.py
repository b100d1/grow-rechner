#!/usr/bin/env python3
# Erzeugt die Tagesansicht des Grow-Guides: heute.html und en/today.html
# (Guide: grow-guide.js, Push-Nachricht: guide-push.js, Worker: push-worker/)
# Aufruf aus dem Projektordner: python3 werkzeuge/heute_seite.py  (danach nachbearbeiten.py)
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from infoseiten import seite, ROOT


def inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    return f'''
    <div id="ggPlatz" data-offen="1"></div>

    <section class="card" id="ggPush">
      <h2>📲 {t("Jeden Morgen als Push-Nachricht", "Every morning as a push notification")}</h2>
      <p style="margin-top:0">{t("Ohne E-Mail und ohne Anmeldung: Dein Handy meldet sich jeden Morgen mit den Aufgaben für heute.", "No email, no sign-up: your phone reminds you every morning with today's tasks.")} <a href="{t("datenschutz.html#push", "privacy.html#push")}">{t("Datenschutz", "Privacy")}</a></p>
      <noscript><p>{t("Dafür braucht es JavaScript.", "This needs JavaScript.")}</p></noscript>
    </section>

    <section class="card" id="ggSymbol">
      <h2>🌱 {t("Als App-Symbol auf den Startbildschirm", "Add it to your home screen")}</h2>
      <p style="margin-top:0">{t("Dann öffnet ein Tipp direkt diese Seite, und am Symbol steht, wie viele Aufgaben heute noch offen sind.", "Then one tap opens this page, and the icon shows how many tasks are still open today.")}</p>
      <ul>
        <li><strong>iPhone (Safari):</strong> {t("Teilen-Knopf □↑ antippen → „Zum Home-Bildschirm“ → Hinzufügen.", "Tap the share button □↑ → “Add to Home Screen” → Add.")}</li>
        <li><strong>Android (Chrome):</strong> {t("Menü ⋮ antippen → „Zum Startbildschirm hinzufügen“ oder „App installieren“.", "Tap the menu ⋮ → “Add to Home screen” or “Install app”.")}</li>
      </ul>
      <p class="ideal" style="text-align:left;margin-bottom:0">{t("Tipp: Hältst du das Symbol lange gedrückt, kommst du über „Grow-Guide heute“ direkt hierher.", "Tip: long-press the icon and pick “Grow Guide today” to jump straight here.")}</p>
    </section>
    <script src="{p}grow-guide-kern.js?v=3"></script>
    <script src="{p}grow-profil.js?v=3"></script>
    <script src="{p}grow-guide.js?v=9"></script>
  <script src="{p}ernte-countdown.js?v=1"></script>
  <script src="{p}grow-zwilling.js?v=1"></script>
    <script src="{p}guide-push.js?v=3"></script>
    <script src="{p}grow-willkommen.js?v=3"></script>
    <script src="{p}cockpit.js?v=1"></script>'''


SEITEN = [
    dict(datei="heute.html", lang="de", gegenstueck="en/today.html", bild="index", og_typ="website",
         titel="Grow-Cockpit: Deine Aufgaben für heute und die passenden Werkzeuge",
         beschreibung="Was steht heute in deinem Grow an? Keimdatum eintragen und jeden Tag die passenden Aufgaben sehen, mit Zeitstrahl. Auf Wunsch jeden Morgen als Push-Nachricht aufs Handy, ohne E-Mail.",
         h1="Cockpit", intro="Dein Grow auf einen Blick: Tag, Phase, was heute ansteht und die Werkzeuge, die gerade passen. Auf Wunsch meldet sich dein Handy jeden Morgen von selbst.",
         inhalt=inhalt(False),
         links=[("mein-grow.html", "Mein Grow", "Termine und Düngung für den ganzen Grow."), ("tagebuch.html", "Grow-Tagebuch", "Werte und Fotos festhalten."), ("duenger-rechner.html", "Dünger-Rechner", "Die Düngermenge für diese Woche.")],
         faq=[("Kostet die Push-Nachricht etwas?", "Nein. Sie ist kostenlos und braucht keine Anmeldung und keine E-Mail-Adresse."),
              ("Welche Daten werden gespeichert?", "Dein Grow bleibt auf deinem Handy. Unser Server kennt nur die anonyme Push-Adresse deines Browsers und die Uhrzeit. Die Nachricht selbst baut dein Handy aus deinen Grow-Daten zusammen."),
              ("Warum kommt auf dem iPhone keine Nachricht?", "Auf dem iPhone gehen Push-Nachrichten nur, wenn die Seite als Symbol auf dem Home-Bildschirm liegt (ab iOS 16.4). Erst das Symbol anlegen, dann die Seite über das Symbol öffnen und die Nachricht einschalten.")]),
    dict(datei="en/today.html", lang="en", gegenstueck="heute.html", bild="en-index", og_typ="website",
         titel="Grow Cockpit: Your Tasks for Today and the Right Tools",
         beschreibung="What's due in your grow today? Enter your germination date and see the right tasks every day, with a timeline. Optional daily push notification on your phone, no email needed.",
         h1="Cockpit", intro="Your grow at a glance: day, phase, what's due today and the tools that fit right now. If you like, your phone reminds you every morning.",
         inhalt=inhalt(True),
         links=[("my-grow.html", "My Grow", "Dates and feeding for the whole grow."), ("diary.html", "Grow diary", "Track readings and photos."), ("nutrient-calculator.html", "Nutrient calculator", "This week's nutrient amounts.")],
         faq=[("Does the push notification cost anything?", "No. It's free, with no sign-up and no email address."),
              ("What data is stored?", "Your grow stays on your phone. Our server only knows your browser's anonymous push address and the time. Your phone builds the message itself from your grow data."),
              ("Why don't I get notifications on my iPhone?", "On iPhone, push notifications only work when the site is on your home screen (iOS 16.4 or later). Add the icon first, open the site from the icon and then turn notifications on.")]),
]

if __name__ == "__main__":
    for s in SEITEN:
        (ROOT / s["datei"]).write_text(seite(s), encoding="utf-8")
        print("geschrieben:", s["datei"])
